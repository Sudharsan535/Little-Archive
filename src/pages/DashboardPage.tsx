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
} from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import { JournalEditor } from '../components/journal/JournalEditor';
import { useJournal } from '../hooks/useJournal';
import { useAuth } from '../hooks/useAuth';
import { memoryService } from '../services/memoryService';
import { getMoodOption, getTodayLocalDate } from '../types/journal';
import type { Memory } from '../types/memory';

const FALLBACK_INSPIRATIONS = [
  {
    text: 'Write down one small detail from today that future-you would be glad not to forget.',
    source: 'Daily Prompt',
  },
  {
    text: 'Ordinary afternoons often hold the clearest portrait of who you were in this season.',
    source: 'Daily Prompt',
  },
  {
    text: 'Keep your archive honest rather than polished.',
    source: 'Daily Prompt',
  },
];

export function DashboardPage() {
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { entries, saving, error: journalError, createEntry, updateEntry } = useJournal();

  const [recentMemories, setRecentMemories] = useState<Memory[]>([]);
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [memoriesLoading, setMemoriesLoading] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'recent' | 'inspiration'>('recent');
  const [inspirationIndex, setInspirationIndex] = useState(0);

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

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const inspirationPool = useMemo(() => {
    const excerpts = entries
      .filter((e) => e.content.trim().length > 0)
      .slice(0, 6)
      .map((e) => ({
        text:
          e.content.length > 160
            ? `“${e.content.slice(0, 157).trim()}...”`
            : `“${e.content}”`,
        source: `${e.entry_date} · ${e.title || 'Untitled'}`,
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
    <ArchiveLayout>
      <div className="space-y-8">
        {/* Top Magazine Hero + Tabbed Sidebar (Katen-inspired editorial grid) */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Featured Welcome Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-zinc-950 p-7 text-white shadow-lg sm:p-10 lg:col-span-8 dark:border dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                Private Sanctuary
              </span>

              <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
                Welcome back, dreamer.
              </h1>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-zinc-300">
                {formattedDate}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300">
                Capture today&apos;s thoughts, preserve quiet photographs, and revisit the moments
                that shaped your story.
              </p>
            </div>

            {/* Quick Action Pills */}
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Link
                to="/journal"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Write Today&apos;s Journal
              </Link>
              <Link
                to="/memories"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Add a Memory
              </Link>
              <Link
                to="/timeline"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Timeline
              </Link>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <FolderHeart className="h-3.5 w-3.5" />
                Collections
              </Link>
            </div>
          </motion.div>

          {/* Right Editorial Sidebar Widget (Popular/Recent style tabs) */}
          <div className="space-y-6 lg:col-span-4">
            <div className="editorial-card rounded-3xl p-5">
              <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setSidebarTab('recent')}
                  className={`cursor-pointer rounded-full py-1.5 text-xs font-semibold transition-colors ${
                    sidebarTab === 'recent'
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Recent Logs
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarTab('inspiration')}
                  className={`cursor-pointer rounded-full py-1.5 text-xs font-semibold transition-colors ${
                    sidebarTab === 'inspiration'
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Inspiration
                </button>
              </div>

              {sidebarTab === 'recent' ? (
                entries.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    Your recent journal entries will appear here.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {entries.slice(0, 4).map((entry) => (
                      <Link
                        key={entry.id}
                        to="/journal"
                        className="group flex items-start gap-3 py-3 first:pt-1 last:pb-1"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 font-mono text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {entry.entry_date.slice(8, 10)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-zinc-900 group-hover:underline dark:text-zinc-100">
                            {entry.title || 'Untitled Entry'}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                            {entry.entry_date} · {getMoodOption(entry.mood).label}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-4 py-2">
                  <p className="font-serif text-lg italic leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {currentInspiration.text}
                  </p>
                  <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <span className="truncate font-mono text-[11px] text-zinc-400">
                      {currentInspiration.source}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspirationIndex((prev) => prev + 1)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Compact Stats / Profile Card */}
            <div className="editorial-card rounded-3xl p-5 text-center">
              <p className="font-sans text-base font-bold text-zinc-950 dark:text-white">
                Little Archive<span className="text-zinc-400">.</span>
              </p>
              <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                {user?.email}
              </p>
              <div className="mt-4 grid grid-cols-3 divide-x divide-zinc-200 border-t border-zinc-200 pt-4 dark:divide-zinc-800 dark:border-zinc-800">
                <div>
                  <p className="text-lg font-bold text-zinc-950 dark:text-white">
                    {entries.length}
                  </p>
                  <p className="text-[11px] text-zinc-400">Entries</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-zinc-950 dark:text-white">
                    {memoriesCount}
                  </p>
                  <p className="text-[11px] text-zinc-400">Memories</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-zinc-950 dark:text-white">
                    {todayEntry ? 'Yes' : '—'}
                  </p>
                  <p className="text-[11px] text-zinc-400">Today</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Grid: Today's Journal + Recent Memories */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {journalError && (
              <div
                role="alert"
                className="rounded-2xl border border-zinc-300 bg-zinc-100 px-4 py-3 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {journalError}
              </div>
            )}

            <JournalEditor
              initialEntry={todayEntry}
              saving={saving}
              onSave={handleSaveToday}
              hudLabel={todayEntry ? "Update Today's Journal" : "Write Today's Journal"}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                Recent Memories
              </h2>
              <Link
                to="/memories"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {memoriesLoading ? (
              <div className="editorial-card rounded-2xl p-8 text-center text-xs text-zinc-500">
                Loading memories...
              </div>
            ) : recentMemories.length === 0 ? (
              <div className="editorial-card rounded-2xl p-8 text-center">
                <ImageIcon className="mx-auto h-7 w-7 text-zinc-400" />
                <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                  No memories uploaded yet
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Add a photograph or quiet thought to start your visual scrapbook.
                </p>
                <Link
                  to="/memories"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Add First Memory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {recentMemories.map((memory) => {
                  const moodInfo = getMoodOption(memory.mood);
                  return (
                    <Link
                      key={memory.id}
                      to="/memories"
                      className="editorial-card group flex overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5"
                    >
                      {memory.signed_image_url ? (
                        <img
                          src={memory.signed_image_url}
                          alt={memory.caption || 'Memory'}
                          loading="lazy"
                          className="h-28 w-28 shrink-0 object-cover grayscale-[20%] transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-28 w-24 shrink-0 items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-zinc-900">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-zinc-400">
                            <span>{memory.memory_date}</span>
                            <span>{moodInfo.label}</span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {memory.caption || 'Quiet moment'}
                          </p>
                        </div>
                        {memory.tags?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {memory.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </ArchiveLayout>
  );
}
