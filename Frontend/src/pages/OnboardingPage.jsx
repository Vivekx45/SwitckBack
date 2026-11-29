import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, MessageSquare, ArrowLeft, LogOut, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import MultiStepForm from '../components/onboarding/MultiStepForm';
import AIChatOnboarding from '../components/onboarding/AIChatOnboarding';
import ProfileSummaryCard from '../components/onboarding/ProfileSummaryCard';

export default function OnboardingPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  // mode: 'select' | 'form' | 'chat' | 'confirm'
  const [mode, setMode] = useState('select');
  const [previousMode, setPreviousMode] = useState('form');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [profileData, setProfileData] = useState({
    name: user?.name?.startsWith('Demo (') ? '' : user?.name || '',
    onboardingMode: 'form',
    education: { degree: '', branch: '', year: '' },
    skills: [],
    interests: [],
    careerGoal: 'undecided',
    learningStyle: 'Mixed',
    weeklyHours: 10,
    targetTimeline: '12 weeks',
    primaryObjective: 'Internship / Placement',
  });

  const handleSelectMode = (chosen) => {
    setPreviousMode(chosen);
    setProfileData((prev) => ({ ...prev, onboardingMode: chosen }));
    setMode(chosen);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/onboarding/complete', profileData);
      setUser(res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Switch<span className="text-indigo-400">back</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {mode !== 'select' && (
              <button
                type="button"
                onClick={() => setMode('select')}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Switch Mode
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {mode === 'select' && (
          <div>
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-extrabold text-white">
                How Would You Like to Onboard?
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Choose your preferred style — you can always switch modes with the Back button.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelectMode('form')}
                className="group rounded-2xl border border-slate-800 bg-slate-900 p-7 text-left hover:border-indigo-500/60 transition shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition">
                  Structured Form Mode
                </h2>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Quick 4-step guided wizard to pick your degree, skills, proficiency, interests,
                  and weekly schedule.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('chat')}
                className="group rounded-2xl border border-slate-800 bg-slate-900 p-7 text-left hover:border-cyan-500/60 transition shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-600/20 text-cyan-400 border border-cyan-500/30">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                  AI Chat Counselor Mode
                </h2>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Just explain your current situation in plain English — Gemini AI extracts your
                  profile and asks smart follow-ups.
                </p>
              </button>
            </div>
          </div>
        )}

        {mode === 'form' && (
          <MultiStepForm
            profileData={profileData}
            onChange={setProfileData}
            onComplete={() => setMode('confirm')}
          />
        )}

        {mode === 'chat' && (
          <AIChatOnboarding
            profileData={profileData}
            onChange={setProfileData}
            onComplete={() => setMode('confirm')}
          />
        )}

        {mode === 'confirm' && (
          <ProfileSummaryCard
            profileData={profileData}
            onChange={setProfileData}
            onBack={() => setMode(previousMode)}
            onSubmit={handleConfirmSubmit}
            submitting={submitting}
          />
        )}
      </main>
    </div>
  );
}
