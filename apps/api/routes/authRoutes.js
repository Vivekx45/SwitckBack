const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { User, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email || null,
    avatar: user.avatar || '',
    accountType: user.accountType,
    demoId: user.demoId || null,
    onboardingCompleted: user.onboardingCompleted,
  };
}

// POST /api/auth/register — Email/Gmail + Password Signup
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      accountType: 'user',
    });

    await ActivityLog.create({ userId: user._id });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/login — Email/Gmail + Password Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    return res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/google — Google OAuth Login / Signup
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Google credential token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });
    if (!user) {
      user = await User.create({
        name: name || 'Switchback Student',
        email: email.toLowerCase(),
        googleId,
        avatar: picture || '',
        accountType: 'user',
      });
      await ActivityLog.create({ userId: user._id });
    } else if (!user.googleId) {
      user.googleId = googleId;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    }

    const token = signToken(user._id);
    return res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Google OAuth error:', err);
    return res.status(401).json({ message: 'Google authentication failed' });
  }
});

// POST /api/auth/demo — Create or Resume a Unique Demo ID Account
router.post('/demo', async (req, res) => {
  try {
    const rawDemoId = (req.body.demoId || '').trim().toLowerCase();
    if (!rawDemoId || rawDemoId.length < 3 || !/^[a-z0-9_-]+$/.test(rawDemoId)) {
      return res.status(400).json({
        message: 'Demo ID must be at least 3 characters (letters, numbers, - or _ only)',
      });
    }

    let user = await User.findOne({ demoId: rawDemoId, accountType: 'demo' });
    let isNewDemo = false;

    if (!user) {
      user = await User.create({
        name: `Demo (${rawDemoId})`,
        accountType: 'demo',
        demoId: rawDemoId,
        onboardingCompleted: false,
      });
      await ActivityLog.create({ userId: user._id });
      isNewDemo = true;
    }

    const token = signToken(user._id);
    return res.status(isNewDemo ? 201 : 200).json({
      token,
      isNewDemo,
      user: formatUserResponse(user),
    });
  } catch (err) {
    console.error('Demo auth error:', err);
    return res.status(500).json({ message: 'Server error creating demo session' });
  }
});

// GET /api/auth/me — Get Current Authenticated User
router.get('/me', protect, async (req, res) => {
  return res.json({ user: formatUserResponse(req.user) });
});

module.exports = router;
