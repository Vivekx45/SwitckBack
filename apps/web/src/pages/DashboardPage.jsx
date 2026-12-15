import { Progress } from '../components/dashboard/Settings';
import { useData } from '../components/dashboard/Tools';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { lazy, Suspense, useEffect, useState } from 'react';
import {
  LogOut,
  MessageCircle,
  Loader2,
  LayoutDashboard,
  Map,
  FolderGit2,
  Mic,
  FileText,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import ReadinessBanner from '../components/dashboard/ReadinessBanner';
import CareerDiscoveryPanel from '../components/dashboard/CareerDiscoveryPanel';
const SkillRadarAndGaps = lazy(() => import('../components/dashboard/SkillRadarAndGaps'));
import DailyWeeklyTasks from '../components/dashboard/DailyWeeklyTasks';
import CalendarWidget from '../components/dashboard/CalendarWidget';
import ActionWidgets from '../components/dashboard/ActionWidgets';
import AIMentorQuickChat from '../components/dashboard/AIMentorQuickChat';
import SkillQuizModal from '../components/dashboard/SkillQuizModal';
import RoadmapView from '../components/dashboard/RoadmapView';
import ProjectsView from '../components/dashboard/ProjectsView';
import MockInterviewView from '../components/dashboard/MockInterviewView';
import ResumeStudioView from '../components/dashboard/ResumeStudioView';

import Settings from '../components/dashboard/Settings';
import Planner,{Reminders} from '../components/dashboard/Planner';
import Practice from '../components/dashboard/Practice';
import Jobs from '../components/dashboard/Jobs';
import Community from '../components/dashboard/Community';
const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'projects', label: 'Project Workshop', icon: FolderGit2 },
  { id: 'interview', label: 'Mock Interview', icon: Mic },
  { id: 'Settings', label: 'Settings', icon: LayoutDashboard },
  { id: 'Planner', label: 'Study planner', icon: Map },
  { id: 'Practice', label: 'Practice & portfolio', icon: FolderGit2 },
  { id: 'Jobs', label: 'Applications', icon: FileText },
  { id: 'Community', label: 'Community', icon: MessageCircle },
  { id: 'resume', label: 'Resume Studio', icon: FileText },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [profile, setProfile] = useState(null);
  const [careerPlan, setCareerPlan] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activityLog, setActivityLog] = useState(null);
  const [recentQuiz, setRecentQuiz] = useState(null);

  const [showDiscovery, setShowDiscovery] = useState(false);
  const [zone, setZone] = useState('');
  const [refresh, bump] = useState(0);
  const [skill, focus] = useState('');
  const readiness = useData('/dashboard/readiness', refresh);
  const [quizOpen, setQuizOpen] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);

  useEffect(() => {
    const update = ({ detail }) => {
      bump((v) => v + 1);
      setActivityLog((prev) => ({ ...prev, streakDays: detail }));
    };
    window.addEventListener('study-streak', update);
    return () => window.removeEventListener('study-streak', update);
  }, []);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => {
        setProfile(res.data.profile);
        setZone(res.data.zone);
        setCareerPlan(res.data.careerPlan);
        setTasks(res.data.tasks || []);
        setActivityLog(res.data.activityLog);
        setRecentQuiz(res.data.recentQuiz);

        const goal = res.data.profile?.careerGoal?.toLowerCase() || '';
        if (res.data.careerPlan?.isFallback || !goal || goal === 'undecided' || goal.includes('not sure')) {
          setShowDiscovery(true);
        }
      })
      .catch((err) => {
        setLoadError(err.friendlyMessage || 'Failed to load dashboard data.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper text-sm text-muted">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-pine" />
        Opening your workspace…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink pb-20">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <Badge
              variant={user?.accountType === 'demo' ? 'emerald' : 'neutral'}
              className="hidden sm:inline-flex font-mono"
            >
              {user?.accountType === 'demo' ? `Demo: ${user.demoId}` : user?.email}
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Button variant="secondary" size="sm" aria-label="AI Mentor" onClick={() => setMentorOpen(true)}>
              <MessageCircle className="h-3.5 w-3.5 text-pine" />{' '}
              <span className="hidden sm:inline">AI Mentor</span>
            </Button>
            <Button variant="outline" size="sm" aria-label="Sign out" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>
      <a href="#workspace" className="skip-link">
        Skip to workspace
      </a>
      <div className="mx-auto grid max-w-[92rem] gap-5 px-4 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
        <aside className="min-w-0 lg:border-r lg:border-line lg:pr-4">
          <nav
            aria-label="Career workspace"
            className="flex gap-1 overflow-x-auto py-2 lg:sticky lg:max-h-[80vh] lg:overflow-y-auto lg:top-24 lg:flex-col"
          >
            <p className="eyebrow mb-4 hidden px-3 lg:block">Your workspace</p>
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={activeTab === id ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'overview') bump((v) => v + 1);
                }}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-3 text-sm transition-colors ${activeTab === id ? 'bg-wash font-semibold text-pine' : 'text-muted hover:bg-wash'}`}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </nav>
        </aside>
        <main id="workspace" className="min-w-0 space-y-5">
          <Reminders refresh={refresh+'-'+tasks.length+'-'+activeTab} navigate={setActiveTab}/>
          {activeTab !== 'overview' && (
            <h1 className="display text-4xl sm:text-5xl">
              {TABS.find((tab) => tab.id === activeTab)?.label}
            </h1>
          )}
          {loadError && (
            <div className="flex items-center justify-between rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-error">
              <span>{loadError}</span>
              <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <ReadinessBanner
                user={user}
                careerPlan={{ ...careerPlan, readinessScore: readiness.score }}
                activityLog={activityLog}
                recentQuiz={recentQuiz}
                onStartQuiz={() => {
                  focus('');
                  setQuizOpen(true);
                }}
                onToggleDiscovery={() => setShowDiscovery((s) => !s)}
              />

              {showDiscovery && (
                <CareerDiscoveryPanel
                  goal={profile?.careerGoal}
                  careerPlan={careerPlan}
                  onRoleLocked={(newProfile, newPlan) => {
                    setProfile(newProfile);
                    setRecentQuiz(null);
                    setCareerPlan(newPlan);
                  }}
                />
              )}

              <Progress
                data={readiness}
                role={careerPlan?.targetRole}
                refresh={refresh}
                retest={(s) => {
                  focus(s);
                  setQuizOpen(true);
                }}
              />
              <ActionWidgets
                careerPlan={careerPlan}
                activityLog={activityLog}
                onOpenMentor={() => setMentorOpen(true)}
                onNavigateTab={setActiveTab}
              />

              <Suspense fallback={<p role="status">Loading skill benchmarks…</p>}>
                {!careerPlan?.isFallback && <SkillRadarAndGaps careerPlan={careerPlan} />}
              </Suspense>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <DailyWeeklyTasks tasks={tasks} setTasks={setTasks} />
                </div>
                <div className="lg:col-span-4">
                  <CalendarWidget tasks={tasks} />
                </div>
              </div>
            </>
          )}

          {activeTab === 'Settings' && (
            <Settings
              profile={profile}
              zone={zone}
              tasks={tasks}
              setTasks={setTasks}
              role={careerPlan?.targetRole}
              refresh={refresh}
            />
          )}
          {activeTab === 'Planner' && (
            <Planner
              profile={profile}
              zone={zone}
              tasks={tasks}
              setTasks={setTasks}
              role={careerPlan?.targetRole}
              refresh={refresh}
            />
          )}
          {activeTab === 'Practice' && (
            <Practice
              profile={profile}
              zone={zone}
              tasks={tasks}
              setTasks={setTasks}
              role={careerPlan?.targetRole}
              refresh={refresh}
            />
          )}
          {activeTab === 'Jobs' && (
            <Jobs
              profile={profile}
              zone={zone}
              tasks={tasks}
              setTasks={setTasks}
              role={careerPlan?.targetRole}
              refresh={refresh}
            />
          )}
          {activeTab === 'Community' && (
            <Community
              profile={profile}
              zone={zone}
              tasks={tasks}
              setTasks={setTasks}
              role={careerPlan?.targetRole}
              refresh={refresh}
            />
          )}
          {activeTab === 'roadmap' && (
            <RoadmapView tasks={tasks} setTasks={setTasks} role={careerPlan?.targetRole} />
          )}

          {activeTab === 'projects' && <ProjectsView />}

          {activeTab === 'interview' && (
            <MockInterviewView
              onInterviewFinished={(score) =>
                setActivityLog((prev) => ({
                  ...(prev || {}),
                  mockInterviewsCompleted: (prev?.mockInterviewsCompleted || 0) + 1,
                  lastInterviewScore: score,
                }))
              }
            />
          )}

          {activeTab === 'resume' && (
            <ResumeStudioView
              onScoreUpdated={(score) => setActivityLog((prev) => ({ ...(prev || {}), resumeScore: score }))}
            />
          )}
        </main>
      </div>

      {!mentorOpen && (
        <Button
          variant="accent"
          size="md"
          onClick={() => setMentorOpen(true)}
          className="fixed bottom-5 right-5 z-40 rounded-full shadow-lg lg:hidden"
        >
          <MessageCircle className="h-4 w-4" /> Ask AI Mentor
        </Button>
      )}

      <AIMentorQuickChat setTasks={setTasks}
        isOpen={mentorOpen}
        onClose={() => setMentorOpen(false)}
        targetRole={careerPlan?.targetRole}
      />

      <SkillQuizModal
        skill={skill}
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        onQuizComplete={(updatedPlan, scorePercent) => {
          setCareerPlan(updatedPlan);
          setRecentQuiz({ scorePercent });
        }}
      />
    </div>
  );
}
