const mongoose = require('mongoose');

/**
 * Chapter Schema
 * Thematic curriculum module belonging to a Course (e.g. Greetings, Dining, Travel)
 */
const chapterSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Chapter title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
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
  },
  {
    timestamps: true,
  }
);

// Compound index to guarantee sequence uniqueness within a course
chapterSchema.index({ courseId: 1, sequenceOrder: 1 });

module.exports = mongoose.model('Chapter', chapterSchema);

