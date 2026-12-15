const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    activeDay: Number,
    streakDays: {
      type: Number,
      default: 0,
    },
    lastActiveDate: {
      type: Date,
      default: Date.now,
    },
    resumeScore: {
      type: Number,
      default: 0,
    },
    mockInterviewsCompleted: {
      type: Number,
      default: 0,
    },
    lastInterviewScore: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
