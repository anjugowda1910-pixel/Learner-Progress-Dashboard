const User = require('../models/User');
const Course = require('../models/Course');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new learner
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { name, email, password, targetLanguage } = req.body;

    // 1. Validation: Required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    // 2. Check for duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists',
      });
    }

    // 3. Find default course for enrollment (Spanish A1)
    const defaultCourse = await Course.findOne({ targetLanguage: targetLanguage || 'Spanish' });

    // 4. Create user (password will be automatically hashed by pre-save hook)
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      targetLanguage: targetLanguage || 'Spanish',
      currentCourseId: defaultCourse ? defaultCourse._id : null,
      role: 'learner',
    });

    // 5. Generate JWT token
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetLanguage: user.targetLanguage,
        currentCourseId: user.currentCourseId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[AuthController.register] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration',
    });
  }
};

/**
 * @desc    Authenticate learner & obtain JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // 2. Find user by email and explicitly include password field (which has select: false)
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 3. Verify password via bcrypt compare
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 4. Generate JWT token
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        targetLanguage: user.targetLanguage,
        currentCourseId: user.currentCourseId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[AuthController.login] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login',
    });
  }
};

/**
 * @desc    Get currently authenticated learner profile
 * @route   GET /api/auth/me
 * @access  Protected (Requires Bearer JWT)
 */
const getMe = async (req, res) => {
  try {
    // req.user was already populated by authMiddleware.protect
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        targetLanguage: req.user.targetLanguage,
        currentCourseId: req.user.currentCourseId,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error('[AuthController.getMe] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile',
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
};

