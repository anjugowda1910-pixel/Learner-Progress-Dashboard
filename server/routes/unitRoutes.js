const express = require('express');
const router = express.Router();
const { getUnits, getUnitById } = require('../controllers/unitController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getUnits);
router.get('/:id', protect, getUnitById);

module.exports = router;

