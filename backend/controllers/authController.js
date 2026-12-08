const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');

const publicCustomer = (c) => ({
  id: c._id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  role: c.role,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const hashed = await bcrypt.hash(password, 10);

  // role is ALWAYS customer: any role sent by the client is ignored
  const customer = await Customer.create({ name, email, phone, password: hashed, role: 'customer' });

  res.status(201).json({ success: true, message: 'Registered successfully', customer: publicCustomer(customer) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
  const ok = customer ? await bcrypt.compare(password, customer.password) : false;

  if (!ok) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });

  res.status(200).json({ success: true, token, customer: publicCustomer(customer) });
});
