const express = require('express');
const { Profile, CareerPlan, RoadmapTask, ActivityLog, SkillQuiz } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const {
  generateInitialCareerPlan,
  askCareerDiscovery,
  askMentorChat,
} = require('../services/aiService');

const router = express.Router();

// GET /api/dashboard — Load complete "Where You Stand" command center data
router.get('/', protect, async (req, res) => {
  try {
    const [profile, careerPlan, tasks, activityLog, recentQuiz] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
      RoadmapTask.find({ userId: req.user._id }).sort({ scheduledDate: 1, createdAt: 1 }),
      ActivityLog.findOne({ userId: req.user._id }),
      SkillQuiz.findOne({ userId: req.user._id, completedAt: { $ne: null } }).sort({ completedAt: -1 }),
    ]);

    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email || null,
        accountType: req.user.accountType,
        demoId: req.user.demoId || null,
        onboardingCompleted: req.user.onboardingCompleted,
      },
      profile,
      careerPlan,
      tasks,
      activityLog: activityLog || { streakDays: 1, resumeScore: 0, mockInterviewsCompleted: 0 },
      recentQuiz,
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

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      { careerGoal: targetRole.trim() },
      { returnDocument: 'after' }
    );
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const aiPlan = await generateInitialCareerPlan(profile.toObject());
    const careerPlan = await CareerPlan.findOneAndUpdate(
      { userId: req.user._id },
      {
        targetRole: targetRole.trim(),
        readinessScore: aiPlan.readinessScore,
        strengths: aiPlan.strengths || [],
        skillGaps: aiPlan.skillGaps || [],
        radarData: aiPlan.radarData || [],
        recommendedCareers: aiPlan.recommendedCareers || [],
        nextBestAction: aiPlan.nextBestAction || '',
        isFallback: Boolean(aiPlan.isFallback),
      },
      { returnDocument: 'after' }
    );

    return res.json({ profile, careerPlan });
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

    const result = await askCareerDiscovery(profile?.toObject() || {}, careerPlan?.toObject() || {}, question.trim());
    return res.json(result);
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
    const task = await RoadmapTask.create({
      userId: req.user._id,
      title: title.trim(),
      category: ['daily', 'weekly', 'milestone'].includes(category) ? category : 'daily',
      priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
      scheduledDate: scheduledDate ? new Date(scheduledDate) : new Date(),
      isCompleted: false,
    });
    return res.status(201).json({ task });
  } catch (err) {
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

    // Update ActivityLog streak/lastActiveDate
    const log = await ActivityLog.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { lastActiveDate: new Date() } },
      { upsert: true, returnDocument: 'after' }
    );

    return res.json({ task, activityLog: log });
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

    const result = await askMentorChat(
      profile?.toObject() || {},
      careerPlan?.toObject() || {},
      tasks,
      message.trim()
    );
    return res.json(result);
  } catch (err) {
    console.error('Mentor chat error:', err);
    return res.status(500).json({ message: 'Failed to reach AI Mentor' });
  }
});

module.exports = router;
