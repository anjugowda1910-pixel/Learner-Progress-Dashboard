const Chapter = require('../models/Chapter');
const Unit = require('../models/Unit');

/**
 * @desc    Get chapters (optionally filtered by ?courseId=...)
 * @route   GET /api/chapters
 * @access  Protected
 */
const getChapters = async (req, res) => {
  try {
    const filter = {};
    if (req.query.courseId) {
      filter.courseId = req.query.courseId;
    }

    const chapters = await Chapter.find(filter).sort({ sequenceOrder: 1 });

    return res.status(200).json({
      success: true,
      count: chapters.length,
      data: chapters,
    });
  } catch (error) {
    console.error('[ChapterController.getChapters] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve chapters',
    });
  }
};

/**
 * @desc    Get chapter by ID with associated units
 * @route   GET /api/chapters/:id
 * @access  Protected
 */
const getChapterById = async (req, res) => {
  try {
    const { id } = req.params;

    const chapter = await Chapter.findById(id);
    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: 'Chapter not found',
      });
    }

    const units = await Unit.find({ chapterId: id }).sort({ sequenceOrder: 1 });

    return res.status(200).json({
      success: true,
      data: {
        ...chapter.toObject(),
        units,
      },
    });
  } catch (error) {
    console.error('[ChapterController.getChapterById] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve chapter',
    });
  }
};

module.exports = {
  getChapters,
  getChapterById,
};

