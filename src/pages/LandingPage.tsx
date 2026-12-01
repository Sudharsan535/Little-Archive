import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Moon, Sparkles } from 'lucide-react';
import { AtmosphericBackground } from '../components/layout/AtmosphericBackground';
import { GamePanel } from '../components/ui/GamePanel';
import { useAuth } from '../hooks/useAuth';

const PERSONAL_THOUGHTS = [
  '“Some evenings feel like save points—quiet enough to hear what the year has been trying to tell you.”',
  '“Not every memory needs an audience. Some belong in a locked room lit only by starlight.”',
  '“Collect the ordinary hours gently; they are the ones you will miss most when the seasons turn.”',
  '“Between midnight and dawn, even small moments feel like chapters of a half-remembered game.”',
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
    second: '2-digit',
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
    }, 1000);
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
      prefersReducedMotion ? 50 : 320
    );
  };

  const handleNextThought = () => {
    setThoughtIndex((prev) => (prev + 1) % PERSONAL_THOUGHTS.length);
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-5 py-6 sm:px-10 sm:py-8">
      <AtmosphericBackground variant="landing" />
      <div aria-hidden="true" className="dream-scanlines pointer-events-none fixed inset-0 z-[1]" />

      {/* Game HUD Corner Viewfinder Brackets */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-4 z-[2] hidden sm:block">
        <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#A99BFF]/35" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-[#8DEBFF]/35" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#8DEBFF]/35" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#A99BFF]/35" />
      </div>

      {/* Top HUD Bar */}
      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2.5 rounded-xl border border-[#A99BFF]/25 bg-[#19152E]/65 px-3.5 py-1.5 backdrop-blur-md">
          <span className="animate-hud-pulse h-2 w-2 rounded-full bg-[#8DEBFF] shadow-[0_0_8px_#8DEBFF]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F1E8D5]/85">
            {user ? 'Save Slot 01 · Loaded' : 'Save Slot 01 · Locked'}
          </span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-3.5 py-1.5 font-mono text-xs text-[#F1E8D5]/75 backdrop-blur-md">
          <span className="hidden text-[#A99BFF]/90 sm:inline">{dateLabel}</span>
          <span className="hidden text-[#A99BFF]/40 sm:inline">|</span>
          <span className="tabular-nums text-[#8DEBFF]">{timeLabel}</span>
        </div>
      </motion.header>

      {/* Center Game Title Screen */}
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={isEntering ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center py-8 text-center"
      >
        {/* Small Animated Welcome Message */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#E9A7C8]/30 bg-[#19152E]/75 px-4 py-1.5 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#E9A7C8]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E9A7C8]">
            {user
              ? '◆ Memory Link Active · Welcome Back'
              : '◆ Press Start · Personal Universe'}
          </span>
        </motion.div>

        {/* Hero Title */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.24 }}
          className="relative"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-6 rounded-full bg-[radial-gradient(circle,rgba(169,155,255,0.2)_0%,transparent_70%)] blur-2xl"
          />
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.4em] text-[#8DEBFF]/70">
            Chapter // Private Archive
          </p>
          <h1 className="relative font-serif text-5xl font-medium tracking-wide text-[#F1E8D5] drop-shadow-[0_6px_28px_rgba(169,155,255,0.25)] sm:text-7xl md:text-8xl">
            Little Archive
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.38 }}
          className="mt-4 max-w-xl font-serif text-xl italic tracking-wide text-[#A99BFF]/95 sm:text-2xl"
        >
          A place where my days become memories.
        </motion.p>

        {/* Glowing Game-Menu Entrance Button */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.52 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <motion.button
            type="button"
            onClick={handleEnterWorld}
            disabled={loading || isEntering}
            whileHover={
              prefersReducedMotion
                ? undefined
                : {
                    scale: 1.03,
                    boxShadow:
                      '0 0 40px rgba(141, 235, 255, 0.34), 0 0 22px rgba(169, 155, 255, 0.3)',
                  }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 22 }}
            className="group relative inline-flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-2xl border border-[#8DEBFF]/50 bg-gradient-to-r from-[#19152E]/95 via-[#251F47]/95 to-[#19152E]/95 px-9 py-4 text-base font-medium tracking-wide text-[#F1E8D5] shadow-[0_0_28px_rgba(169,155,255,0.24)] transition-colors hover:border-[#8DEBFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8DEBFF] disabled:cursor-wait disabled:opacity-70"
          >
            {/* Button Corner Reticles */}
            <span className="pointer-events-none absolute left-1.5 top-1.5 h-2 w-2 border-l border-t border-[#8DEBFF]" />
            <span className="pointer-events-none absolute right-1.5 top-1.5 h-2 w-2 border-r border-t border-[#8DEBFF]" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#8DEBFF]" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#8DEBFF]" />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#8DEBFF]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <Compass className="h-4 w-4 text-[#8DEBFF] transition-transform duration-300 group-hover:rotate-45" />
            <span className="relative font-mono text-sm uppercase tracking-[0.18em]">
              {user ? 'Continue Save' : 'Enter My World'}
            </span>
            <ArrowRight className="relative h-4 w-4 text-[#A99BFF] transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>

          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F1E8D5]/45">
            {user ? '[ SESSION VERIFIED · READY ]' : '[ KEYCARD REQUIRED ]'}
          </span>
        </motion.div>

        {/* RPG Dialogue Box Personal Thought */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.68 }}
          className="mt-10 w-full max-w-xl"
        >
          <button
            type="button"
            onClick={handleNextThought}
            title="Click to cycle random thought"
            className="group w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BFF]"
          >
            <GamePanel
              dialogue
              accent="cyan"
              hudLabel={`FRAGMENT // 0${thoughtIndex + 1}`}
              hudRight={
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#E9A7C8]/80 transition-colors group-hover:text-[#8DEBFF]">
                  <Moon className="h-3 w-3" />
                  Next ▼
                </span>
              }
              className="px-6 py-5 transition-colors group-hover:border-[#8DEBFF]/55"
            >
              <div className="min-h-[3.25rem]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={thoughtIndex}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.28 }}
                    className="font-serif text-lg italic leading-relaxed text-[#F1E8D5]/90"
                  >
                    {PERSONAL_THOUGHTS[thoughtIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </GamePanel>
          </button>
        </motion.div>
      </motion.main>

      {/* Subtle Footer */}
      <motion.footer
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.85 }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 text-center font-mono text-[11px] tracking-[0.16em] text-[#F1E8D5]/45 sm:flex-row"
      >
        <span>DREAMCORE GAMER JOURNAL · SECTOR 00</span>
        <span className="text-[#A99BFF]/65">
          {user ? 'STATUS: KEYCARD AUTHENTICATED' : 'STATUS: LOCKED SANCTUARY'}
        </span>
      </motion.footer>
    </div>
  );
}
