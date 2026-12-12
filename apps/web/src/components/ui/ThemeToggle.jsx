import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from './Button';

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const storageKey = 'switchback-theme';

function isDark() {
  const preference = document.documentElement.dataset.theme;
  return preference ? preference === 'dark' : systemTheme.matches;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const sync = () => setDark(isDark());
    const onStorage = (event) => {
      if (event.key !== storageKey && event.key !== null) return;
      if (event.newValue === 'dark' || event.newValue === 'light') {
        document.documentElement.dataset.theme = event.newValue;
      } else {
        delete document.documentElement.dataset.theme;
      }
      sync();
    };
    sync();
    systemTheme.addEventListener('change', sync);
    window.addEventListener('storage', onStorage);
    return () => {
      systemTheme.removeEventListener('change', sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try { localStorage.setItem(storageKey, next); } catch { /* Keep the in-page choice when storage is unavailable. */ }
  }

  const Icon = dark ? Sun : Moon;
  return <Button variant="outline" size="icon" onClick={toggle} className="shrink-0"
    aria-label="Dark mode" aria-pressed={dark} title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
    <Icon size={16} strokeWidth={1.65} aria-hidden="true" />
  </Button>;
}
