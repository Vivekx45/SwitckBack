const mongoose = require('mongoose');

const resumeReportSchema = new mongoose.Schema(
  {
    assessed: Boolean,
    versionId: String,
    planVersion: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rawText: { type: String, default: '' },
    score: { type: Number, min: 0, max: 100, default: 0 },
    strengths: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    generatedDraft: { type: String, default: '' },
  },
  { timestamps: true },
);

module.exports = mongoose.models.ResumeReport || mongoose.model('ResumeReport', resumeReportSchema);
