const Activity = require('../models/Activity');

/**
 * @desc    Get recent activity feed for authenticated learner
 * @route   GET /api/activity/me
 * @access  Protected
 */
const getMyActivities = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const activities = await Activity.find({ userId: req.user._id })
      .populate('unitId', 'title focusSkill')
      .populate('courseId', 'title')
      .sort({ timestamp: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error('[ActivityController.getMyActivities] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve learning activities',
    });
  }
};

/**
 * @desc    Get activities by user ID (Learner-specific security enforcement)
 * @route   GET /api/activity/:userId
 * @access  Protected
 */
const getActivityByUserId = async (req, res) => {
  try {
    const targetUserId = req.params.userId;

    // Security check: Only self or admin can access activity
    if (req.user._id.toString() !== targetUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden: You can only view your own activity records',
      });
    }

    const limit = parseInt(req.query.limit) || 10;
    const activities = await Activity.find({ userId: targetUserId })
      .populate('unitId', 'title focusSkill')
      .sort({ timestamp: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error('[ActivityController.getActivityByUserId] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve activities',
    });
  }
};

module.exports = {
  getMyActivities,
  getActivityByUserId,
};

