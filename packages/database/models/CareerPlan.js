const mongoose = require('mongoose');

const careerPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    pendingTransfer: String,
    appliedQuizzes: [String],
    targetRole: {
      type: String,
      default: 'Undecided',
    },
    readinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    strengths: {
      type: [String],
      default: [],
    },
    skillGaps: [
      {
        skill: String,
        priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
        reason: String,
      },
    ],
    radarData: [
      {
        domain: String,
        current: Number,
        benchmark: Number,
      },
    ],
    recommendedCareers: [
      {
        title: String,
        matchScore: Number,
        salaryRange: String,
        demand: String,
        reason: String,
      },
    ],
    nextBestAction: {
      type: String,
      default: '',
    },
    isFallback: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.CareerPlan || mongoose.model('CareerPlan', careerPlanSchema);
