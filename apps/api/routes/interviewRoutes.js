const express = require('express');
const { Profile, CareerPlan, InterviewSession, ActivityLog } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateInterviewStart, evaluateInterviewAnswer } = require('../services/aiPhase2Service');

const router = express.Router();

// GET /api/interview/history — List past mock interview sessions
router.get('/history', protect, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.user._id })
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
    const aiStart = await generateInterviewStart(targetRole, interviewType, profile?.toObject() || {});

    const session = await InterviewSession.create({
      userId: req.user._id,
      targetRole,
      interviewType: ['Technical', 'Behavioral', 'Mixed'].includes(interviewType)
        ? interviewType
        : 'Mixed',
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
    if (session.status === 'completed') {
      return res.status(400).json({ message: 'This interview session is already completed' });
    }

    session.messages.push({ role: 'candidate', content: answer.trim() });

    const aiEval = await evaluateInterviewAnswer(
      session.targetRole,
      session.interviewType,
      session.messages,
      session.questionCount,
      session.maxQuestions
    );

    // Attach feedback/score to the candidate's message
    const lastIdx = session.messages.length - 1;
    session.messages[lastIdx].feedback = aiEval.feedback;
    session.messages[lastIdx].questionScore = aiEval.questionScore;

    if (session.questionCount >= session.maxQuestions) {
      session.status = 'completed';
      session.overallScore = aiEval.overallScore ?? aiEval.questionScore;
      session.finalSummary = aiEval.finalSummary || 'Mock interview completed!';

      await ActivityLog.findOneAndUpdate(
        { userId: req.user._id },
        {
          $inc: { mockInterviewsCompleted: 1 },
          $set: { lastInterviewScore: session.overallScore },
        },
        { upsert: true }
      );
    } else {
      session.questionCount += 1;
      session.messages.push({
        role: 'interviewer',
        content: aiEval.nextQuestion,
      });
    }

    await session.save();
    return res.json({ session });
  } catch (err) {
    console.error('Interview respond error:', err);
    return res.status(500).json({ message: 'Failed to evaluate interview response' });
  }
});

module.exports = router;
