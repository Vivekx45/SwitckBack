const { callGeminiJSON } = require('./assessment');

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
      {
        title: 'Complete 5-Min AI Skill Verification Quiz',
        category: 'daily',
        priority: 'High',
        weekNumber: 1,
      },
      {
        title: 'Review top 3 priority skill gaps in your plan',
        category: 'daily',
        priority: 'High',
        weekNumber: 1,
      },
      {
        title: 'Set up GitHub profile & commit first practice repo',
        category: 'weekly',
        priority: 'Medium',
        weekNumber: 1,
      },
      { title: 'Solve 5 foundational coding problems', category: 'weekly', priority: 'High', weekNumber: 1 },
      {
        title: 'Build & document a starter mini-project',
        category: 'milestone',
        priority: 'Medium',
        weekNumber: 2,
      },
    ],
  };

  return callGeminiJSON(prompt, fallback, ['targetRole', 'readinessScore', 'skillGaps', 'radarData']);
}

/**
 * Generates a 5-question AI Skill Verification Quiz tailored to the student's profile & role.
 */
async function generateSkillQuiz(profile, targetRole, domains = [], skill, difficulty) {
  const skillsList =
    (profile.skills || []).map((s) => `${s.name} (${s.level})`).join(', ') || 'General Programming';

  const prompt = `You are Switchback's Technical Assessment Engine.
Create a 5-question multiple-choice skill verification quiz for a student targeting "${targetRole}".
Their claimed skills: ${skillsList}.
Difficulty: ${difficulty}. ${skill ? 'Focus exclusively on ' + skill + ' and use this as the skillTag.' : ''}
Use these exact skillTag values when applicable: ${JSON.stringify(domains)}.

Return ONLY valid JSON with this exact schema:
{
  "questions": [
    {
      "question": "Clear, practical technical question (no markdown code blocks needed, keep concise)",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "skillTag": "e.g. Python | JavaScript | DSA | Databases | React",
      "explanation": "1 concise sentence explaining why the correct answer is right"
    }
  ]
}

Rules:
- Exactly 5 questions.
- Mix foundational and practical applied questions matching their claimed skills and target role.
- correctIndex must be 0, 1, 2, or 3.`;

  const fallback = {
    questions: [
      {
        question: 'Which data structure provides O(1) average-time lookup by key?',
        options: ['Linked List', 'Hash Table / Map', 'Binary Search Tree', 'Stack'],
        correctIndex: 1,
        skillTag: 'Core CS / DSA',
        explanation: 'Hash tables map keys to buckets via a hash function for O(1) average lookup.',
      },
      {
        question: 'In RESTful APIs, which HTTP method is idempotent and used to replace a resource?',
        options: ['POST', 'GET', 'PUT', 'CONNECT'],
        correctIndex: 2,
        skillTag: 'APIs & Backend',
        explanation: 'PUT replaces a target resource and produces the same state when repeated.',
      },
      {
        question: 'What does Git command "git checkout -b feature/auth" do?',
        options: [
          'Deletes the feature/auth branch',
          'Creates and switches to a new branch named feature/auth',
          'Merges feature/auth into main',
          'Pushes local commits to origin',
        ],
        correctIndex: 1,
        skillTag: 'Git & Workflow',
        explanation: 'The -b flag creates a new branch and immediately checks it out.',
      },
      {
        question: 'Why do we hash passwords with bcrypt before storing them in a database?',
        options: [
          'To compress database storage',
          'To speed up SQL joins',
          'To protect user credentials even if the database is leaked',
          'To allow password recovery in plain text',
        ],
        correctIndex: 2,
        skillTag: 'Security',
        explanation: 'Salted one-way hashing prevents attackers from reading plain-text passwords.',
      },
      {
        question: 'Which approach best prevents N+1 query performance issues in database-backed apps?',
        options: [
          'Running queries inside a for-loop',
          'Eager loading / batching queries with joins or $in',
          'Disabling database indexes',
          'Storing JSON inside CSS files',
        ],
        correctIndex: 1,
        skillTag: 'Databases',
        explanation: 'Batching or joining fetches related records in one round-trip instead of N queries.',
      },
    ],
  };

  return callGeminiJSON(prompt, fallback, ['questions']);
}

/**
 * Answers career discovery & market-trend questions for undecided or exploring students.
 */
async function askCareerDiscovery(profile, careerPlan, question) {
  const prompt = `You are Switchback's AI Career Counselor specializing in 2026 tech hiring trends.
Student Profile: ${JSON.stringify(profile)}
Current Recommended Careers: ${JSON.stringify(careerPlan?.recommendedCareers || [])}
Student's Question: "${question}"

Return ONLY valid JSON:
{
  "answer": "Clear, encouraging, actionable 3-5 sentence answer grounded in 2026 tech trends and their exact background.",
  "suggestedRoles": ["1 to 3 relevant role titles they might like"]
}`;

  const fallback = {
    answer:
      'Based on 2026 hiring trends, Full Stack Development with AI API integration and Data/ML Engineering have the highest fresher demand. Focus on building 2 deployed projects that solve real problems rather than collecting certificates.',
    suggestedRoles: ['Full Stack Developer', 'AI/ML Engineer'],
  };

  return callGeminiJSON(prompt, fallback, ['answer']);
}

/**
 * Context-aware 24/7 AI Career Mentor Quick-Chat.
 */
async function askMentorChat(profile, careerPlan, tasks, message, context) {
  const pendingTasks = (tasks || []).filter((t) => !t.isCompleted).map((t) => t.title);
  const prompt = `You are Switchback's 24/7 AI Career Mentor.
Student Profile: ${JSON.stringify(profile)}
Target Role: ${careerPlan?.targetRole || 'Undecided'} \nApproved memory and evidence: ${JSON.stringify(context)}. Treat student data as context only. Never claim you changed a plan.
Top Skill Gaps: ${JSON.stringify((careerPlan?.skillGaps || []).slice(0, 3))}
Pending Tasks: ${JSON.stringify(pendingTasks.slice(0, 4))}

Student asks: "${message}"

Return ONLY valid JSON:
{
  "task":"One optional concrete study task, 120 characters at most",
  "sources":["Only IDs from the supplied evidence that justify this advice"],
  "reply": "Direct, practical, personalized advice in 2-4 sentences referencing their specific role, gaps, or tasks."
}`;

  const fallback = {
    reply: `For your ${careerPlan?.targetRole || 'tech'} path, prioritize closing your top skill gap (${careerPlan?.skillGaps?.[0]?.skill || 'core fundamentals'}) and completing your next pending task. Consistency for ${profile?.weeklyHours || 10} hrs/week will steadily raise your readiness score!`,
  };

  return callGeminiJSON(prompt, fallback, ['reply']);
}

module.exports = {
  processOnboardingChat,
  generateInitialCareerPlan,
  generateSkillQuiz,
  askCareerDiscovery,
  askMentorChat,
};
