const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect Middleware
 * Verifies JWT token from Authorization header and attaches authenticated user to req.user
 */
const protect = async (req, res, next) => {
  let token;

  // Check if Bearer token is provided in the Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Format: "Bearer <token>" -> split by space and take the second part
      token = req.headers.authorization.split(' ')[1];

      // Verify token signature against secret key
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'lingotran_super_secret_jwt_key_2026_secure'
      );

      // Fetch user associated with token, excluding password hash
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized: User account no longer exists',
        });
      }

      next();
    } catch (error) {
      console.error('[AuthMiddleware] Token verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Token is invalid or has expired',
      });
    }
  }

  // Handle case where no token was passed
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: No authentication token provided',
    });
  }
};

module.exports = { protect };

