const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register — Customer Registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'customer',
    });

    res.status(201).json({
      user: formatUserResponse(user),
      token: generateToken(user),
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// POST /api/auth/login — Customer Login (separate from Admin Login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.role !== 'customer') {
      return res.status(403).json({
        message: 'Admin accounts must sign in through the separate Admin Portal.',
      });
    }

    res.json({
      user: formatUserResponse(user),
      token: generateToken(user),
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// POST /api/auth/admin/login — Separate Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied: This account does not have Admin privileges.',
      });
    }

    res.json({
      user: formatUserResponse(user),
      token: generateToken(user),
    });
  } catch (error) {
    res.status(500).json({ message: 'Admin login failed', error: error.message });
  }
});

// POST /api/auth/admin/register — Admin Registration (protected by ADMIN_INVITE_CODE)
router.post('/admin/register', async (req, res) => {
  try {
    const { name, email, password, inviteCode } = req.body;
    const expectedCode = process.env.ADMIN_INVITE_CODE || 'EAZY-ADMIN-2026';

    if (!inviteCode || inviteCode !== expectedCode) {
      return res.status(403).json({ message: 'Invalid admin invite code' });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const adminUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'admin',
    });

    res.status(201).json({
      user: formatUserResponse(adminUser),
      token: generateToken(adminUser),
    });
  } catch (error) {
    res.status(500).json({ message: 'Admin registration failed', error: error.message });
  }
});

// GET /api/auth/me — Get current logged-in user profile
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
