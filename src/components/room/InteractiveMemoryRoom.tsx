import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, CalendarClock, FolderHeart, Image as ImageIcon, Moon, PenLine } from 'lucide-react';

export type RoomObjectId = 'window' | 'bookshelf' | 'photowall' | 'desk' | 'calendar' | 'keepsake';

export interface RoomObjectMeta {
  id: RoomObjectId;
  label: string;
  subtitle: string;
  icon: typeof BookOpen;
}

export const ROOM_OBJECTS: RoomObjectMeta[] = [
  { id: 'desk', label: 'Writing Desk', subtitle: 'Daily Journal', icon: PenLine },
  { id: 'bookshelf', label: 'Bookshelf', subtitle: 'Past Entries', icon: BookOpen },
  { id: 'photowall', label: 'Photo Wall', subtitle: 'Memories', icon: ImageIcon },
  { id: 'calendar', label: 'Wall Calendar', subtitle: 'Life Timeline', icon: CalendarClock },
  { id: 'window', label: 'Night Window', subtitle: 'Random Thoughts', icon: Moon },
  { id: 'keepsake', label: 'Keepsake Box', subtitle: 'Collections', icon: FolderHeart },
];

interface InteractiveMemoryRoomProps {
  selectedId: RoomObjectId;
  onSelect: (id: RoomObjectId) => void;
}

export function InteractiveMemoryRoom({ selectedId, onSelect }: InteractiveMemoryRoomProps) {
  const prefersReducedMotion = useReducedMotion();

  const isSelected = (id: RoomObjectId) => selectedId === id;

  return (
    <div className="space-y-4">
      <div className="editorial-card relative overflow-hidden rounded-3xl p-3 sm:p-5">
        <svg
          viewBox="0 0 840 480"
          role="img"
          aria-label="Interactive illustrated memory room"
          className="h-auto w-full select-none"
        >
          {/* Room Backdrop & Floor */}
          <rect
            x="20"
            y="20"
            width="800"
            height="340"
            rx="18"
            className="fill-zinc-50 stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-800"
            strokeWidth="2"
          />
          <polygon
            points="20,360 820,360 800,460 40,460"
            className="fill-zinc-100 stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-800"
            strokeWidth="2"
          />
          {/* Subtle Floor Planks */}
          <line x1="160" y1="360" x2="120" y2="460" className="stroke-zinc-200 dark:stroke-zinc-800/80" strokeWidth="1.5" />
          <line x1="420" y1="360" x2="420" y2="460" className="stroke-zinc-200 dark:stroke-zinc-800/80" strokeWidth="1.5" />
          <line x1="680" y1="360" x2="720" y2="460" className="stroke-zinc-200 dark:stroke-zinc-800/80" strokeWidth="1.5" />

          {/* Minimal Rug under desk */}
          <polygon
            points="230,382 610,382 645,442 195,442"
            rx="12"
            className="fill-white stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />

          {/* 1. WINDOW (Sky & Stars) */}
          <g
            onClick={() => onSelect('window')}
            className="cursor-pointer transition-opacity hover:opacity-90"
            role="button"
            tabIndex={0}
            aria-label="Inspect Night Window for random thoughts"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('window');
              }
            }}
          >
            <rect
              x="315"
              y="54"
              width="210"
              height="160"
              rx="14"
              className={`transition-all ${
                isSelected('window')
                  ? 'fill-zinc-950 stroke-zinc-950 dark:fill-black dark:stroke-white'
                  : 'fill-zinc-900 stroke-zinc-400 dark:fill-zinc-950 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('window') ? 3 : 2}
            />
            {/* Crescent & Stars inside Window */}
            <circle cx="465" cy="96" r="16" className="fill-white/90" />
            <circle cx="472" cy="91" r="14" className="fill-zinc-900 dark:fill-zinc-950" />
            <motion.circle
              cx="355"
              cy="92"
              r="2.2"
              className="fill-white"
              animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
            />
            <motion.circle
              cx="395"
              cy="128"
              r="1.8"
              className="fill-white"
              animate={prefersReducedMotion ? undefined : { opacity: [0.4, 0.95, 0.4] }}
              transition={{ duration: 4.2, delay: 0.8, repeat: Infinity }}
            />
            <motion.circle
              cx="430"
              cy="82"
              r="2"
              className="fill-white"
              animate={prefersReducedMotion ? undefined : { opacity: [0.25, 0.9, 0.25] }}
              transition={{ duration: 3.8, delay: 1.4, repeat: Infinity }}
            />
            <circle cx="368" cy="172" r="1.5" className="fill-white/75" />
            <circle cx="485" cy="166" r="1.5" className="fill-white/75" />
            {/* Window Panes */}
            <line x1="420" y1="54" x2="420" y2="214" className="stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="2" />
            <line x1="315" y1="134" x2="525" y2="134" className="stroke-zinc-400 dark:stroke-zinc-700" strokeWidth="2" />
            {/* Sill */}
            <rect
              x="303"
              y="212"
              width="234"
              height="10"
              rx="4"
              className="fill-white stroke-zinc-400 dark:fill-zinc-800 dark:stroke-zinc-600"
              strokeWidth="1.5"
            />
          </g>

          {/* 2. BOOKSHELF (Journal Entries) */}
          <g
            onClick={() => onSelect('bookshelf')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Inspect Bookshelf for journal entries"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('bookshelf');
              }
            }}
          >
            <rect
              x="60"
              y="108"
              width="148"
              height="248"
              rx="10"
              className={`transition-all ${
                isSelected('bookshelf')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('bookshelf') ? 3 : 2}
            />
            {/* Shelves */}
            <line x1="68" y1="184" x2="200" y2="184" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="2" />
            <line x1="68" y1="264" x2="200" y2="264" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="2" />
            {/* Books Row 1 */}
            <rect x="78" y="128" width="16" height="54" rx="2" className="fill-zinc-900 dark:fill-zinc-200" />
            <rect x="97" y="136" width="14" height="46" rx="2" className="fill-zinc-300 dark:fill-zinc-600" />
            <rect x="114" y="124" width="18" height="58" rx="2" className="fill-zinc-700 dark:fill-zinc-400" />
            <rect x="136" y="140" width="14" height="42" rx="2" className="fill-zinc-200 stroke-zinc-400 dark:fill-zinc-800 dark:stroke-zinc-600" />
            {/* Books Row 2 */}
            <rect x="82" y="206" width="18" height="56" rx="2" className="fill-zinc-400 dark:fill-zinc-500" />
            <rect x="103" y="214" width="15" height="48" rx="2" className="fill-zinc-950 dark:fill-white" />
            <rect x="122" y="202" width="16" height="60" rx="2" className="fill-zinc-200 stroke-zinc-400 dark:fill-zinc-700 dark:stroke-zinc-500" />
            <rect x="148" y="220" width="38" height="42" rx="3" className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-800 dark:stroke-zinc-600" />
            {/* Row 3 */}
            <rect x="80" y="294" width="54" height="14" rx="2" className="fill-zinc-800 dark:fill-zinc-300" />
            <rect x="80" y="312" width="64" height="16" rx="2" className="fill-zinc-300 dark:fill-zinc-600" />
          </g>

          {/* 3. PHOTO WALL (Memories) */}
          <g
            onClick={() => onSelect('photowall')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Inspect Photo Wall for memories"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('photowall');
              }
            }}
          >
            {/* Outer Hitbox */}
            <rect x="572" y="54" width="210" height="184" rx="14" fill="transparent" />
            {/* Frame 1 */}
            <rect
              x="582"
              y="66"
              width="82"
              height="96"
              rx="6"
              className={`transition-all ${
                isSelected('photowall')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('photowall') ? 3 : 2}
            />
            <rect x="592" y="76" width="62" height="56" rx="3" className="fill-zinc-200 dark:fill-zinc-800" />
            <circle cx="614" cy="96" r="7" className="fill-zinc-500 dark:fill-zinc-400" />
            <polygon points="592,132 622,108 654,132" className="fill-zinc-400 dark:fill-zinc-600" />

            {/* Frame 2 */}
            <rect
              x="682"
              y="84"
              width="86"
              height="68"
              rx="6"
              className={`transition-all ${
                isSelected('photowall')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('photowall') ? 3 : 2}
            />
            <rect x="692" y="94" width="66" height="40" rx="3" className="fill-zinc-900 dark:fill-zinc-200" />

            {/* Frame 3 */}
            <rect
              x="648"
              y="168"
              width="98"
              height="62"
              rx="6"
              className={`transition-all ${
                isSelected('photowall')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('photowall') ? 3 : 2}
            />
            <line x1="664" y1="190" x2="730" y2="190" className="stroke-zinc-400" strokeWidth="2" />
            <line x1="664" y1="204" x2="714" y2="204" className="stroke-zinc-300 dark:stroke-zinc-600" strokeWidth="2" />
          </g>

          {/* 4. CALENDAR (Timeline) */}
          <g
            onClick={() => onSelect('calendar')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Inspect Calendar for timeline"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('calendar');
              }
            }}
          >
            <rect
              x="232"
              y="88"
              width="58"
              height="70"
              rx="8"
              className={`transition-all ${
                isSelected('calendar')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('calendar') ? 3 : 2}
            />
            <rect x="232" y="88" width="58" height="18" rx="6" className="fill-zinc-950 dark:fill-white" />
            <text
              x="261"
              y="140"
              textAnchor="middle"
              className="fill-zinc-950 font-mono text-[22px] font-bold dark:fill-white"
            >
              {new Date().getDate()}
            </text>
          </g>

          {/* 5. WRITING DESK (Daily Writing) */}
          <g
            onClick={() => onSelect('desk')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Inspect Desk for daily writing"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('desk');
              }
            }}
          >
            {/* Desk Top */}
            <rect
              x="280"
              y="286"
              width="280"
              height="18"
              rx="6"
              className={`transition-all ${
                isSelected('desk')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('desk') ? 3 : 2}
            />
            {/* Desk Legs */}
            <rect x="300" y="304" width="14" height="82" rx="3" className="fill-zinc-300 stroke-zinc-400 dark:fill-zinc-800 dark:stroke-zinc-700" strokeWidth="1.5" />
            <rect x="526" y="304" width="14" height="82" rx="3" className="fill-zinc-300 stroke-zinc-400 dark:fill-zinc-800 dark:stroke-zinc-700" strokeWidth="1.5" />

            {/* Open Notebook on Desk */}
            <rect x="372" y="272" width="96" height="14" rx="3" className="fill-zinc-950 dark:fill-white" />
            {/* Desk Lamp */}
            <path d="M 326 286 L 326 250 L 348 238" fill="none" className="stroke-zinc-700 dark:stroke-zinc-300" strokeWidth="3" strokeLinecap="round" />
            <polygon points="342,232 362,240 348,248" className="fill-zinc-950 dark:fill-white" />
            {/* Mug */}
            <rect x="498" y="266" width="18" height="20" rx="4" className="fill-zinc-200 stroke-zinc-500 dark:fill-zinc-700 dark:stroke-zinc-400" strokeWidth="1.5" />
          </g>

          {/* 6. KEEPSAKE BOX & PLANT SIDE TABLE (Collections) */}
          <g
            onClick={() => onSelect('keepsake')}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Inspect Keepsake Box for collections"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect('keepsake');
              }
            }}
          >
            {/* Side Table */}
            <rect
              x="640"
              y="302"
              width="124"
              height="14"
              rx="5"
              className={`transition-all ${
                isSelected('keepsake')
                  ? 'fill-white stroke-zinc-950 dark:fill-zinc-800 dark:stroke-white'
                  : 'fill-white stroke-zinc-400 dark:fill-zinc-900 dark:stroke-zinc-700'
              }`}
              strokeWidth={isSelected('keepsake') ? 3 : 2}
            />
            <rect x="656" y="316" width="10" height="62" rx="2" className="fill-zinc-300 dark:fill-zinc-700" />
            <rect x="738" y="316" width="10" height="62" rx="2" className="fill-zinc-300 dark:fill-zinc-700" />
            {/* Keepsake Box */}
            <rect
              x="662"
              y="272"
              width="52"
              height="30"
              rx="5"
              className={`transition-all ${
                isSelected('keepsake')
                  ? 'fill-zinc-950 stroke-zinc-950 dark:fill-white dark:stroke-white'
                  : 'fill-zinc-800 stroke-zinc-500 dark:fill-zinc-200 dark:stroke-zinc-500'
              }`}
              strokeWidth="1.5"
            />
            <line x1="662" y1="283" x2="714" y2="283" className="stroke-white/50 dark:stroke-zinc-950/50" strokeWidth="1.5" />
            {/* Minimal Plant */}
            <rect x="724" y="280" width="22" height="22" rx="4" className="fill-zinc-200 stroke-zinc-400 dark:fill-zinc-700 dark:stroke-zinc-500" strokeWidth="1.5" />
            <motion.path
              d="M 735 280 Q 726 260 720 256 M 735 280 Q 735 256 737 250 M 735 280 Q 746 262 752 258"
              fill="none"
              className="stroke-zinc-700 dark:stroke-zinc-300"
              strokeWidth="2.2"
              strokeLinecap="round"
              animate={prefersReducedMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '735px 280px' }}
            />
          </g>
        </svg>
      </div>

      {/* Touch-friendly Object Pills for Quick Access (great on Mobile) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {ROOM_OBJECTS.map((obj) => {
          const Icon = obj.icon;
          const active = selectedId === obj.id;
          return (
            <button
              key={obj.id}
              type="button"
              onClick={() => onSelect(obj.id)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                active
                  ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                  : 'editorial-card text-zinc-700 hover:border-zinc-400 dark:text-zinc-300 dark:hover:border-zinc-600'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{obj.label}</p>
                <p className={`truncate text-[10px] ${active ? 'opacity-75' : 'text-zinc-400'}`}>
                  {obj.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
