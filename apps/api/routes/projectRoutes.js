const express = require('express');
const { Profile, CareerPlan, ProjectItem } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateProjectRecommendations } = require('../services/aiPhase2Service');

const router = express.Router();

// GET /api/projects — Fetch or auto-generate practical projects
router.get('/', protect, async (req, res) => {
  try {
    let projects = await ProjectItem.find({ userId: req.user._id }).sort({ createdAt: 1 });
    if (projects.length === 0) {
      const [profile, careerPlan] = await Promise.all([
        Profile.findOne({ userId: req.user._id }),
        CareerPlan.findOne({ userId: req.user._id }),
      ]);
      const aiData = await generateProjectRecommendations(
        profile?.toObject() || {},
        careerPlan?.toObject() || {}
      );
      const toInsert = (aiData.projects || []).map((p) => ({
        userId: req.user._id,
        ...p,
        status: 'recommended',
      }));
      projects = await ProjectItem.insertMany(toInsert);
    }
    return res.json({ projects });
  } catch (err) {
    console.error('Get projects error:', err);
    return res.status(500).json({ message: 'Failed to load projects' });
  }
});

// POST /api/projects/generate — Refresh recommended projects
router.post('/generate', protect, async (req, res) => {
  try {
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);
    await ProjectItem.deleteMany({ userId: req.user._id, status: 'recommended' });

    const aiData = await generateProjectRecommendations(
      profile?.toObject() || {},
      careerPlan?.toObject() || {}
    );
    const toInsert = (aiData.projects || []).map((p) => ({
      userId: req.user._id,
      ...p,
      status: 'recommended',
    }));
    await ProjectItem.insertMany(toInsert);

    const projects = await ProjectItem.find({ userId: req.user._id }).sort({ createdAt: 1 });
    return res.json({ projects });
  } catch (err) {
    console.error('Generate projects error:', err);
    return res.status(500).json({ message: 'Failed to generate projects' });
  }
});

// PATCH /api/projects/:id — Update project status or GitHub portfolio link
router.patch('/:id', protect, async (req, res) => {
  try {
    const { status, githubUrl } = req.body;
    const update = {};
    if (['recommended', 'in_progress', 'completed'].includes(status)) update.status = status;
    if (typeof githubUrl === 'string') update.githubUrl = githubUrl.trim();

    const project = await ProjectItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { returnDocument: 'after' }
    );
    if (!project) return res.status(404).json({ message: 'Project not found' });
    return res.json({ project });
  } catch (err) {
    console.error('Update project error:', err);
    return res.status(500).json({ message: 'Failed to update project' });
  }
});

module.exports = router;
