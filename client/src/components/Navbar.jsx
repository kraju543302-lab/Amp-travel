import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bus, Menu, Phone, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { telLink } from '../utils/helpers';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/vehicles', label: 'Vehicles' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `relative px-1 py-2 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-brand-500 after:transition-all ${
      isActive ? 'text-brand-600 after:w-full' : 'text-navy-900 after:w-0 hover:text-brand-600 hover:after:w-full'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${
        scrolled ? 'border-slate-200 shadow-md' : 'border-transparent'
      }`}
    >
      {/* Top strip */}
      <div className="hidden bg-navy-900 text-xs text-white/90 md:block">
        <div className="container-x flex items-center justify-between py-1.5">
          <span>{settings.tagline}</span>
          <a href={telLink(settings.phone)} className="flex items-center gap-1.5 hover:text-brand-400">
            <Phone className="h-3.5 w-3.5" /> {settings.phone}
          </a>
        </div>
      </div>

      <nav className="container-x flex h-16 items-center justify-between" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${settings.company_name} home`}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-brand-500">
            <Bus className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-navy-900">
            {settings.company_name.split(' ')[0]}
            <span className="text-brand-500"> {settings.company_name.split(' ').slice(1).join(' ')}</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/book" className="btn-primary !py-2.5">
            Book Now
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        className={`grid overflow-hidden border-t border-slate-100 bg-white transition-all duration-300 lg:hidden ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] border-transparent opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-brand-500/10 text-brand-600' : 'text-navy-900 hover:bg-slate-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link to="/book" className="btn-primary mt-2">
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
