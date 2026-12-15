import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bus, CarFront, ExternalLink, Inbox, LayoutDashboard, ListChecks, LogOut, Mail, Menu, Settings, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/vehicles', label: 'Vehicles', icon: CarFront },
  { to: '/admin/services', label: 'Services', icon: ListChecks },
  { to: '/admin/bookings', label: 'Booking Inquiries', icon: Inbox },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Company Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.title = 'Owner Dashboard | AMP TRAVELS';
  }, []);

  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive ? 'bg-brand-500 text-white shadow-glow' : 'text-white/75 hover:bg-white/10 hover:text-white'
    }`;

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 p-5">
      <Link to="/admin" className="mb-8 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
          <Bus className="h-5 w-5" />
        </span>
        <span className="font-display text-lg font-extrabold text-white">AMP TRAVELS</span>
      </Link>
      <nav className="flex-1 space-y-1" aria-label="Admin navigation">
        {NAV.map(({ to, label, icon: IconCmp, end }) => (
          <NavLink key={to} to={to} end={end} className={link}>
            <IconCmp className="h-5 w-5" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-white/75 hover:bg-white/10 hover:text-white">
          <ExternalLink className="h-5 w-5" /> View website
        </Link>
        <button
          type="button"
          onClick={() => { logout(); navigate('/admin/login'); }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-white/75 hover:bg-red-500/20 hover:text-red-200"
        >
          <LogOut className="h-5 w-5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="relative h-full w-64">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <button type="button" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle sidebar">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <p className="hidden text-sm font-semibold text-navy-900 lg:block">Owner Dashboard</p>
          <p className="text-sm text-slate-500">
            Signed in as <span className="font-semibold text-navy-900">{admin?.email}</span>
          </p>
        </header>
        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
