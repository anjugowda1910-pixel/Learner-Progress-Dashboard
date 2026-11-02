const mongoose = require('mongoose');

/**
 * Unit Schema
 * Discrete learning unit / lesson within a Chapter
 */
const unitSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Unit title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    chapterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chapter',
      required: [true, 'Chapter reference is required'],
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    sequenceOrder: {
      type: Number,
      required: [true, 'Sequence order number is required'],
      default: 1,
    },
    focusSkill: {
      type: String,
      required: [true, 'Focus skill is required'],
      enum: ['listening', 'speaking', 'reading', 'writing'],
      lowercase: true,
    },
    durationMinutes: {
      type: Number,
      default: 15,
      min: [1, 'Duration must be at least 1 minute'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to guarantee sequence uniqueness within a chapter
unitSchema.index({ chapterId: 1, sequenceOrder: 1 });

module.exports = mongoose.model('Unit', unitSchema);

