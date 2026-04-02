import { NavLink, Outlet } from 'react-router-dom';
import RefreshButton from './RefreshButton';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/',         label: 'Dashboard',    icon: HomeIcon },
  { to: '/players',  label: 'Players',      icon: PlayersIcon },
  { to: '/games',    label: 'Games',        icon: GamesIcon },
  { to: '/sessions', label: 'Sessions',     icon: SessionsIcon },
  { to: '/log',      label: 'Log',          icon: LogIcon },
];

export default function Layout() {
  const { isDark, toggle } = useTheme();

  return (
    <div className="flex min-h-screen">
      {/* Background orbs — dark mode only */}
      {isDark && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: -1 }} aria-hidden="true">
          <div style={{ position: 'absolute', top: '-20%', left: '-15%', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.5) 0%, transparent 65%)', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(52,211,153,0.4) 0%, transparent 65%)', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', top: '35%', right: '15%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(251,146,60,0.3) 0%, transparent 65%)', filter: 'blur(70px)' }} />
          <div style={{ position: 'absolute', top: '60%', left: '30%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(248,113,113,0.25) 0%, transparent 65%)', filter: 'blur(60px)' }} />
        </div>
      )}

      {/* Sidebar — desktop only */}
      <aside className="hidden md:flex w-[256px] min-h-screen glass-sidebar flex-col py-7 fixed left-0 top-0 z-20">
        <div className="px-5 mb-8">
          <span className="text-purple-dark font-bold text-xl leading-tight">🎲 Board Nights</span>
        </div>
        <nav className="flex flex-col gap-1 px-3 flex-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-purple-light text-purple-dark font-medium'
                    : 'text-gray-muted hover:bg-page-bg'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        {/* Theme toggle */}
        <div className="px-3 mt-4">
          <button
            onClick={toggle}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-muted hover:bg-page-bg transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <SunIcon className="w-5 h-5 shrink-0" /> : <MoonIcon className="w-5 h-5 shrink-0" />}
            {isDark ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen md:ml-[256px] relative">
        <div className="p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </div>
      </main>

      {/* Bottom nav — mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-nav flex z-50">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-medium transition-colors ${
                isActive ? 'text-purple-primary' : 'text-gray-muted'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
        {/* Theme toggle on mobile */}
        <button
          onClick={toggle}
          className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-medium text-gray-muted transition-colors"
        >
          {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          Theme
        </button>
      </nav>
    </div>
  );
}

function PageHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between mb-6 md:mb-8">
      <h1 className="text-2xl md:text-3xl font-bold text-purple-dark">{title}</h1>
      <div className="flex items-center gap-2 md:gap-3">
        {action}
        <RefreshButton />
      </div>
    </div>
  );
}

export { PageHeader };

// ── Icons ──────────────────────────────────────────────────────────────────

function HomeIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}
function PlayersIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
function GamesIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function SessionsIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}
function LogIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4v16m8-8H4" />
    </svg>
  );
}
function SunIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
    </svg>
  );
}
function MoonIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );
}
