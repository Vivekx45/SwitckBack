const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { User, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function signToken(user) {
  return jwt.sign({ id: user._id, version: user.sessionVersion }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email || null,
    verified: Boolean(user.verified),
    avatar: user.avatar || '',
    accountType: user.accountType,
    demoId: user.demoId || null,
    onboardingCompleted: user.onboardingCompleted,
  };
}

const { address, issue, consume } = require('../services/otp');
const { check, str, mongoose } = require('../services/workspace');

router.post('/register', async (req, res) => {
  const email = address(req.body.email);
  const name = str(req.body.name);
  const { password } = req.body;
  check(
    typeof password === 'string' && password.length >= 6 && Buffer.byteLength(password) <= 72,
    'Use at least six characters and at most 72 bytes.',
  );
  check(!(await User.exists({ email })), 'An account with this email already exists.', 409);
  return issue(res, 'register', email, {
    userId: new mongoose.Types.ObjectId(),
    name,
    passwordHash: await bcrypt.hash(password, 12),
  });
});

router.post('/register/verify', async (req, res) => {
  const { email, name, passwordHash } = await consume(req.body, 'register');
  const user = await User.create({ name, email, passwordHash, verified: true, accountType: 'user' });
  await ActivityLog.updateOne({ userId: user.id }, { $setOnInsert: { userId: user.id } }, { upsert: true });
  return res.status(201).json({ token: signToken(user), user: formatUserResponse(user) });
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

    const token = signToken(user);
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

    if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ message: 'Google sign-in unavailable' });
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload.email_verified)
      return res.status(403).json({ message: 'Verify your Google email before signing in.' });
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });
    if (!user) {
      user = await User.create({
        name: name || 'Switchback Student',
        email: email.toLowerCase(),
        verified: true,
        googleId,
        avatar: picture || '',
        accountType: 'user',
      });
      await ActivityLog.create({ userId: user._id });
    } else {
      if (user.email !== email.toLowerCase() || (user.googleId && user.googleId !== googleId))
        return res.status(403).json({ message: 'Account identity mismatch' });
      if (!user.verified && process.env.ADMIN_EMAIL?.trim().toLowerCase() === user.email) {
        // A pre-existing unverified password must never inherit administrator access.
        user.passwordHash = null;
        user.sessionVersion++;
      }
      user.verified = true;
      user.googleId = googleId;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    }

    const token = signToken(user);
    return res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error('Google OAuth error:', err);
    return res.status(401).json({ message: 'Google authentication failed' });
  }
});

// POST /api/auth/demo — Create or Resume a Unique Demo ID Account
router.post('/demo', async (req, res) => {
  if (process.env.VERCEL) return res.status(403).json({ message: 'Use a verified account on this site.' });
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

    const token = signToken(user);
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
