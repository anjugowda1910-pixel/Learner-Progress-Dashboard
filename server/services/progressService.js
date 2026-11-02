const Course = require('../models/Course');
const Unit = require('../models/Unit');
const Progress = require('../models/Progress');
const Activity = require('../models/Activity');
const User = require('../models/User');

/**
 * Pure calculation helper: Calculate overall progress percentage
 * Overall Progress = (Completed Units / Total Units) * 100
 * @param {number} completedUnits 
 * @param {number} totalUnits 
 * @returns {number} Integer percentage between 0 and 100
 */
const calculateOverallProgress = (completedUnits, totalUnits) => {
  if (!totalUnits || totalUnits === 0) return 0;
  const percentage = (completedUnits / totalUnits) * 100;
  return Math.min(100, Math.max(0, Math.round(percentage)));
};

/**
 * Calculate dynamic skill proficiency from activity scores and completed units
 * @param {string} userId 
 * @param {string} courseId 
 * @returns {Promise<Object>} Percentages for listening, speaking, reading, writing
 */
const calculateSkillProficiency = async (userId, courseId) => {
  const skills = ['listening', 'speaking', 'reading', 'writing'];
  const skillScores = {};

  // Fetch all activity logs for this user
  const activities = await Activity.find({ userId });

  // Fetch all completed progress records with units
  const completedProgress = await Progress.find({
    userId,
    status: 'completed',
  }).populate('unitId');

  for (const skill of skills) {
    // 1. Calculate from practice activities
    const skillActivities = activities.filter((a) => a.skill === skill);
    const activityAvg =
      skillActivities.length > 0
        ? skillActivities.reduce((acc, curr) => acc + curr.scorePercentage, 0) / skillActivities.length
        : null;

    // 2. Calculate from completed units matching this skill
    const skillUnits = completedProgress.filter(
      (p) => p.unitId && p.unitId.focusSkill === skill
    );
    const unitScoreAvg =
      skillUnits.length > 0
        ? skillUnits.reduce((acc, curr) => acc + (curr.scorePercentage || 100), 0) / skillUnits.length
        : null;

    // Blend scores or use default baseline if learner is yet to practice
    if (activityAvg !== null && unitScoreAvg !== null) {
      skillScores[skill] = Math.round((activityAvg * 0.5) + (unitScoreAvg * 0.5));
    } else if (activityAvg !== null) {
      skillScores[skill] = Math.round(activityAvg);
    } else if (unitScoreAvg !== null) {
      skillScores[skill] = Math.round(unitScoreAvg);
    } else {
      skillScores[skill] = 0;
    }
  }

  return skillScores;
};

/**
 * Retrieve comprehensive learner dashboard summary
 * @param {string} userId 
 * @returns {Promise<Object>} Aggregated dashboard payload
 */
const getLearnerDashboardSummary = async (userId) => {
  // 1. Fetch learner
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new Error('User not found');
  }

  // 2. Fetch current course (or fallback to first available course)
  let course = null;
  if (user.currentCourseId) {
    course = await Course.findById(user.currentCourseId);
  }
  if (!course) {
    course = await Course.findOne();
  }

  if (!course) {
    throw new Error('No language course found in system');
  }

  // 3. Fetch all units for this course
  const totalUnits = await Unit.countDocuments({ courseId: course._id });

  // 4. Fetch learner progress records for this course
  const progressRecords = await Progress.find({
    userId: user._id,
    courseId: course._id,
  });

  // Calculate learning states
  const completedCount = progressRecords.filter((p) => p.status === 'completed').length;
  const inProgressCount = progressRecords.filter((p) => p.status === 'in_progress').length;
  
  // Units either marked 'yet_to_start' OR without a progress record in database
  const explicitYetToStart = progressRecords.filter((p) => p.status === 'yet_to_start').length;
  const unrecordedUnits = Math.max(0, totalUnits - progressRecords.length);
  const yetToStartCount = explicitYetToStart + unrecordedUnits;

  // 5. Dynamic overall progress calculation
  const overallProgress = calculateOverallProgress(completedCount, totalUnits);

  // 6. Skill metrics
  const skillProgress = await calculateSkillProficiency(user._id, course._id);

  // 7. Recent 5 activities
  const recentActivities = await Activity.find({ userId: user._id })
    .populate('unitId', 'title focusSkill')
    .sort({ timestamp: -1 })
    .limit(5);

  return {
    learner: {
      id: user._id,
      name: user.name,
      email: user.email,
      targetLanguage: user.targetLanguage,
      role: user.role,
    },
    course: {
      id: course._id,
      title: course.title,
      description: course.description,
      targetLanguage: course.targetLanguage,
      level: course.level,
      totalUnits: totalUnits,
    },
    progress: {
      overallProgressPercentage: overallProgress,
      totalUnits,
      completedUnits: completedCount,
      inProgressUnits: inProgressCount,
      yetToStartUnits: yetToStartCount,
    },
    skillProgress: {
      listening: skillProgress.listening,
      speaking: skillProgress.speaking,
      reading: skillProgress.reading,
      writing: skillProgress.writing,
    },
    recentActivities: recentActivities.map((act) => ({
      id: act._id,
      unitTitle: act.unitId ? act.unitId.title : 'Practice Session',
      activityType: act.activityType,
      skill: act.skill,
      scorePercentage: act.scorePercentage,
      timeSpentSeconds: act.timeSpentSeconds,
      timestamp: act.timestamp,
    })),
  };
};

module.exports = {
  calculateOverallProgress,
  calculateSkillProficiency,
  getLearnerDashboardSummary,
};

