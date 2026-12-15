const mongoose = require('mongoose');

const projectItemSchema = new mongoose.Schema(
  {
    planVersion: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    techStack: { type: [String], default: [] },
    description: { type: String, default: '' },
    learningOutcome: { type: String, default: '' },
    estimatedTime: { type: String, default: '1 week' },
    steps: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['recommended', 'in_progress', 'completed'],
      default: 'recommended',
    },
    githubUrl: { type: String, default: '' },
  },
  { timestamps: true },
);

module.exports = mongoose.models.ProjectItem || mongoose.model('ProjectItem', projectItemSchema);
