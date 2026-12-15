const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    sessionVersion: { type: Number, default: 0 },
    zone: String,
    planSince: Date,
    verified: Boolean,
    deleting: Boolean,
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    accountType: {
      type: String,
      enum: ['user', 'demo'],
      default: 'user',
    },
    demoId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
