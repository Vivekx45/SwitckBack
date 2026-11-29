import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, Terminal } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from '../ui/Button';

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'How It Works', href: '#workflow' },
  { label: 'Demo Access', href: '#demo' },
];

export function Navbar({ onOpenAuth }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAction = (tab) => {
    setMobileOpen(false);
    onOpenAuth(tab);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 rounded-md"
          aria-label="Switchback home"
        >
          <BrandLogo />
        </a>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAction('demo')}
            className="gap-1.5 border-zinc-800 text-zinc-300"
          >
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            Try Demo ID
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleAction('user')}
          >
            Sign In
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white md:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-zinc-800/80 bg-[#0c0c0f] md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-zinc-800/80">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => handleAction('demo')}
                  className="w-full"
                >
                  Demo ID
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleAction('user')}
                  className="w-full"
                >
                  Sign In
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

