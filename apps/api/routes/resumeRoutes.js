const express = require('express');
const { Profile, CareerPlan, ProjectItem, ResumeReport, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { analyzeResumeText, generateResumeDraft } = require('../services/aiPhase2Service');

const { productive } = require('../services/activity');
const router = express.Router();

// GET /api/resume/latest — Get latest ResumeReport
router.get('/latest', protect, async (req, res) => {
  try {
    const report = await ResumeReport.findOne(require('../services/workspace').active(req)).sort({
      createdAt: -1,
    });
    const projects = await ProjectItem.find({
      userId: req.user._id,
      status: { $in: ['in_progress', 'completed'] },
    }).select('title status');
    return res.json({ report, projects });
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
    const version = req.body.versionId
      ? await require('./employment').Version.findOne({
          _id: req.body.versionId,
          userId: req.user._id,
          text: rawText.trim(),
        })
      : null;
    const aiResult = await analyzeResumeText(rawText.trim(), targetRole);

    if (aiResult.isFallback)
      return res
        .status(503)
        .json({ message: 'Resume scoring is temporarily unavailable. Please retry later.' });
    const report = await ResumeReport.create({
      planVersion: req.planVersion,
      userId: req.user._id,
      assessed: true,
      versionId: version?.id,
      rawText: rawText.trim(),
      score: aiResult.score,
      strengths: aiResult.strengths || [],
      missingKeywords: aiResult.missingKeywords || [],
      improvements: aiResult.improvements || [],
    });

    await ActivityLog.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { resumeScore: aiResult.score } },
      { upsert: true },
    );

    return productive(req, res.status(201), { report });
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
      ProjectItem.find({
        userId: req.user._id,
        status: { $in: ['in_progress', 'completed'] },
        _id: { $in: Array.isArray(req.body?.projectIds) ? req.body.projectIds : [] },
      }),
    ]);

    const aiDraft = await generateResumeDraft(
      req.user,
      profile?.toObject() || {},
      careerPlan?.toObject() || {},
      projects,
    );
    if (aiDraft.isFallback)
      return res
        .status(503)
        .json({ message: 'Resume drafting is temporarily unavailable. Please retry later.' });
    const text = aiDraft.generatedDraft;
    if (typeof text !== 'string' || !text.trim())
      return res.status(503).json({ message: 'Draft unavailable' });
    const supplied = JSON.stringify([
      profile?.education,
      profile?.skills,
      projects.map((p) => [p.title, p.description, p.techStack]),
    ]).toLowerCase();
    const metrics = text.match(/\b\d+(?:\.\d+)?\s*(?:%|x\b|users\b|customers\b|ms\b|downloads\b)/gi) || [];
    const other = await ProjectItem.find({
      userId: req.user._id,
      _id: { $nin: projects.map((p) => p.id) },
    }).select('title');
    if (
      metrics.some((m) => !supplied.includes(m.toLowerCase())) ||
      other.some((p) => p.title?.length > 3 && text.toLowerCase().includes(p.title.toLowerCase())) ||
      /\b(?:won|awarded|certified by|first place)\b/i.test(text)
    )
      return res.status(422).json({
        message:
          'Unsupported metric, achievement or project in draft. Retry or enter verified claims manually.',
      });
    return productive(req, res, { generatedDraft: text });
  } catch (err) {
    console.error('Generate resume draft error:', err);
    return res.status(500).json({ message: 'Failed to generate resume draft' });
  }
});

module.exports = router;
