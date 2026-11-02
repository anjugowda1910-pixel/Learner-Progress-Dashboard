const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  getMyProgress,
  getProgressByUserId,
  updateUnitProgress,
} = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

// Authenticated learner routes
router.get('/summary', protect, getDashboardSummary);
router.get('/me', protect, getMyProgress);
router.get('/:userId', protect, getProgressByUserId);
router.put('/:unitId', protect, updateUnitProgress);

module.exports = router;

