const mongoose = require('mongoose');

/**
 * Activity Schema
 * Event log tracking practice sessions, completions, and performance over time
 */
const activitySchema = new mongoose.Schema(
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
    activityType: {
      type: String,
      enum: ['unit_completed', 'prompt_practiced', 'quiz_taken'],
      default: 'unit_completed',
    },
    skill: {
      type: String,
      required: [true, 'Activity skill is required'],
      enum: ['listening', 'speaking', 'reading', 'writing'],
      lowercase: true,
    },
    scorePercentage: {
      type: Number,
      required: [true, 'Score percentage is required'],
      min: [0, 'Score cannot be negative'],
      max: [100, 'Score cannot exceed 100'],
    },
    timeSpentSeconds: {
      type: Number,
      default: 300, // 5 minutes default
      min: [0, 'Time spent cannot be negative'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast timeline retrieval ordered by newest activity
activitySchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Activity', activitySchema);

