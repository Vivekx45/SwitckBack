const { model, SkillQuiz, CareerPlan, readiness, skillId, check, Profile } = require('./workspace');
const { createHash } = require('node:crypto');
const Receipt = model('WriteReceipt', { key: String, digest: String, expiresAt: Date, status: Number }, [
  [{ userId: 1, key: 1 }, { unique: true }],
  [{ expiresAt: 1 }, { expireAfterSeconds: 0 }],
]);
async function guard(req, res) {
  const key = req.get('Idempotency-Key');
  if (!key || req.method === 'GET' || req.method === 'HEAD') return true;
  check(/^[\w-]{8,100}$/.test(key), 'Invalid operation key');
  const digest = createHash('sha256')
    .update(JSON.stringify([req.method, req.originalUrl, req.body]))
    .digest('hex');
  const query = { userId: req.user._id, key };
  try {
    await Receipt.init();
    const receipt = await Receipt.create({ ...query, digest, expiresAt: new Date(Date.now() + 86400000) });
    res.once('finish', () => {
      const action =
        res.statusCode >= 400 && res.statusCode < 500
          ? Receipt.deleteOne({ _id: receipt.id })
          : Receipt.updateOne({ _id: receipt.id }, { status: res.statusCode });
      action.catch(() => {});
    });
    return true;
  } catch (e) {
    if (e.code !== 11000) throw e;
    const old = await Receipt.findOne(query);
    res.status(409).json({
      message:
        old?.digest !== digest
          ? 'Operation key already used.'
          : old.status >= 500
            ? 'The previous operation failed. Refresh before retrying.'
            : old.status
              ? 'Already saved. Refresh to see changes.'
              : 'Operation pending. Refresh before retrying.',
    });
    return false;
  }
}
async function reconcile(req) {
  const userId = req.user._id;
  for (const q of await SkillQuiz.find({ userId, summaryPending: true }).sort({ completedAt: 1 })) {
    const id = q.id;
    for (let n = 0; n < 5; n++) {
      const plan = await CareerPlan.findOne({ userId });
      if (
        !plan ||
        plan.targetRole !== q.targetRole ||
        q.createdAt < req.user.planSince ||
        plan.appliedQuizzes.includes(id)
      )
        break;
      const radarData = plan.radarData.toObject();
      for (const item of radarData) {
        const match = Object.entries(q.results || {}).find(([tag]) => skillId(tag) === skillId(item.domain));
        if (match) item.current = Math.round(item.current * 0.6 + match[1] * 0.4);
      }
      const result = await CareerPlan.updateOne(
        {
          _id: plan.id,
          updatedAt: plan.updatedAt,
          pendingTransfer: { $exists: false },
          appliedQuizzes: { $ne: id },
        },
        {
          $set: { radarData, readinessScore: (await readiness(req)).score },
          $addToSet: { appliedQuizzes: id },
        },
      );
      if (result.modifiedCount) break;
      check(n < 4, 'Assessment sync pending', 503);
    }
    await SkillQuiz.updateOne({ _id: id, userId }, { summaryPending: false });
  }
}
async function prepare(req, res) {
  const profile = await Profile.findOne({ userId: req.user._id }).select('activeVersion');
  req.planVersion = profile?.activeVersion || 'initial';
  await reconcile(req);
  return guard(req, res);
}
module.exports = { prepare, reconcile };
