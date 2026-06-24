// ============================================
// middleware/authMiddleware.js
// ============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production_2024');
    
    // Try to get user from database
    let user;
    try {
      user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        // Database accessible but user not found
        return res.status(401).json({
          success: false,
          message: 'Token is valid but user not found.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Your account has been deactivated.'
        });
      }

      req.user = user;
    } catch (dbError) {
      // Database not connected - use demo mode
      console.log('Demo mode: Using mock user for token validation');
      req.user = {
        id: decoded.id,
        _id: decoded.id,
        name: 'Demo User',
        email: 'demo@example.com',
        role: 'user',
        isActive: true
      };
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'admin')) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied. Admin only.'
  });
};

module.exports = { protect, adminOnly };