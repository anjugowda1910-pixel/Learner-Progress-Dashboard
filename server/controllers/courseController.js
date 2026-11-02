const Course = require('../models/Course');
const Chapter = require('../models/Chapter');
const Unit = require('../models/Unit');

/**
 * @desc    Get all available language courses
 * @route   GET /api/courses
 * @access  Protected
 */
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    console.error('[CourseController.getCourses] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve courses',
    });
  }
};

/**
 * @desc    Get single course with its chapters and nested units hierarchy
 * @route   GET /api/courses/:id
 * @access  Protected
 */
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Retrieve all chapters for this course in sequence order
    const chapters = await Chapter.find({ courseId: id }).sort({ sequenceOrder: 1 });

    // Retrieve all units for this course in sequence order
    const units = await Unit.find({ courseId: id }).sort({ sequenceOrder: 1 });

    // Assemble hierarchical structure: Course -> Chapters -> Units
    const structuredChapters = chapters.map((chapter) => {
      const chapterUnits = units.filter(
        (unit) => unit.chapterId.toString() === chapter._id.toString()
      );
      return {
        ...chapter.toObject(),
        units: chapterUnits,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        ...course.toObject(),
        chapters: structuredChapters,
      },
    });
  } catch (error) {
    console.error('[CourseController.getCourseById] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve course details',
    });
  }
};

module.exports = {
  getCourses,
  getCourseById,
};

