import type { ReactNode } from 'react';

interface GamePanelProps {
  children: ReactNode;
  hudLabel?: string;
  hudRight?: ReactNode;
  accent?: 'lavender' | 'cyan' | 'blush' | 'cream';
  className?: string;
  dialogue?: boolean;
}

const ACCENT_BORDER: Record<NonNullable<GamePanelProps['accent']>, string> = {
  lavender: 'border-[#A99BFF]/65',
  cyan: 'border-[#8DEBFF]/70',
  blush: 'border-[#E9A7C8]/65',
  cream: 'border-[#F1E8D5]/55',
};

const ACCENT_TEXT: Record<NonNullable<GamePanelProps['accent']>, string> = {
  lavender: 'text-[#A99BFF]',
  cyan: 'text-[#8DEBFF]',
  blush: 'text-[#E9A7C8]',
  cream: 'text-[#F1E8D5]',
};

/**
 * Indie-game HUD framed container with crisp corner reticles and optional header tag.
 */
export function GamePanel({
  children,
  hudLabel,
  hudRight,
  accent = 'lavender',
  className = '',
  dialogue = false,
}: GamePanelProps) {
  const cornerColor = ACCENT_BORDER[accent];
  const labelColor = ACCENT_TEXT[accent];

  return (
    <div
      className={`relative rounded-2xl ${dialogue ? 'game-dialogue' : 'dream-panel'} ${className}`}
    >
      {/* Corner HUD Reticles */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l-2 border-t-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r-2 border-t-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b-2 border-l-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b-2 border-r-2 ${cornerColor}`}
      />

      {(hudLabel || hudRight) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#A99BFF]/12 pb-2.5">
          {hudLabel ? (
            <span
              className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] ${labelColor}`}
            >
              <span className="h-1.5 w-1.5 rotate-45 bg-current" />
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
