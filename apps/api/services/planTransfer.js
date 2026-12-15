const {
  History,
  SkillQuiz,
  InterviewSession,
  ResumeReport,
  Snapshot,
  User,
  Preview,
  CareerPlan,
  LearningRoadmap,
  RoadmapTask,
  ProjectItem,
  Profile,
  ActivityLog,
  check,
} = require('./workspace');
const applying = new Map();

// A conditional update of CareerPlan claims a fully validated transfer. All
// remaining writes use the saved IDs and timestamps so a restart can replay them.
async function apply(userId, id) {
  const q = { userId };
  const draft = await Preview.findOne({ ...q, _id: id });
  check(draft?.transfer, 'Missing plan transfer', 503);
  const { roadmap, selected, since } = draft.transfer;
  const ids = new Set(selected);
  const planVersion = draft.old.profile.activeVersion || 'initial';
  const scope = { ...q, planVersion: planVersion === 'initial' ? { $in: ['initial', null] } : planVersion };
  const results = {};
  for (const [label, M, fields] of [
    ['quizzes', SkillQuiz, 'scorePercent completedAt results'],
    ['interviews', InterviewSession, 'overallScore createdAt'],
    ['resumes', ResumeReport, 'score createdAt'],
    ['readiness', Snapshot, 'score coverage createdAt'],
  ]) {
    results[label] = await M.find(scope).select(fields).lean();
  }
  await History.updateOne(
    { ...q, planVersion },
    {
      $setOnInsert: {
        plan: draft.old.plan,
        roadmap: draft.old.map,
        tasks: draft.old.tasks,
        projects: draft.old.projects,
        results,
      },
    },
    { upsert: true },
  );
  roadmap.planVersion = String(id);
  await Preview.updateOne({ _id: id }, { $unset: { expiresAt: 1 } });
  const saved = await LearningRoadmap.findOneAndUpdate(q, roadmap, {
    upsert: true,
    returnDocument: 'after',
    runValidators: true,
  });
  const retained = new Set(saved.weeks.flatMap((w) => w.topics.map((t) => t.id)));
  const remove = [],
    unlink = [];
  for (const task of draft.old.tasks) {
    if (since && !ids.has(String(task._id))) remove.push(task._id);
    else if (task.topicId && !retained.has(task.topicId)) unlink.push(task._id);
  }
  await RoadmapTask.deleteMany({ ...q, _id: { $in: remove } });
  await RoadmapTask.updateMany({ ...q, _id: { $in: unlink } }, { $unset: { topicId: 1 } });
  await RoadmapTask.updateMany(
    { ...q, _id: { $in: draft.old.tasks.map((t) => t._id) } },
    { planVersion: String(id) },
  );
  if (since) {
    await ProjectItem.deleteMany({
      ...q,
      status: 'recommended',
      _id: { $in: draft.old.projects.map((p) => p._id) },
    });
    await User.updateOne({ _id: userId }, { planSince: since });
    await ActivityLog.updateOne(q, { resumeScore: 0, lastInterviewScore: null, mockInterviewsCompleted: 0 });
  }
  await Profile.updateOne(q, { activeVersion: id, careerGoal: draft.goal });
  await Preview.updateOne({ _id: id }, { state: 'archived' });
  await CareerPlan.updateOne({ ...q, pendingTransfer: id }, { $unset: { pendingTransfer: 1 } });
  return saved;
}
function finish(userId, id) {
  const key = String(id);
  if (!applying.has(key))
    applying.set(
      key,
      apply(userId, id).finally(() => applying.delete(key)),
    );
  return applying.get(key);
}
async function resume(user) {
  const plan = await CareerPlan.findOne({ userId: user.id, pendingTransfer: { $exists: true } }).select(
    'pendingTransfer',
  );
  if (!plan) return;
  await finish(user._id, plan.pendingTransfer);
  user.planSince = (await User.findById(user.id)).planSince;
}
module.exports = { finish, resume };
