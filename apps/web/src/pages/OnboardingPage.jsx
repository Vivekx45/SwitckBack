import { ThemeToggle } from '../components/ui/ThemeToggle';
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
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo size="sm" />

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Badge variant={user?.accountType === 'demo' ? 'emerald' : 'neutral'} className="hidden max-w-64 truncate sm:inline-block">
              {user?.accountType === 'demo' ? `Demo: ${user?.demoId}` : user?.email}
            </Badge>
            {mode !== 'select' && (
              <Button variant="secondary" size="sm" aria-label="Switch mode" onClick={() => setMode('select')}>
                <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Switch Mode</span>
              </Button>
            )}
            <Button variant="outline" size="sm" aria-label="Sign out" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 md:py-16 sm:px-6">
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-error">
            {error}
          </div>
        )}

        {mode === 'select' && (
          <div>
            <div className="mb-10 max-w-xl">
              <p className="eyebrow mb-4">
                Your career profile
              </p>
              <h1 className="display text-5xl sm:text-6xl">
                Choose your starting point.
              </h1>
              <p className="mt-2 text-sm text-muted">
                Tell us about your background in whichever way feels easiest.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelectMode('form')}
                className="group panel p-6 text-left hover:border-pine/60 transition cursor-pointer"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-pine/30 bg-pine/10 text-pine">
                  <FileText className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-3xl text-ink group-hover:text-pine transition">
                  Guided form
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Four short steps covering your education, skills, interests,
                  and weekly study hours.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode('chat')}
                className="group panel p-6 text-left hover:border-pine/60 transition cursor-pointer"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-pine/30 bg-pine/10 text-pine">
                  <MessageSquareCode className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-3xl text-ink group-hover:text-pine transition">
                  AI conversation
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Talk through your goals with Gemini and review the profile you build together.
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
