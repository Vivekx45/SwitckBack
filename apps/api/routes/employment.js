const router = require('express').Router();
const PDF = require('pdfkit');
const { protect } = require('../middleware/authMiddleware');
const { productive } = require('../services/activity');
const { model, check, str, owner, Evidence, CareerPlan, ProjectItem } = require('../services/workspace');
const Version = model('ResumeVersion', {
  title: String,
  text: String,
  template: String,
  sections: [String],
  jobId: String,
  parent: String,
  projects: [String],
  role: String,
});
const Job = model(
  'Job',
  {
    driveId: String,
    title: String,
    employer: String,
    description: String,
    requirements: [String],
    deadline: Date,
    source: String,
    sourceDate: Date,
  },
  [
    [
      { userId: 1, driveId: 1 },
      { unique: true, partialFilterExpression: { driveId: { $type: 'string' } } },
    ],
  ],
);
const Match = model('JobMatch', { job: String, version: String, items: [Object] });
const Application = model(
  'Application',
  {
    job: String,
    version: String,
    stage: String,
    next: Date,
    history: [{ stage: String, notes: String, at: Date }],
    corrections: [{ original: Object, correctedAt: Date }],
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
  if (req.body.jobId) await owned(Job, req, req.body.jobId);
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
    sections: text.trim().split(/\r?\n\s*\r?\n/),
    jobId: req.body.jobId,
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
  const exists = require('node:fs').existsSync;
  const hindi = [
    '/usr/share/fonts/truetype/lohit-devanagari/Lohit-Devanagari.ttf',
    'C:/Windows/Fonts/nirmala.ttf',
  ].find(exists);
  const serif = v.template === 'Serif';
  for (const [i, line] of v.text.split('\n').entries()) {
    const heading = i === 0 || /^#|^[A-Z ]{3,50}$/.test(line);
    if (heading && pdf.y > pdf.page.height - 110) pdf.addPage();
    const base = serif ? 'Serif' : 'Sans';
    const font = '/usr/share/fonts/truetype/dejavu/DejaVu' + base + (heading ? '-Bold' : '') + '.ttf';
    const face = exists(font)
      ? font
      : exists('C:/Windows/Fonts/arial.ttf')
        ? 'C:/Windows/Fonts/arial.ttf'
        : heading
          ? 'Helvetica-Bold'
          : 'Helvetica';
    const pieces = line
      .replace(/^#+\s*/, '')
      .split(/(https?:\/\/[^\s<>]+|[\u0900-\u097f]+)/giu)
      .filter(Boolean);
    if (!pieces.length) {
      pdf.moveDown(0.5);
      continue;
    }
    pieces.forEach((piece, index) => {
      const url = /^https?:\/\//i.test(piece) && URL.canParse(piece) ? new URL(piece) : null;
      const link = url && !url.username && !url.password ? url.href : null;
      pdf
        .font(hindi && /^[\u0900-\u097f]/u.test(piece) ? hindi : face)
        .fontSize(i === 0 ? 20 : heading ? 13 : 11)
        .fillColor(link ? '#115b82' : heading ? '#16473a' : '#171e1b')
        .text(piece, {
          continued: index < pieces.length - 1,
          lineGap: 3,
          paragraphGap: 4,
          link,
          underline: !!link,
        });
    });
  }
  pdf.end();
});
function pack(job) {
  if (!job.sourceDate || !job.source) return [];
  return job.requirements.slice(0, 5).map((term, i) => {
    const skill = term.replace(/^\?/, '');
    return [
      'Describe a project where you used ' + skill + ' and explain a design choice.',
      'How would you diagnose a failure involving ' + skill + '?',
      'Explain a trade-off in ' + skill + ' to a nontechnical colleague.',
      'How would you test your work with ' + skill + '?',
      'What would you improve in your approach to ' + skill + '?',
    ][i];
  });
}
router.get('/jobs', protect, async (req, res) => {
  const q = owner(req);
  res.json({
    jobs: (await Job.find(q).sort({ _id: -1 })).map((j) => ({ ...j.toObject(), practice: pack(j) })),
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
  const sourceDate = req.body.sourceDate || null;
  if (sourceDate)
    check(
      /^https?:\/\/\S+$/i.test(source) && Date.parse(sourceDate) <= Date.now(),
      'Add a source URL and a publication date no later than today',
    );
  const job = await Job.create({
    sourceDate,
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
  const evidence = await Evidence.find({
    ...owner(req),
    ...require('../services/workspace').evidenceScope(req.user.planSince),
    role: version.role,
    score: { $gte: 80 },
  });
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
      ...(req.query.date
        ? { $or: [{ next: dayRange(req.query.date) }, { 'history.at': dayRange(req.query.date) }] }
        : {}),
      ...(req.query.stage ? { stage: str(req.query.stage) } : {}),
    }),
  }),
);
function dayRange(raw) {
  const date = new Date(raw);
  check(Number.isFinite(+date), 'Invalid date');
  return { $gte: date, $lt: new Date(+date + 86400000) };
}
router.patch('/applications/:id/history/:event', protect, async (req, res) => {
  const a = await owned(Application, req, req.params.id),
    event = a.history.id(req.params.event);
  check(event, 'Unknown stage', 404);
  check(
    stages.includes(req.body.stage) && Number.isFinite(Date.parse(req.body.at)),
    'Choose a stage and date',
  );
  a.corrections.push({ original: event.toObject(), correctedAt: new Date() });
  event.stage = req.body.stage;
  event.notes = String(req.body.notes || '').slice(0, 2000);
  event.at = new Date(req.body.at);
  a.stage = a.history.at(-1).stage;
  await a.save();
  return productive(req, res, { application: a });
});
router.patch('/applications/:id', protect, async (req, res) => {
  const { stage, notes, next } = req.body;
  check(stages.includes(stage), 'Choose a stage');
  const at = req.body.at ? new Date(req.body.at) : new Date();
  check(Number.isFinite(+at), 'Invalid event date');
  const application = await Application.findOneAndUpdate(
    { ...owner(req), _id: req.params.id },
    { $set: { stage, next: next || null }, $push: { history: { stage, notes, at } } },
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
    company:
      opening?.sourceDate && opening.source
        ? {
            employer: opening.employer,
            role: opening.title,
            source: opening.source,
            published: opening.sourceDate,
            requirements: opening.requirements,
            practice: pack(opening),
          }
        : undefined,
    gaps:
      req.body.includeGaps === false
        ? []
        : (await CareerPlan.findOne(owner(req)))?.skillGaps.map((g) => g.skill),
  };
}
module.exports = router;
Object.assign(module.exports, { Version, Job, Application, sources });
