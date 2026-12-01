import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  CalendarClock,
  Compass,
  FolderHeart,
  Home,
  Image,
  LogOut,
  Menu,
  Sparkles,
  Stars,
  X,
} from 'lucide-react';
import { AtmosphericBackground } from './AtmosphericBackground';
import { useAuth } from '../../hooks/useAuth';

interface NavItem {
  label: string;
  code: string;
  to: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Sanctuary', code: '01', to: '/dashboard', icon: Home },
  { label: 'Journal', code: '02', to: '/journal', icon: BookOpen },
  { label: 'Memories', code: '03', to: '/memories', icon: Image },
  { label: 'Timeline', code: '04', to: '/timeline', icon: CalendarClock },
  { label: 'Collections', code: '05', to: '/collections', icon: FolderHeart },
  { label: 'Memory Room', code: '06', to: '/memory-room', icon: Stars },
];

interface GameLayoutProps {
  children: ReactNode;
  zoneLabel?: string;
}

export function GameLayout({ children, zoneLabel = 'SECTOR // SANCTUARY' }: GameLayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock(
        new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AtmosphericBackground variant="sanctuary" />
      <div aria-hidden="true" className="dream-scanlines pointer-events-none fixed inset-0 z-[1]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        {/* Desktop Game Command Menu Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#A99BFF]/15 bg-[#0B1020]/70 px-4 py-6 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:h-screen">
          <div>
            {/* Brand Title */}
            <Link
              to="/"
              className="group flex items-center gap-3 rounded-xl border border-[#A99BFF]/20 bg-[#19152E]/65 px-3.5 py-3 transition-colors hover:border-[#8DEBFF]/45"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#8DEBFF]/35 bg-[#0B1020] text-[#8DEBFF] shadow-[0_0_16px_rgba(141,235,255,0.2)]">
                <Compass className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </div>
              <div>
                <p className="font-serif text-lg leading-none text-[#F1E8D5]">
                  Little Archive
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A99BFF]/80">
                  Save Slot 01
                </p>
              </div>
            </Link>

            {/* Command Menu Navigation */}
            <div className="mt-7">
              <p className="mb-2.5 px-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F1E8D5]/45">
                Command Menu
              </p>
              <nav className="space-y-1.5" aria-label="Main navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                          isActive
                            ? 'text-[#F1E8D5]'
                            : 'text-[#F1E8D5]/65 hover:bg-[#19152E]/50 hover:text-[#F1E8D5]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="game-nav-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-xl border border-[#8DEBFF]/40 bg-gradient-to-r from-[#19152E]/95 via-[#251F47]/90 to-[#19152E]/85 shadow-[0_0_20px_rgba(141,235,255,0.12)]"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 transition-colors ${
                                isActive
                                  ? 'text-[#8DEBFF]'
                                  : 'text-[#A99BFF]/70 group-hover:text-[#A99BFF]'
                              }`}
                            />
                            <span className="font-medium tracking-wide">{item.label}</span>
                          </span>
                          <span
                            className={`relative z-10 font-mono text-[10px] ${
                              isActive ? 'text-[#8DEBFF]' : 'text-[#F1E8D5]/30'
                            }`}
                          >
                            {isActive ? '◆' : item.code}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Player Keycard & Logout */}
          <div className="space-y-3 border-t border-[#A99BFF]/15 pt-4">
            <div className="rounded-xl border border-[#A99BFF]/18 bg-[#19152E]/55 p-3">
              <div className="flex items-center gap-2">
                <span className="animate-hud-pulse h-2 w-2 rounded-full bg-[#8DEBFF] shadow-[0_0_8px_#8DEBFF]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8DEBFF]">
                  Dreamer Online
                </span>
              </div>
              <p className="mt-1.5 truncate font-mono text-[11px] text-[#F1E8D5]/75">
                {user?.email ?? 'Private Session'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E9A7C8]/30 bg-[#19152E]/65 px-3 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#E9A7C8] transition-colors hover:border-[#E9A7C8]/65 hover:bg-[#E9A7C8]/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              Save &amp; Exit
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col pb-20 lg:pb-8">
          {/* Top HUD Bar */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#A99BFF]/12 bg-[#0B1020]/75 px-4 py-3 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#A99BFF]/25 bg-[#19152E]/70 p-2 text-[#F1E8D5] lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#A99BFF]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8DEBFF]/90">
                  {zoneLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-[#A99BFF]/20 bg-[#19152E]/65 px-3 py-1 font-mono text-[11px] text-[#F1E8D5]/75 sm:flex">
                <span className="text-[#A99BFF]">LOCAL</span>
                <span className="tabular-nums text-[#8DEBFF]">{clock}</span>
              </div>
              <Link
                to="/"
                className="rounded-full border border-[#A99BFF]/20 bg-[#19152E]/65 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F1E8D5]/75 transition-colors hover:border-[#8DEBFF]/45 hover:text-[#F1E8D5]"
              >
                Title Screen
              </Link>
            </div>
          </header>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-b border-[#A99BFF]/20 bg-[#0B1020]/95 px-4 py-4 backdrop-blur-xl lg:hidden"
            >
              <nav className="grid grid-cols-2 gap-2" aria-label="Mobile menu">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                          isActive
                            ? 'border-[#8DEBFF]/50 bg-[#19152E] text-[#8DEBFF]'
                            : 'border-[#A99BFF]/15 bg-[#19152E]/45 text-[#F1E8D5]/75'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E9A7C8]/30 bg-[#E9A7C8]/10 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#E9A7C8]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Save &amp; Exit
              </button>
            </motion.div>
          )}

          {/* Page Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </main>
        </div>

        {/* Mobile Bottom Quick Dock */}
        <nav
          aria-label="Quick dock"
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#A99BFF]/20 bg-[#0B1020]/90 px-2 py-2 backdrop-blur-xl lg:hidden"
        >
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-lg px-2 py-1 font-mono text-[10px] transition-colors ${
                    isActive ? 'text-[#8DEBFF]' : 'text-[#F1E8D5]/55'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label === 'Memory Room' ? 'Room' : item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
