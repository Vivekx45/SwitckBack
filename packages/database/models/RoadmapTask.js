const mongoose = require('mongoose');

const roadmapTaskSchema = new mongoose.Schema(
  {
    topicId: String,
    minutes: Number,
    remindAt: Date,
    planVersion: String,
    pinned: Boolean,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['daily', 'weekly', 'milestone'],
      default: 'daily',
    },
    scheduledDate: {
      type: Date,
      default: Date.now,
    },
    weekNumber: {
      type: Number,
      default: 1,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
  },
  { timestamps: true },
);

roadmapTaskSchema.index(
  { userId: 1, topicId: 1 },
  { unique: true, partialFilterExpression: { topicId: { $type: 'string' } } },
);
module.exports = mongoose.models.RoadmapTask || mongoose.model('RoadmapTask', roadmapTaskSchema);
