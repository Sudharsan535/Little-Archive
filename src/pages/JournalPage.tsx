import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { GameLayout } from '../components/layout/GameLayout';
import { GamePanel } from '../components/ui/GamePanel';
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
  const [moodFilter, setMoodFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    entries.forEach((entry) => {
      entry.tags?.forEach((t) => tagSet.add(t));
    });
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
      if (selectedEntry?.id === id) {
        setSelectedEntry(null);
      }
      if (editingEntry?.id === id) {
        setEditingEntry(null);
      }
    }
  };

  return (
    <GameLayout zoneLabel="SECTOR 02 // CHRONICLE ARCHIVE">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8DEBFF]">
              Quest Log · Personal Chronicles
            </p>
            <h1 className="mt-1 font-serif text-4xl font-medium text-[#F1E8D5]">
              Journal Entries
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              setIsComposing((prev) => !prev);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#8DEBFF]/50 bg-[#19152E]/85 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F1E8D5] shadow-[0_0_20px_rgba(141,235,255,0.16)] transition-all hover:border-[#8DEBFF]"
          >
            <Plus className="h-4 w-4 text-[#8DEBFF]" />
            {isComposing ? 'Close Composer' : 'New Entry'}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#E9A7C8]/40 bg-[#E9A7C8]/10 px-4 py-3 font-mono text-xs text-[#F1E8D5]"
          >
            {error}
          </div>
        )}

        {/* Create or Edit Composer */}
        <AnimatePresence>
          {(isComposing || editingEntry) && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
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
                hudLabel={
                  editingEntry
                    ? `EDITING CHRONICLE // ${editingEntry.entry_date}`
                    : 'NEW CHRONICLE // SAVE ENTRY'
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Filter HUD */}
        <GamePanel hudLabel="FILTER MATRIX" accent="lavender" className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, thoughts, or #tags..."
                className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-2.5 pl-10 pr-4 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={moodFilter}
                onChange={(e) => setMoodFilter(e.target.value)}
                aria-label="Filter by mood"
                className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/80 px-3 py-2.5 font-mono text-xs text-[#F1E8D5] focus:border-[#8DEBFF]/60 focus:outline-none"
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
                  className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/80 px-3 py-2.5 font-mono text-xs text-[#F1E8D5] focus:border-[#8DEBFF]/60 focus:outline-none"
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
        </GamePanel>

        {/* Chronicle Split View */}
        {loading ? (
          <GamePanel className="p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8DEBFF]">
              Loading chronicle slots...
            </p>
          </GamePanel>
        ) : filteredEntries.length === 0 ? (
          <GamePanel className="p-10 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-[#A99BFF]/70" />
            <h2 className="mt-3 font-serif text-2xl text-[#F1E8D5]">
              {entries.length === 0 ? 'Your journal awaits its first page' : 'No matching entries'}
            </h2>
            <p className="mt-1.5 text-sm text-[#F1E8D5]/60">
              {entries.length === 0
                ? 'Click "New Entry" above to record your first chapter.'
                : 'Try clearing your search or changing the mood filter.'}
            </p>
          </GamePanel>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Entry List */}
            <div className="space-y-3 lg:col-span-5">
              {filteredEntries.map((entry) => {
                const moodInfo = getMoodOption(entry.mood);
                const isSelected = activeEntry?.id === entry.id;
                return (
                  <motion.button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedEntry(entry)}
                    whileHover={prefersReducedMotion ? undefined : { x: 3 }}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[#8DEBFF]/55 bg-[#19152E]/90 shadow-[0_0_24px_rgba(141,235,255,0.12)]'
                        : 'border-[#A99BFF]/18 bg-[#0B1020]/70 hover:border-[#A99BFF]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                      <span className="text-[#8DEBFF]">{entry.entry_date}</span>
                      <span style={{ color: moodInfo.color }}>
                        {moodInfo.label} · {moodInfo.hudCode}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl text-[#F1E8D5]">
                      {entry.title || 'Untitled Entry'}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F1E8D5]/65">
                      {entry.content}
                    </p>
                    {entry.tags?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {entry.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#A99BFF]/20 bg-[#19152E]/80 px-2 py-0.5 font-mono text-[10px] text-[#A99BFF]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Active Entry Reader */}
            <div className="lg:col-span-7">
              {activeEntry && (
                <GamePanel
                  dialogue
                  hudLabel={`CHRONICLE // ${activeEntry.entry_date}`}
                  accent="cyan"
                  className="p-6 sm:p-8"
                  hudRight={
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsComposing(false);
                          setEditingEntry(activeEntry);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#A99BFF]/30 bg-[#19152E] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A99BFF] hover:border-[#8DEBFF]/55 hover:text-[#8DEBFF]"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>

                      {confirmDeleteId === activeEntry.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(activeEntry.id)}
                            className="cursor-pointer rounded-lg border border-[#E9A7C8] bg-[#E9A7C8]/20 px-2.5 py-1 font-mono text-[10px] uppercase text-[#F1E8D5]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg px-2 py-1 font-mono text-[10px] text-[#F1E8D5]/60"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeEntry.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E9A7C8]/25 bg-[#19152E] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E9A7C8]/85 hover:border-[#E9A7C8]/60"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      )}
                    </div>
                  }
                >
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#A99BFF]/25 bg-[#19152E] px-3 py-1 font-mono text-[11px]"
                      style={{ color: getMoodOption(activeEntry.mood).color }}
                    >
                      {getMoodOption(activeEntry.mood).label}
                    </span>
                    {activeEntry.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#8DEBFF]/25 bg-[#8DEBFF]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#8DEBFF]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="font-serif text-3xl font-medium text-[#F1E8D5] sm:text-4xl">
                    {activeEntry.title || 'Untitled Entry'}
                  </h2>

                  <div className="mt-5 whitespace-pre-wrap font-serif text-lg leading-relaxed text-[#F1E8D5]/88">
                    {activeEntry.content}
                  </div>
                </GamePanel>
              )}
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
