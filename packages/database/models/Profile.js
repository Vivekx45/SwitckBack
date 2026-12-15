const mongoose = require('mongoose');

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    verifiedScore: { type: Number, min: 0, max: 100, default: null },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    onboardingMode: {
      type: String,
      enum: ['form', 'chat'],
      default: 'form',
    },
    education: {
      degree: { type: String, default: '' },
      branch: { type: String, default: '' },
      year: { type: String, default: '' },
    },
    skills: {
      type: [skillItemSchema],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    activeVersion: String,
    careerGoal: {
      type: String,
      default: 'undecided',
    },
    learningStyle: {
      type: String,
      enum: ['Hands-on Projects', 'Video Courses', 'Reading & Docs', 'Mixed'],
      default: 'Mixed',
    },
    weeklyHours: {
      type: Number,
      default: 10,
    },
    targetTimeline: {
      type: String,
      default: '12 weeks',
    },
    primaryObjective: {
      type: String,
      default: 'Internship / Placement',
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
