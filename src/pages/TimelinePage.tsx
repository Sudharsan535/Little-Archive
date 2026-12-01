import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, BookOpen, Calendar, Image as ImageIcon, Sparkles } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import { useJournal } from '../hooks/useJournal';
import { useMemories } from '../hooks/useMemories';
import { getMoodOption, getTodayLocalDate, type JournalEntry } from '../types/journal';
import { getMemoryCategoryLabel, type Memory } from '../types/memory';

const MONTHS = [
  { num: 'all', label: 'All' },
  { num: '01', label: 'Jan' },
  { num: '02', label: 'Feb' },
  { num: '03', label: 'Mar' },
  { num: '04', label: 'Apr' },
  { num: '05', label: 'May' },
  { num: '06', label: 'Jun' },
  { num: '07', label: 'Jul' },
  { num: '08', label: 'Aug' },
  { num: '09', label: 'Sep' },
  { num: '10', label: 'Oct' },
  { num: '11', label: 'Nov' },
  { num: '12', label: 'Dec' },
];

type TimelineItem =
  | { kind: 'journal'; date: string; entry: JournalEntry }
  | { kind: 'memory'; date: string; memory: Memory };

export function TimelinePage() {
  const prefersReducedMotion = useReducedMotion();
  const { entries, loading: loadingEntries } = useJournal();
  const { memories, loading: loadingMemories } = useMemories();

  const today = getTodayLocalDate();
  const currentYear = Number(today.slice(0, 4));
  const todayMonthDay = today.slice(5, 10);

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [openedEntry, setOpenedEntry] = useState<JournalEntry | null>(null);

  const allItems = useMemo<TimelineItem[]>(() => {
    const list: TimelineItem[] = [
      ...entries.map((entry) => ({ kind: 'journal' as const, date: entry.entry_date, entry })),
      ...memories.map((memory) => ({ kind: 'memory' as const, date: memory.memory_date, memory })),
    ];
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, memories]);

  const years = useMemo(() => {
    const yearSet = new Set<string>();
    allItems.forEach((item) => yearSet.add(item.date.slice(0, 4)));
    return Array.from(yearSet).sort((a, b) => b.localeCompare(a));
  }, [allItems]);

  const milestones = useMemo(
    () =>
      memories.filter((m) => m.category === 'achievement' || m.category === 'moment').slice(0, 5),
    [memories]
  );

  // Real "On This Day" items from previous years matching today's MM-DD
  const onThisDayItems = useMemo(() => {
    return allItems.filter((item) => {
      const year = Number(item.date.slice(0, 4));
      return year < currentYear && item.date.slice(5, 10) === todayMonthDay;
    });
  }, [allItems, currentYear, todayMonthDay]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (selectedDate) {
        return item.date === selectedDate;
      }
      if (selectedYear !== 'all' && item.date.slice(0, 4) !== selectedYear) return false;
      if (selectedMonth !== 'all' && item.date.slice(5, 7) !== selectedMonth) return false;
      return true;
    });
  }, [allItems, selectedYear, selectedMonth, selectedDate]);

  const jumpToDate = (date: string) => {
    setSelectedYear(date.slice(0, 4));
    setSelectedMonth(date.slice(5, 7));
    setSelectedDate(date);
  };

  const loading = loadingEntries || loadingMemories;

  return (
    <ArchiveLayout>
      <div className="space-y-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
            Chronological Journey
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Life Timeline
          </h1>
        </div>

        {/* On This Day Feature (real DB entries/memories from past years) */}
        <section className="rounded-3xl bg-zinc-950 p-6 text-white sm:p-8 dark:border dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300">
            <Sparkles className="h-3.5 w-3.5" />
            On This Day · {todayMonthDay}
          </div>

          {onThisDayItems.length === 0 ? (
            <p className="mt-3 font-serif text-xl italic text-zinc-300">
              No archived memories from previous years on this exact date yet. Every entry you
              save today becomes a future echo.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {onThisDayItems.map((item) => {
                const yearsAgo = currentYear - Number(item.date.slice(0, 4));
                const agoLabel =
                  yearsAgo === 1 ? 'On this day, 1 year ago' : `On this day, ${yearsAgo} years ago`;

                if (item.kind === 'journal') {
                  return (
                    <button
                      key={`otd-j-${item.entry.id}`}
                      type="button"
                      onClick={() => setOpenedEntry(item.entry)}
                      className="cursor-pointer rounded-2xl border border-white/15 bg-white/10 p-4 text-left transition-colors hover:bg-white/15"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300">
                        {agoLabel} · Journal
                      </p>
                      <h3 className="mt-1.5 font-serif text-xl font-semibold">
                        {item.entry.title || 'Untitled Entry'}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-300">
                        {item.entry.content}
                      </p>
                    </button>
                  );
                }

                return (
                  <div
                    key={`otd-m-${item.memory.id}`}
                    className="flex gap-3 rounded-2xl border border-white/15 bg-white/10 p-4"
                  >
                    {item.memory.signed_image_url && (
                      <img
                        src={item.memory.signed_image_url}
                        alt={item.memory.caption || 'Past memory'}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300">
                        {agoLabel} · {getMemoryCategoryLabel(item.memory.category)}
                      </p>
                      <p className="mt-1.5 font-serif text-lg leading-snug">
                        {item.memory.caption || 'Preserved moment'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Date, Year, Month & Milestone Controls */}
        <section className="editorial-card space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Year pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedYear('all');
                  setSelectedDate('');
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedYear === 'all' && !selectedDate
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'border border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400'
                }`}
              >
                All Years
              </button>
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    setSelectedYear(year);
                    setSelectedDate('');
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    selectedYear === year && !selectedDate
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'border border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>

            {/* Specific Date Picker */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Jump to specific date"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate('')}
                  className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Month Selector */}
          <div className="flex flex-wrap gap-1.5">
            {MONTHS.map((m) => (
              <button
                key={m.num}
                type="button"
                onClick={() => {
                  setSelectedMonth(m.num);
                  setSelectedDate('');
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedMonth === m.num && !selectedDate
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Important Life Events Quick Jump */}
          {milestones.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                Milestones:
              </span>
              {milestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => jumpToDate(m.memory_date)}
                  className="cursor-pointer rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700 hover:border-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-white"
                >
                  {m.memory_date} · {m.caption.slice(0, 26) || getMemoryCategoryLabel(m.category)}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Timeline Stream */}
        {loading ? (
          <div className="editorial-card rounded-2xl p-10 text-center text-xs text-zinc-500">
            Loading timeline...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="editorial-card rounded-3xl p-10 text-center">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              No entries or memories for this period
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Choose another month or add a new entry to mark this date.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedYear}-${selectedMonth}-${selectedDate}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="relative ml-3 space-y-6 border-l border-zinc-200 pl-6 sm:ml-6 sm:pl-8 dark:border-zinc-800"
            >
              {filteredItems.map((item) => {
                if (item.kind === 'journal') {
                  return (
                    <div key={`j-${item.entry.id}`} className="relative">
                      <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-white bg-zinc-950 sm:-left-[39px] dark:border-zinc-950 dark:bg-white" />
                      <div className="editorial-card rounded-2xl p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              <BookOpen className="h-3 w-3" />
                              Journal
                            </span>
                            <span className="font-mono text-xs text-zinc-400">
                              {item.entry.entry_date}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOpenedEntry(item.entry)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline dark:text-white"
                          >
                            Read Entry
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <h3 className="mt-2 font-serif text-2xl font-semibold text-zinc-950 dark:text-white">
                          {item.entry.title || 'Untitled Entry'}
                        </h3>
                        <p className="mt-1.5 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {item.entry.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={`m-${item.memory.id}`} className="relative">
                    <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-white bg-zinc-400 sm:-left-[39px] dark:border-zinc-950 dark:bg-zinc-500" />
                    <div className="editorial-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:p-6">
                      {item.memory.signed_image_url && (
                        <img
                          src={item.memory.signed_image_url}
                          alt={item.memory.caption || 'Memory'}
                          loading="lazy"
                          className="h-36 w-full shrink-0 rounded-xl object-cover sm:w-44"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            <ImageIcon className="h-3 w-3" />
                            {getMemoryCategoryLabel(item.memory.category)}
                          </span>
                          <span className="font-mono text-xs text-zinc-400">
                            {item.memory.memory_date}
                          </span>
                          <span className="text-xs text-zinc-400">
                            · {getMoodOption(item.memory.mood).label}
                          </span>
                        </div>
                        <p className="mt-2.5 font-serif text-xl text-zinc-950 dark:text-white">
                          {item.memory.caption || 'Preserved moment'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Inline Journal Reader Modal */}
      {openedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setOpenedEntry(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="editorial-card max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <span className="font-mono text-xs text-zinc-400">
                {openedEntry.entry_date} · {getMoodOption(openedEntry.mood).label}
              </span>
              <div className="flex items-center gap-3">
                <Link
                  to="/journal"
                  className="text-xs font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                >
                  Open in Journal
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenedEntry(null)}
                  className="cursor-pointer rounded-full bg-zinc-950 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                >
                  Close
                </button>
              </div>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-zinc-950 dark:text-white">
              {openedEntry.title || 'Untitled Entry'}
            </h2>
            <p className="mt-4 whitespace-pre-wrap font-serif text-lg leading-relaxed text-zinc-800 dark:text-zinc-200">
              {openedEntry.content}
            </p>
          </div>
        </div>
      )}
    </ArchiveLayout>
  );
}
