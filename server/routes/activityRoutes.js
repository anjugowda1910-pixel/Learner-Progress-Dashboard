const express = require('express');
const router = express.Router();
const {
  getMyActivities,
  getActivityByUserId,
} = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

router.get('/me', protect, getMyActivities);
router.get('/:userId', protect, getActivityByUserId);

module.exports = router;

