const router = require('express').Router();
const PDF = require('pdfkit');
const { protect } = require('../middleware/authMiddleware');
const { productive } = require('../services/activity');
const { model, check, str, owner, Evidence, CareerPlan, ProjectItem } = require('../services/workspace');
const Version = model('ResumeVersion', {
  title: String,
  text: String,
  template: String,
  parent: String,
  projects: [String],
  role: String,
});
const Job = model('Job', {
  title: String,
  employer: String,
  description: String,
  requirements: [String],
  deadline: Date,
  source: String,
});
const Match = model('JobMatch', { job: String, version: String, items: [Object] });
const Application = model(
  'Application',
  {
    job: String,
    version: String,
    stage: String,
    next: Date,
    history: [{ stage: String, notes: String, at: Date }],
  },
  [[{ userId: 1, job: 1 }, { unique: true }]],
);
const stages = ['Saved', 'Preparing', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
async function owned(M, req, id) {
  const item = await M.findOne({ ...owner(req), _id: id });
  check(item, 'Record unavailable', 404);
  return item;
}
router.get('/resumes/versions', protect, async (req, res) =>
  res.json({ versions: await Version.find(owner(req)).sort({ _id: -1 }) }),
);
router.post('/resumes/versions', protect, async (req, res) => {
  const { title, text, template, parent, ids = [], confirmed } = req.body;
  check(confirmed === true, 'Review and confirm your claims first');
  if (parent) await owned(Version, req, parent);
  const projects = await ProjectItem.find({
    ...owner(req),
    status: { $ne: 'recommended' },
    _id: { $in: ids },
  });
  check(projects.length === ids.length, 'Project eligibility changed');
  const version = await Version.create({
    ...owner(req),
    title: str(title),
    text: str(text, 30000),
    template: template === 'Serif' ? 'Serif' : 'Classic',
    role: (await CareerPlan.findOne(owner(req))).targetRole,
    parent,
    projects: projects.map((x) => x.id),
  });
  return productive(req, res, { version });
});
router.get('/resumes/versions/:id/pdf', protect, async (req, res) => {
  const v = await owned(Version, req, req.params.id);
  const pdf = new PDF({ size: 'A4', margin: 52 });
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename="resume.pdf"',
    'Cache-Control': 'no-store',
  });
  pdf.pipe(res);
  const serif = v.template === 'Serif';
  for (const [i, line] of v.text.split('\n').entries()) {
    const heading = i === 0 || /^#|^[A-Z ]{3,50}$/.test(line);
    pdf
      .font(heading ? (serif ? 'Times-Bold' : 'Helvetica-Bold') : serif ? 'Times-Roman' : 'Helvetica')
      .fontSize(i === 0 ? 20 : heading ? 13 : 11)
      .fillColor(heading ? '#16473a' : '#171e1b')
      .text(line.replace(/^#+\s*/, ''), { lineGap: 3, paragraphGap: 4 });
  }
  pdf.end();
});
router.get('/jobs', protect, async (req, res) => {
  const q = owner(req);
  res.json({
    jobs: await Job.find(q).sort({ _id: -1 }),
    matches: await Match.find(q).sort({ _id: -1 }),
    applications: await Application.find(q),
    stages,
  });
});
router.post('/jobs', protect, async (req, res) => {
  const { title, employer, description, deadline, source, requirements } = req.body;
  const terms = [
    ...new Set(
      str(requirements, 1500)
        .split(/[,\n]/)
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ];
  check(terms.length > 0 && terms.length <= 40, 'Confirm up to 40 skills');
  const job = await Job.create({
    ...owner(req),
    title: str(title),
    employer: str(employer),
    description: str(description, 20000),
    source,
    deadline: deadline || null,
    requirements: terms,
  });
  return productive(req, res, { job });
});
router.post('/jobs/:id/match', protect, async (req, res) => {
  const job = await owned(Job, req, req.params.id),
    version = await owned(Version, req, req.body.version);
  const evidence = await Evidence.find({ ...owner(req), score: { $gte: 80 } });
  const items = job.requirements.map((term) => {
    const name = term.replace(/^\?/, '').trim().toLowerCase();
    const words = (s) =>
      s
        .toLowerCase()
        .replace(/\.(?=\s|$)/g, '')
        .split(/[^a-z0-9+#.]+/)
        .join(' ');
    const excerpt = version.text
      .split('\n')
      .find((line) => (' ' + words(line) + ' ').includes(' ' + words(name) + ' '));
    const proof = evidence.find((x) => x.skill.toLowerCase() === name);
    return { term, preferred: term.startsWith('?'), excerpt: excerpt?.slice(0, 200), evidence: proof?.id };
  });
  const match = await Match.create({ ...owner(req), job: job.id, version: version.id, items });
  return productive(req, res, { match });
});
router.post('/applications', protect, async (req, res) => {
  const job = await owned(Job, req, req.body.job);
  const version = await owned(Version, req, req.body.version);
  const application = await Application.create({
    ...owner(req),
    job: job.id,
    version: version.id,
    stage: 'Saved',
    history: [{ stage: 'Saved', at: new Date() }],
  });
  return productive(req, res, { application });
});
router.get('/applications', protect, async (req, res) =>
  res.json({
    applications: await Application.find({
      ...owner(req),
      ...(req.query.stage ? { stage: str(req.query.stage) } : {}),
    }),
  }),
);
router.patch('/applications/:id', protect, async (req, res) => {
  const { stage, notes, next } = req.body;
  check(stages.includes(stage), 'Choose a stage');
  const application = await Application.findOneAndUpdate(
    { ...owner(req), _id: req.params.id },
    { $set: { stage, next: next || null }, $push: { history: { stage, notes, at: new Date() } } },
    { returnDocument: 'after' },
  );
  check(application, 'Missing application', 404);
  return productive(req, res, { application });
});
async function sources(req) {
  const { version, job } = req.body;
  const cv = version ? await owned(Version, req, version) : null;
  const opening = job ? await owned(Job, req, job) : null;
  return {
    resume: cv?.text.slice(0, 6000),
    job: opening?.description.slice(0, 5000),
    gaps: (await CareerPlan.findOne(owner(req)))?.skillGaps.map((g) => g.skill),
  };
}
module.exports = router;
Object.assign(module.exports, { Version, Job, Application, sources });
