import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  CalendarClock,
  FolderHeart,
  Home,
  Image,
  LogOut,
  Sparkles,
  Stars,
} from 'lucide-react';
import { AtmosphericBackground } from '../components/layout/AtmosphericBackground';
import { useAuth } from '../hooks/useAuth';

const UPCOMING_CHAPTERS = [
  {
    title: 'Daily Journal',
    description: 'Distraction-free writing, mood tracking, and tagged daily reflections.',
    icon: BookOpen,
    accent: '#A99BFF',
    status: 'Next Stage',
  },
  {
    title: 'Memory Feed',
    description: 'Scrapbook-style photo cards, random thoughts, and quiet moments.',
    icon: Image,
    accent: '#8DEBFF',
    status: 'Upcoming',
  },
  {
    title: 'Life Timeline',
    description: 'Journey by year and month with real "On This Day" echoes.',
    icon: CalendarClock,
    accent: '#E9A7C8',
    status: 'Upcoming',
  },
  {
    title: 'Collections',
    description: 'Curated shelves for travel, games, projects, books, and friends.',
    icon: FolderHeart,
    accent: '#F1E8D5',
    status: 'Upcoming',
  },
  {
    title: "Dreamer's Memory Room",
    description: 'Interactive virtual sanctuary connecting objects to your memories.',
    icon: Stars,
    accent: '#A99BFF',
    status: 'Upcoming',
  },
];

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const handleLogout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-5 py-6 sm:px-10 sm:py-8">
      <AtmosphericBackground variant="sanctuary" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#A99BFF]/20 bg-[#19152E]/60 px-4 py-2 font-mono text-xs tracking-[0.16em] text-[#F1E8D5]/85 backdrop-blur-md transition-colors hover:border-[#8DEBFF]/45"
          >
            <Home className="h-3.5 w-3.5 text-[#8DEBFF]" />
            Little Archive
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-[#A99BFF]/15 bg-[#0B1020]/65 px-3.5 py-1.5 font-mono text-[11px] text-[#F1E8D5]/70 sm:inline">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E9A7C8]/30 bg-[#19152E]/70 px-4 py-2 font-mono text-xs tracking-[0.12em] text-[#E9A7C8] transition-colors hover:border-[#E9A7C8]/60 hover:bg-[#E9A7C8]/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
          </div>
        </header>

        {/* Welcome Sanctuary Card */}
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="dream-panel mt-8 rounded-3xl p-7 sm:p-10"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8DEBFF]/25 bg-[#8DEBFF]/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8DEBFF]">
            <Sparkles className="h-3 w-3" />
            Protected Sanctuary Active
          </div>

          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F1E8D5] sm:text-5xl">
            Welcome back, dreamer.
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-[#A99BFF]">
            {formattedDate}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F1E8D5]/75 sm:text-base">
            Your private keycard is verified and protected routes are active. This space is ready
            for the next stage: building your full dashboard, journal editor, memory feed,
            timeline, collections, and interactive memory room.
          </p>
        </motion.section>

        {/* Roadmap Cards for Upcoming Stages */}
        <section className="mt-8">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-[#F1E8D5]/60">
            Sanctuary Modules · Ready to Build Next
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UPCOMING_CHAPTERS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08 * idx }}
                  className="dream-panel rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70"
                      style={{ color: item.accent }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-[#A99BFF]/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1E8D5]/60">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-xl text-[#F1E8D5]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F1E8D5]/65">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
