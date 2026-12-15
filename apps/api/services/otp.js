const crypto = require('node:crypto');
const { model, check, str } = require('./workspace');
const { mailConfigured, sendCode } = require('./mail');

const TTL = 300;
const COOLDOWN = 60;
const LIMIT = 5;
const Token = model(
  'EmailToken',
  {
    slot: String,
    challenge: String,
    purpose: String,
    email: String,
    digest: String,
    expiry: Date,
    retryAt: Date,
    attempts: Number,
    name: String,
    passwordHash: String,
    version: Number,
    originalEmail: String,
    inactive: Boolean,
  },
  [
    [{ expiry: 1 }, { expireAfterSeconds: 0 }],
    [{ slot: 1 }, { unique: true, sparse: true }],
  ],
);

function address(value) {
  const email = str(value, 254).toLowerCase();
  check(/^[^\s@<>,;:]+@[^\s@<>,;:]+\.[^\s@<>,;:]+$/.test(email), 'Enter a valid email address.');
  return email;
}

function digest(challenge, code) {
  return crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update('otp:' + challenge + ':' + code)
    .digest('hex');
}

async function issue(res, purpose, email, details) {
  check(mailConfigured(), 'Email service is not configured.', 503);
  const challenge = crypto.randomUUID();
  const code = String(crypto.randomInt(1000000)).padStart(6, '0');
  const now = Date.now();
  // One active challenge per destination and purpose, even with concurrent requests.
  const slot = purpose + ':' + email;
  try {
    await Token.updateOne(
      { slot, retryAt: { $lte: new Date(now) } },
      {
        $set: {
          ...details,
          email,
          challenge,
          purpose,
          digest: digest(challenge, code),
          attempts: 0,
          expiry: new Date(now + TTL * 1000),
          retryAt: new Date(now + COOLDOWN * 1000),
        },
      },
      { upsert: true },
    );
  } catch (err) {
    if (err.code !== 11000) throw err;
    const current = await Token.findOne({ slot }).select('retryAt');
    const seconds = Math.max(1, Math.ceil((current?.retryAt - Date.now()) / 1000) || 1);
    return res
      .status(429)
      .set('Retry-After', String(seconds))
      .json({ message: 'Wait ' + seconds + ' seconds before requesting another code.', retryAfter: seconds });
  }
  if (!details.inactive) {
    try {
      await sendCode(email, purpose, code);
    } catch {
      await Token.deleteOne({ slot, challenge });
      return res.status(503).json({ message: 'Email delivery unavailable. Please try again.' });
    }
  }
  return res
    .status(202)
    .set('Cache-Control', 'no-store')
    .json({ challenge, expiresIn: TTL, resendAfter: COOLDOWN });
}

async function consume(body, purpose, user) {
  const challenge = str(body.challenge, 50);
  const code = str(body.code, 6);
  check(/^\d{6}$/.test(code), 'Enter all six digits.');
  const filter = {
    challenge,
    purpose,
    expiry: { $gt: new Date() },
    attempts: { $lt: LIMIT },
    inactive: { $ne: true },
    ...(user ? { userId: user._id, version: user.sessionVersion } : {}),
  };
  // Only the matching code consumes the record. Count failures with an atomic update.
  const hash = digest(challenge, code);
  const token = await Token.findOneAndDelete({ ...filter, digest: hash });
  if (token) return token;
  const failed = await Token.findOneAndUpdate(
    { ...filter, digest: { $ne: hash } },
    { $inc: { attempts: 1 } },
    { returnDocument: 'after' },
  );
  check(
    false,
    failed && failed.attempts < LIMIT
      ? 'Incorrect code. ' + (LIMIT - failed.attempts) + ' attempts left.'
      : 'Code expired, already used or locked. Request a new code.',
  );
}
module.exports = { Token, issue, consume, address };
