import { useState } from 'react';
import { Plus, X, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

const QUICK_SKILLS = [
  'Python',
  'JavaScript',
  'HTML/CSS',
  'React',
  'Node.js',
  'Java',
  'C++',
  'SQL',
  'Git',
  'Machine Learning',
  'Data Structures',
];

const INTEREST_OPTIONS = [
  'Web Development',
  'Artificial Intelligence & ML',
  'Data Science & Analytics',
  'Cloud & DevOps',
  'Cybersecurity',
  'Mobile App Development',
  'UI/UX Design',
  'Competitive Programming',
];

const CAREER_GOALS = [
  { value: 'undecided', label: "I'm Not Sure — Guide Me with AI" },
  { value: 'Full Stack Developer', label: 'Full Stack Developer' },
  { value: 'AI/ML Engineer', label: 'AI / ML Engineer' },
  { value: 'Data Scientist', label: 'Data Scientist' },
  { value: 'Frontend Developer', label: 'Frontend Developer' },
  { value: 'Backend Developer', label: 'Backend Developer' },
  { value: 'Cloud & DevOps Engineer', label: 'Cloud / DevOps Engineer' },
  { value: 'Cybersecurity Analyst', label: 'Cybersecurity Analyst' },
];

export default function MultiStepForm({ profileData, onChange, onComplete }) {
  const [step, setStep] = useState(1);
  const [customSkill, setCustomSkill] = useState('');
  const [customLevel, setCustomLevel] = useState('Beginner');

  const updateField = (key, val) => {
    onChange({ ...profileData, [key]: val });
  };

  const updateEdu = (key, val) => {
    onChange({
      ...profileData,
      education: { ...(profileData.education || {}), [key]: val },
    });
  };

  const toggleSkill = (name, level = 'Beginner') => {
    const existing = profileData.skills || [];
    const found = existing.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (found) {
      updateField(
        'skills',
        existing.filter((s) => s.name.toLowerCase() !== name.toLowerCase())
      );
    } else {
      updateField('skills', [...existing, { name, level }]);
    }
  };

  const setSkillLevel = (name, level) => {
    const existing = profileData.skills || [];
    updateField(
      'skills',
      existing.map((s) => (s.name === name ? { ...s, level } : s))
    );
  };

  const addCustomSkill = (e) => {
    e.preventDefault();
    if (!customSkill.trim()) return;
    const exists = (profileData.skills || []).some(
      (s) => s.name.toLowerCase() === customSkill.trim().toLowerCase()
    );
    if (!exists) {
      updateField('skills', [
        ...(profileData.skills || []),
        { name: customSkill.trim(), level: customLevel },
      ]);
    }
    setCustomSkill('');
  };

  const toggleInterest = (interest) => {
    const existing = profileData.interests || [];
    if (existing.includes(interest)) {
      updateField(
        'interests',
        existing.filter((i) => i !== interest)
      );
    } else {
      updateField('interests', [...existing, interest]);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-xl">
      {/* Progress Steps */}
      <div className="mb-6 flex items-center justify-between">
        {[1, 2, 3, 4].map((num) => (
          <div key={num} className="flex flex-1 items-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                step >= num
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-700 bg-slate-950 text-slate-500'
              }`}
            >
              {step > num ? <CheckCircle2 className="h-4 w-4" /> : num}
            </div>
            {num < 4 && (
              <div
                className={`mx-2 h-0.5 flex-1 ${step > num ? 'bg-indigo-600' : 'bg-slate-800'}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Name & Education */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Your Academic Background</h2>
            <p className="text-sm text-slate-400">
              Help Switchback tailor guidance to your current stage.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Your Name</label>
            <input
              type="text"
              placeholder="e.g. Vivek Sharma"
              value={profileData.name || ''}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Degree / Level
              </label>
              <input
                type="text"
                placeholder="e.g. B.Tech, BCA, 12th"
                value={profileData.education?.degree || ''}
                onChange={(e) => updateEdu('degree', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Branch / Stream
              </label>
              <input
                type="text"
                placeholder="e.g. Computer Science"
                value={profileData.education?.branch || ''}
                onChange={(e) => updateEdu('branch', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Current Year
              </label>
              <select
                value={profileData.education?.year || ''}
                onChange={(e) => updateEdu('year', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="Final Year">Final Year</option>
                <option value="Recent Graduate">Recent Graduate</option>
                <option value="High School">High School</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Current Skills */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Your Current Skills</h2>
            <p className="text-sm text-slate-400">
              Select skills you already know and rate your proficiency.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_SKILLS.map((skill) => {
              const selected = (profileData.skills || []).some(
                (s) => s.name.toLowerCase() === skill.toLowerCase()
              );
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {skill}
                </button>
              );
            })}
          </div>

          <form onSubmit={addCustomSkill} className="flex gap-2">
            <input
              type="text"
              placeholder="Add another skill (e.g. Docker, TypeScript)"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={customLevel}
              onChange={(e) => setCustomLevel(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          {(profileData.skills || []).length > 0 && (
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-xs font-semibold text-slate-400">Rate Selected Skills:</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {profileData.skills.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2"
                  >
                    <span className="text-xs font-semibold text-white">{s.name}</span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={s.level}
                        onChange={(e) => setSkillLevel(s.name, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-xs text-indigo-300"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleSkill(s.name)}
                        className="text-slate-500 hover:text-red-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Interests & Career Goal */}
      {step === 3 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Interests &amp; Career Goal</h2>
            <p className="text-sm text-slate-400">
              Not sure yet? Select &ldquo;I&apos;m Not Sure&rdquo; and AI will guide you with today&apos;s trends.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Tech Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = (profileData.interests || []).includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Target Career Goal
            </label>
            <select
              value={profileData.careerGoal || 'undecided'}
              onChange={(e) => updateField('careerGoal', e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {CAREER_GOALS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Step 4: Commitment & Learning Style */}
      {step === 4 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Schedule &amp; Learning Preferences</h2>
            <p className="text-sm text-slate-400">
              So your roadmap and daily/weekly tasks match your real availability.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Weekly Study Hours: <span className="text-indigo-400">{profileData.weeklyHours || 10} hrs/week</span>
              </label>
              <input
                type="range"
                min={3}
                max={40}
                value={profileData.weeklyHours || 10}
                onChange={(e) => updateField('weeklyHours', Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Target Timeline
              </label>
              <select
                value={profileData.targetTimeline || '12 weeks'}
                onChange={(e) => updateField('targetTimeline', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="8 weeks">8 weeks (Intensive)</option>
                <option value="12 weeks">12 weeks (Standard)</option>
                <option value="6 months">6 months (Steady)</option>
                <option value="1 year">1 year (Long-term)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Preferred Learning Style
              </label>
              <select
                value={profileData.learningStyle || 'Mixed'}
                onChange={(e) => updateField('learningStyle', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="Hands-on Projects">Hands-on Projects</option>
                <option value="Video Courses">Video Courses</option>
                <option value="Reading & Docs">Reading &amp; Docs</option>
                <option value="Mixed">Mixed (Balanced)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Primary Objective
              </label>
              <select
                value={profileData.primaryObjective || 'Internship / Placement'}
                onChange={(e) => updateField('primaryObjective', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="Internship / Placement">Internship / Campus Placement</option>
                <option value="First Tech Job">First Full-Time Tech Job</option>
                <option value="Skill Upgrade">Skill Upgrade &amp; Portfolio</option>
                <option value="Career Switch">Career Switch</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            Next Step <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onComplete}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition"
          >
            Review Profile Summary <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
