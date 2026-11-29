import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, MessageSquareCode, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import MultiStepForm from '../components/onboarding/MultiStepForm';
import AIChatOnboarding from '../components/onboarding/AIChatOnboarding';
import ProfileSummaryCard from '../components/onboarding/ProfileSummaryCard';

export default function OnboardingPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('select'); // 'select' | 'form' | 'chat' | 'confirm'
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
      setError(err.friendlyMessage || 'Failed to save profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo size="sm" />

          <div className="flex items-center gap-3">
            <Badge variant={user?.accountType === 'demo' ? 'emerald' : 'neutral'} className="font-mono">
              {user?.accountType === 'demo' ? `Demo: ${user?.demoId}` : user?.email}
            </Badge>
            {mode !== 'select' && (
              <Button variant="secondary" size="sm" onClick={() => setMode('select')}>
                <ArrowLeft className="h-3.5 w-3.5" /> Switch Mode
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {mode === 'select' && (
          <div>
            <div className="mb-8 text-center">
              <Badge variant="accent" className="mb-3 font-mono">
                STEP 01 &bull; SMART ONBOARDING
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                How Would You Like to Onboard?
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                Choose your preferred entry mode — you can switch anytime with the Back button.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelectMode('form')}
                className="group rounded-xl border border-zinc-800 bg-[#111114] p-6 text-left hover:border-blue-500/60 transition cursor-pointer"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <FileText className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-zinc-100 group-hover:text-blue-400 transition">
                  Structured Form Mode
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Quick 4-step guided form to input your degree, skills, proficiency, interests,
                  and weekly study hours.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('chat')}
                className="group rounded-xl border border-zinc-800 bg-[#111114] p-6 text-left hover:border-emerald-500/60 transition cursor-pointer"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <MessageSquareCode className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-zinc-100 group-hover:text-emerald-400 transition">
                  AI Chat Counselor Mode
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Explain your current situation in plain English — Gemini AI extracts your profile
                  and asks smart follow-ups.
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
