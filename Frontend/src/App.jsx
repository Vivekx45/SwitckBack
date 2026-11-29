import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#09090b] text-zinc-400">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-800 border-t-zinc-200" />
        <span className="font-mono text-xs tracking-wider text-zinc-500">
          LOADING SWITCHBACK...
        </span>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.onboardingCompleted ? '/dashboard' : '/onboarding'} replace />
          ) : (
            <LandingPage />
          )
        }
      />
      <Route
        path="/onboarding"
        element={
          user ? (
            user.onboardingCompleted ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <OnboardingPage />
            )
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          user ? (
            user.onboardingCompleted ? (
              <DashboardPage />
            ) : (
              <Navigate to="/onboarding" replace />
            )
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}
