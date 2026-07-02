const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

const requireUserAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Login required' });
    }

    const payload = verifyToken(token);
    if (payload.role !== 'user') {
      return res.status(401).json({ success: false, message: 'Invalid user token' });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = { requireUserAuth };
