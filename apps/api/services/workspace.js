const db = require('../../../packages/database');
const { mongoose } = db;
const { Schema } = mongoose;
const id = Schema.Types.ObjectId;
function model(name, fields = {}, indexes = []) {
  const schema = new Schema(
    {
      userId: {
        type: id,
        required: true,
        index: !indexes.some(([key]) => Object.keys(key).length === 1 && key.userId),
      },
      ...fields,
    },
    { timestamps: true },
  );
  for (const [key, options] of indexes) schema.index(key, options);
  return mongoose.models[name] || mongoose.model(name, schema);
}
const Event = model('ActivityEvent', { day: Number, action: String, key: String }, [
  [{ userId: 1, key: 1 }, { unique: true }],
]);
const Snapshot = model('ReadinessSnapshot', {
  planVersion: String,
  score: Number,
  coverage: Number,
  parts: Object,
  sources: [String],
  role: String,
  version: Number,
});
const History = model(
  'PlanHistory',
  {
    planVersion: String,
    plan: Object,
    roadmap: Object,
    tasks: [Object],
    projects: [Object],
    results: Object,
  },
  [[{ userId: 1, planVersion: 1 }, { unique: true }]],
);
const Preview = model(
  'CareerPlanVersion',
  {
    transfer: Object,
    base: Date,
    plan: Object,
    map: Object,
    old: Object,
    state: String,
    goal: String,
    profile: Object,
    expiresAt: Date,
  },
  [[{ expiresAt: 1 }, { expireAfterSeconds: 0 }]],
);
const Evidence = model(
  'SkillEvidence',
  { role: String, source: String, kind: String, skill: String, score: Number, trace: Object, earnedAt: Date },
  [[{ userId: 1, role: 1, source: 1, kind: 1 }, { unique: true }]],
);
function check(ok, message = 'Invalid input', statusCode = 400) {
  if (!ok) throw Object.assign(new Error(message), { statusCode });
}
function str(value, max = 200) {
  check(typeof value === 'string' && value.trim() && value.length <= max);
  return value.trim();
}
const owner = (req) => ({ userId: req.user._id });
const active = (req) => ({
  ...owner(req),
  ...(req.user.planSince ? { createdAt: { $gte: req.user.planSince } } : {}),
});
const avg = (a) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
const weights = {
  skills: 25,
  projects: 25,
  interviews: 20,
  roadmap: 10,
  resume: 10,
  consistency: 5,
  communication: 5,
};
function skillId(label) {
  return String(label || '')
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}
function calculate(parts) {
  let sum = 0,
    coverage = 0;
  for (const [key, w] of Object.entries(weights))
    if (Number.isFinite(parts[key])) {
      sum += parts[key] * w;
      coverage += w;
    }
  return { score: coverage ? Math.round(sum / coverage) : null, coverage, parts, weights };
}
function evidenceScope(since) {
  return since
    ? { $or: [{ earnedAt: { $gte: since } }, { earnedAt: null, createdAt: { $gte: since } }] }
    : {};
}
async function readiness(req) {
  const q = active(req),
    u = owner(req);
  const [plan, map, quizzes, interviews, resume, events, evidence, tasks] = await Promise.all([
    db.CareerPlan.findOne(u),
    db.LearningRoadmap.findOne(u),
    db.SkillQuiz.find({ ...q, completedAt: { $ne: null }, assessed: true }).sort({ completedAt: -1 }),
    db.InterviewSession.find({ ...q, status: 'completed', assessed: true }),
    db.ResumeReport.findOne({ ...q, assessed: true }).sort({ createdAt: -1 }),
    Event.find({ ...u, createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } }),
    Evidence.find({ ...u, ...evidenceScope(req.user.planSince) }),
    db.RoadmapTask.find({
      ...u,
      scheduledDate: { $gte: new Date(Date.now() - 7 * 86400000), $lte: new Date() },
    }),
  ]);
  const role = plan?.targetRole;
  const topics = map?.targetRole === role && !map?.sample ? map.weeks.flatMap((w) => w.topics) : [];
  const attempts = quizzes.filter((x) => x.targetRole === role);
  const skillScores = new Map();
  for (const quiz of attempts)
    for (const [key, score] of Object.entries(quiz.results || {}))
      if (!skillScores.has(skillId(key))) skillScores.set(skillId(key), score);
  const reviewed = (kind) => evidence.filter((x) => x.role === role && x.kind === kind).map((x) => x.score);
  const rounds = interviews.filter((x) => x.targetRole === role);
  const zone = req.user.zone || req.get('X-Time-Zone');
  const { dayNumber } = require('./activity');
  const days = new Set(tasks.map((t) => dayNumber(t.scheduledDate, zone))).size;
  const result = calculate({
    skills: avg([...skillScores.values(), ...reviewed('code')]),
    projects: avg(reviewed('project')),
    interviews: avg(
      rounds
        .filter((x) => x.interviewType !== 'Behavioral' && !evidence.some((e) => e.trace?.sessionId === x.id))
        .map((x) => x.overallScore)
        .filter(Number.isFinite),
    ),
    communication: avg(rounds.map((x) => x.communicationScore).filter(Number.isFinite)),
    roadmap: avg(topics.map((x) => (x.isCompleted ? 100 : 0))),
    resume: resume?.score ?? null,
    consistency: days
      ? Math.min(100, Math.round((new Set(events.map((e) => e.day)).size * 100) / days))
      : null,
  });
  const [last, prior] = await Snapshot.find({ ...q, role })
    .sort({ _id: -1 })
    .limit(2);
  const sources = [...attempts, ...rounds, ...evidence, ...events, ...tasks, map, resume]
    .filter(Boolean)
    .map((x) => x.id)
    .sort();
  if (
    !last ||
    last.planVersion !== req.planVersion ||
    JSON.stringify(last.parts) !== JSON.stringify(result.parts) ||
    String(last.sources) !== String(sources)
  )
    await Snapshot.create({ ...u, planVersion: req.planVersion, ...result, sources, role, version: 1 });
  const baseline = last?.score === result.score ? prior : last;
  const differences = Object.keys(weights)
    .map((key) => ({ key, was: baseline?.parts?.[key] ?? null, now: result.parts[key] }))
    .filter((d) => d.was !== d.now);
  const contributions = Object.fromEntries(
    Object.keys(weights).map((k) => [
      k,
      result.parts[k] == null
        ? null
        : Math.round(((result.parts[k] * weights[k]) / result.coverage) * 10) / 10,
    ]),
  );
  return {
    ...result,
    role,
    provisional: result.coverage < 100,
    milestoneEligible:
      result.score != null &&
      result.coverage >= Math.min(100, Math.max(1, Number(process.env.MIN_EVIDENCE_COVERAGE) || 60)),
    contributions,
    differences,
    previous: baseline?.score ?? null,
  };
}
module.exports = {
  ...db,
  model,
  Event,
  Snapshot,
  Preview,
  History,
  Evidence,
  evidenceScope,
  check,
  str,
  owner,
  active,
  avg,
  calculate,
  skillId,
  readiness,
};
