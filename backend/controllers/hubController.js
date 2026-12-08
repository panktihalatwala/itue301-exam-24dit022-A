const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const asyncHandler = require('../utils/asyncHandler');

const CACHE_KEY = 'hubs:all';

exports.listHubs = asyncHandler(async (req, res) => {
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, count: cached.length, data: cached });
  }

  const hubs = await Hub.find().sort({ city: 1 }).lean();
  cache.set(CACHE_KEY, hubs);

  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, count: hubs.length, data: hubs });
});

exports.toggleHub = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  // Invalidate so the next GET /hubs is a MISS with fresh data
  cache.del(CACHE_KEY);

  res.status(200).json({ success: true, data: hub });
});
