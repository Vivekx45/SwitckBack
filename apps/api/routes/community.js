const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  owner,
  model,
  check,
  str,
  User,
  Profile,
  ProjectItem,
  Event,
  SkillQuiz,
  InterviewSession,
} = require('../services/workspace');
const { Job } = require('./employment');
const Org = model('Organization', { name: String });
const Member = model('Membership', { org: String, role: String }, [
  [{ userId: 1, org: 1 }, { unique: true }],
]);
const Share = model('ShareGrant', {
  org: String,
  mentor: String,
  snapshot: Object,
  expiry: Date,
  revoked: Boolean,
  feedback: String,
});
const Group = model('StudyGroup', { title: String, blocked: Boolean });
const Join = model('StudyGroupMember', { group: String, muted: Boolean, milestone: String }, [
  [{ userId: 1, group: 1 }, { unique: true }],
]);
const Flag = model('ModerationReport', { group: String, reason: String, resolved: Boolean });
const Audit = model('AuditEvent', { action: String, target: String });
const Drive = model('PlacementDrive', {
  org: String,
  title: String,
  employer: String,
  skills: [String],
  deadline: Date,
  source: String,
});
const Opt = model('DriveConsent', { drive: String, org: String, job: String }, [
  [{ userId: 1, drive: 1 }, { unique: true }],
]);
const Badge = model('Achievement', { title: String }, [[{ userId: 1, title: 1 }, { unique: true }]]);
function admin(req) {
  if (req.user.accountType !== 'user') return false;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (email) return req.user.verified === true && req.user.email === email;
  return Boolean(process.env.ADMIN_USER_ID && req.user.id === process.env.ADMIN_USER_ID);
}
async function access(req, org, role) {
  check(
    (await Member.exists({ ...owner(req), org: str(org), ...(role && { role }) })) &&
      (await Org.exists({ _id: org })),
    'Membership required',
    403,
  );
}
async function audit(req, target) {
  await Audit.create({ ...owner(req), action: req.method + ' ' + req.route.path, target });
}
router.get('/community', protect, async (req, res) => {
  const q = owner(req);
  const memberships = await Member.find(q);
  const orgs = await Org.find({ _id: { $in: memberships.map((m) => m.org) } });
  const ids = orgs.map((o) => o.id);
  const mentors = await Member.find({ org: { $in: ids }, role: 'mentor' });
  const groups = await Group.find({ blocked: { $ne: true } }).select('title');
  const joined = await Join.find(q);
  const badges = [];
  if (await SkillQuiz.exists({ ...q, assessed: true, completedAt: { $ne: null } }))
    badges.push('First assessment');
  if (await InterviewSession.exists({ ...q, assessed: true, status: 'completed' }))
    badges.push('Interview practice');
  if ((await Event.distinct('day', q)).length >= 7) badges.push('Seven productive days');
  for (const title of badges)
    await Badge.updateOne({ ...q, title }, { $setOnInsert: { title } }, { upsert: true });
  const profile = await Profile.findOne(q);
  const drives = await Drive.find({ org: { $in: ids } });
  res.json({
    admin: admin(req),
    id: req.user.id,
    orgs,
    memberships,
    groups,
    joined,
    badges,
    milestones: await Join.find({
      group: {
        $in: joined.filter((j) => !j.muted && groups.some((g) => g.id === j.group)).map((j) => j.group),
      },
      milestone: { $ne: '' },
    }).select('group milestone'),
    mentors: await Promise.all(
      mentors.map(async (m) => ({ org: m.org, id: m.userId, title: (await User.findById(m.userId))?.name })),
    ),
    shares: await Share.find(q),
    consents: await Opt.find(q),
    drives: drives.map((d) => ({
      ...d.toObject(),
      missing: d.skills.filter((s) => !profile?.skills.some((x) => x.name.toLowerCase() === s.toLowerCase())),
    })),
  });
});
router.post('/groups', protect, async (req, res) => {
  const group = await Group.create({ ...owner(req), title: str(req.body.title, 80) });
  await Join.create({ ...owner(req), group: group.id });
  res.json({ group });
});
router.post('/groups/:id/:action', protect, async (req, res) => {
  const group = req.params.id,
    action = req.params.action,
    q = { ...owner(req), group };
  if (action === 'leave') await Join.deleteOne(q);
  else {
    check(await Group.exists({ _id: group, blocked: { $ne: true } }), 'Unavailable', 404);
    if (action === 'join') await Join.updateOne(q, { $setOnInsert: { muted: false } }, { upsert: true });
    else if (action === 'report') await Flag.create({ ...q, reason: str(req.body.reason) });
    else if (action === 'mute') await Join.updateOne(q, { muted: !!req.body.muted });
    else if (action === 'share') {
      check(await Badge.exists({ ...owner(req), title: str(req.body.title) }));
      await Join.updateOne(q, { milestone: req.body.title });
    } else check(false);
  }
  res.json({ ok: true });
});
router.post('/shares', protect, async (req, res) => {
  const { org, project, mentor } = req.body;
  await access(req, org);
  check(await Member.exists({ org, role: 'mentor', userId: str(mentor) }), 'Choose an authorized mentor');
  const p = await ProjectItem.findOne({ ...owner(req), _id: project, status: { $ne: 'recommended' } }).select(
    'title description techStack status githubUrl -_id',
  );
  check(p, 'Choose an eligible project');
  const share = await Share.create({
    ...owner(req),
    org,
    mentor,
    snapshot: p.toObject(),
    expiry: new Date(Date.now() + 7 * 86400000),
  });
  res.json({ share });
});
router.delete('/shares/:id', protect, async (req, res) => {
  await Share.updateOne({ ...owner(req), _id: req.params.id }, { revoked: true });
  res.json({ ok: true });
});
async function permitted(req) {
  const orgs = await Member.distinct('org', { ...owner(req), role: 'mentor' });
  const grants = await Share.find({
    mentor: req.user.id,
    org: { $in: orgs },
    revoked: { $ne: true },
    expiry: { $gt: new Date() },
  });
  const valid = [];
  for (const grant of grants)
    if (
      (await Member.exists({ userId: grant.userId, org: grant.org })) &&
      (await Org.exists({ _id: grant.org }))
    )
      valid.push(grant);
  return valid;
}
router.get('/mentor/reviews', protect, async (req, res) =>
  res.set('Cache-Control', 'no-store').json({ reviews: await permitted(req) }),
);
router.post('/mentor/reviews/:id/feedback', protect, async (req, res) => {
  const grant = (await permitted(req)).find((x) => x.id === req.params.id);
  check(grant, 'Access expired', 403);
  await Share.updateOne(
    { _id: grant.id, revoked: { $ne: true }, expiry: { $gt: new Date() } },
    { feedback: str(req.body.feedback, 2000) },
  );
  res.json({ ok: true });
});
router.post('/organizations/:id/drives', protect, async (req, res) => {
  const org = req.params.id;
  await access(req, org, 'officer');
  const { title, employer, skills, deadline, source } = req.body;
  check(Date.parse(deadline) > Date.now(), 'Choose a future deadline');
  const drive = await Drive.create({
    ...owner(req),
    org,
    title: str(title),
    employer: str(employer),
    skills: str(skills, 500)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    source: str(source, 500),
    deadline,
  });
  await audit(req, drive.id);
  res.json({ drive });
});
router.post('/drives/:id/consent', protect, async (req, res) => {
  const q = { ...owner(req), drive: req.params.id };
  if (!req.body.consent) {
    await Opt.deleteOne(q);
    return res.json({ ok: true });
  }
  const d = await Drive.findById(req.params.id);
  check(d && d.deadline > new Date(), 'Drive closed');
  await access(req, d.org);
  check(!(await Opt.exists(q)), 'Already participating', 409);
  const job = await Job.create({
    ...owner(req),
    title: d.title,
    employer: d.employer,
    description: d.skills.join(', '),
    requirements: d.skills,
    deadline: d.deadline,
    source: d.source,
  });
  await Opt.create({ ...q, org: d.org, job: job.id });
  res.json({ job });
});
router.get('/organizations/:id/reports', protect, async (req, res) => {
  const org = req.params.id;
  await access(req, org, 'officer');
  const members = await Member.distinct('userId', { org });
  const people = await Opt.distinct('userId', { org, userId: { $in: members } });
  const summary = {};
  if (people.length >= 5) {
    const profiles = await Profile.find({ userId: { $in: people } });
    const skills = await Drive.distinct('skills', { org });
    summary.participants = people.length;
    summary.needs = skills.filter(
      (s) =>
        profiles.filter((p) => !p.skills.some((x) => x.name.toLowerCase() === s.toLowerCase())).length >= 5,
    );
  }
  res.json(summary);
});
router.get('/admin/usage', protect, async (req, res) => {
  check(admin(req), 'Restricted', 403);
  const activity = await Event.aggregate([
    { $project: { action: { $arrayElemAt: [{ $split: ['$action', '/'] }, 2] } } },
    { $group: { _id: '$action', count: { $sum: 1 } } },
  ]);
  res.json({
    usage: require('../services/assessment').usage,
    services: {
      assessment: Boolean(process.env.GEMINI_API_KEY),
      runner: Boolean(process.env.RUNNER_URL || process.env.RUNNER_SOCKET),
      email: require('../services/mail').mailConfigured(),
    },
    orgs: await Org.find(),
    members: await Member.find(),
    flags: await Flag.find({ resolved: { $ne: true } }),
    activity,
    audit: await Audit.find().sort({ _id: -1 }).limit(20),
  });
});
router.post('/admin/manage', protect, async (req, res) => {
  check(admin(req), 'Restricted', 403);
  const { org, userId, role, name, flag, block } = req.body;
  if (name) await Org.create({ ...owner(req), name: str(name) });
  else if (flag) {
    const report = await Flag.findById(flag);
    check(report);
    if (block) await Group.updateOne({ _id: report.group }, { blocked: true });
    report.resolved = true;
    await report.save();
  } else {
    check(
      (await Org.exists({ _id: str(org) })) && (await User.exists({ _id: str(userId) })),
      'Unknown account or organization',
    );
    if (role === 'remove') {
      await Member.deleteOne({ org, userId });
      await Share.updateMany({ org, $or: [{ userId }, { mentor: userId }] }, { revoked: true });
      await Opt.deleteMany({ userId, org });
    } else {
      check(['student', 'mentor', 'officer'].includes(role));
      await Member.updateOne({ userId, org }, { role }, { upsert: true });
    }
  }
  await audit(req, flag || userId || name);
  res.json({ ok: true });
});
module.exports = router;
