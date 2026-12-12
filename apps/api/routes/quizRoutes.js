const express = require('express');
const { Profile, CareerPlan, SkillQuiz } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateSkillQuiz } = require('../services/aiService');

const router = express.Router();

// POST /api/quiz/generate — Generate a 5-Min AI Skill Verification Quiz
router.post('/generate', protect, async (req, res) => {
  try {
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);

    const targetRole = careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer';
    const aiQuiz = await generateSkillQuiz(profile?.toObject() || {}, targetRole);

    const quizDoc = await SkillQuiz.create({
      userId: req.user._id,
      targetRole,
      questions: (aiQuiz.questions || []).slice(0, 5),
    });

    // Return questions without revealing correctIndex before submission
    const safeQuestions = quizDoc.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
      skillTag: q.skillTag,
    }));

    return res.status(201).json({
      quizId: quizDoc._id,
      targetRole,
      questions: safeQuestions,
    });
  } catch (err) {
    console.error('Quiz generate error:', err);
    return res.status(500).json({ message: 'Failed to generate 5-Min AI Quiz' });
  }
});

// POST /api/quiz/submit — Grade answers and recalibrate Readiness Score + Radar
router.post('/submit', protect, async (req, res) => {
  try {
    const { quizId, answers = [] } = req.body; // answers: array of selected indices [0..3]
    const quizDoc = await SkillQuiz.findOne({ _id: quizId, userId: req.user._id });
    if (!quizDoc) {
      return res.status(404).json({ message: 'Quiz session not found' });
    }

    let correctCount = 0;
    const feedback = quizDoc.questions.map((q, idx) => {
      const userAnswer = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = userAnswer === q.correctIndex;
      if (isCorrect) correctCount += 1;
      q.userAnswer = userAnswer;
      return {
        question: q.question,
        skillTag: q.skillTag,
        userAnswer,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = quizDoc.questions.length || 5;
    const scorePercent = Math.round((correctCount / total) * 100);
    quizDoc.scorePercent = scorePercent;
    quizDoc.completedAt = new Date();
    await quizDoc.save();

    // Recalibrate CareerPlan readinessScore & radarData based on verified quiz score
    const careerPlan = await CareerPlan.findOne({ userId: req.user._id });
    if (careerPlan) {
      const blendedScore = Math.min(
        100,
        Math.max(10, Math.round(careerPlan.readinessScore * 0.55 + scorePercent * 0.45))
      );
      careerPlan.readinessScore = blendedScore;

      // Boost or adjust radar values slightly toward verified score
      careerPlan.radarData = (careerPlan.radarData || []).map((item) => ({
        domain: item.domain,
        current: Math.min(100, Math.max(15, Math.round(item.current * 0.6 + scorePercent * 0.4))),
        benchmark: item.benchmark,
      }));
      await careerPlan.save();
    }

    return res.json({
      scorePercent,
      correctCount,
      total,
      feedback,
      careerPlan,
    });
  } catch (err) {
    console.error('Quiz submit error:', err);
    return res.status(500).json({ message: 'Failed to submit quiz' });
  }
});

module.exports = router;
