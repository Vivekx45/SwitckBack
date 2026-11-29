import { useState } from 'react';
import { Sparkles, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function ProfileSummaryCard({ profileData, onChange, onBack, onSubmit, submitting }) {
  const [newInterest, setNewInterest] = useState('');

  const updateEdu = (key, val) => {
    onChange({
      ...profileData,
      education: { ...(profileData.education || {}), [key]: val },
    });
  };

  const addInterest = (e) => {
    e.preventDefault();
    if (!newInterest.trim()) return;
    onChange({
      ...profileData,
      interests: [...(profileData.interests || []), newInterest.trim()],
    });
    setNewInterest('');
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Step Final — Verify Your Profile
          </div>
          <h2 className="text-2xl font-bold text-white">Here&apos;s What Switchback Understood</h2>
          <p className="text-sm text-slate-400">
            Review or tweak anything below so Gemini gives you accurate career guidance.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Name</label>
          <input
            type="text"
            value={profileData.name || ''}
            onChange={(e) => onChange({ ...profileData, name: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Career Goal</label>
          <input
            type="text"
            value={profileData.careerGoal || 'undecided'}
            onChange={(e) => onChange({ ...profileData, careerGoal: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Degree &amp; Branch</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Degree"
              value={profileData.education?.degree || ''}
              onChange={(e) => updateEdu('degree', e.target.value)}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Branch"
              value={profileData.education?.branch || ''}
              onChange={(e) => updateEdu('branch', e.target.value)}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">
            Year / Weekly Hours / Timeline
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Year"
              value={profileData.education?.year || ''}
              onChange={(e) => updateEdu('year', e.target.value)}
              className="w-1/3 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              min={1}
              max={60}
              value={profileData.weeklyHours || 10}
              onChange={(e) => onChange({ ...profileData, weeklyHours: Number(e.target.value) })}
              className="w-1/3 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={profileData.targetTimeline || '12 weeks'}
              onChange={(e) => onChange({ ...profileData, targetTimeline: e.target.value })}
              className="w-1/3 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
        <p className="mb-2 text-xs font-semibold text-slate-400">Skills Detected</p>
        <div className="flex flex-wrap gap-2">
          {(profileData.skills || []).length > 0 ? (
            profileData.skills.map((s, idx) => (
              <span
                key={idx}
                className="rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200"
              >
                {s.name} ({s.level})
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-500">No skills added yet (Starting from scratch!)</span>
          )}
        </div>
      </div>

      {/* Interests */}
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
        <p className="mb-2 text-xs font-semibold text-slate-400">Interests</p>
        <div className="flex flex-wrap gap-2">
          {(profileData.interests || []).map((item, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200"
            >
              {item}
            </span>
          ))}
        </div>
        <form onSubmit={addInterest} className="mt-2.5 flex gap-2">
          <input
            type="text"
            placeholder="Add interest..."
            value={newInterest}
            onChange={(e) => setNewInterest(e.target.value)}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Add
          </button>
        </form>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Edit
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition shadow-lg shadow-indigo-600/25"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Career &amp; Building Dashboard...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Confirm &amp; Analyze My Career
            </>
          )}
        </button>
      </div>
    </div>
  );
}
