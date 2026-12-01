import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Image as ImageIcon, Plus, Search } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import { MemoryComposerModal } from '../components/memories/MemoryComposerModal';
import { MemoryDetailModal } from '../components/memories/MemoryDetailModal';
import { useMemories } from '../hooks/useMemories';
import { collectionService } from '../services/collectionService';
import { MOOD_OPTIONS, getMoodOption } from '../types/journal';
import {
  MEMORY_CATEGORIES,
  getMemoryCategoryLabel,
  type Memory,
} from '../types/memory';
import type { Collection } from '../types/collection';

export function MemoriesPage() {
  const prefersReducedMotion = useReducedMotion();
  const { memories, loading, saving, error, createMemory, assignCollection, deleteMemory } =
    useMemories();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [moodFilter, setMoodFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');

  useEffect(() => {
    collectionService
      .listCollections()
      .then(setCollections)
      .catch(() => setCollections([]));
  }, []);

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    memories.forEach((m) => years.add(m.memory_date.slice(0, 4)));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [memories]);

  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    memories.forEach((m) => m.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [memories]);

  const filteredMemories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return memories.filter((memory) => {
      if (categoryFilter !== 'all' && memory.category !== categoryFilter) return false;
      if (moodFilter !== 'all' && memory.mood !== moodFilter) return false;
      if (yearFilter !== 'all' && memory.memory_date.slice(0, 4) !== yearFilter) return false;
      if (monthFilter !== 'all' && memory.memory_date.slice(5, 7) !== monthFilter) return false;
      if (tagFilter !== 'all' && !(memory.tags ?? []).includes(tagFilter)) return false;
      if (!query) return true;
      return (
        memory.caption.toLowerCase().includes(query) ||
        memory.category.toLowerCase().includes(query) ||
        (memory.tags ?? []).some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [memories, searchQuery, categoryFilter, moodFilter, yearFilter, monthFilter, tagFilter]);

  const syncedSelectedMemory = useMemo(() => {
    if (!selectedMemory) return null;
    return memories.find((m) => m.id === selectedMemory.id) ?? null;
  }, [memories, selectedMemory]);

  return (
    <ArchiveLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
              Visual Scrapbook
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Memories
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            Add Memory
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-zinc-300 bg-zinc-100 px-4 py-3 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {error}
          </div>
        )}

        {/* Search & Filters */}
        <div className="editorial-card space-y-3 rounded-2xl p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories, captions, or #tags..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">All Categories</option>
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={moodFilter}
                onChange={(e) => setMoodFilter(e.target.value)}
                aria-label="Filter by mood"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">All Moods</option>
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by year"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter by month"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">All Months</option>
                {[
                  ['01', 'Jan'],
                  ['02', 'Feb'],
                  ['03', 'Mar'],
                  ['04', 'Apr'],
                  ['05', 'May'],
                  ['06', 'Jun'],
                  ['07', 'Jul'],
                  ['08', 'Aug'],
                  ['09', 'Sep'],
                  ['10', 'Oct'],
                  ['11', 'Nov'],
                  ['12', 'Dec'],
                ].map(([num, label]) => (
                  <option key={num} value={num}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {availableTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setTagFilter('all')}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  tagFilter === 'all'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'border border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400'
                }`}
              >
                All Tags
              </button>
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tagFilter === tag ? 'all' : tag)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                    tagFilter === tag
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'border border-zinc-200 text-zinc-500 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Feed Grid */}
        {loading ? (
          <div className="editorial-card rounded-2xl p-12 text-center text-xs text-zinc-500">
            Loading memory feed...
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="editorial-card rounded-3xl p-12 text-center">
            <ImageIcon className="mx-auto h-8 w-8 text-zinc-400" />
            <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
              {memories.length === 0 ? 'Your scrapbook is empty' : 'No matching memories'}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {memories.length === 0
                ? 'Save a photograph, small win, or passing thought.'
                : 'Try clearing some filters.'}
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {filteredMemories.map((memory) => (
              <motion.article
                key={memory.id}
                layout={!prefersReducedMotion}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                onClick={() => setSelectedMemory(memory)}
                className="editorial-card group cursor-pointer break-inside-avoid overflow-hidden rounded-3xl transition-shadow hover:shadow-xl"
              >
                {memory.signed_image_url && (
                  <div className="overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    <img
                      src={memory.signed_image_url}
                      alt={memory.caption || 'Memory'}
                      loading="lazy"
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {getMemoryCategoryLabel(memory.category)}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {memory.memory_date}
                    </span>
                  </div>

                  {memory.caption && (
                    <p className="mt-3 font-serif text-xl leading-snug text-zinc-900 dark:text-zinc-100">
                      {memory.caption}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {getMoodOption(memory.mood).label}
                    </span>

                    {memory.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {memory.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="font-mono text-[10px] text-zinc-400"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {composerOpen && (
          <MemoryComposerModal
            open={composerOpen}
            saving={saving}
            collections={collections}
            onClose={() => setComposerOpen(false)}
            onSave={async (input) => {
              const created = await createMemory(input);
              return Boolean(created);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {syncedSelectedMemory && (
          <MemoryDetailModal
            memory={syncedSelectedMemory}
            collections={collections}
            saving={saving}
            onClose={() => setSelectedMemory(null)}
            onDelete={deleteMemory}
            onAssignCollection={assignCollection}
          />
        )}
      </AnimatePresence>
    </ArchiveLayout>
  );
}
