import { useState } from 'react';
import { Sparkles, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';

export default function ProfileSummaryCard({ profileData, onChange, onBack, onSubmit, submitting }) {
  const [newInterest, setNewInterest] = useState('');

  const updateEdu = (key, val) => {
    onChange({ ...profileData, education: { ...(profileData.education || {}), [key]: val } });
  };

  const addInterest = (e) => {
    e.preventDefault();
    if (!newInterest.trim()) return;
    onChange({ ...profileData, interests: [...(profileData.interests || []), newInterest.trim()] });
    setNewInterest('');
  };

  return (
    <div className="panel p-6 sm:p-8">
      <div className="mb-6">
        <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-pine">
          <CheckCircle2 className="h-3.5 w-3.5" /> FINAL STEP &bull; VERIFY PROFILE
        </div>
        <h2 className="font-serif text-3xl tracking-tight text-ink">Here&apos;s What Switchback Understood</h2>
        <p className="text-sm text-muted">
          Review or tweak anything below so Gemini gives you accurate career guidance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted">Name</label>
          <input
            type="text"
            aria-label="Name"
              value={profileData.name || ''}
            onChange={(e) => onChange({ ...profileData, name: e.target.value })}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted">Career Goal</label>
          <input
            type="text"
            aria-label="Career goal"
              value={profileData.careerGoal || 'undecided'}
            onChange={(e) => onChange({ ...profileData, careerGoal: e.target.value })}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted">Degree &amp; Branch</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Degree"
              value={profileData.education?.degree || ''}
              onChange={(e) => updateEdu('degree', e.target.value)}
              className="w-1/2 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
            <input
              type="text"
              placeholder="Branch"
              value={profileData.education?.branch || ''}
              onChange={(e) => updateEdu('branch', e.target.value)}
              className="w-1/2 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted">
            Year / Hrs per Wk / Timeline
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Year"
              value={profileData.education?.year || ''}
              onChange={(e) => updateEdu('year', e.target.value)}
              className="w-1/3 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
            <input
              type="number"
              min={1}
              max={60}
              aria-label="Weekly hours"
              value={profileData.weeklyHours || 10}
              onChange={(e) => onChange({ ...profileData, weeklyHours: Number(e.target.value) })}
              className="w-1/3 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
            <input
              type="text"
              aria-label="Target timeline"
              value={profileData.targetTimeline || '12 weeks'}
              onChange={(e) => onChange({ ...profileData, targetTimeline: e.target.value })}
              className="w-1/3 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-line bg-paper p-4">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">Skills Detected</p>
        <div className="flex flex-wrap gap-2">
          {(profileData.skills || []).length > 0 ? (
            profileData.skills.map((s, idx) => (
              <span
                key={idx}
                className="rounded-md border border-pine/30 bg-pine/10 px-2.5 py-1 text-xs font-medium text-pine"
              >
                {s.name} ({s.level})
              </span>
            ))
          ) : (
            <span className="text-sm text-muted">No skills added yet (Starting from scratch!)</span>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-line bg-paper p-4">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">Interests</p>
        <div className="flex flex-wrap gap-2">
          {(profileData.interests || []).map((item, idx) => (
            <span
              key={idx}
              className="rounded-md border border-pine/30 bg-pine/10 px-2.5 py-1 text-xs font-medium text-pine"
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
            className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-3 py-1.5 text-xs text-ink"
          />
          <Button type="submit" variant="secondary" size="sm">Add</Button>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 items-center justify-between border-t border-line/80 pt-5">
        <Button variant="outline" size="sm" onClick={onBack} disabled={submitting}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Edit
        </Button>

        <Button variant="accent" size="md" onClick={onSubmit} disabled={submitting}>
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
        </Button>
      </div>
    </div>
  );
}
