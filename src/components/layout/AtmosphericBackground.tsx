import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

function seededRandom(seed: number): number {
  const value = Math.sin(seed * 9301 + 49297) * 233280;
  return value - Math.floor(value);
}

interface AtmosphericBackgroundProps {
  variant?: 'landing' | 'sanctuary';
}

export function AtmosphericBackground({ variant = 'sanctuary' }: AtmosphericBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const moteCount = variant === 'landing' ? 36 : 18;

  const motes = useMemo<Star[]>(() => {
    return Array.from({ length: moteCount }, (_, i) => {
      const r1 = seededRandom(i + 1);
      const r2 = seededRandom(i + 101);
      const r3 = seededRandom(i + 201);
      const r4 = seededRandom(i + 301);
      return {
        id: i,
        x: r1 * 100,
        y: r2 * 100,
        size: r3 > 0.75 ? 2.5 : 1.5,
        opacity: 0.14 + r4 * 0.35,
        duration: 6 + r3 * 8,
        delay: r4 * 4,
      };
    });
  }, [moteCount]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--bg-page)] transition-colors duration-200"
    >
      {/* Subtle monochrome dot texture */}
      <div className="editorial-dots absolute inset-0 opacity-65 dark:opacity-35" />

      {/* Gentle ambient radial wash */}
      <div
        className="absolute inset-0 opacity-60 dark:opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(161, 161, 170, 0.14), transparent 70%)',
        }}
      />

      {/* Minimal floating monochrome motes (noticeable on dark, ultra-subtle on light) */}
      <div className="absolute inset-0">
        {motes.map((mote) => (
          <motion.span
            key={mote.id}
            className="absolute rounded-full bg-zinc-400 dark:bg-zinc-500"
            style={{
              left: `${mote.x}%`,
              top: `${mote.y}%`,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              opacity: mote.opacity,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [-6, 8, -6],
                    opacity: [mote.opacity * 0.5, mote.opacity, mote.opacity * 0.5],
                  }
            }
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  );
}
