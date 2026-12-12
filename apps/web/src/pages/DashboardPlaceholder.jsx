import { LogOut, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardPlaceholder() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-white">Onboarding Complete!</h1>
        <p className="mt-2 text-sm text-slate-400">
          Welcome <strong className="text-white">{user?.name}</strong> — your profile and initial AI
          Career Plan are saved in MongoDB Atlas.
        </p>

        <div className="mt-6 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-xs text-indigo-200">
          <strong>Next Up — Feature 3:</strong> Your full &ldquo;Where You Stand&rdquo; Dashboard
          (Readiness Score, Skill Radar Chart, 5-Min AI Quiz, Tasks, Calendar &amp; Widgets) will
          render here!
        </div>

        <button
          onClick={logout}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
