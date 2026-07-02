const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { signToken } = require('../utils/jwt');

const getAdminUser = () => ({
  id: 'admin',
  name: 'Admin',
  username: process.env.ADMIN_USERNAME || 'admin',
  role: 'admin',
});

const createSession = () => ({
  success: true,
  token: signToken({ id: 'admin', username: getAdminUser().username, role: 'admin' }),
  user: getAdminUser(),
});

router.post('/register', (req, res) => {
  res.status(403).json({ success: false, message: 'Admin registration is disabled' });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12';

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  if (username !== adminUsername || password !== adminPassword) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }

  res.json(createSession());
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
