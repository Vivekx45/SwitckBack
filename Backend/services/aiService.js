const { callGeminiJSON } = require('../config/gemini');

/**
 * Extracts structured student profile fields from a conversational onboarding chat.
 */
async function processOnboardingChat(messages = [], currentProfile = {}) {
  const conversationText = messages
    .map((m) => `${m.role === 'user' ? 'Student' : 'Counselor'}: ${m.content}`)
    .join('\n');

  const prompt = `You are Switchback's friendly AI Career Counselor.
Analyze the conversation below and extract structured profile details for a student.
Already known profile data: ${JSON.stringify(currentProfile)}

Conversation:
${conversationText}

Return ONLY valid JSON with this exact schema:
{
  "reply": "A warm, concise 1-3 sentence response. If key fields are still missing, ask for 1-2 of them naturally. If enough info is gathered, tell them to review their summary card.",
  "isComplete": boolean,
  "missingFields": ["list of missing important fields if any, e.g. weeklyHours, careerGoal"],
  "extractedProfile": {
    "name": "string or empty",
    "education": {
      "degree": "string (e.g. B.Tech, BCA, B.Sc, 12th, Working)",
      "branch": "string (e.g. Computer Science, IT, ECE, Other)",
      "year": "string (e.g. 1st Year, 2nd Year, 3rd Year, Final Year, Graduate)"
    },
    "skills": [
      { "name": "string", "level": "Beginner | Intermediate | Advanced" }
    ],
    "interests": ["string"],
    "careerGoal": "string (e.g. Full Stack Developer, AI/ML Engineer, Data Scientist, or 'undecided')",
    "learningStyle": "Hands-on Projects | Video Courses | Reading & Docs | Mixed",
    "weeklyHours": number,
    "targetTimeline": "string (e.g. 12 weeks, 6 months)",
    "primaryObjective": "string (e.g. Internship, Full-time Placement, Upskilling, Career Switch)"
  }
}

Rules:
- Preserve previously known values unless the student updated them.
- Set isComplete = true once you have at least education, 1+ skills or interests, careerGoal (even if 'undecided'), and weeklyHours (default 10 if mentioned vaguely).`;

  const fallback = {
    reply:
      'Thanks for sharing! Could you tell me your current degree/year, what tech skills you know so far, and how many hours per week you can study?',
    isComplete: false,
    missingFields: ['education', 'skills', 'weeklyHours'],
    extractedProfile: {
      name: currentProfile.name || '',
      education: currentProfile.education || { degree: '', branch: '', year: '' },
      skills: currentProfile.skills || [],
      interests: currentProfile.interests || [],
      careerGoal: currentProfile.careerGoal || 'undecided',
      learningStyle: currentProfile.learningStyle || 'Mixed',
      weeklyHours: currentProfile.weeklyHours || 10,
      targetTimeline: currentProfile.targetTimeline || '12 weeks',
      primaryObjective: currentProfile.primaryObjective || 'Internship / Placement',
    },
  };

  return callGeminiJSON(prompt, fallback, ['reply', 'extractedProfile']);
}

/**
 * Generates initial CareerPlan (Readiness, Gaps, Radar, Recommendations) & starter tasks.
 */
async function generateInitialCareerPlan(profile) {
  const isUndecided =
    !profile.careerGoal ||
    profile.careerGoal.toLowerCase() === 'undecided' ||
    profile.careerGoal.toLowerCase().includes('not sure');

  const prompt = `You are Switchback's Senior Tech Career Architect.
Analyze this student profile and generate an accurate, realistic initial assessment for their "Where You Stand" Dashboard.

Student Profile:
${JSON.stringify(profile)}

Return ONLY valid JSON with this exact schema:
{
  "targetRole": "string (if careerGoal is undecided, pick the #1 best-fit role based on their interests/skills, e.g. 'AI/ML Engineer' or 'Full Stack Developer')",
  "readinessScore": number (0 to 100 integer reflecting realistic current readiness),
  "strengths": ["3 to 4 concise strengths based on their current skills/background"],
  "skillGaps": [
    {
      "skill": "string",
      "priority": "High | Medium | Low",
      "difficulty": "Easy | Medium | Hard",
      "reason": "1 concise sentence why this gap matters for the target role"
    }
  ],
  "radarData": [
    { "domain": "Programming", "current": 0-100, "benchmark": 80 },
    { "domain": "Core CS / DSA", "current": 0-100, "benchmark": 75 },
    { "domain": "Frameworks & Tools", "current": 0-100, "benchmark": 80 },
    { "domain": "Databases & APIs", "current": 0-100, "benchmark": 75 },
    { "domain": "Projects & Git", "current": 0-100, "benchmark": 75 }
  ],
  "recommendedCareers": [
    {
      "title": "string (top 3-4 trending 2026 tech roles matching their profile)",
      "matchScore": number (60-98),
      "salaryRange": "string (e.g. ₹6L - ₹14L / yr or $75k - $120k)",
      "demand": "High | Very High | Growing",
      "reason": "1 concise sentence why it fits them"
    }
  ],
  "nextBestAction": "1 clear, specific action they should do today",
  "starterTasks": [
    {
      "title": "string (actionable task)",
      "category": "daily | weekly | milestone",
      "priority": "High | Medium | Low",
      "weekNumber": 1
    }
  ]
}

Rules:
- Provide 4 to 5 skillGaps, 3 to 4 recommendedCareers${isUndecided ? ' (especially important since the student is undecided!)' : ''}, and 5 to 6 starterTasks.
- Keep radarData to 5-6 clear domains tailored to their targetRole.`;

  const fallbackRole = isUndecided ? 'Full Stack Developer' : profile.careerGoal;
  const fallback = {
    targetRole: fallbackRole,
    readinessScore: 38,
    strengths: [
      ...(profile.skills?.slice(0, 2).map((s) => `${s.name} (${s.level})`) || ['Foundational curiosity']),
      'Clear willingness to commit weekly study hours',
    ],
    skillGaps: [
      {
        skill: 'Data Structures & Problem Solving',
        priority: 'High',
        difficulty: 'Medium',
        reason: 'Essential for technical screening rounds and writing efficient code.',
      },
      {
        skill: 'Backend APIs & Database Design',
        priority: 'High',
        difficulty: 'Medium',
        reason: 'Required to build end-to-end production applications.',
      },
      {
        skill: 'Git & Deployed Portfolio Projects',
        priority: 'Medium',
        difficulty: 'Easy',
        reason: 'Recruiters evaluate real deployed work over certificates.',
      },
    ],
    radarData: [
      { domain: 'Programming', current: 45, benchmark: 80 },
      { domain: 'Core CS / DSA', current: 30, benchmark: 75 },
      { domain: 'Frameworks', current: 35, benchmark: 80 },
      { domain: 'Databases & APIs', current: 25, benchmark: 75 },
      { domain: 'Projects & Git', current: 30, benchmark: 75 },
    ],
    recommendedCareers: [
      {
        title: 'Full Stack Developer',
        matchScore: 88,
        salaryRange: '₹6L – ₹15L / yr',
        demand: 'Very High',
        reason: 'Strongest entry path with high internship and fresher hiring volume.',
      },
      {
        title: 'AI / ML Engineer',
        matchScore: 82,
        salaryRange: '₹8L – ₹18L / yr',
        demand: 'Very High',
        reason: 'Fast-growing domain combining Python, data, and LLM integration.',
      },
      {
        title: 'Cloud & DevOps Engineer',
        matchScore: 74,
        salaryRange: '₹7L – ₹16L / yr',
        demand: 'High',
        reason: 'High demand for automation, CI/CD, and scalable infrastructure.',
      },
    ],
    nextBestAction: 'Take the 5-Minute AI Skill Verification Quiz to calibrate your exact score.',
    starterTasks: [
      { title: 'Complete 5-Min AI Skill Verification Quiz', category: 'daily', priority: 'High', weekNumber: 1 },
      { title: 'Review top 3 priority skill gaps in your plan', category: 'daily', priority: 'High', weekNumber: 1 },
      { title: 'Set up GitHub profile & commit first practice repo', category: 'weekly', priority: 'Medium', weekNumber: 1 },
      { title: 'Solve 5 foundational coding problems', category: 'weekly', priority: 'High', weekNumber: 1 },
      { title: 'Build & document a starter mini-project', category: 'milestone', priority: 'Medium', weekNumber: 2 },
    ],
  };

  return callGeminiJSON(prompt, fallback, [
    'targetRole',
    'readinessScore',
    'skillGaps',
    'radarData',
  ]);
}

module.exports = { processOnboardingChat, generateInitialCareerPlan };
