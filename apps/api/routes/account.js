const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { User, Profile, mongoose, check, str, owner } = require('../services/workspace');
const { protect } = require('../middleware/authMiddleware');
const { productive } = require('../services/activity');
const { Token, address, issue, consume } = require('../services/otp');

router.post('/auth/recovery', async (req, res) => {
  const email = address(req.body.email);
  const user = await User.findOne({ email, deleting: { $ne: true } });
  return issue(res, 'reset', email, {
    userId: user?._id || new mongoose.Types.ObjectId(),
    version: user?.sessionVersion || 0,
    inactive: !user,
  });
});
async function redeem(req, res, purpose) {
  const { password } = req.body;
  check(
    typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72,
    'Use at least eight characters and at most 72 bytes.',
  );
  const token = await consume(req.body, purpose, req.user);
  const saved = await User.findOneAndUpdate(
    {
      _id: token.userId,
      deleting: { $ne: true },
      ...(purpose === 'convert' ? { accountType: 'demo' } : { email: token.email }),
      ...versionMatch(token.version),
    },
    {
      $set: {
        verified: true,
        email: token.email,
        passwordHash: await bcrypt.hash(password, 12),
        accountType: 'user',
      },
      $unset: { demoId: 1 },
      $inc: { sessionVersion: 1 },
    },
  );
  check(saved, 'Account changed. Request a new code.', 409);
  res.json({ message: 'Sign in with the new password.' });
}
function versionMatch(version) {
  return { sessionVersion: version === 0 ? { $in: [0, null] } : version };
}
router.post('/auth/reset', (req, res) => redeem(req, res, 'reset'));
router.post('/auth/convert', protect, async (req, res) => {
  check(req.user.accountType === 'demo', 'Demo account required.', 403);
  if (req.body.challenge) return redeem(req, res, 'convert');
  const email = address(req.body.email);
  check(!(await User.exists({ email })), 'Email already in use.', 409);
  return issue(res, 'convert', email, { ...owner(req), version: req.user.sessionVersion });
});
router.post('/account/email', protect, async (req, res) => {
  const email = address(req.body.email);
  const user = await User.findById(req.user.id);
  check(
    user.accountType === 'user' && user.passwordHash,
    'Set a password with Forgot password before changing your email.',
    403,
  );
  check(
    typeof req.body.password === 'string' && (await bcrypt.compare(req.body.password, user.passwordHash)),
    'Incorrect current password.',
    403,
  );
  check(!(await User.exists({ email })), 'Email already in use.', 409);
  return issue(res, 'change', email, {
    ...owner(req),
    version: user.sessionVersion,
    originalEmail: user.email,
  });
});
router.post('/account/email/verify', protect, async (req, res) => {
  const token = await consume(req.body, 'change', req.user);
  const saved = await User.findOneAndUpdate(
    {
      ...versionMatch(token.version),
      _id: token.userId,
      email: token.originalEmail,
      deleting: { $ne: true },
    },
    { $set: { email: token.email, verified: true }, $unset: { googleId: 1 }, $inc: { sessionVersion: 1 } },
  );
  check(saved, 'Account changed. Request a new code.', 409);
  res.json({ message: 'Sign in with your new email.' });
});

router.patch('/profile', protect, async (req, res) => {
  const b = req.body;
  if (b.zone) {
    try {
      Intl.DateTimeFormat('en', { timeZone: b.zone });
    } catch {
      check(false, 'Invalid time zone');
    }
  }
  const p = await Profile.findOne(owner(req));
  check(p);
  for (const key of [
    'education',
    'interests',
    'learningStyle',
    'primaryObjective',
    'targetTimeline',
    'weeklyHours',
  ])
    if (b[key] != null) p[key] = b[key];
  if (b.skills) p.skills = b.skills.map(({ name, level }) => ({ name, level }));
  check(p.weeklyHours > 0 && p.weeklyHours <= 168, 'Invalid hours');
  if (b.name) req.user.name = str(b.name);
  req.user.zone = b.zone || req.user.zone;
  await p.save();
  await req.user.save();
  return productive(req, res, { profile: p });
});
const owned = () => Object.values(mongoose.models).filter((m) => m.schema.path('userId'));
router.get('/account/export', protect, async (req, res) => {
  const data = {
    name: req.user.name,
    email: req.user.email,
    zone: req.user.zone,
    accountType: req.user.accountType,
  };
  for (const M of owned()) if (M !== Token) data[M.modelName] = await M.find(owner(req)).lean();
  res.set('Cache-Control', 'no-store').json(data);
});
async function purge(userId) {
  const models = mongoose.models;
  if (models.ShareGrant) await models.ShareGrant.deleteMany({ mentor: String(userId) });
  if (models.StudyGroupMember && models.StudyGroup) {
    const groups = await models.StudyGroup.distinct('_id', { userId });
    await models.StudyGroupMember.deleteMany({ group: { $in: groups.map(String) } });
  }
  for (const M of owned()) await M.deleteMany({ userId });
  await User.deleteOne({ _id: userId, deleting: true });
}
router.delete('/account', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  check(
    req.body.confirm === 'DELETE' &&
      (user.demoId
        ? req.body.secret === user.demoId
        : user.passwordHash && (await bcrypt.compare(String(req.body.secret), user.passwordHash))),
    'Confirm DELETE and supply your password or demo ID. Google accounts can set a password via recovery.',
    403,
  );
  await User.updateOne({ _id: user.id }, { deleting: true });
  await purge(user._id);
  res.json({ deleted: true });
});
async function retryDeletion() {
  if (mongoose.connection.readyState === 1)
    try {
      for (const u of await User.find({ deleting: true })) await purge(u._id);
    } catch {
      console.warn('Deletion will retry');
    }
}
if (!process.env.VERCEL) setInterval(retryDeletion, 60000).unref();
router.retryDeletion = retryDeletion;
module.exports = router;
