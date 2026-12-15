const express = require('express');
const { User, Profile, CareerPlan, RoadmapTask } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { processOnboardingChat, generateInitialCareerPlan } = require('../services/aiService');

const { productive } = require('../services/activity');
const router = express.Router();

// GET /api/onboarding/profile — Fetch existing profile if available
router.get('/profile', protect, async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    return res.json({ profile });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// POST /api/onboarding/chat — Conversational AI onboarding step
router.post('/chat', protect, async (req, res) => {
  try {
    const { messages = [], currentProfile = {} } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    const aiResult = await processOnboardingChat(messages, currentProfile);
    return res.json(aiResult);
  } catch (err) {
    console.error('Onboarding chat error:', err);
    return res.status(500).json({ message: 'Failed to process AI onboarding chat' });
  }
});

// POST /api/onboarding/complete — Save confirmed profile & generate initial CareerPlan + tasks
router.post('/complete', protect, async (req, res) => {
  try {
    const {
      name,
      onboardingMode = 'form',
      education = {},
      skills = [],
      interests = [],
      careerGoal = 'undecided',
      learningStyle = 'Mixed',
      weeklyHours = 10,
      targetTimeline = '12 weeks',
      primaryObjective = 'Internship / Placement',
    } = req.body;

    // Save the user only after the plan and tasks are ready.
    if (name && name.trim()) {
      req.user.name = name.trim();
    }

    // Upsert Profile
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        activeVersion: req.planVersion,
        onboardingMode,
        education: {
          degree: education.degree || '',
          branch: education.branch || '',
          year: education.year || '',
        },
        skills: skills
          .filter((s) => s && s.name)
          .map((s) => ({
            name: s.name.trim(),
            level: ['Beginner', 'Intermediate', 'Advanced'].includes(s.level) ? s.level : 'Beginner',
          })),
        interests: interests.filter(Boolean),
        careerGoal: careerGoal || 'undecided',
        learningStyle,
        weeklyHours: Number(weeklyHours) || 10,
        targetTimeline,
        primaryObjective,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

    // Generate AI CareerPlan & Starter Tasks
    const aiPlan = await generateInitialCareerPlan(profile.toObject());

    if (aiPlan.isFallback) {
      Object.assign(aiPlan, {
        starterTasks: aiPlan.starterTasks?.slice(2) || [],
        strengths: [],
        radarData: [],
        skillGaps: [],
        recommendedCareers: [],
        nextBestAction: 'Career assessment unavailable. Retry from Explore career paths when Gemini returns.',
      });
    }
    const careerPlan = await CareerPlan.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        targetRole: aiPlan.targetRole,
        readinessScore: aiPlan.isFallback ? null : aiPlan.readinessScore,
        strengths: aiPlan.strengths || [],
        skillGaps: aiPlan.skillGaps || [],
        radarData: aiPlan.radarData || [],
        recommendedCareers: aiPlan.recommendedCareers || [],
        nextBestAction: aiPlan.nextBestAction || '',
        isFallback: Boolean(aiPlan.isFallback),
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

    // Seed starter tasks if none exist yet
    const existingTaskCount = await RoadmapTask.countDocuments({ userId: req.user._id });
    if (existingTaskCount === 0 && Array.isArray(aiPlan.starterTasks)) {
      const today = new Date();
      const tasksToInsert = aiPlan.starterTasks.map((t, idx) => {
        const scheduled = new Date(today);
        scheduled.setDate(today.getDate() + idx);
        return {
          userId: req.user._id,
          title: t.title,
          category: ['daily', 'weekly', 'milestone'].includes(t.category) ? t.category : 'daily',
          priority: ['High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium',
          weekNumber: t.weekNumber || 1,
          scheduledDate: scheduled,
          isCompleted: false,
        };
      });
      await RoadmapTask.insertMany(tasksToInsert.map((t) => ({ ...t, planVersion: req.planVersion })));
    }

    req.user.onboardingCompleted = true;
    await req.user.save();
    return productive(req, res, {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email || null,
        avatar: req.user.avatar || '',
        accountType: req.user.accountType,
        demoId: req.user.demoId || null,
        onboardingCompleted: req.user.onboardingCompleted,
      },
      profile,
      careerPlan,
    });
  } catch (err) {
    console.error('Complete onboarding error:', err);
    return res.status(500).json({ message: 'Failed to complete onboarding' });
  }
});

module.exports = router;
