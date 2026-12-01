import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Moon, Sparkles } from 'lucide-react';
import { AtmosphericBackground } from '../components/layout/AtmosphericBackground';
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

      {/* Top HUD Bar */}
      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2.5 rounded-full border border-[#A99BFF]/20 bg-[#19152E]/55 px-3.5 py-1.5 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#8DEBFF] shadow-[0_0_8px_#8DEBFF]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F1E8D5]/80">
            Save Slot 01 · Private
          </span>
        </div>

        <div className="flex items-center gap-3 rounded-full border border-[#A99BFF]/15 bg-[#0B1020]/60 px-3.5 py-1.5 font-mono text-xs text-[#F1E8D5]/75 backdrop-blur-md">
          <span className="hidden text-[#A99BFF]/90 sm:inline">{dateLabel}</span>
          <span className="hidden text-[#A99BFF]/40 sm:inline">·</span>
          <span className="tabular-nums text-[#8DEBFF]">{timeLabel}</span>
        </div>
      </motion.header>

      {/* Center Title Screen */}
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={isEntering ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center py-10 text-center"
      >
        {/* Small Animated Welcome Message */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E9A7C8]/25 bg-[#19152E]/65 px-4 py-1.5 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#E9A7C8]" />
          <span className="font-mono text-xs tracking-[0.18em] text-[#E9A7C8]/95">
            {user ? 'MEMORY LINK RESTORED · WELCOME BACK' : 'A QUIET DIGITAL UNIVERSE AWAITS'}
          </span>
        </motion.div>

        {/* Hero Title */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.28 }}
          className="relative"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-6 rounded-full bg-[radial-gradient(circle,rgba(169,155,255,0.16)_0%,transparent_70%)] blur-2xl"
          />
          <h1 className="relative font-serif text-5xl font-medium tracking-wide text-[#F1E8D5] drop-shadow-[0_6px_28px_rgba(169,155,255,0.22)] sm:text-7xl md:text-8xl">
            Little Archive
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.42 }}
          className="mt-4 max-w-xl font-serif text-xl italic tracking-wide text-[#A99BFF]/90 sm:text-2xl"
        >
          A place where my days become memories.
        </motion.p>

        {/* Glowing Entrance Button */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.56 }}
          className="mt-10"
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
                      '0 0 36px rgba(169, 155, 255, 0.38), 0 0 18px rgba(141, 235, 255, 0.22)',
                  }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full border border-[#A99BFF]/45 bg-gradient-to-r from-[#19152E]/90 via-[#241E42]/90 to-[#19152E]/90 px-8 py-4 text-base font-medium tracking-wide text-[#F1E8D5] shadow-[0_0_26px_rgba(169,155,255,0.2)] transition-colors hover:border-[#8DEBFF]/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8DEBFF] disabled:cursor-wait disabled:opacity-70"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#8DEBFF]/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <Compass className="h-4 w-4 text-[#8DEBFF] transition-transform duration-300 group-hover:rotate-45" />
            <span className="relative">
              {user ? 'Continue Into My World' : 'Enter My World'}
            </span>
            <ArrowRight className="relative h-4 w-4 text-[#A99BFF] transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>
        </motion.div>

        {/* Personal Thought / Quote Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.72 }}
          className="mt-12 w-full max-w-xl"
        >
          <button
            type="button"
            onClick={handleNextThought}
            title="Click to cycle random thought"
            className="dream-panel group w-full cursor-pointer rounded-2xl px-6 py-5 text-left transition-colors hover:border-[#A99BFF]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BFF]"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8DEBFF]/80">
                <Moon className="h-3 w-3" />
                Fragment // 0{thoughtIndex + 1}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F1E8D5]/40 transition-colors group-hover:text-[#E9A7C8]/80">
                Tap to drift
              </span>
            </div>

            <div className="min-h-[3.25rem]">
              <AnimatePresence mode="wait">
                <motion.p
                  key={thoughtIndex}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="font-serif text-lg italic leading-relaxed text-[#F1E8D5]/88"
                >
                  {PERSONAL_THOUGHTS[thoughtIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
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
        <span>DREAMCORE GAMER JOURNAL · PRIVATE ARCHIVE</span>
        <span className="text-[#A99BFF]/60">
          {user ? 'STATUS: KEYCARD AUTHENTICATED' : 'STATUS: LOCKED SANCTUARY'}
        </span>
      </motion.footer>
    </div>
  );
}
