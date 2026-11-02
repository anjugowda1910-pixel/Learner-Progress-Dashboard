const express = require('express');
const router = express.Router();
const { getChapters, getChapterById } = require('../controllers/chapterController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getChapters);
router.get('/:id', protect, getChapterById);

module.exports = router;

