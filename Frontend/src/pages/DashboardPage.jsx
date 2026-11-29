import { useEffect, useState } from 'react';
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
import SkillRadarAndGaps from '../components/dashboard/SkillRadarAndGaps';
import DailyWeeklyTasks from '../components/dashboard/DailyWeeklyTasks';
import CalendarWidget from '../components/dashboard/CalendarWidget';
import ActionWidgets from '../components/dashboard/ActionWidgets';
import AIMentorQuickChat from '../components/dashboard/AIMentorQuickChat';
import SkillQuizModal from '../components/dashboard/SkillQuizModal';
import RoadmapView from '../components/dashboard/RoadmapView';
import ProjectsView from '../components/dashboard/ProjectsView';
import MockInterviewView from '../components/dashboard/MockInterviewView';
import ResumeStudioView from '../components/dashboard/ResumeStudioView';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'projects', label: 'Project Workshop', icon: FolderGit2 },
  { id: 'interview', label: 'Mock Interview', icon: Mic },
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
  const [quizOpen, setQuizOpen] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => {
        setProfile(res.data.profile);
        setCareerPlan(res.data.careerPlan);
        setTasks(res.data.tasks || []);
        setActivityLog(res.data.activityLog);
        setRecentQuiz(res.data.recentQuiz);

        const goal = res.data.profile?.careerGoal?.toLowerCase() || '';
        if (!goal || goal === 'undecided' || goal.includes('not sure')) {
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] text-xs text-zinc-400">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-blue-500" />
        Loading your Switchback Command Center...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-20">
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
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
            <Button variant="secondary" size="sm" onClick={() => setMentorOpen(true)}>
              <MessageCircle className="h-3.5 w-3.5 text-blue-400" /> AI Mentor
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2.5 sm:px-6">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-6 sm:px-6">
        {loadError && (
          <div className="flex items-center justify-between rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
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
              careerPlan={careerPlan}
              activityLog={activityLog}
              recentQuiz={recentQuiz}
              onStartQuiz={() => setQuizOpen(true)}
              onToggleDiscovery={() => setShowDiscovery((s) => !s)}
            />

            {showDiscovery && (
              <CareerDiscoveryPanel
                careerPlan={careerPlan}
                onRoleLocked={(newProfile, newPlan) => {
                  setProfile(newProfile);
                  setCareerPlan(newPlan);
                }}
              />
            )}

            <ActionWidgets
              careerPlan={careerPlan}
              activityLog={activityLog}
              onOpenMentor={() => setMentorOpen(true)}
              onNavigateTab={setActiveTab}
            />

            <SkillRadarAndGaps careerPlan={careerPlan} />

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

        {activeTab === 'roadmap' && <RoadmapView />}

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
            onScoreUpdated={(score) =>
              setActivityLog((prev) => ({ ...(prev || {}), resumeScore: score }))
            }
          />
        )}
      </main>

      {!mentorOpen && (
        <Button
          variant="accent"
          size="md"
          onClick={() => setMentorOpen(true)}
          className="fixed bottom-5 right-5 z-40 rounded-full shadow-xl"
        >
          <MessageCircle className="h-4 w-4" /> Ask AI Mentor
        </Button>
      )}

      <AIMentorQuickChat
        isOpen={mentorOpen}
        onClose={() => setMentorOpen(false)}
        targetRole={careerPlan?.targetRole}
      />

      <SkillQuizModal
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
