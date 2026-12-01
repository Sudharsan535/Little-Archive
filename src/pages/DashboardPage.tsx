import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  FolderHeart,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stars,
} from 'lucide-react';
import { GameLayout } from '../components/layout/GameLayout';
import { GamePanel } from '../components/ui/GamePanel';
import { JournalEditor } from '../components/journal/JournalEditor';
import { useJournal } from '../hooks/useJournal';
import { memoryService } from '../services/memoryService';
import { getMoodOption, getTodayLocalDate } from '../types/journal';
import type { Memory } from '../types/memory';

const FALLBACK_INSPIRATIONS = [
  {
    text: 'Every quiet evening is a save point. Write down one detail today that future-you would smile to rediscover.',
    source: 'SYSTEM ARCHIVE // PROMPT 01',
  },
  {
    text: 'Even ordinary days carry hidden collectibles—a song on the walk home, a late-night joke, the light on your desk.',
    source: 'SYSTEM ARCHIVE // PROMPT 02',
  },
  {
    text: 'Your archive does not demand perfection. Honest fragments age better than polished stories.',
    source: 'SYSTEM ARCHIVE // PROMPT 03',
  },
];

function getTimeGreeting(): { label: string; note: string } {
  const hour = new Date().getHours();
  if (hour < 6) return { label: 'LATE NIGHT SESSION', note: 'The starfield is quiet. Safe harbor for midnight thoughts.' };
  if (hour < 12) return { label: 'MORNING SAVE POINT', note: 'A fresh page opens before the day begins.' };
  if (hour < 18) return { label: 'DAYLIGHT LOG', note: 'Pause for a breath and capture what stands out.' };
  return { label: 'NIGHTFALL SANCTUARY', note: 'Wind down, empty your inventory of thoughts, and save.' };
}

function getDreamerRank(totalItems: number): { level: number; title: string } {
  if (totalItems >= 40) return { level: 5, title: 'ASTRAL KEEPER' };
  if (totalItems >= 20) return { level: 4, title: 'STAR CHRONICLER' };
  if (totalItems >= 10) return { level: 3, title: 'MEMORY WEAVER' };
  if (totalItems >= 3) return { level: 2, title: 'NIGHT ARCHIVIST' };
  return { level: 1, title: 'STARGAZER' };
}

export function DashboardPage() {
  const prefersReducedMotion = useReducedMotion();
  const { entries, saving, error: journalError, createEntry, updateEntry } = useJournal();

  const [recentMemories, setRecentMemories] = useState<Memory[]>([]);
  const [memoriesCount, setMemoriesCount] = useState<number>(0);
  const [memoriesLoading, setMemoriesLoading] = useState<boolean>(true);
  const [inspirationIndex, setInspirationIndex] = useState<number>(0);

  const todayDate = getTodayLocalDate();
  const todayEntry = useMemo(
    () => entries.find((entry) => entry.entry_date === todayDate) ?? null,
    [entries, todayDate]
  );

  useEffect(() => {
    let active = true;
    memoryService
      .getRecentMemories(4)
      .then(({ memories, totalCount }) => {
        if (!active) return;
        setRecentMemories(memories);
        setMemoriesCount(totalCount);
      })
      .catch(() => {
        if (!active) return;
        setRecentMemories([]);
      })
      .finally(() => {
        if (active) setMemoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const greeting = getTimeGreeting();
  const rank = getDreamerRank(entries.length + memoriesCount);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  // Build inspiration pool combining real past journal excerpts + fallback prompts
  const inspirationPool = useMemo(() => {
    const excerpts = entries
      .filter((entry) => entry.content.trim().length > 0)
      .slice(0, 6)
      .map((entry) => ({
        text:
          entry.content.length > 180
            ? `“${entry.content.slice(0, 177).trim()}...”`
            : `“${entry.content}”`,
        source: `MEMORY ECHO · ${entry.entry_date} · ${entry.title || 'Untitled'}`,
      }));
    return excerpts.length > 0 ? [...excerpts, ...FALLBACK_INSPIRATIONS] : FALLBACK_INSPIRATIONS;
  }, [entries]);

  const currentInspiration = inspirationPool[inspirationIndex % inspirationPool.length];

  const handleSaveToday = async (input: Parameters<typeof createEntry>[0]) => {
    if (todayEntry) {
      return updateEntry(todayEntry.id, input);
    }
    return createEntry(input);
  };

  return (
    <GameLayout zoneLabel="SECTOR 01 // MAIN SANCTUARY">
      <div className="space-y-7">
        {/* Welcome & Player HUD Banner */}
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <GamePanel
            hudLabel={greeting.label}
            accent="cyan"
            className="p-6 sm:p-8"
            hudRight={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8DEBFF]/30 bg-[#8DEBFF]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8DEBFF]">
                <ShieldCheck className="h-3 w-3" />
                LVL 0{rank.level} · {rank.title}
              </span>
            }
          >
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <h1 className="font-serif text-4xl font-medium tracking-wide text-[#F1E8D5] sm:text-5xl">
                  Welcome back, dreamer.
                </h1>
                <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-[#A99BFF]">
                  {formattedDate}
                </p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F1E8D5]/75">
                  {greeting.note}
                </p>
              </div>

              {/* Mini Stat Readout */}
              <div className="grid grid-cols-3 gap-3 sm:min-w-[300px]">
                <div className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-3.5 py-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1E8D5]/50">
                    Entries
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-[#A99BFF]">
                    {String(entries.length).padStart(2, '0')}
                  </p>
                </div>
                <div className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-3.5 py-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1E8D5]/50">
                    Memories
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-[#8DEBFF]">
                    {String(memoriesCount).padStart(2, '0')}
                  </p>
                </div>
                <div className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-3.5 py-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1E8D5]/50">
                    Today
                  </p>
                  <p className="mt-1 font-mono text-xs font-medium uppercase text-[#E9A7C8]">
                    {todayEntry ? 'Logged' : 'Open'}
                  </p>
                </div>
              </div>
            </div>
          </GamePanel>
        </motion.section>

        {/* Quick Actions Game Command Bar */}
        <section aria-label="Quick actions">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Write Today's Journal",
                sub: 'Open Chronicle',
                to: '/journal',
                icon: BookOpen,
                color: '#A99BFF',
              },
              {
                label: 'Add a Memory',
                sub: 'Photo & Moment',
                to: '/memories',
                icon: ImageIcon,
                color: '#8DEBFF',
              },
              {
                label: 'View Timeline',
                sub: 'On This Day',
                to: '/timeline',
                icon: CalendarClock,
                color: '#E9A7C8',
              },
              {
                label: 'Browse Collections',
                sub: 'Curated Shelves',
                to: '/collections',
                icon: FolderHeart,
                color: '#F1E8D5',
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.to}
                  className="group dream-panel flex items-center justify-between gap-3 rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:border-[#8DEBFF]/45"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F1E8D5]">
                      {action.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F1E8D5]/50">
                      {action.sub}
                    </p>
                  </div>
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 transition-transform group-hover:scale-105"
                    style={{ color: action.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Main Two-Column Grid: Today's Journal + Daily Inspiration / Recent Memories */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Today's Journal */}
          <div className="space-y-4 lg:col-span-7">
            {journalError && (
              <div
                role="alert"
                className="rounded-2xl border border-[#E9A7C8]/40 bg-[#E9A7C8]/10 px-4 py-3 font-mono text-xs text-[#F1E8D5]"
              >
                {journalError}
              </div>
            )}

            <JournalEditor
              initialEntry={todayEntry}
              saving={saving}
              onSave={handleSaveToday}
              hudLabel={
                todayEntry
                  ? 'SAVE TERMINAL // EDITING TODAY’S ENTRY'
                  : 'SAVE TERMINAL // TODAY’S JOURNAL'
              }
            />
          </div>

          {/* Right Column: Daily Inspiration + Memory Room Portal + Recent Memories */}
          <div className="space-y-6 lg:col-span-5">
            {/* Daily Inspiration RPG Dialogue Box */}
            <GamePanel
              dialogue
              hudLabel="DAILY TRANSMISSION"
              accent="blush"
              className="p-5 sm:p-6"
              hudRight={
                <button
                  type="button"
                  onClick={() => setInspirationIndex((prev) => prev + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8DEBFF] transition-colors hover:text-[#F1E8D5]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Next
                </button>
              }
            >
              <p className="font-serif text-xl italic leading-relaxed text-[#F1E8D5]/92">
                {currentInspiration.text}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#A99BFF]/12 pt-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E9A7C8]/85">
                  {currentInspiration.source}
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#8DEBFF]/70" />
              </div>
            </GamePanel>

            {/* Recent Memories */}
            <GamePanel
              hudLabel="RECENT MEMORIES"
              accent="lavender"
              className="p-5 sm:p-6"
              hudRight={
                <Link
                  to="/memories"
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A99BFF] hover:text-[#8DEBFF]"
                >
                  Open Feed
                  <ArrowRight className="h-3 w-3" />
                </Link>
              }
            >
              {memoriesLoading ? (
                <p className="py-6 text-center font-mono text-xs text-[#F1E8D5]/50">
                  Scanning memory archive...
                </p>
              ) : recentMemories.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#A99BFF]/25 bg-[#0B1020]/50 p-5 text-center">
                  <ImageIcon className="mx-auto h-6 w-6 text-[#A99BFF]/70" />
                  <p className="mt-2 font-serif text-lg text-[#F1E8D5]">
                    No memory artifacts yet
                  </p>
                  <p className="mt-1 text-xs text-[#F1E8D5]/55">
                    Your recent photo cards and visual moments will appear here once added.
                  </p>
                  <Link
                    to="/memories"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#8DEBFF]/35 bg-[#8DEBFF]/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#8DEBFF] hover:bg-[#8DEBFF]/20"
                  >
                    Visit Memory Feed
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {recentMemories.map((memory) => {
                    const moodInfo = getMoodOption(memory.mood);
                    return (
                      <motion.div
                        key={memory.id}
                        whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                        className="overflow-hidden rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70"
                      >
                        {memory.signed_image_url && (
                          <img
                            src={memory.signed_image_url}
                            alt={memory.caption || 'Memory'}
                            loading="lazy"
                            className="h-28 w-full object-cover"
                          />
                        )}
                        <div className="p-3">
                          <div className="flex items-center justify-between font-mono text-[10px] text-[#F1E8D5]/55">
                            <span>{memory.memory_date}</span>
                            <span style={{ color: moodInfo.color }}>{moodInfo.label}</span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs text-[#F1E8D5]/85">
                            {memory.caption || 'Quiet moment'}
                          </p>
                          {memory.tags?.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {memory.tags.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-[#19152E] px-2 py-0.5 font-mono text-[9px] text-[#A99BFF]"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </GamePanel>

            {/* Optional Portal to Memory Room */}
            <Link
              to="/memory-room"
              className="group block rounded-2xl border border-[#A99BFF]/25 bg-gradient-to-r from-[#19152E]/85 to-[#0B1020]/90 p-5 transition-all hover:border-[#8DEBFF]/55"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A99BFF]/35 bg-[#0B1020] text-[#A99BFF]">
                    <Stars className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8DEBFF]">
                      Interactive World
                    </p>
                    <p className="font-serif text-xl text-[#F1E8D5]">
                      Dreamer&apos;s Memory Room
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#A99BFF] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
