const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { productive, dayNumber } = require('../services/activity');
const {
  check,
  str,
  active,
  owner,
  model,
  Event,
  Snapshot,
  SkillQuiz,
  InterviewSession,
  ResumeReport,
  RoadmapTask,
  CareerPlan,
  Evidence,
} = require('../services/workspace');
const { Reminder, sync } = require('../services/reminders');
router.get('/reminders', protect, async (req, res) => {
  await sync(req.user.id);
  const rows = await Reminder.find({
    ...owner(req),
    dismissed: { $ne: true },
    due: { $lte: new Date() },
  }).sort({ due: 1 });
  res.json({ rows });
});
router.patch('/reminders/:id', protect, async (req, res) => {
  const result = await Reminder.updateOne({ ...owner(req), _id: req.params.id }, { dismissed: true });
  check(result.matchedCount, 'Reminder unavailable', 404);
  res.json({ ok: true });
});
const Memory = model('MentorMemory', { text: String, scope: String, expires: Date, source: String }, [
  [{ userId: 1 }, { unique: true }],
  [{ expires: 1 }, { expireAfterSeconds: 0 }],
]);
const Decision = model('LearningSuggestion', { key: String, status: String }, [
  [{ userId: 1, key: 1 }, { unique: true }],
]);
const Report = model(
  'PlanWeeklyReport',
  { planVersion: String, week: Number, role: String, summary: Object },
  [[{ userId: 1, week: 1, role: 1, planVersion: 1 }, { unique: true }]],
);
const day = 86400000;
async function context(req) {
  const q = active(req);
  const [memory, quizzes, rounds, projects, report, snapshot] = await Promise.all([
    Memory.findOne({ ...owner(req), $or: [{ expires: null }, { expires: { $gt: new Date() } }] }),
    SkillQuiz.find({ ...q, assessed: true, completedAt: { $ne: null } })
      .select('results')
      .sort({ _id: -1 })
      .limit(5),
    InterviewSession.find({ ...q, status: 'completed', assessed: true })
      .select('finalSummary overallScore')
      .sort({ _id: -1 })
      .limit(2),
    Evidence.find(q).select('kind skill score').limit(10),
    ResumeReport.findOne({ ...q, assessed: true })
      .sort({ _id: -1 })
      .select('missingKeywords score'),
    Snapshot.findOne(q).sort({ _id: -1 }).select('parts score coverage'),
  ]);
  const allowed = !memory?.scope || memory.scope === (await CareerPlan.findOne(owner(req)))?.targetRole;
  return {
    memory: allowed ? memory?.text : undefined,
    expires: allowed ? memory?.expires : undefined,
    scope: allowed ? memory?.scope : undefined,
    quizzes,
    rounds,
    projects,
    report,
    snapshot,
  };
}
router.get('/mentor/memory', protect, async (req, res) => res.json(await context(req)));
router.put('/mentor/memory', protect, async (req, res) => {
  const scope = req.body.scope === 'role' ? (await CareerPlan.findOne(owner(req))).targetRole : null;
  const expires = req.body.days
    ? new Date(Date.now() + Math.min(365, Math.max(1, Number(req.body.days))) * day)
    : null;
  await Memory.updateOne(
    owner(req),
    { text: str(req.body.text, 1000), scope, expires, source: 'student' },
    { upsert: true },
  );
  res.json({ saved: true });
});
router.delete('/mentor/memory', protect, async (req, res) => {
  await Memory.deleteMany(owner(req));
  res.json({ deleted: true });
});
router.put('/dashboard/tasks/:id', protect, async (req, res) => {
  check(
    !req.body.planVersion || req.body.planVersion === req.planVersion,
    'Plan changed. Refresh the planner.',
    409,
  );
  const { title, category, priority, minutes, scheduledDate, remindAt } = req.body;
  check(+minutes > 0 && +minutes <= 1440, 'Enter 1 to 1440 minutes');
  const task = await RoadmapTask.findOneAndUpdate(
    { ...owner(req), _id: req.params.id },
    { title: str(title), pinned: req.body.pinned, category, priority, minutes, scheduledDate, remindAt },
    { runValidators: true, returnDocument: 'after' },
  );
  check(task, 'Missing task', 404);
  return productive(req, res, { task });
});
router.get('/dashboard/tasks', protect, async (req, res) => {
  const { from, to } = req.query;
  check(new Date(to) - new Date(from) <= 93 * day);
  res.json({
    tasks: await RoadmapTask.find({
      ...owner(req),
      scheduledDate: { $gte: new Date(from), $lt: new Date(to) },
    }),
  });
});
router.patch('/learning/suggestions/:key', protect, async (req, res) => {
  check(req.body.planVersion === req.planVersion, 'Refresh suggestions after changing plans', 409);
  check(['dismissed', 'scheduled'].includes(req.body.status));
  await Decision.updateOne(
    { ...owner(req), key: req.planVersion + ':' + str(req.params.key, 500) },
    { status: req.body.status },
    { upsert: true },
  );
  res.json({ ok: true });
});
router.get('/reports/history', protect, async (req, res) =>
  res.json({ weeks: await Report.find(owner(req)).sort({ week: -1, updatedAt: -1 }).limit(52) }),
);
router.get(['/learning/suggestions', '/reports/weekly', '/analytics/trends'], protect, async (req, res) => {
  const q = active(req),
    u = owner(req);
  const today = dayNumber(new Date(), req.user.zone || req.get('X-Time-Zone')),
    week = today - ((today + 3) % 7);
  const role = (await CareerPlan.findOne(u))?.targetRole;
  const [events, snapshots, attempts, decisions, rounds, reports, tasks] = await Promise.all([
    Event.find({ ...q, day: { $gte: week, $lt: week + 7 } }),
    Snapshot.find({ ...q, role })
      .sort({ _id: -1 })
      .limit(30),
    SkillQuiz.find({ ...q, targetRole: role, assessed: true, completedAt: { $ne: null } })
      .sort({ _id: -1 })
      .limit(100),
    Decision.find(u)
      .lean()
      .then((rows) =>
        rows
          .filter((d) => d.key.startsWith(req.planVersion + ':'))
          .map((d) => ({ ...d, key: d.key.slice(req.planVersion.length + 1) })),
      ),
    InterviewSession.find({ ...q, assessed: true, status: 'completed' })
      .sort({ createdAt: 1 })
      .select('overallScore createdAt'),
    ResumeReport.find({ ...q, assessed: true })
      .sort({ createdAt: 1 })
      .select('score createdAt'),
    RoadmapTask.find(u),
  ]);
  const bySkill = new Map();
  for (const a of attempts)
    for (const [skill, score] of Object.entries(a.results || {})) {
      if (!bySkill.has(skill)) bySkill.set(skill, []);
      bySkill.get(skill).push({ score, date: a.completedAt, id: a.id });
    }
  const suggestions = [];
  for (const [skill, rows] of bySkill) {
    const last = rows[0],
      firstMiss = rows.findIndex((x) => x.score < 80);
    const interval = [1, 3, 7, 14][Math.min(3, firstMiss === -1 ? rows.length : firstMiss)];
    const key = last.id + '-' + Buffer.from(skill).toString('hex');
    if (!decisions.some((d) => d.key === key))
      suggestions.push({
        key,
        skill,
        rows,
        due: new Date(+last.date + interval * day),
        title: 'Review ' + skill,
      });
  }
  const round = rounds.at(-1),
    report = reports.at(-1);
  for (const [origin, score, title] of [
    [round, round?.overallScore, 'Rehearse your most recent interview'],
    [report, report?.score, 'Review resume feedback'],
  ]) {
    if (!origin || score >= 80 || decisions.some((d) => d.key === origin.id)) continue;
    suggestions.push({ key: origin.id, title, rows: [{ score }], due: new Date(+origin.createdAt + day) });
  }
  const scheduled = tasks.filter(
    (t) => dayNumber(t.scheduledDate, req.user.zone || req.get('X-Time-Zone')) === today,
  );
  const weekScores = snapshots.filter(
    (s) => dayNumber(s.createdAt, req.user.zone || req.get('X-Time-Zone')) >= week,
  );
  const latest = weekScores[0]?.score,
    earliest = weekScores.at(-1)?.score;
  for (const item of suggestions) {
    item.planVersion = req.planVersion;
    item.minutes = 30;
    item.reason = item.skill
      ? 'Latest ' + item.skill + ' result · ' + item.rows[0].score + '%'
      : 'Recent score below 80%';
    item.expiresAt = new Date(+item.due + 30 * day);
  }
  suggestions.sort((a, b) => a.due - b.due);
  const filtered = suggestions.filter(
    (s) => s.expiresAt > new Date() && !tasks.some((t) => !t.isCompleted && t.title === s.title),
  );
  const summary = {
    completed: tasks.filter(
      (t) => t.isCompleted && dayNumber(t.updatedAt, req.user.zone || req.get('X-Time-Zone')) >= week,
    ).length,
    delta: earliest != null && latest != null ? latest - earliest : null,
    weaknesses: [...bySkill].filter(([, rows]) => rows[0].score < 80).map(([name]) => name),
    today: scheduled.filter((t) => !t.isCompleted).map((t) => ({ title: t.title, minutes: t.minutes || 30 })),
    days: new Set(events.map((e) => e.day)).size,
    actions: events.length,
    reviews: filtered.slice(0, 3).map((x) => x.title),
  };
  if (!require('../services/rollout').disabled(7) && !require('../services/rollout').disabled(2))
    await Report.updateOne({ ...u, week, role, planVersion: req.planVersion }, { summary }, { upsert: true });
  res.json({ summary, suggestions: filtered, snapshots, rounds, reports, skills: [...bySkill] });
});
module.exports = router;
module.exports.context = context;
