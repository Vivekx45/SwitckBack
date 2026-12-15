const express = require('express');
const { Profile, CareerPlan, SkillQuiz } = require('../../../packages/database');
const { protect } = require('../middleware/authMiddleware');
const { generateSkillQuiz } = require('../services/aiService');

const { productive } = require('../services/activity');
const {skillId}=require('../services/workspace')
const router = express.Router();

// POST /api/quiz/generate — Generate a 5-Min AI Skill Verification Quiz
router.post('/generate', protect, async (req, res) => {
  try {
    const [profile, careerPlan] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      CareerPlan.findOne({ userId: req.user._id }),
    ]);

    const targetRole = careerPlan?.targetRole || profile?.careerGoal || 'Full Stack Developer';
    if (careerPlan?.isFallback) return res.status(503).json({ message: 'Retry career assessment first.' });
    const skill = req.body?.skill;
    const catalog=new Map([...(careerPlan?.radarData||[]).map(x=>x.domain),...(careerPlan?.skillGaps||[]).map(x=>x.skill),...(profile?.skills||[]).map(x=>x.name)].filter(Boolean).map(x=>[skillId(x),x]))
    const previous = await SkillQuiz.find({
      ...require('../services/workspace').active(req),
      targetRole,
      assessed: true,
      completedAt: { $ne: null },
    })
      .sort({ completedAt: -1 })
      .limit(100);
    for(const row of previous)for(const tag of Object.keys(row.results||{}))if(!catalog.has(skillId(tag)))catalog.set(skillId(tag),tag)
    if(skill&&!catalog.has(skillId(skill)))return res.status(400).json({message:'Choose a skill from your plan.'})
    const scores = previous.map((q) => (skill ? q.results?.[skill] : q.scorePercent)).filter(Number.isFinite);
    const difficulty =
      scores[0] < 50
        ? 'Beginner'
        : scores.length >= 2 && scores.slice(0, 2).every((v) => v >= 80)
          ? 'Advanced'
          : 'Intermediate';
    const aiQuiz = await generateSkillQuiz(
      profile?.toObject() || {},
      targetRole,
      [...catalog.values()],
      skill,
      difficulty,
    );

    if (
      aiQuiz.isFallback ||
      !Array.isArray(aiQuiz.questions) ||
      aiQuiz.questions.length < 5 ||
      aiQuiz.questions
        .slice(0, 5)
        .some(
          (q) =>
            !q?.question ||
            typeof q.skillTag !== 'string' ||
            !q.skillTag.trim() || (skill && skillId(q.skillTag)!==skillId(skill)) ||
            !Array.isArray(q.options) ||
            q.options.length !== 4 ||
            q.options.some((o) => typeof o !== 'string' || !o.trim()) ||
            !Number.isInteger(q.correctIndex) ||
            !q.options[q.correctIndex],
        )
    ) {
      return res.status(503).json({ message: 'Skill assessments unavailable. Please retry later.' });
    }
    const quizDoc = await SkillQuiz.create({
      userId: req.user._id,
      targetRole,
      assessed: true,
      difficulty,
      planVersion:profile?.activeVersion||'initial',
      questions:aiQuiz.questions.slice(0,5).map(q=>{
       const tag=catalog.get(skillId(q.skillTag))||q.skillTag.trim()
       return {...q,skillTag:tag,skillId:skillId(tag)}
      }),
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

    if (!quizDoc.assessed) return res.status(409).json({ message: 'Please generate a new quiz.' });
    if (quizDoc.completedAt) return res.status(409).json({ message: 'Quiz already submitted.' });
    if (
      !Array.isArray(answers) ||
      !quizDoc.questions.length ||
      answers.length !== quizDoc.questions.length ||
      quizDoc.questions.some((q, i) => !Number.isInteger(answers[i]) || !q.options[answers[i]])
    ) {
      return res.status(400).json({ message: 'Select an answer for each question.' });
    }
    const profile=await Profile.findOne({userId:req.user._id})
    if(quizDoc.planVersion&&quizDoc.planVersion!==(profile?.activeVersion||'initial'))return res.status(409).json({message:'Your plan changed. Start a new quiz.'})
    const careerPlan = await CareerPlan.findOne({ userId: req.user._id });
    if (
      (req.user.planSince && quizDoc.createdAt < req.user.planSince) ||
      !careerPlan ||
      careerPlan.targetRole !== quizDoc.targetRole ||
      careerPlan.isFallback
    ) {
      return res.status(409).json({ message: 'Refresh your career assessment before taking a new quiz.' });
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
    const results = Object.create(null);
    for (const tag of new Set(
      feedback
        .map((f) => f.skillTag)
        .filter((t) => t && !t.startsWith('$') && !Object.hasOwn(Object.prototype, t)),
    )) {
      const rows = feedback.filter((q) => q.skillTag === tag);
      results[tag] = Math.round((100 * rows.filter((q) => q.isCorrect).length) / rows.length);
    }
    const saved = await SkillQuiz.findOneAndUpdate(
      { _id: quizDoc._id, userId: req.user._id, completedAt: null },
      { results, scorePercent, completedAt: new Date(), questions: quizDoc.questions },
    );
    if (!saved) return res.status(409).json({ message: 'Quiz already submitted.' });

    {
      const { readiness } = require('../services/workspace');
      careerPlan.readinessScore = (await readiness(req)).score;

      for (const item of careerPlan.radarData) {
        const matched = feedback.filter(
          (q) => q.skillTag?.trim().toLowerCase() === item.domain?.trim().toLowerCase(),
        );
        if (!matched.length) continue;
        const percent = (100 * matched.filter((q) => q.isCorrect).length) / matched.length;
        item.current = Math.round(item.current * 0.6 + percent * 0.4);
      }
      await careerPlan.save();
    }

    return productive(req, res, {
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
