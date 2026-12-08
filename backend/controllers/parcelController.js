const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/charge');
const asyncHandler = require('../utils/asyncHandler');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

exports.createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg } = req.body;
  const serviceType = req.body.serviceType || 'standard';

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) {
    return res.status(401).json({ success: false, message: 'Customer account not found' });
  }

  // charge is computed on the server; any client-sent charge is ignored
  const charge = calculateCharge(weightKg, serviceType);

  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge,
  });

  // Fire-and-forget: the listener does its 2 second work in the background
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer.email,
  });

  res.status(201).json({ success: true, data: parcel });
});

exports.myParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, count: parcels.length, data: parcels });
});

exports.cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only parcels with status "booked" can be cancelled' });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({ success: true, data: parcel });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
    return res.status(400).json({ success: false, message: `Parcel is already "${parcel.status}" and cannot move further` });
  }

  const nextStatus = FLOW[currentIndex + 1];
  const requested = req.body && req.body.status ? req.body.status : nextStatus; // no body = "move to next"

  if (FLOW.indexOf(requested) !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid move. "${parcel.status}" can only move to "${nextStatus}"`,
    });
  }

  parcel.status = requested;
  await parcel.save();
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({ success: true, data: parcel });
});
