import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import { JournalEditor } from '../components/journal/JournalEditor';
import { useJournal } from '../hooks/useJournal';
import {
  MOOD_OPTIONS,
  getMoodOption,
  type JournalEntry,
  type JournalEntryInput,
} from '../types/journal';

export function JournalPage() {
  const prefersReducedMotion = useReducedMotion();
  const { entries, loading, saving, error, createEntry, updateEntry, deleteEntry } = useJournal();

  const [isComposing, setIsComposing] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    entries.forEach((entry) => entry.tags?.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
      if (tagFilter !== 'all' && !(entry.tags ?? []).includes(tagFilter)) return false;
      if (!query) return true;
      return (
        entry.title.toLowerCase().includes(query) ||
        entry.content.toLowerCase().includes(query) ||
        (entry.tags ?? []).some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [entries, searchQuery, moodFilter, tagFilter]);

  const activeEntry = useMemo(() => {
    if (selectedEntry) {
      return entries.find((e) => e.id === selectedEntry.id) ?? entries[0] ?? null;
    }
    return entries[0] ?? null;
  }, [entries, selectedEntry]);

  const handleSave = async (input: JournalEntryInput) => {
    if (editingEntry) {
      const updated = await updateEntry(editingEntry.id, input);
      if (updated) {
        setEditingEntry(null);
        setSelectedEntry(updated);
      }
      return updated;
    }

    const created = await createEntry(input);
    if (created) {
      setIsComposing(false);
      setSelectedEntry(created);
    }
    return created;
  };

  const handleDelete = async (id: string) => {
    const ok = await deleteEntry(id);
    if (ok) {
      setConfirmDeleteId(null);
      if (selectedEntry?.id === id) setSelectedEntry(null);
      if (editingEntry?.id === id) setEditingEntry(null);
    }
  };

  return (
    <ArchiveLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
              Personal Writing
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Journal
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              setIsComposing((prev) => !prev);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            {isComposing ? 'Close Editor' : 'New Entry'}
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

        <AnimatePresence>
          {(isComposing || editingEntry) && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <JournalEditor
                initialEntry={editingEntry}
                saving={saving}
                allowDateEdit
                onSave={handleSave}
                onCancelEdit={() => {
                  setIsComposing(false);
                  setEditingEntry(null);
                }}
                hudLabel={editingEntry ? `Edit Entry (${editingEntry.entry_date})` : 'New Entry'}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Filters */}
        <div className="editorial-card flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, entries, or #tags..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              aria-label="Filter by mood"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <option value="all">All Moods</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            {allTags.length > 0 && (
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                aria-label="Filter by tag"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-800 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    #{tag}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Entries Split View */}
        {loading ? (
          <div className="editorial-card rounded-2xl p-10 text-center text-xs text-zinc-500">
            Loading journal entries...
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="editorial-card rounded-2xl p-10 text-center">
            <BookOpen className="mx-auto h-7 w-7 text-zinc-400" />
            <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-white">
              {entries.length === 0 ? 'No journal entries yet' : 'No matching entries'}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {entries.length === 0
                ? 'Click "New Entry" above to write your first note.'
                : 'Try adjusting your search or filter.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {filteredEntries.map((entry) => {
                const isSelected = activeEntry?.id === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedEntry(entry)}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                        : 'editorial-card text-zinc-900 hover:border-zinc-400 dark:text-zinc-100 dark:hover:border-zinc-600'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between font-mono text-[11px] ${
                        isSelected ? 'opacity-75' : 'text-zinc-400'
                      }`}
                    >
                      <span>{entry.entry_date}</span>
                      <span>{getMoodOption(entry.mood).label}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold">
                      {entry.title || 'Untitled Entry'}
                    </h3>
                    <p
                      className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                        isSelected ? 'opacity-80' : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {entry.content}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {activeEntry && (
                <div className="editorial-card rounded-3xl p-6 sm:p-8">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-zinc-950 px-3 py-1 font-mono text-[11px] text-white dark:bg-white dark:text-zinc-950">
                        {activeEntry.entry_date}
                      </span>
                      <span className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                        {getMoodOption(activeEntry.mood).label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsComposing(false);
                          setEditingEntry(activeEntry);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      {confirmDeleteId === activeEntry.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(activeEntry.id)}
                            className="cursor-pointer rounded-full bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer px-2 py-1 text-xs text-zinc-500"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeEntry.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-500 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <h2 className="font-serif text-3xl font-semibold text-zinc-950 sm:text-4xl dark:text-white">
                    {activeEntry.title || 'Untitled Entry'}
                  </h2>

                  {activeEntry.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeEntry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-6 whitespace-pre-wrap font-serif text-lg leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {activeEntry.content}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ArchiveLayout>
  );
}
