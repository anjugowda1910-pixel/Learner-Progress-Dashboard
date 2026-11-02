const mongoose = require('mongoose');

/**
 * Progress Schema
 * Tracks individual learner status and scores on a per-unit basis
 */
const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Unit',
      required: [true, 'Unit reference is required'],
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Progress status is required'],
      enum: {
        values: ['yet_to_start', 'in_progress', 'completed'],
        message: '{VALUE} is not a valid progress status',
      },
      default: 'yet_to_start',
    },
    scorePercentage: {
      type: Number,
      default: 0,
      min: [0, 'Score cannot be negative'],
      max: [100, 'Score cannot exceed 100'],
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound Unique Index: Each learner has exactly one progress document per unit
progressSchema.index({ userId: 1, unitId: 1 }, { unique: true });

// Query optimization index for course-level learner progress retrieval
progressSchema.index({ userId: 1, courseId: 1, status: 1 });

module.exports = mongoose.model('Progress', progressSchema);

