const express = require('express');
const { Profile, CareerPlan, LearningRoadmap } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateLearningRoadmap } = require('../services/aiPhase2Service');

const { productive } = require('../services/activity');
const router = express.Router();

// GET /api/roadmap — Fetch or auto-generate user's personalized Learning Roadmap
router.get('/', protect, async (req, res) => {
  try {
    let roadmap = await LearningRoadmap.findOne({ userId: req.user._id });
    if (!roadmap) {
      const [profile, careerPlan] = await Promise.all([
        Profile.findOne({ userId: req.user._id }),
        CareerPlan.findOne({ userId: req.user._id }),
      ]);
      const aiData = await generateLearningRoadmap(profile?.toObject() || {}, careerPlan?.toObject() || {});
      roadmap = await LearningRoadmap.create({
        planVersion: req.planVersion,
        sample: Boolean(aiData.isFallback),
        userId: req.user._id,
        targetRole: careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer',
        weeklyHours: profile?.weeklyHours || 10,
        weeks: aiData.weeks || [],
      });
    }
    return res.json({ roadmap });
  } catch (err) {
    console.error('Get roadmap error:', err);
    return res.status(500).json({ message: 'Failed to load learning roadmap' });
  }
});

// POST /api/roadmap/generate — Regenerate roadmap fresh with Gemini
router.post('/generate', protect, async (req, res) => {
  try {
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);
    const aiData = await generateLearningRoadmap(profile?.toObject() || {}, careerPlan?.toObject() || {});
    const existing = await LearningRoadmap.findOne({ userId: req.user._id });
    if (aiData.isFallback || !aiData.weeks?.length) {
      return res.status(503).json({ message: 'Roadmap generation unavailable. Your progress is unchanged.' });
    }
    const completed = existing?.weeks.flatMap((w) => w.topics.filter((t) => t.isCompleted)) || [];
    const nextRole = careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer';
    if (completed.length && existing.targetRole !== nextRole) {
      return res.status(409).json({
        message: 'Your previous role has completed topics. This plan was kept to protect your progress.',
      });
    }
    const remaining = [...completed];
    for (const topic of aiData.weeks.flatMap((w) => w.topics)) {
      const i = remaining.findIndex((t) => t.title.trim().toLowerCase() === topic.title.trim().toLowerCase());
      topic.isCompleted = i !== -1;
      if (i !== -1) remaining.splice(i, 1);
    }
    if (remaining.length)
      aiData.weeks.push({
        weekLabel: 'Previous plan',
        phase: 'Completed',
        focus: 'Previously completed topics',
        topics: remaining,
      });
    const roadmap = await LearningRoadmap.findOneAndUpdate(
      { userId: req.user._id, ...(existing && { updatedAt: existing.updatedAt }) },
      {
        userId: req.user._id,
        targetRole: careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer',
        weeklyHours: profile?.weeklyHours || 10,
        weeks: aiData.weeks || [],
        planVersion: req.planVersion,
        sample: false,
      },
      { upsert: !existing, runValidators: true, returnDocument: 'after' },
    );
    if (!roadmap) return res.status(409).json({ message: 'Roadmap changed. Refresh before retrying.' });
    return productive(req, res, { roadmap });
  } catch (err) {
    console.error('Generate roadmap error:', err);
    return res.status(500).json({ message: 'Failed to regenerate learning roadmap' });
  }
});

// PATCH /api/roadmap/toggle/:weekIndex/:topicIndex — Toggle topic completion
router.patch('/toggle/:weekIndex/:topicIndex', protect, async (req, res) => {
  try {
    const roadmap = await LearningRoadmap.findOne({ userId: req.user._id });
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });

    const wIdx = Number(req.params.weekIndex);
    const tIdx = Number(req.params.topicIndex);
    if (!roadmap.weeks[wIdx] || !roadmap.weeks[wIdx].topics[tIdx]) {
      return res.status(400).json({ message: 'Invalid topic index' });
    }

    roadmap.weeks[wIdx].topics[tIdx].isCompleted = !roadmap.weeks[wIdx].topics[tIdx].isCompleted;
    await roadmap.save();
    if (roadmap.weeks[wIdx].topics[tIdx].isCompleted) return productive(req, res, { roadmap });
    return res.json({ roadmap });
  } catch (err) {
    console.error('Toggle topic error:', err);
    return res.status(500).json({ message: 'Failed to update topic' });
  }
});

module.exports = router;
