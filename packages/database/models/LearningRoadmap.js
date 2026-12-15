const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  resourceName: { type: String, default: '' },
  resourceUrl: { type: String, default: '' },
  isCompleted: { type: Boolean, default: false },
});

const weekSchema = new mongoose.Schema({
  weekLabel: { type: String, required: true },
  phase: { type: String, default: 'Foundation' },
  focus: { type: String, required: true },
  milestone: { type: String, default: '' },
  topics: { type: [topicSchema], default: [] },
});

const learningRoadmapSchema = new mongoose.Schema(
  {
    planVersion: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    sample: Boolean,
    targetRole: { type: String, required: true },
    totalWeeks: { type: Number, default: 12 },
    weeklyHours: { type: Number, default: 10 },
    weeks: { type: [weekSchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.models.LearningRoadmap || mongoose.model('LearningRoadmap', learningRoadmapSchema);
