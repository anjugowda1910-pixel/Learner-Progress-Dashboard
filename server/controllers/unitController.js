const Unit = require('../models/Unit');
const Prompt = require('../models/Prompt');

/**
 * @desc    Get units (optionally filtered by ?chapterId=... or ?courseId=...)
 * @route   GET /api/units
 * @access  Protected
 */
const getUnits = async (req, res) => {
  try {
    const filter = {};
    if (req.query.chapterId) filter.chapterId = req.query.chapterId;
    if (req.query.courseId) filter.courseId = req.query.courseId;

    const units = await Unit.find(filter).sort({ sequenceOrder: 1 });

    return res.status(200).json({
      success: true,
      count: units.length,
      data: units,
    });
  } catch (error) {
    console.error('[UnitController.getUnits] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve units',
    });
  }
};

/**
 * @desc    Get unit by ID with its interactive prompts
 * @route   GET /api/units/:id
 * @access  Protected
 */
const getUnitById = async (req, res) => {
  try {
    const { id } = req.params;

    const unit = await Unit.findById(id);
    if (!unit) {
      return res.status(404).json({
        success: false,
        message: 'Unit not found',
      });
    }

    const prompts = await Prompt.find({ unitId: id });

    return res.status(200).json({
      success: true,
      data: {
        ...unit.toObject(),
        prompts,
      },
    });
  } catch (error) {
    console.error('[UnitController.getUnitById] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve unit details',
    });
  }
};

module.exports = {
  getUnits,
  getUnitById,
};

