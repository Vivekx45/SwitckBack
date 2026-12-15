const { ActivityLog } = require('../../../packages/database');

function dayNumber(now, zone) {
  let date;
  try {
    date = now.toLocaleDateString('sv-SE', { timeZone: zone || 'UTC' });
  } catch {
    date = now.toISOString().slice(0, 10);
  }
  return Date.parse(date) / 86400000;
}

function currentStreak(log, today) {
  return log?.activeDay >= today - 1 ? log.streakDays : 0;
}

// One atomic update per productive action, including concurrent completions.
async function productive(req, res, body) {
  const now = new Date();
  const day = dayNumber(now, req.user.zone || req.get('X-Time-Zone'));
  try {
    const { Event } = require('./workspace');
    const key = req.get('Idempotency-Key') || require('node:crypto').randomUUID();
    await Event.updateOne(
      { userId: req.user._id, key },
      { $setOnInsert: { day, action: req.originalUrl.split('?')[0] } },
      { upsert: true },
    );
    const log = await ActivityLog.findOneAndUpdate(
      { userId: req.user._id },
      [
        {
          $set: {
            streakDays: {
              $switch: {
                branches: [
                  { case: { $gte: ['$activeDay', day] }, then: '$streakDays' },
                  { case: { $eq: ['$activeDay', day - 1] }, then: { $add: ['$streakDays', 1] } },
                ],
                default: 1,
              },
            },
            activeDay: { $max: ['$activeDay', day] },
            lastActiveDate: now,
          },
        },
      ],
      { upsert: true, updatePipeline: true, returnDocument: 'after' },
    );
    body.streakDays = log.streakDays;
  } catch (error) {
    // A logging failure must not make the client repeat a completed action.
    console.error('Activity update failed', error.message);
  }
  return res.json(body);
}

module.exports = { productive, currentStreak, dayNumber };
