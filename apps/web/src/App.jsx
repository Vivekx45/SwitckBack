import { PublicPortfolio } from './components/dashboard/Practice';
import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './pages/LandingPage';
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

function AppRoutes() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const { user, loading } = useAuth();

  if (hash.startsWith('#portfolio/')) return <PublicPortfolio slug={hash.slice(11)} />;
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper text-muted">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-zinc-200" />
        <span className="font-mono text-xs tracking-wider text-muted">LOADING SWITCHBACK...</span>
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
            <Suspense
              fallback={
                <p role="status" className="p-8 text-muted">
                  Opening your workspace…
                </p>
              }
            >
              <AppRoutes />
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}
