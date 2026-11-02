const Progress = require('../models/Progress');
const Activity = require('../models/Activity');
const Unit = require('../models/Unit');
const { getLearnerDashboardSummary } = require('../services/progressService');

/**
 * @desc    Get aggregated dashboard summary for authenticated learner
 * @route   GET /api/progress/summary
 * @access  Protected
 */
const getDashboardSummary = async (req, res) => {
  try {
    const summary = await getLearnerDashboardSummary(req.user._id);

    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error('[ProgressController.getDashboardSummary] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve dashboard summary',
    });
  }
};

/**
 * @desc    Get all unit progress records for authenticated learner
 * @route   GET /api/progress/me
 * @access  Protected
 */
const getMyProgress = async (req, res) => {
  try {
    const progressList = await Progress.find({ userId: req.user._id })
      .populate('unitId', 'title sequenceOrder focusSkill durationMinutes chapterId')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: progressList.length,
      data: progressList,
    });
  } catch (error) {
    console.error('[ProgressController.getMyProgress] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve progress records',
    });
  }
};

/**
 * @desc    Get progress by user ID (Learner-specific security enforcement)
 * @route   GET /api/progress/:userId
 * @access  Protected
 */
const getProgressByUserId = async (req, res) => {
  try {
    const targetUserId = req.params.userId;

    // Security Check: Ensure learners cannot view other learners' data unless admin
    if (req.user._id.toString() !== targetUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden: You can only access your own learning progress',
      });
    }

    const progressList = await Progress.find({ userId: targetUserId })
      .populate('unitId', 'title sequenceOrder focusSkill durationMinutes')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: progressList.length,
      data: progressList,
    });
  } catch (error) {
    console.error('[ProgressController.getProgressByUserId] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user progress',
    });
  }
};

/**
 * @desc    Update progress for a specific unit (e.g. mark in_progress or completed)
 * @route   PUT /api/progress/:unitId
 * @access  Protected
 */
const updateUnitProgress = async (req, res) => {
  try {
    const { unitId } = req.params;
    const { status, scorePercentage } = req.body;

    if (!['yet_to_start', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be: yet_to_start, in_progress, or completed',
      });
    }

    const unit = await Unit.findById(unitId);
    if (!unit) {
      return res.status(404).json({
        success: false,
        message: 'Unit not found',
      });
    }

    // Find existing progress or create new
    let progress = await Progress.findOne({
      userId: req.user._id,
      unitId: unit._id,
    });

    const isNewlyCompleted = status === 'completed' && (!progress || progress.status !== 'completed');

    if (!progress) {
      progress = new Progress({
        userId: req.user._id,
        unitId: unit._id,
        courseId: unit.courseId,
        status,
        scorePercentage: scorePercentage !== undefined ? scorePercentage : 100,
        completedAt: status === 'completed' ? new Date() : null,
      });
    } else {
      progress.status = status;
      if (scorePercentage !== undefined) {
        progress.scorePercentage = scorePercentage;
      }
      if (status === 'completed' && !progress.completedAt) {
        progress.completedAt = new Date();
      }
    }

    await progress.save();

    // If unit was completed, log an Activity record automatically
    if (isNewlyCompleted) {
      await Activity.create({
        userId: req.user._id,
        unitId: unit._id,
        courseId: unit.courseId,
        activityType: 'unit_completed',
        skill: unit.focusSkill,
        scorePercentage: progress.scorePercentage,
        timeSpentSeconds: unit.durationMinutes * 60,
        timestamp: new Date(),
      });
    }

    return res.status(200).json({
      success: true,
      message: `Unit marked as ${status}`,
      data: progress,
    });
  } catch (error) {
    console.error('[ProgressController.updateUnitProgress] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update progress',
    });
  }
};

module.exports = {
  getDashboardSummary,
  getMyProgress,
  getProgressByUserId,
  updateUnitProgress,
};

