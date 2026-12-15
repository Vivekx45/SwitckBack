const mongoose = require('mongoose');

const skillQuizSchema = new mongoose.Schema(
  {
    assessed: Boolean,
    results: Object,
    summaryPending: Boolean,
    difficulty: String,
    planVersion: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetRole: {
      type: String,
      default: 'General Tech',
    },
    questions: [
      {
        question: String,
        options: [String],
        correctIndex: Number,
        skillTag: String,
        skillId: String,
        explanation: String,
        userAnswer: { type: Number, default: null },
      },
    ],
    scorePercent: {
      type: Number,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.SkillQuiz || mongoose.model('SkillQuiz', skillQuizSchema);
