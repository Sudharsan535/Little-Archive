import type { ReactNode } from 'react';

interface GamePanelProps {
  children: ReactNode;
  hudLabel?: string;
  hudRight?: ReactNode;
  accent?: 'lavender' | 'cyan' | 'blush' | 'cream';
  className?: string;
  dialogue?: boolean;
}

/**
 * Clean monochrome editorial card surface.
 */
export function GamePanel({
  children,
  hudLabel,
  hudRight,
  className = '',
}: GamePanelProps) {
  return (
    <div className={`editorial-card rounded-2xl ${className}`}>
      {(hudLabel || hudRight) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          {hudLabel ? (
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              {hudLabel}
            </span>
          ) : (
            <span />
          )}
          {hudRight && <div>{hudRight}</div>}
        </div>
      )}

      {children}
    </div>
  );
}
