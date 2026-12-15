import { ThemeToggle } from '../ui/ThemeToggle';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from '../ui/Button';

export function Navbar({ onOpenAuth }) {
  const [open, setOpen] = useState(false);
  const links = [['Platform', '#capabilities'], ['How it works', '#workflow']];
  const navigation = links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded py-2 hover:underline underline-offset-4">{label}</a>);
  return <header className="relative z-20 border-b border-line bg-paper">
    <div className="page-width flex min-h-18 items-center justify-between gap-3">
      <a href="#" aria-label="Switchback home"><BrandLogo /></a>
      <nav aria-label="Main" className="hidden gap-9 text-sm md:flex">{navigation}</nav>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button size="sm" onClick={() => onOpenAuth('user')}>Sign in <ArrowUpRight size={15}/></Button>
        <Button size="icon" variant="ghost" aria-label="Toggle menu" aria-expanded={open} className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</Button>
      </div>
    </div>
    {open && <nav aria-label="Mobile" className="page-width grid gap-1 border-t border-line py-3 text-sm md:hidden">{navigation}{import.meta.env.VITE_PUBLIC_HOST!=='true'&&<button className="py-2 text-left" onClick={() => {setOpen(false); onOpenAuth('demo');}}>Explore demo</button>}</nav>}
  </header>;
}
