const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { productive } = require('../services/activity');
const { generateInitialCareerPlan } = require('../services/aiService');
const { generateLearningRoadmap } = require('../services/aiPhase2Service');
const {
  owner,
  active,
  check,
  str,
  readiness,
  Preview,
  Profile,
  CareerPlan,
  LearningRoadmap,
  RoadmapTask,
  SkillQuiz,
  ProjectItem,
  ActivityLog,
} = require('../services/workspace');
router.get('/dashboard/readiness', protect, async (req, res) => res.json(await readiness(req)));
router.get('/quiz/history', protect, async (req, res) => {
  const { role, skill, cursor } = req.query;
  const rows = await SkillQuiz.find({
    ...owner(req),
    completedAt: { $ne: null },
    ...(role && { targetRole: String(role) }),
    ...(skill && { 'questions.skillTag': String(skill) }),
    ...(cursor && { _id: { $lt: cursor } }),
  })
    .sort({ _id: -1 })
    .limit(50);
  res.json({ rows });
});
router.get('/plans/history', protect, async (req, res) => {
  const rows = await require('../services/workspace')
    .History.find(owner(req))
    .select('planVersion plan.targetRole results createdAt')
    .sort({ _id: -1 })
    .limit(20);
  res.json({ rows });
});
router.get('/plans/archive', protect, async (req, res) => {
  const archive = await Preview.find({ ...owner(req), state: 'archived' })
    .select('old.profile.activeVersion old.plan.targetRole old.map.weeks old.tasks.title createdAt')
    .sort({ _id: -1 })
    .limit(20);
  res.json({ archive });
});
const topics = (map) => map?.weeks.flatMap((w) => w.topics) || [];
async function state(req) {
  const q = owner(req);
  const [profile, plan, map, tasks, projects] = await Promise.all([
    Profile.findOne(q),
    CareerPlan.findOne(q),
    LearningRoadmap.findOne(q),
    RoadmapTask.find(q).sort({ _id: 1 }),
    ProjectItem.find(q).sort({ _id: 1 }),
  ]);
  return { profile, plan, map, tasks, projects };
}
router.post('/plans/preview', protect, async (req, res) => {
  const old = await state(req);
  const goal = str(req.body.goal);
  const profile = { ...old.profile.toObject(), careerGoal: goal };
  const plan =
    goal === old.plan.targetRole && !old.plan.isFallback
      ? old.plan.toObject()
      : await generateInitialCareerPlan(profile);
  check(!plan.isFallback, 'Career assessment unavailable', 503);
  const recent = await SkillQuiz.find({
    ...active(req),
    targetRole: plan.targetRole,
    assessed: true,
    completedAt: { $ne: null },
  })
    .sort({ _id: -1 })
    .limit(8);
  const scores = new Map();
  for (const quiz of recent)
    for (const [name, value] of Object.entries(quiz.results || {}))
      if (!scores.has(name)) scores.set(name, value);
  const focus = [...scores].filter(([, value]) => value < 80).map(([skill]) => ({ skill }));
  const map = await generateLearningRoadmap(profile, {
    ...plan,
    skillGaps: [...focus, ...(plan.skillGaps || [])],
  });
  check(!map.isFallback && map.weeks?.length, 'Roadmap unavailable', 503);
  const draft = await Preview.create({
    ...owner(req),
    base: old.plan.updatedAt,
    goal,
    plan,
    map,
    old,
    state: 'ready',
    expiresAt: new Date(Date.now() + 1800000),
  });
  res.json(draft);
});
router.post('/plans/confirm', protect, async (req, res) => {
  const q = owner(req);
  str(req.body.id);
  const draft = await Preview.findOne({ ...q, _id: req.body.id, expiresAt: { $gt: new Date() } });
  check(draft, 'Preview expired', 409);
  const { plan, map, old } = draft;
  const current = await state(req);
  check(JSON.stringify(current) === JSON.stringify(old), 'Workspace changed. Preview again.', 409);
  const ids = new Set(req.body.selected || []);
  const remaining = [...topics(old.map)];
  const transferTopic = (t) => {
    const index = remaining.findIndex((x) => x.title.trim().toLowerCase() === t.title.trim().toLowerCase());
    const source = index < 0 ? null : remaining.splice(index, 1)[0];
    return {
      _id: source?._id,
      title: t.title,
      resourceName: t.resourceName,
      resourceUrl: t.resourceUrl,
      isCompleted: Boolean(source?.isCompleted && ids.has(String(source._id))),
    };
  };
  const weeks = map.weeks.map((w) => ({
    ...w,
    topics: w.topics.map(transferTopic),
  }));
  const switching = plan.targetRole !== old.plan.targetRole;
  const data = { sample: false, targetRole: plan.targetRole, weeklyHours: old.profile.weeklyHours, weeks };
  const validated = new LearningRoadmap({ ...q, ...data });
  await validated.validate();
  data.weeks = validated.toObject().weeks;
  const patch = Object.fromEntries(
    [
      'targetRole',
      'readinessScore',
      'strengths',
      'skillGaps',
      'radarData',
      'recommendedCareers',
      'nextBestAction',
      'isFallback',
    ].map((k) => [k, plan[k]]),
  );
  await new CareerPlan({ ...q, ...patch }).validate();
  const transfer = { roadmap: data, selected: [...ids], since: switching ? new Date() : null };
  const prepared = await Preview.updateOne(
    { _id: draft.id, state: 'ready' },
    { $set: { state: 'prepared', transfer }, $unset: { expiresAt: 1 } },
  );
  check(prepared.modifiedCount, 'Preview already applied', 409);
  const locked = await CareerPlan.findOneAndUpdate(
    { ...q, updatedAt: draft.base, pendingTransfer: { $exists: false } },
    { ...patch, pendingTransfer: draft.id },
    { returnDocument: 'after' },
  );
  if (!locked) await Preview.updateOne({ _id: draft.id }, { state: 'stale', expiresAt: new Date() });
  check(locked, 'Preview already applied', 409);
  const saved = await require('../services/planTransfer').finish(req.user._id, draft.id);
  locked.pendingTransfer = undefined;
  return productive(req, res, { plan: locked, map: saved });
});
module.exports = router;
