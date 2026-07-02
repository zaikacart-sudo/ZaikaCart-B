const { verifyToken } = require('../utils/jwt');

const requireAuth = (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const payload = verifyToken(token);
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';

    if (payload.id !== 'admin' || payload.username !== adminUsername || payload.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Invalid token user' });
    }

    req.user = {
      id: 'admin',
      name: 'Admin',
      username: adminUsername,
      role: 'admin',
    };
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = { requireAuth };
