// Run with TEST_MONGO_PORT pointing to a disposable local MongoDB instance.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { randomUUID } = require('node:crypto');
const db = require('../../../packages/database');
const { dayNumber, currentStreak } = require('../services/activity');
const gemini = require('../config/gemini');
let reply, token, server, userId;
delete process.env.GEMINI_API_KEY;
const offline = gemini.callGeminiJSON;
gemini.callGeminiJSON = async (...args) => (reply ? reply(args[0]) : offline(...args));
process.env.JWT_SECRET = randomUUID();

async function request(path, body, method, key) {
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: {
      Authorization: 'Bearer ' + token,
      ...(key && { 'Idempotency-Key': key }),
      'Content-Type': 'application/json',
      'X-Time-Zone': 'Asia/Kolkata',
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}

before(async () => {
  delete process.env.SMTP_USER;
  delete process.env.SMTP_APP_PASSWORD;
  delete process.env.ADMIN_USER_ID;
  delete process.env.ADMIN_EMAIL;
  const port = Number(process.env.TEST_MONGO_PORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Set TEST_MONGO_PORT');
  await db.mongoose.connect('mongodb://127.0.0.1:' + port + '/regression_' + randomUUID());
  const app = express();
  app.use(express.json());
  app.use(require('../services/rollout').pause);
  for (const route of [
    'auth',
    'onboarding',
    'dashboard',
    'quiz',
    'interview',
    'resume',
    'roadmap',
    'project',
  ]) {
    app.use('/' + route, require('../routes/' + route + 'Routes'));
  }
  app.use(require('../routes/account'), require('../routes/learning'));
  app.use(require('../routes/planner'));
  app.use(require('../routes/practice'));
  app.use(require('../routes/employment'));
  app.use(require('../routes/community'));
  app.use(require('../middleware/errorMiddleware').errorHandler);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const login = await request('auth/demo', { demoId: 'regression' });
  token = login.token;
  userId = login.user.id;
});
after(async () => {
  server?.close();
  if (db.mongoose.connection.name?.startsWith('regression_')) await db.mongoose.connection.dropDatabase();
  await db.mongoose.disconnect();
});

test('failed plan generation leaves onboarding retryable', async () => {
  reply = () => {
    throw Error('simulated failure');
  };
  assert.equal((await request('onboarding/complete', {})).status, 500);
  assert.equal((await db.User.findById(userId)).onboardingCompleted, false);
});

test('offline onboarding saves no sample assessment and can retry', async () => {
  reply = null;
  const saved = await request('onboarding/complete', { careerGoal: 'Backend' });
  assert.equal(saved.status, 200);
  assert.equal(saved.careerPlan.readinessScore, null);
  assert.equal(saved.streakDays, 1);
  assert.equal((await request('dashboard/select-role', { targetRole: 'Frontend' })).status, 503);
  assert.equal((await db.Profile.findOne({ userId })).careerGoal, 'Backend');
  reply = () => ({
    targetRole: 'Backend',
    readinessScore: 50,
    radarData: [
      { domain: 'SQL', current: 40, benchmark: 80 },
      { domain: 'Git', current: 60, benchmark: 80 },
    ],
  });
  assert.equal((await request('dashboard/select-role', { targetRole: 'Backend' })).status, 200);
});

test('fallback assessments do not write scores or sessions', async () => {
  reply = null;
  for (const route of ['quiz/generate', 'interview/start', 'resume/analyze']) {
    assert.equal((await request(route, { rawText: 'x'.repeat(40) })).status, 503);
  }
  for (const Model of [db.SkillQuiz, db.InterviewSession, db.ResumeReport]) {
    assert.equal(await Model.countDocuments(), 0);
  }
});

test('invalid answers, concurrent submissions and unrelated radar domains', async () => {
  reply = () => ({
    questions: Array(5).fill({
      question: 'SQL?',
      options: ['a', 'b', 'c', 'd'],
      correctIndex: 0,
      skillTag: 'SQL',
    }),
  });
  const { quizId } = await request('quiz/generate', {});
  assert.equal((await request('quiz/submit', { quizId, answers: [] })).status, 400);
  const submit = () => request('quiz/submit', { quizId, answers: Array(5).fill(0) });
  const results = await Promise.all([submit(), submit()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const plan = await db.CareerPlan.findOne({ userId });
  assert.equal(plan.readinessScore, 100);
  assert.deepEqual([...plan.radarData.map((row) => row.current)], [64, 60]);
});

test('quiz summary retry applies once and duplicate task writes are blocked', async () => {
  await db.SkillQuiz.updateOne({ userId }, { summaryPending: true });
  const key = randomUUID();
  const create = () => request('dashboard/tasks', { title: 'Replay' }, 'POST', key);
  assert.equal((await create()).status, 201);
  assert.equal((await create()).status, 409);
  assert.equal(await db.RoadmapTask.countDocuments({ userId, title: 'Replay' }), 1);
  assert.equal((await db.CareerPlan.findOne({ userId })).radarData[0].current, 64);
  assert.equal(await db.SkillQuiz.countDocuments({ userId, summaryPending: true }), 0);
});
test('streak respects local midnight, consecutive days, repeated actions and gaps', async () => {
  const midnight = new Date('2026-01-01T18:30:00Z');
  assert.equal(dayNumber(midnight, 'Asia/Kolkata'), dayNumber(midnight, 'UTC') + 1);
  const today = dayNumber(new Date(), 'Asia/Kolkata');
  await db.ActivityLog.updateOne({ userId }, { activeDay: today - 1, streakDays: 4 });
  for (let i = 0; i < 2; i++)
    assert.equal((await request('dashboard/tasks', { title: 'Practice' })).streakDays, 5);
  assert.equal(currentStreak({ activeDay: today - 2, streakDays: 4 }, today), 0);
  await db.ActivityLog.updateOne({ userId }, { activeDay: today - 2 });
  assert.equal((await request('dashboard')).activityLog.streakDays, 0);
  assert.equal((await request('dashboard/tasks', { title: 'Review' })).streakDays, 1);
});

test('interview outage preserves the current question and score', async () => {
  reply = () => ({ firstQuestion: 'Explain SQL' });
  const { session } = await request('interview/start', {});
  reply = null;
  assert.equal(
    (await request('interview/respond', { sessionId: session._id, answer: 'Example' })).status,
    503,
  );
  const saved = await db.InterviewSession.findById(session._id);
  assert.equal(saved.messages.length, 1);
  assert.equal(saved.overallScore, null);
});

test('recommendation refresh keeps previous work during an outage', async () => {
  const old = await db.ProjectItem.create({ userId, title: 'Previous' });
  reply = null;
  assert.equal((await request('project/generate', {})).status, 503);
  assert.ok(await db.ProjectItem.exists({ _id: old._id }));
});

test('draft includes only selected eligible work owned by the student', async () => {
  const projects = await db.ProjectItem.create([
    { userId, title: 'SelectedApp', status: 'in_progress' },
    { userId, title: 'IdeaOnly' },
    { userId, title: 'UnselectedApp', status: 'completed' },
    { userId: new db.mongoose.Types.ObjectId(), title: 'OtherAccount', status: 'completed' },
  ]);
  let prompt;
  reply = (input) => {
    prompt = input;
    return { generatedDraft: 'draft' };
  };
  await request('resume/generate-draft', { projectIds: [0, 1, 3].map((i) => projects[i].id) });
  assert.match(prompt, /SelectedApp/);
  reply = () => ({ generatedDraft: 'Increased sales by 92%' });
  assert.equal((await request('resume/generate-draft', { projectIds: [] })).status, 422);
  assert.doesNotMatch(prompt, /IdeaOnly|UnselectedApp|OtherAccount/);
});

test('offline regeneration preserves progress and successful regeneration retains completed topics', async () => {
  await db.LearningRoadmap.create({
    userId,
    targetRole: 'Backend',
    weeks: [
      {
        weekLabel: '1',
        focus: 'Core',
        topics: [
          { title: 'SQL', isCompleted: true },
          { title: 'Git', isCompleted: true },
        ],
      },
    ],
  });
  reply = null;
  assert.equal((await request('roadmap/generate', {})).status, 503);
  reply = () => ({
    weeks: [{ weekLabel: '2', focus: 'Core', topics: [{ title: 'sql' }, { title: 'HTTP' }] }],
  });
  const result = await request('roadmap/generate', {});
  assert.deepEqual(
    result.roadmap.weeks.flatMap((w) => w.topics.filter((t) => t.isCompleted).map((t) => t.title)),
    ['sql', 'Git'],
  );
});

test('weighted readiness, ownership and single plan confirmation', async () => {
  const { calculate } = require('../services/workspace');
  assert.equal(calculate({ skills: 80, projects: 60 }).score, 70);
  assert.equal(calculate({ skills: 0 }).score, 0);
  assert.equal(calculate({}).score, null);
  const progress = await request('dashboard/readiness');
  assert.equal(progress.parts.skills, 100);
  assert.equal((await request('quiz/history')).rows.length, 1);
  reply = () => ({ weeks: [{ weekLabel: '1', focus: 'Data', topics: [{ title: 'sql' }] }] });
  const draft = await request('plans/preview', { goal: 'Backend' });
  const body = { id: draft._id, selected: [draft.old.map.weeks[0].topics[0]._id] };
  const result = await request('plans/confirm', body);
  assert.equal(result.status, 200);
  assert.equal(result.map.weeks[0].topics[0].isCompleted, true);
  assert.equal((await request('plans/confirm', body)).status, 409);
  assert.equal(
    (await request('account/export')).ProjectItem.some((p) => p.title === 'OtherAccount'),
    false,
  );
});

test('a plan transfer resumes after an interrupted roadmap write', async (t) => {
  reply = () => ({ weeks: [{ weekLabel: '2', focus: 'Recovery', topics: [{ title: 'SQL' }] }] });
  const draft = await request('plans/preview', { goal: 'Backend' });
  const original = db.LearningRoadmap.findOneAndUpdate.bind(db.LearningRoadmap);
  const write = t.mock.method(db.LearningRoadmap, 'findOneAndUpdate', original);
  write.mock.mockImplementationOnce(() => {
    throw Error('Simulated interruption');
  });
  const topic = draft.old.map.weeks[0].topics[0];
  assert.equal((await request('plans/confirm', { id: draft._id, selected: [topic._id] })).status, 500);
  assert.equal((await request('dashboard')).profile.activeVersion, draft._id);
  assert.equal((await request('plans/history')).rows.length, 2);
  const restored = (await request('roadmap')).roadmap.weeks[0].topics[0];
  assert.equal(restored._id, topic._id);
  assert.equal(restored.isCompleted, true);
  assert.equal((await db.CareerPlan.findOne({ userId })).pendingTransfer, undefined);
});
test('planner suggests reviews without scheduling and reports evidence', async () => {
  const before = await db.RoadmapTask.countDocuments();
  const data = await request('reports/weekly');
  assert.equal(data.suggestions[0].skill, 'SQL');
  assert.equal(await db.RoadmapTask.countDocuments(), before);
  assert.ok(data.summary.days >= 1);
  assert.ok((await request('mentor/memory')).quizzes.length);
});

test('planner pins tasks, stores version history and refuses stale suggestions', async () => {
  const { task } = await request('dashboard/tasks', { title: 'Fixed time', pinned: true });
  assert.equal(task.pinned, true);
  assert.equal(
    (await request('learning/suggestions/x', { status: 'dismissed', planVersion: 'stale' }, 'PATCH')).status,
    409,
  );
  assert.equal((await request('reports/history')).weeks[0].planVersion, task.planVersion);
});
test('reminders deduplicate, dismiss and cancel, and mentor proposals need approval', async () => {
  const remindAt = new Date(Date.now() - 3600000).toISOString();
  const { task } = await request('dashboard/tasks', { title: 'Review joins', remindAt });
  const { rows } = await request('reminders');
  assert.equal(rows.length, 1);
  assert.equal((await request('reminders')).rows.length, 1);
  await request('reminders/' + rows[0]._id, {}, 'PATCH');
  assert.equal((await request('reminders')).rows.length, 0);
  await request(
    'dashboard/tasks/' + task._id,
    { title: task.title, minutes: 25, scheduledDate: new Date(), remindAt: new Date(Date.now() - 30000) },
    'PUT',
  );
  assert.equal((await request('reminders')).rows.length, 1);
  await request('dashboard/tasks/' + task._id, {}, 'PATCH');
  assert.equal((await request('reminders')).rows.length, 0);
  const before = await db.RoadmapTask.countDocuments();
  const quiz = await db.SkillQuiz.findOne({ userId });
  reply = () => ({ reply: 'Try this', task: 'Work through SQL', sources: [quiz.id, 'invalid'] });
  const advice = await request('dashboard/mentor-chat', { message: 'Help' });
  assert.equal(advice.sources.length, 1);
  assert.equal(advice.task, 'Work through SQL');
  assert.equal(await db.RoadmapTask.countDocuments(), before);
});
test('practice hides grading cases and public portfolio can be revoked', async () => {
  const data = await request('practice/exercises');
  assert.equal(data.exercises[0].cases, undefined);
  assert.equal(data.exercises.length, 6);
  assert.equal(
    (await request('practice/submissions', { exercise: 'sum', code: 'test', version: 99 })).status,
    409,
  );
  const { projects } = await request('portfolio');
  const draft = await request(
    'portfolio',
    {
      name: 'Student',
      bio: 'Coding',
      badges: ['First assessment', 'Unverified award'],
      ids: [projects[0]._id],
    },
    'PUT',
  );
  assert.equal(draft.draft.projects.length, 1);
  const { slug } = await request('portfolio/publish', {});
  const view = await request('public/portfolios/' + slug);
  assert.equal(view.name, 'Student');
  assert.deepEqual(view.badges, ['First assessment']);
  assert.equal(view.userId, undefined);
  await request('portfolio/publication', {}, 'DELETE');
  assert.equal((await request('public/portfolios/' + slug)).status, 404);
});

test('saved resume, PDF, job matching and stage history', async () => {
  const { version } = await request('resumes/versions', {
    title: 'First',
    text: 'Sam हिन्दी\nSQL and Python\nhttps://example.org/profile',
    confirmed: true,
  });
  const pdf = await fetch(
    'http://127.0.0.1:' + server.address().port + '/resumes/versions/' + version._id + '/pdf',
    { headers: { Authorization: 'Bearer ' + token } },
  );
  const bytes = Buffer.from(await pdf.arrayBuffer());
  assert.equal(bytes.subarray(0, 4).toString(), '%PDF');
  assert.match(bytes.toString('latin1'), /\/URI\s*\(https:\/\/example.org\/profile\)/);
  const { job } = await request('jobs', {
    title: 'Data',
    employer: 'Example',
    requirements: 'SQL,Redis',
    description: 'SQL needed',
    source: 'https://example.org',
    sourceDate: '2024-02-03',
  });
  const body = { job: job._id, version: version._id };
  const copy = await request('resumes/versions', {
    parent: version._id,
    jobId: job._id,
    title: 'Tailored',
    text: 'Sam\n\nSkills: SQL, Python',
    confirmed: true,
  });
  assert.deepEqual(copy.version.sections, ['Sam', 'Skills: SQL, Python']);
  assert.equal(copy.version.jobId, job._id);
  assert.equal((await request('interview/start', { version: new db.mongoose.Types.ObjectId() })).status, 404);
  assert.equal(
    (
      await request('jobs', {
        title: 'Role',
        employer: 'Org',
        description: 'SQL',
        requirements: 'SQL',
        sourceDate: '2099-01-01',
        source: 'https://example.org',
      })
    ).status,
    400,
  );
  const { match } = await request('jobs/' + job._id + '/match', body);
  assert.equal(match.items.filter((x) => x.excerpt).length, 1);
  const { application } = await request('applications', body);
  const updated = await request('applications/' + application._id, { stage: 'Interview' }, 'PATCH');
  assert.equal(updated.application.history.length, 2);
  assert.equal(updated.application.version, version._id);
  assert.equal((await request('jobs')).jobs.find((j) => j._id === job._id).practice.length, 2);
  const corrected = await request(
    'applications/' + application._id + '/history/' + updated.application.history[1]._id,
    { stage: 'Applied', at: '2025-04-07', notes: 'Corrected' },
    'PATCH',
  );
  assert.equal(corrected.application.corrections[0].original.stage, 'Interview');
  assert.equal((await request('applications?date=2025-04-07&stage=Applied')).applications.length, 1);
});

test('members-only reviews, revocation and suppressed placement reporting', async () => {
  const original = token;
  const mentor = await request('auth/demo', { demoId: 'testmentor' });
  const { Organization, Membership } = db.mongoose.models;
  const org = await Organization.create({ userId, name: 'Test college' });
  await Membership.create(
    { userId, org: org.id, role: 'officer' },
    { userId: mentor.user.id, org: org.id, role: 'mentor' },
  );
  assert.equal((await request('admin/usage')).status, 403);
  const { group } = await request('groups', { title: 'Learning SQL' });
  assert.ok(group._id);
  const { projects } = await request('portfolio');
  const { share } = await request('shares', {
    project: projects[0]._id,
    org: org.id,
    mentor: mentor.user.id,
  });
  const input = {
    employer: 'Example',
    title: 'Backend',
    skills: 'SQL',
    source: 'Campus',
    deadline: new Date(Date.now() + 86400000),
  };
  const create = 'organizations/' + org.id + '/drives';
  const restricted = await request(create, { ...input, degree: 'Unavailable degree' });
  assert.equal((await request('drives/' + restricted.drive._id + '/consent', { consent: true })).status, 403);
  const { drive } = await request(create, input);
  const path = 'drives/' + drive._id + '/consent';
  const another = await request('auth/demo', { demoId: 'othercollege' });
  const other = await Organization.create({ userId: another.user.id, name: 'Other college' });
  await Membership.create({ userId: another.user.id, org: other.id, role: 'officer' });
  token = another.token;
  assert.equal((await request(path, { consent: true })).status, 403);
  assert.equal((await request('community')).drives.length, 0);
  token = original;
  const opted = await request(path, { consent: true });
  await request(path, { consent: false });
  const again = await request(path, { consent: true });
  assert.equal(again.job._id, opted.job._id);
  const deadline = new Date(Date.now() + 172800000).toISOString();
  assert.equal((await request('drives/' + drive._id + '/deadline', { deadline }, 'PATCH')).status, 200);
  assert.equal((await request('jobs')).jobs.find((j) => j._id === again.job._id).deadline, deadline);
  await request(path, { consent: false });
  const report = await request('organizations/' + org.id + '/reports');
  assert.equal(report.participants, undefined);
  token = mentor.token;
  assert.equal((await request('mentor/reviews')).reviews.length, 1);
  assert.equal((await request('organizations/' + org.id + '/reports')).status, 403);
  assert.equal(
    (
      await request('mentor/reviews/' + share._id + '/feedback', {
        testing: 'Boundary cases',
        feedback: 'Add tests',
      })
    ).status,
    200,
  );
  token = original;
  const comment = (await request('community')).shares[0].comments[0];
  assert.ok(comment.author);
  assert.equal(comment.testing, 'Boundary cases');
  await Membership.updateOne({ org: org.id, userId: mentor.user.id }, { role: 'student' });
  token = mentor.token;
  assert.equal((await request('mentor/reviews')).reviews.length, 0);
  assert.equal(
    (await request('mentor/reviews/' + share._id + '/feedback', { feedback: 'Denied' })).status,
    403,
  );
  await Membership.updateOne({ org: org.id, userId: mentor.user.id }, { role: 'mentor' });
  token = original;
  await request('shares/' + share._id, {}, 'DELETE');
  token = mentor.token;
  assert.equal((await request('mentor/reviews')).reviews.length, 0);
  assert.equal((await request('mentor/reviews/' + share._id + '/feedback', { feedback: 'no' })).status, 403);
  token = original;
});

test('training reports only include skills from drives with five consenting students', async () => {
  const { Organization, Membership, PlacementDrive, DriveConsent } = db.mongoose.models;
  const org = await Organization.create({ userId, name: 'Report college' });
  await Membership.create({ userId, org: org.id, role: 'officer' });
  const drive = await PlacementDrive.create({ userId, org: org.id, skills: ['Analytics'] });
  const other = await PlacementDrive.create({ userId, org: org.id, skills: ['Design'] });
  for (let i = 0; i < 5; i++) {
    const id = new db.mongoose.Types.ObjectId();
    await Membership.create({ userId: id, org: org.id, role: 'student' });
    await db.Profile.create({ userId: id, skills: [] });
    await DriveConsent.create({ userId: id, org: org.id, drive: drive.id });
    if (i < 4) await DriveConsent.create({ userId: id, org: org.id, drive: other.id });
  }
  const report = await request('organizations/' + org.id + '/reports');
  assert.deepEqual(report.needs, ['Analytics']);
});
test('manual topic tasks enforce uniqueness; mentor memory can be removed', async () => {
  const map = (await request('roadmap')).roadmap;
  const body = { title: 'SQL practice', topicId: map.weeks[0].topics[0]._id };
  assert.equal((await request('dashboard/tasks', body)).status, 201);
  assert.equal((await request('dashboard/tasks', body)).status, 409);
  await request('mentor/memory', { text: 'Prefer short sessions' }, 'PUT');
  assert.equal((await request('mentor/memory')).memory, 'Prefer short sessions');
  await request('mentor/memory', {}, 'DELETE');
  assert.equal((await request('mentor/memory')).memory, undefined);
});
if (process.env.RUNNER_SOCKET) {
  test('Docker worker grades all six exercises over the shared socket', async () => {
    delete process.env.RUNNER_URL;
    for (const [exercise, code] of [
      ['sum', 'print(sum(n for n in map(int,input().split()) if n % 2 == 0))'],
      ['spread', 'SELECT MAX(score)-MIN(score) FROM grades'],
      [
        'runnerup',
        'SELECT COALESCE((SELECT DISTINCT score FROM grades ORDER BY score DESC LIMIT 1 OFFSET 1),-1)',
      ],
      [
        'streak',
        'a=set(map(int,input().split()))\nb=0\nfor n in a:\n i=0\n while n+i in a:i+=1\n b=max(b,i)\nprint(b)',
      ],
      ['count', 'SELECT COUNT(*) FROM grades WHERE score >= 60'],
      ['words', "print(' '.join(sorted(set(input().lower().split()))))"],
    ]) {
      const { sub } = await request('practice/submissions', { exercise, code, graded: true });
      let attempt;
      for (let i = 0; i < 100; i++) {
        attempt = await request('practice/submissions/' + sub._id);
        if (attempt.status !== 'running') break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      assert.deepEqual(attempt.tests, [true, true, true]);
      assert.equal(attempt.version, 1);
      assert.equal(attempt.result, '3 of 3 tests passed', exercise);
    }
  });
}
test('isolated grading and repository review use only configured providers', async (t) => {
  const original = global.fetch;
  process.env.RUNNER_URL = 'https://runner.invalid';
  const commit = 'a'.repeat(40);
  t.mock.method(global, 'fetch', async (url, options) => {
    if (url.startsWith('https://runner.invalid/')) {
      const body = JSON.parse(options.body);
      assert.equal(body.enable_network, false);
      return Response.json({
        status: { id: 3 },
        stdout: String(
          body.stdin
            .split(' ')
            .map(Number)
            .filter((i) => i % 2 === 0)
            .reduce((a, b) => a + b, 0),
        ),
      });
    }
    if (url.includes('/git/blobs/'))
      return Response.json({ content: Buffer.from('export const total = 8').toString('base64') });
    if (url.startsWith('https://api.github.com/'))
      return Response.json(
        url.endsWith('HEAD')
          ? { sha: commit }
          : {
              tree: ['README.md', 'test.js', 'index.js', '.env'].map((path) => ({
                path,
                type: 'blob',
                sha: commit,
                size: 25,
              })),
            },
      );
    return original(url, options);
  });
  const result = await request('practice/submissions', { exercise: 'sum', code: 'example', graded: true });
  let attempt;
  for (let i = 0; i < 10; i++) {
    attempt = await request('practice/submissions/' + result.sub._id);
    if (attempt.status !== 'running') break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.deepEqual(attempt.tests, [true, true, true]);
  assert.equal(attempt.result, '3 of 3 tests passed');
  const interrupted = await db.mongoose.models.Submission.create({
    userId,
    role: attempt.role,
    exercise: 'sum',
    code: 'example',
    version: 1,
    status: 'running',
    graded: false,
  });
  await require('../routes/practice').resume(new Date(Date.now() + 1));
  assert.deepEqual((await request('practice/submissions/' + interrupted.id)).tests, [true]);
  const p = await db.ProjectItem.findOneAndUpdate(
    { userId, status: 'completed' },
    { githubUrl: 'https://github.com/example/demo' },
  );
  const path = 'projects/' + p.id + '/reviews';
  const preview = await request(path, {});
  assert.equal(preview.files.length, 3);
  const queued = await request(path, { commit, selected: [], queue: true });
  assert.equal(queued.status, 202);
  await require('../routes/practice').work();
  assert.equal((await request('portfolio')).jobs[0].status, 'complete');
  assert.equal((await request(path, { commit })).review.rubric.documentation, 'README.md');
  reply = () => ({ score: 80, findings: ['Document index.js'] });
  const response = await request(path, { commit, selected: ['index.js'] });
  assert.equal(response.review.analysis.score, 80);
  const { credit, Review } = require('../routes/practice'),
    { Evidence } = require('../services/workspace');
  const r = response.review;
  const s = {
    userId,
    id: 'explanation',
    targetRole: r.role,
    reviewId: r._id,
    reviewRevision: r.revision,
    reviewCommit: r.commit,
    status: 'completed',
    overallScore: 90,
    interviewType: 'Technical',
  };
  const query = { userId, kind: 'project', source: p.id };
  await credit(s);
  assert.equal(await Evidence.countDocuments(query), 0);
  await Review.updateOne({ _id: r._id }, { 'analysis.files': ['main.py'] });
  await credit({ ...s, reviewRevision: 'obsolete' });
  await credit({ ...s, overallScore: 79 });
  assert.equal(await Evidence.countDocuments(query), 0);
  await credit(s);
  await credit(s);
  assert.equal(await Evidence.countDocuments(query), 1);
  assert.equal((await Evidence.findOne(query)).trace.submissionId, result.sub._id);
  assert.equal((await request(path, { commit, selected: ['.env'] })).status, 400);
  reply = null;
});
test('pausing a phase keeps reads and other writes available; counters are persisted', async () => {
  process.env.PAUSE_PHASES = '8';
  try {
    assert.equal((await request('practice/submissions', {})).status, 503);
    assert.equal((await request('practice/exercises')).status, 200);
    assert.equal((await request('dashboard/tasks', { title: 'Allowed' })).status, 201);
  } finally {
    delete process.env.PAUSE_PHASES;
  }
  const totals = await require('../services/assessment').totals();
  assert.ok(totals.calls > 0 && totals.fallback > 0);
  assert.deepEqual(
    Object.keys(totals.days[0]).filter((k) => !['_id', 'calls', 'fallback', 'failed', '__v'].includes(k)),
    [],
  );
});
test('mock interviews store separate communication and technical feedback', async () => {
  reply = () => ({ firstQuestion: 'Explain SQL' });
  const { session } = await request('interview/start', { includeGaps: false });
  assert.deepEqual(session.weakSkillIds, []);
  reply = () => ({
    questionScore: 82,
    feedback: 'Clear',
    nextQuestion: 'Explain indexing',
    overallScore: 80,
    communicationScore: 72,
    finalSummary: 'Review',
    rubric: { clarity: 'Use examples' },
  });
  let last;
  for (let i = 0; i < 5; i++)
    last = await request('interview/respond', { sessionId: session._id, answer: 'Example answer' });
  assert.equal(last.session.rubric.clarity, 'Use examples');
  assert.equal(last.session.communicationScore, 72);
  assert.equal(last.session.overallScore, 80);
  reply = null;
});
test('version backfill is reversible and repeatable', async () => {
  const migrate = require('../scripts/versions'),
    fs = require('node:fs'),
    file = require('node:path').join(require('node:os').tmpdir(), randomUUID() + '.jsonl');
  await db.RoadmapTask.create({ userId, title: 'Legacy' });
  try {
    const dry = await migrate();
    assert.ok(dry.candidates > 0);
    assert.equal((await migrate('apply', file)).changed, dry.candidates);
    assert.equal((await migrate()).candidates, 0);
    const second = file + '.again';
    try {
      assert.equal((await migrate('apply', second)).changed, 0);
    } finally {
      if (fs.existsSync(second)) fs.unlinkSync(second);
    }
    assert.equal((await migrate('rollback', file)).changed, dry.candidates);
    assert.equal((await migrate('rollback', file)).changed, 0);
  } finally {
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
});
test('role change retains only chosen tasks and excludes prior assessments', async () => {
  const tasks = await db.RoadmapTask.find({ userId });
  reply = (prompt) =>
    prompt.includes('Curriculum Architect')
      ? { weeks: [{ weekLabel: '1', focus: 'Art', topics: [{ title: 'Color' }] }] }
      : { targetRole: 'Designer', readinessScore: 52, radarData: [], skillGaps: [], isFallback: false };
  const draft = await request('plans/preview', { goal: 'Designer' });
  assert.equal((await request('plans/confirm', { id: draft._id, selected: [tasks[0].id] })).status, 200);
  const dashboard = await request('dashboard');
  assert.equal(dashboard.tasks.length, 1);
  assert.equal(dashboard.recentQuiz, null);
  assert.equal((await request('dashboard/readiness')).parts.skills, null);
});
test('email conversion, recovery, token replay, export and deletion', async (t) => {
  const original = global.fetch;
  process.env.MAIL_ENDPOINT = 'https://mail.invalid';
  process.env.MAIL_FROM = 'test@example.invalid';
  process.env.MAIL_TOKEN = 'test';
  let code;
  t.mock.method(global, 'fetch', async (url, options) => {
    if (url === process.env.MAIL_ENDPOINT) {
      code = JSON.parse(options.body).text.split(' ').at(-1);
      return Response.json({});
    }
    return original(url, options);
  });
  const email = 'example@switchback.invalid',
    password = 'Testing recovery 123';
  const conversion = await request('auth/convert', { email });
  assert.ok(code);
  assert.equal(
    (await request('auth/convert', { code, password, challenge: conversion.challenge })).status,
    200,
  );
  assert.equal((await request('dashboard')).status, 401);
  const login = await request('auth/login', { email, password });
  assert.equal(login.user.id, userId);
  token = login.token;
  assert.equal((await request('dashboard')).profile.careerGoal, 'Designer');
  const recovery = await request('auth/recovery', { email });
  const body = { code, challenge: recovery.challenge, password: password + '!' };
  assert.equal((await request('auth/reset', body)).status, 200);
  assert.equal((await request('auth/reset', body)).status, 400);
  assert.equal((await request('dashboard')).status, 401);
  token = (await request('auth/login', { email, password: body.password })).token;
  assert.equal(
    (await request('account', { confirm: 'DELETE', secret: body.password }, 'DELETE')).status,
    200,
  );
  assert.equal((await request('dashboard')).status, 401);
  assert.equal(await db.Profile.countDocuments({ userId }), 0);
});

test('Gmail transport and verified admin email gate', async (t) => {
  process.env.SMTP_USER = 'owner@example.invalid';
  process.env.SMTP_APP_PASSWORD = 'only-a-test';
  process.env.ADMIN_EMAIL = 'OWNER@example.invalid';
  let code;
  t.mock.method(require('nodemailer'), 'createTransport', (opts) => {
    assert.equal(opts.host, 'smtp.gmail.com');
    assert.equal(opts.secure, true);
    return {
      sendMail: async (message) => {
        assert.deepEqual(message.to, ['owner@example.invalid']);
        code = message.text.split(' ').at(-1);
        return { accepted: message.to };
      },
    };
  });
  const body = { name: 'Owner', email: 'owner@example.invalid', password: 'verify first' };
  const registered = await request('auth/register', body);
  assert.equal(registered.status, 202);
  assert.equal(registered.token, undefined);
  assert.equal(await db.User.exists({ email: body.email }), null);
  assert.equal((await request('auth/login', body)).status, 401);
  assert.match(code, /^\d{6}$/);
  const credentials = { code, challenge: registered.challenge };
  const confirmed = await request('auth/register/verify', credentials);
  assert.equal(confirmed.status, 201);
  assert.equal(confirmed.user.verified, true);
  assert.equal((await request('auth/register/verify', credentials)).status, 400);
  token = confirmed.token;
  assert.equal((await request('admin/usage')).status, 200);
  const recovery = await request('auth/recovery', { email: body.email });
  assert.equal(
    (await request('auth/reset', { code, challenge: recovery.challenge, password: body.password })).status,
    200,
  );
  assert.equal((await request('admin/usage')).status, 401);
  token = (await request('auth/login', body)).token;
  assert.equal((await request('admin/usage')).status, 200);
  process.env.ADMIN_EMAIL = 'different@example.invalid';
  assert.equal((await request('admin/usage')).status, 403);
});

test('five failures, cooldown, resend, purpose isolation, expiry and verified email change', async (t) => {
  const { Token } = require('../services/otp');
  const name = 'Example',
    email = 'new@example.invalid',
    password = 'example password';
  let code;
  t.mock.method(require('nodemailer'), 'createTransport', () => ({
    sendMail: async (message) => {
      code = message.text.split(' ').at(-1);
      return { accepted: message.to };
    },
  }));
  const send = () => request('auth/register', { email, name, password });
  const initial = await send();
  assert.equal(initial.resendAfter, 60);
  assert.equal(initial.expiresIn, 300);
  assert.equal((await send()).status, 429);
  const stored = await Token.findOne({ challenge: initial.challenge });
  assert.notEqual(stored.digest, code);
  const verify = (challenge, entered) => request('auth/register/verify', { challenge, code: entered });
  const wrong = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await verify(initial.challenge, wrong)).status, 400);
  assert.equal((await verify(initial.challenge, code)).status, 400);
  const again = async () => {
    await Token.updateOne({ email }, { retryAt: new Date(0) });
    return send();
  };
  const fresh = await again();
  assert.equal((await verify(initial.challenge, code)).status, 400);
  await Token.updateOne({ challenge: fresh.challenge }, { expiry: new Date(0) });
  assert.equal((await verify(fresh.challenge, code)).status, 400);
  const active = await again();
  assert.equal((await request('auth/reset', { challenge: active.challenge, code, password })).status, 400);
  const results = await Promise.all([verify(active.challenge, code), verify(active.challenge, code)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
  token = results.find((x) => x.token).token;
  const destination = 'changed@example.invalid';
  assert.equal((await request('account/email', { email: destination, password: 'wrong' })).status, 403);
  const change = await request('account/email', { email: destination, password });
  assert.equal(change.status, 202);
  assert.equal((await request('auth/me')).user.email, email);
  assert.equal((await request('account/email/verify', { code, challenge: change.challenge })).status, 200);
  assert.equal((await request('auth/me')).status, 401);
  assert.equal((await request('auth/login', { email, password })).status, 401);
  assert.equal((await request('auth/login', { email: destination, password })).user.verified, true);
});
