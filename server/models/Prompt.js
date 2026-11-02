const mongoose = require('mongoose');

/**
 * Prompt Schema
 * Interactive exercise / challenge embedded within a Unit
 */
const promptSchema = new mongoose.Schema(
  {
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Unit',
      required: [true, 'Unit reference is required'],
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Prompt type is required'],
      enum: ['audio_repeat', 'multiple_choice', 'text_translation', 'fill_in_the_blank'],
    },
    question: {
      type: String,
      required: [true, 'Prompt question / instructions are required'],
      trim: true,
    },
    expectedAnswer: {
      type: String,
      required: [true, 'Expected answer is required'],
      trim: true,
    },
    options: {
      type: [String],
      default: [], // Used for multiple_choice prompts
    },
    skill: {
      type: String,
      required: [true, 'Target skill is required'],
      enum: ['listening', 'speaking', 'reading', 'writing'],
      lowercase: true,
    },
    points: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Prompt', promptSchema);

