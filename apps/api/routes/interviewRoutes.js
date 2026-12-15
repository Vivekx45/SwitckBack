const express = require('express');
const { Profile, CareerPlan, InterviewSession, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateInterviewStart, evaluateInterviewAnswer } = require('../services/aiPhase2Service');

const { productive } = require('../services/activity');
const router = express.Router();

// GET /api/interview/history — List past mock interview sessions
router.get('/history', protect, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({
      userId: req.user._id,
      ...(req.query.cursor ? { _id: { $lt: req.query.cursor } } : {}),
    })
      .sort({ createdAt: -1 })
      .limit(10);
    return res.json({ sessions });
  } catch (err) {
    console.error('Interview history error:', err);
    return res.status(500).json({ message: 'Failed to load interview history' });
  }
});

// POST /api/interview/start — Start a new AI Mock Interview session
router.post('/start', protect, async (req, res) => {
  try {
    const { interviewType = 'Mixed' } = req.body;
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);

    const targetRole = careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer';
    const review = req.body.reviewId
      ? await require('./practice').Review.findOne({ userId: req.user._id, _id: req.body.reviewId })
      : null;
    if (req.body.reviewId && !review) return res.status(404).json({ message: 'Review unavailable' });
    const sources = await require('./employment').sources(req);
    const context = JSON.stringify({
      ...sources,
      project: review && {
        title: review.title,
        files: review.files.slice(0, 20),
        rubric: review.rubric,
        findings: review.analysis?.findings,
      },
    });
    const aiStart = await generateInterviewStart(
      targetRole,
      interviewType,
      profile?.toObject() || {},
      context,
    );

    if (aiStart.isFallback)
      return res.status(503).json({ message: 'Interviews are temporarily unavailable. Please retry later.' });
    const session = await InterviewSession.create({
      planVersion: req.planVersion,
      userId: req.user._id,
      targetRole,
      interviewType: ['Technical', 'Behavioral', 'Mixed'].includes(interviewType) ? interviewType : 'Mixed',
      context,
      reviewId: review?.id,
      reviewCommit: review?.commit,
      reviewRevision: review?.revision,
      jobId: req.body.job || undefined,
      resumeVersionId: req.body.version || undefined,
      weakSkillIds: sources.gaps?.map(require('../services/workspace').skillId),
      questionSource: sources.company ? 'Dated employer practice' : 'AI practice',
      assessed: true,
      questionCount: 1,
      maxQuestions: 5,
      messages: [
        {
          role: 'interviewer',
          content: `${aiStart.greeting ? aiStart.greeting + ' ' : ''}${aiStart.firstQuestion}`,
        },
      ],
      status: 'active',
    });

    return res.status(201).json({ session });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    console.error('Interview start error:', err);
    return res.status(500).json({ message: 'Failed to start mock interview' });
  }
});

// POST /api/interview/respond — Submit candidate answer & get feedback + next question
router.post('/respond', protect, async (req, res) => {
  try {
    const { sessionId, answer } = req.body;
    if (!sessionId || !answer || !answer.trim()) {
      return res.status(400).json({ message: 'Session ID and answer are required' });
    }

    const session = await InterviewSession.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Interview session not found' });
    if (session.planVersion && session.planVersion !== req.planVersion)
      return res.status(409).json({ message: 'Your plan changed. Start a new interview.' });
    if (session.status === 'completed') {
      return res.status(400).json({ message: 'This interview session is already completed' });
    }

    session.messages.push({ role: 'candidate', content: answer.trim() });

    const aiEval = await evaluateInterviewAnswer(
      session.targetRole,
      session.interviewType,
      session.messages,
      session.questionCount,
      session.maxQuestions,
      session.context,
    );

    if (
      aiEval.isFallback ||
      !Number.isFinite(aiEval.questionScore) ||
      aiEval.questionScore < 0 ||
      aiEval.questionScore > 100 ||
      typeof aiEval.feedback !== 'string' ||
      (session.questionCount < session.maxQuestions && !aiEval.nextQuestion)
    )
      return res.status(503).json({ message: 'Feedback unavailable. Retry your answer later.' });
    // Attach feedback/score to the candidate's message
    const lastIdx = session.messages.length - 1;
    session.messages[lastIdx].feedback = aiEval.feedback;
    session.messages[lastIdx].questionScore = aiEval.questionScore;

    if (session.questionCount >= session.maxQuestions) {
      if (
        ![aiEval.communicationScore, aiEval.overallScore].every(
          (x) => Number.isFinite(x) && x >= 0 && x <= 100,
        )
      )
        return res.status(503).json({ message: 'Incomplete scoring. Please retry.' });
      session.rubric = Object.fromEntries(
        ['correctness', 'problemSolving', 'clarity', 'structure'].map((k) => [
          k,
          typeof aiEval.rubric?.[k] === 'string' ? aiEval.rubric[k].slice(0, 600) : 'Not assessed',
        ]),
      );
      session.status = 'completed';
      if (Number.isFinite(aiEval.communicationScore)) session.communicationScore = aiEval.communicationScore;
      session.overallScore = aiEval.overallScore ?? aiEval.questionScore;
      session.finalSummary = aiEval.finalSummary || 'Mock interview completed!';

      if (!req.user.planSince || session.createdAt >= req.user.planSince)
        await ActivityLog.findOneAndUpdate(
          { userId: req.user._id },
          {
            $inc: { mockInterviewsCompleted: 1 },
            $set: { lastInterviewScore: session.overallScore },
          },
          { upsert: true },
        );
    } else {
      session.questionCount += 1;
      session.messages.push({
        role: 'interviewer',
        content: aiEval.nextQuestion,
      });
    }

    await session.save();
    if (session.status === 'completed' && session.reviewId)
      await require('./practice').credit(session, req.user.planSince);
    return productive(req, res, { session });
  } catch (err) {
    console.error('Interview respond error:', err);
    return res.status(500).json({ message: 'Failed to evaluate interview response' });
  }
});

module.exports = router;
