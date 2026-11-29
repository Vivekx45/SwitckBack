import { useEffect, useState } from 'react';
import {
  LogOut,
  Zap,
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-500" />
        Loading your Switchback Command Center...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Switch<span className="text-indigo-400">back</span>
            </span>
            {user?.accountType === 'demo' && (
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                Demo: {user.demoId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMentorOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600/20 border border-indigo-500/40 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30 transition"
            >
              <MessageCircle className="h-3.5 w-3.5" /> AI Mentor
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 pb-2.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-6 pt-6">
        {loadError && (
          <div className="flex items-center justify-between rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-red-500/20 px-3 py-1 font-semibold text-white hover:bg-red-500/30"
            >
              Retry
            </button>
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

            <div className="grid gap-6 lg:grid-cols-12">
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

      {/* Floating AI Mentor Trigger */}
      {!mentorOpen && (
        <button
          type="button"
          onClick={() => setMentorOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-600/30 hover:bg-indigo-500 transition"
        >
          <MessageCircle className="h-4 w-4" /> Ask AI Mentor
        </button>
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
