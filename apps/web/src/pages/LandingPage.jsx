import { lazy, Suspense, useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/landing/HeroSection';
import { CapabilitiesSection } from '../components/landing/CapabilitiesSection';
import { WorkflowSection } from '../components/landing/WorkflowSection';
const AuthModal = lazy(() => import('../components/auth/AuthModal'));

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialTab, setInitialTab] = useState('user');

  const openAuth = (tab) => {
    setInitialTab(tab);
    setModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar onOpenAuth={openAuth} />

      <main id="main" className="flex-1">
        <HeroSection onOpenAuth={openAuth} />
        <CapabilitiesSection />
        <WorkflowSection onOpenAuth={openAuth} />
      </main>

      <Footer onOpenAuth={openAuth} />

      {modalOpen && <Suspense fallback={<p role="status" className="fixed bottom-4 right-4 panel p-3">Opening sign-in…</p>}>
      <AuthModal
        open={modalOpen}
        initialTab={initialTab}
        onClose={() => setModalOpen(false)}
      />
      </Suspense>}
    </div>
  );
}
