const express = require('express');
const { Profile, CareerPlan, ProjectItem, ResumeReport, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { analyzeResumeText, generateResumeDraft } = require('../services/aiPhase2Service');

const router = express.Router();

// GET /api/resume/latest — Get latest ResumeReport
router.get('/latest', protect, async (req, res) => {
  try {
    const report = await ResumeReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ report });
  } catch (err) {
    console.error('Get resume report error:', err);
    return res.status(500).json({ message: 'Failed to load resume report' });
  }
});

// POST /api/resume/analyze — Analyze pasted resume text & update ActivityLog.resumeScore
router.post('/analyze', protect, async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText || rawText.trim().length < 30) {
      return res.status(400).json({ message: 'Please paste at least 30 characters of resume text.' });
    }

    const careerPlan = await CareerPlan.findOne({ userId: req.user._id });
    const targetRole = careerPlan?.targetRole || 'Full Stack Developer';
    const aiResult = await analyzeResumeText(rawText.trim(), targetRole);

    const report = await ResumeReport.create({
      userId: req.user._id,
      rawText: rawText.trim(),
      score: aiResult.score,
      strengths: aiResult.strengths || [],
      missingKeywords: aiResult.missingKeywords || [],
      improvements: aiResult.improvements || [],
    });

    await ActivityLog.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { resumeScore: aiResult.score } },
      { upsert: true }
    );

    return res.status(201).json({ report });
  } catch (err) {
    console.error('Analyze resume error:', err);
    return res.status(500).json({ message: 'Failed to analyze resume' });
  }
});

// POST /api/resume/generate-draft — Generate ATS-friendly resume from Switchback profile
router.post('/generate-draft', protect, async (req, res) => {
  try {
    const [profile, careerPlan, projects] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
      ProjectItem.find({ userId: req.user._id }),
    ]);

    const aiDraft = await generateResumeDraft(
      req.user,
      profile?.toObject() || {},
      careerPlan?.toObject() || {},
      projects
    );
    return res.json({ generatedDraft: aiDraft.generatedDraft });
  } catch (err) {
    console.error('Generate resume draft error:', err);
    return res.status(500).json({ message: 'Failed to generate resume draft' });
  }
});

module.exports = router;
