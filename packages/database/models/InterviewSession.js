const mongoose = require('mongoose');

const interviewMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['interviewer', 'candidate'], required: true },
    content: { type: String, required: true },
    feedback: { type: String, default: '' },
    questionScore: { type: Number, default: null },
  },
  { _id: false },
);

const interviewSessionSchema = new mongoose.Schema(
  {
    assessed: Boolean,
    communicationScore: Number,
    context: String,
    reviewId: String,
    reviewCommit: String,
    reviewRevision: String,
    jobId: String,
    resumeVersionId: String,
    weakSkillIds: [String],
    questionSource: String,
    rubric: Object,
    planVersion: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetRole: { type: String, required: true },
    interviewType: {
      type: String,
      enum: ['Technical', 'Behavioral', 'Mixed'],
      default: 'Mixed',
    },
    questionCount: { type: Number, default: 1 },
    maxQuestions: { type: Number, default: 5 },
    messages: { type: [interviewMessageSchema], default: [] },
    overallScore: { type: Number, default: null },
    finalSummary: { type: String, default: '' },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.InterviewSession || mongoose.model('InterviewSession', interviewSessionSchema);
