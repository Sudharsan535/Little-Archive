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
  tint: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

// Deterministic pseudo-random generator so the sky stays consistent across renders
function seededRandom(seed: number): number {
  const value = Math.sin(seed * 9301 + 49297) * 233280;
  return value - Math.floor(value);
}

const STAR_TINTS = ['#F1E8D5', '#A99BFF', '#8DEBFF', '#E9A7C8'];
const PARTICLE_COLORS = [
  'rgba(169, 155, 255, 0.35)',
  'rgba(141, 235, 255, 0.28)',
  'rgba(233, 167, 200, 0.25)',
  'rgba(241, 232, 213, 0.22)',
];

interface AtmosphericBackgroundProps {
  variant?: 'landing' | 'sanctuary';
}

export function AtmosphericBackground({ variant = 'sanctuary' }: AtmosphericBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const starCount = variant === 'landing' ? 75 : 48;
  const particleCount = variant === 'landing' ? 14 : 8;

  const stars = useMemo<Star[]>(() => {
    return Array.from({ length: starCount }, (_, i) => {
      const r1 = seededRandom(i + 1);
      const r2 = seededRandom(i + 101);
      const r3 = seededRandom(i + 201);
      const r4 = seededRandom(i + 301);
      return {
        id: i,
        x: r1 * 100,
        y: r2 * 100,
        size: r3 > 0.88 ? 2.6 : r3 > 0.55 ? 1.8 : 1.2,
        opacity: 0.22 + r4 * 0.65,
        duration: 4.5 + r3 * 6,
        delay: r4 * 5,
        tint: STAR_TINTS[i % STAR_TINTS.length],
      };
    });
  }, [starCount]);

  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: particleCount }, (_, i) => {
      const r1 = seededRandom(i + 501);
      const r2 = seededRandom(i + 601);
      const r3 = seededRandom(i + 701);
      return {
        id: i,
        x: 8 + r1 * 84,
        y: 10 + r2 * 80,
        size: 3 + r3 * 4,
        duration: 14 + r3 * 12,
        delay: r1 * 6,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      };
    });
  }, [particleCount]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B1020]"
    >
      {/* Soft atmospheric nebula gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 22% 18%, rgba(25, 21, 46, 0.92) 0%, transparent 65%), radial-gradient(ellipse 65% 55% at 82% 78%, rgba(169, 155, 255, 0.1) 0%, transparent 62%), radial-gradient(ellipse 50% 45% at 50% 50%, rgba(141, 235, 255, 0.04) 0%, transparent 70%)',
        }}
      />

      {/* Occasional slow glowing orbs */}
      <motion.div
        className="absolute -left-24 top-1/4 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(169, 155, 255, 0.14), transparent 70%)' }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                opacity: [0.45, 0.75, 0.45],
                scale: [1, 1.08, 1],
              }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute -right-20 bottom-1/5 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(233, 167, 200, 0.11), transparent 70%)' }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                opacity: [0.35, 0.65, 0.35],
                scale: [1.05, 0.96, 1.05],
              }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {variant === 'landing' && (
        <motion.div
          className="absolute left-1/2 top-1/3 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(141, 235, 255, 0.08), transparent 68%)' }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  opacity: [0.35, 0.6, 0.35],
                }
          }
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Faint dreamcore coordinate grid */}
      <div className="dream-grid absolute inset-0 opacity-75" />

      {/* Subtle starfield */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <span
            key={star.id}
            className={prefersReducedMotion ? 'absolute rounded-full' : 'animate-twinkle absolute rounded-full'}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.tint,
              opacity: star.opacity,
              boxShadow: star.size > 2 ? `0 0 8px ${star.tint}` : undefined,
              ['--twinkle-duration' as string]: `${star.duration}s`,
              ['--twinkle-delay' as string]: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Gentle floating memory motes */}
      <div className="absolute inset-0">
        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="absolute rounded-full blur-[0.5px]"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              boxShadow: `0 0 12px ${particle.color}`,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [-10, 14, -10],
                    x: [-6, 8, -6],
                    opacity: [0.2, 0.65, 0.2],
                  }
            }
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Soft vignette and subtle film grain */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 45%, rgba(7, 10, 21, 0.72) 100%)',
        }}
      />
      <div className="dream-noise absolute inset-0" />
    </div>
  );
}
