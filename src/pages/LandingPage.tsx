import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { AtmosphericBackground } from '../components/layout/AtmosphericBackground';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../hooks/useAuth';

const PERSONAL_THOUGHTS = [
  '“Some evenings feel like quiet bookmarks—still enough to hear what the year has been trying to tell you.”',
  '“Not every memory needs an audience. Some belong in a private space kept only for yourself.”',
  '“Collect the ordinary hours gently; they are the ones you will miss most when the seasons turn.”',
  '“Write it down while the light is still soft in your memory.”',
];

function formatLiveClock(date: Date): { dateLabel: string; timeLabel: string } {
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(date);

  const timeLabel = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return { dateLabel, timeLabel };
}

export function LandingPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [now, setNow] = useState<Date>(() => new Date());
  const [thoughtIndex, setThoughtIndex] = useState<number>(0);
  const [isEntering, setIsEntering] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const { dateLabel, timeLabel } = formatLiveClock(now);

  const handleEnterWorld = () => {
    if (loading || isEntering) return;
    setIsEntering(true);
    const target = user ? '/dashboard' : '/login';
    window.setTimeout(
      () => {
        navigate(target);
      },
      prefersReducedMotion ? 40 : 240
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-5 py-6 sm:px-10 sm:py-8">
      <AtmosphericBackground variant="landing" />

      {/* Top Minimal Header */}
      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2 font-mono text-xs text-zinc-600 dark:text-zinc-400">
          <span className="h-2 w-2 rounded-full bg-zinc-950 dark:bg-white" />
          <span>{dateLabel}</span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="tabular-nums">{timeLabel}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600 sm:inline dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            {user ? 'Signed In' : 'Private Journal'}
          </span>
          <ThemeToggle />
        </div>
      </motion.header>

      {/* Center Editorial Hero */}
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={isEntering ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center py-12 text-center"
      >
        <span className="mb-5 rounded-full border border-zinc-200 bg-white px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {user ? 'Welcome back, dreamer' : 'Personal Digital Archive'}
        </span>

        <h1 className="font-sans text-5xl font-bold tracking-tight text-zinc-950 sm:text-7xl dark:text-white">
          Little Archive<span className="text-zinc-400 dark:text-zinc-500">.</span>
        </h1>

        <p className="mt-4 max-w-lg font-serif text-2xl italic text-zinc-600 sm:text-3xl dark:text-zinc-400">
          A place where my days become memories.
        </p>

        <motion.button
          type="button"
          onClick={handleEnterWorld}
          disabled={loading || isEntering}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          className="group mt-9 inline-flex cursor-pointer items-center gap-3 rounded-full bg-zinc-950 px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-zinc-950/15 transition-all hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:shadow-white/10 dark:hover:bg-zinc-200"
        >
          <span>{user ? 'Open My Journal' : 'Enter My World'}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </motion.button>

        {/* Minimal Quote Card */}
        <div className="editorial-card mt-12 w-full rounded-2xl p-6 text-left">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              Note 0{thoughtIndex + 1}
            </span>
            <button
              type="button"
              onClick={() => setThoughtIndex((prev) => (prev + 1) % PERSONAL_THOUGHTS.length)}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
              Next
            </button>
          </div>
          <div className="min-h-[3.25rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={thoughtIndex}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="font-serif text-lg italic leading-relaxed text-zinc-700 dark:text-zinc-300"
              >
                {PERSONAL_THOUGHTS[thoughtIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </motion.main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between font-mono text-[11px] text-zinc-400 dark:text-zinc-600">
        <span>LITTLE ARCHIVE</span>
        <span>PRIVATE EDITION</span>
      </footer>
    </div>
  );
}
