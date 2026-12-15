const express = require('express');
const { Profile, CareerPlan, RoadmapTask, ActivityLog, SkillQuiz } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateInitialCareerPlan, askCareerDiscovery, askMentorChat } = require('../services/aiService');

const { productive, currentStreak, dayNumber } = require('../services/activity');
const router = express.Router();

// GET /api/dashboard — Load complete "Where You Stand" command center data
router.get('/', protect, async (req, res) => {
  try {
    const [profile, careerPlan, tasks, activityLog, recentQuiz] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
      RoadmapTask.find({ userId: req.user._id }).sort({ scheduledDate: 1, createdAt: 1 }),
      ActivityLog.findOne({ userId: req.user._id }),
      SkillQuiz.findOne({
        ...require('../services/workspace').active(req),
        assessed: true,
        completedAt: { $ne: null },
      }).sort({ completedAt: -1 }),
    ]);

    if (careerPlan) careerPlan.readinessScore = (await require('../services/workspace').readiness(req)).score;
    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email || null,
        accountType: req.user.accountType,
        demoId: req.user.demoId || null,
        onboardingCompleted: req.user.onboardingCompleted,
      },
      zone: req.user.zone,
      profile,
      careerPlan,
      tasks,
      activityLog: {
        ...activityLog?.toObject(),
        streakDays: currentStreak(
          activityLog,
          dayNumber(new Date(), req.user.zone || req.get('X-Time-Zone')),
        ),
      },
      recentQuiz: recentQuiz?.targetRole === careerPlan?.targetRole ? recentQuiz : null,
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err);
    return res.status(500).json({ message: 'Failed to load dashboard data' });
  }
});

// POST /api/dashboard/select-role — Lock in a target role (especially for undecided users)
router.post('/select-role', protect, async (req, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({ message: 'Target role is required' });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const previous = await CareerPlan.findOne({ userId: req.user._id });
    if (previous && !previous.isFallback)
      return res.status(409).json({ message: 'Use plan comparison before switching roles.' });
    profile.careerGoal = targetRole.trim();
    const aiPlan = await generateInitialCareerPlan(profile.toObject());
    if (aiPlan.isFallback)
      return res.status(503).json({ message: 'Career assessment unavailable. Please retry later.' });
    const careerPlan = await CareerPlan.findOneAndUpdate(
      { userId: req.user._id },
      {
        targetRole: targetRole.trim() === 'undecided' ? aiPlan.targetRole : targetRole.trim(),
        readinessScore: aiPlan.readinessScore,
        strengths: aiPlan.strengths || [],
        skillGaps: aiPlan.skillGaps || [],
        radarData: aiPlan.radarData || [],
        recommendedCareers: aiPlan.recommendedCareers || [],
        nextBestAction: aiPlan.nextBestAction || '',
        isFallback: Boolean(aiPlan.isFallback),
      },
      { returnDocument: 'after' },
    );

    await profile.save();
    return productive(req, res, { profile, careerPlan });
  } catch (err) {
    console.error('Select role error:', err);
    return res.status(500).json({ message: 'Failed to update target role' });
  }
});

// POST /api/dashboard/career-ask — Interactive AI Career Discovery Q&A
router.post('/career-ask', protect, async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);

    const result = await askCareerDiscovery(
      profile?.toObject() || {},
      careerPlan?.toObject() || {},
      question.trim(),
    );
    return productive(req, res, result);
  } catch (err) {
    console.error('Career discovery ask error:', err);
    return res.status(500).json({ message: 'Failed to get AI career guidance' });
  }
});

// POST /api/dashboard/tasks — Add a new daily/weekly task
router.post('/tasks', protect, async (req, res) => {
  try {
    const { title, category = 'daily', priority = 'Medium', scheduledDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }
    if (req.body.planVersion && req.body.planVersion !== req.planVersion)
      return res.status(409).json({ message: 'Plan changed. Refresh the planner.' });
    const { topicId, minutes, remindAt } = req.body;
    if (
      topicId &&
      !(await require('../../../packages/database').LearningRoadmap.exists({
        userId: req.user._id,
        'weeks.topics._id': topicId,
      }))
    )
      return res.status(400).json({ message: 'Unknown topic' });
    const task = await RoadmapTask.create({
      planVersion: req.planVersion,
      pinned: req.body.pinned === true,
      userId: req.user._id,
      title: title.trim(),
      topicId,
      minutes,
      remindAt,
      category: ['daily', 'weekly', 'milestone'].includes(category) ? category : 'daily',
      priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
      scheduledDate: scheduledDate ? new Date(scheduledDate) : new Date(),
      isCompleted: false,
    });
    return productive(req, res.status(201), { task });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Already scheduled' });
    console.error('Create task error:', err);
    return res.status(500).json({ message: 'Failed to create task' });
  }
});

// PATCH /api/dashboard/tasks/:id — Toggle task completion
router.patch('/tasks/:id', protect, async (req, res) => {
  try {
    const task = await RoadmapTask.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    task.isCompleted = !task.isCompleted;
    await task.save();

    return task.isCompleted ? productive(req, res, { task }) : res.json({ task });
  } catch (err) {
    console.error('Toggle task error:', err);
    return res.status(500).json({ message: 'Failed to update task' });
  }
});

// DELETE /api/dashboard/tasks/:id — Remove a task
router.delete('/tasks/:id', protect, async (req, res) => {
  try {
    await RoadmapTask.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete task error:', err);
    return res.status(500).json({ message: 'Failed to delete task' });
  }
});

// POST /api/dashboard/mentor-chat — 24/7 AI Career Mentor Quick-Chat
router.post('/mentor-chat', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }
    const [profile, careerPlan, tasks] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
      RoadmapTask.find({ userId: req.user._id }),
    ]);

    const evidence = await require('./planner').context(req);
    const result = await askMentorChat(
      profile?.toObject() || {},
      careerPlan?.toObject() || {},
      tasks,
      message.trim(),
      evidence,
    );
    const records = [
      ...evidence.quizzes,
      ...evidence.rounds,
      ...evidence.projects,
      evidence.report,
      evidence.snapshot,
    ].filter(Boolean);
    const sources = records
      .filter((r) => Array.isArray(result.sources) && result.sources.includes(r.id))
      .map((r) => ({ id: r.id, type: r.constructor.modelName }));
    const task =
      !result.isFallback && typeof result.task === 'string' ? result.task.trim().slice(0, 120) : '';
    return productive(req, res, { reply: result.reply, sources, task });
  } catch (err) {
    console.error('Mentor chat error:', err);
    return res.status(500).json({ message: 'Failed to reach AI Mentor' });
  }
});

module.exports = router;
