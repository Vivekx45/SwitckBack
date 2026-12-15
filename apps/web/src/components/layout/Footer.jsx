import { BrandLogo } from './BrandLogo';

export function Footer({ onOpenAuth }) {
  return <footer className="border-t border-line">
    <div className="page-width flex flex-wrap items-center justify-between gap-5 py-8 text-sm">
      <BrandLogo size="sm"/>
      <nav aria-label="Footer" className="flex flex-wrap gap-5"><a href="#capabilities">Platform</a><a href="#workflow">How it works</a>{import.meta.env.VITE_PUBLIC_HOST!=='true'&&<button onClick={() => onOpenAuth('demo')}>Demo access</button>}</nav>
      <small className="text-muted">© {new Date().getFullYear()} Switchback</small>
    </div>
  </footer>;
}
