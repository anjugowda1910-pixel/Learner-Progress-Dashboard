const mongoose = require('mongoose');

/**
 * Course Schema
 * Top-level curriculum container (e.g. Spanish A1, French B1)
 */
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
    },
    targetLanguage: {
      type: String,
      required: [true, 'Target language is required'],
      trim: true,
      default: 'Spanish',
    },
    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
      default: 'A1',
    },
    totalUnits: {
      type: Number,
      default: 0,
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Course', courseSchema);

