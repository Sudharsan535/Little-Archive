import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  Maximize2,
  Minimize2,
  Plus,
  Save,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { GamePanel } from '../ui/GamePanel';
import {
  MOOD_OPTIONS,
  getTodayLocalDate,
  type JournalEntry,
  type JournalEntryInput,
} from '../../types/journal';

const SUGGESTED_TAGS = ['late-night', 'reflection', 'small-win', 'dream', 'quiet-hours'];

interface JournalEditorProps {
  initialEntry?: JournalEntry | null;
  saving?: boolean;
  onSave: (input: JournalEntryInput) => Promise<JournalEntry | null>;
  onCancelEdit?: () => void;
  hudLabel?: string;
  submitLabel?: string;
  allowDateEdit?: boolean;
}

export function JournalEditor({
  initialEntry = null,
  saving = false,
  onSave,
  onCancelEdit,
  hudLabel = 'SAVE TERMINAL // TODAY’S JOURNAL',
  submitLabel,
  allowDateEdit = false,
}: JournalEditorProps) {
  const prefersReducedMotion = useReducedMotion();
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(initialEntry?.title ?? '');
  const [content, setContent] = useState(initialEntry?.content ?? '');
  const [entryDate, setEntryDate] = useState(
    initialEntry?.entry_date ?? getTodayLocalDate()
  );
  const [mood, setMood] = useState(initialEntry?.mood ?? 'reflective');
  const [tags, setTags] = useState<string[]>(initialEntry?.tags ?? []);
  const [tagDraft, setTagDraft] = useState('');
  const [distractionFree, setDistractionFree] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Sync form when switching between entries or loading today's existing entry
  useEffect(() => {
    setTitle(initialEntry?.title ?? '');
    setContent(initialEntry?.content ?? '');
    setEntryDate(initialEntry?.entry_date ?? getTodayLocalDate());
    setMood(initialEntry?.mood ?? 'reflective');
    setTags(initialEntry?.tags ?? []);
    setValidationError(null);
  }, [initialEntry]);

  // Allow Escape to exit distraction-free mode
  useEffect(() => {
    if (!distractionFree) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDistractionFree(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [distractionFree]);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const addTag = (raw: string) => {
    const cleaned = raw.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned || tags.includes(cleaned) || tags.length >= 8) return;
    setTags((prev) => [...prev, cleaned]);
  };

  const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(tagDraft);
      setTagDraft('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!content.trim()) {
      setValidationError('Write a few thoughts before saving this memory crystal.');
      return;
    }

    const saved = await onSave({
      title: title.trim() || 'Untitled Entry',
      content,
      entry_date: entryDate,
      mood,
      tags,
    });

    if (saved) {
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2600);
    }
  };

  const effectiveSubmitLabel =
    submitLabel ?? (initialEntry ? 'Update Save Entry' : 'Save to Archive');

  const editorBody = (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title & Date Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={titleInputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Name this chapter..."
          className="w-full flex-1 rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-4 py-3 font-serif text-xl text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/15"
        />

        {allowDateEdit && (
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/70 px-3.5 py-3 font-mono text-xs text-[#8DEBFF] focus:border-[#8DEBFF]/60 focus:outline-none"
          />
        )}
      </div>

      {/* Mood Selector */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1E8D5]/55">
            Status Effect // Mood
          </span>
          <span className="font-mono text-[10px] text-[#A99BFF]">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((option) => {
            const selected = mood === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setMood(option.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-all ${
                  selected
                    ? 'border-[#8DEBFF]/65 bg-[#19152E] text-[#F1E8D5] shadow-[0_0_16px_rgba(141,235,255,0.16)]'
                    : 'border-[#A99BFF]/18 bg-[#0B1020]/55 text-[#F1E8D5]/65 hover:border-[#A99BFF]/40 hover:text-[#F1E8D5]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: option.color,
                    boxShadow: selected ? `0 0 8px ${option.color}` : undefined,
                  }}
                />
                <span>{option.label}</span>
                <span className="font-mono text-[9px] uppercase tracking-wider opacity-60">
                  {option.hudCode}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Journal Writing Surface */}
      <div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={distractionFree ? 14 : 7}
          placeholder="What happened today? What small detail do you want your future self to remember..."
          className={`w-full resize-y rounded-2xl border border-[#A99BFF]/20 bg-[#0B1020]/75 p-4 font-serif text-lg leading-relaxed text-[#F1E8D5] placeholder:text-[#F1E8D5]/28 focus:border-[#8DEBFF]/55 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/15 ${
            distractionFree ? 'min-h-[45vh] text-xl leading-loose' : ''
          }`}
        />
      </div>

      {/* Tags Input */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A99BFF]/70" />
            <input
              type="text"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Add tag + Enter (e.g. midnight, rain)"
              className="w-full rounded-xl border border-[#A99BFF]/18 bg-[#0B1020]/65 py-2 pl-9 pr-3 font-mono text-xs text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/55 focus:outline-none"
            />
          </div>
          {tagDraft.trim() && (
            <button
              type="button"
              onClick={() => {
                addTag(tagDraft);
                setTagDraft('');
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#A99BFF]/30 bg-[#19152E] px-3 py-2 font-mono text-xs text-[#A99BFF] hover:border-[#8DEBFF]/50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>

        {/* Active & Suggested Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8DEBFF]/35 bg-[#8DEBFF]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#8DEBFF]"
            >
              #{tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="cursor-pointer text-[#8DEBFF]/70 hover:text-[#F1E8D5]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {SUGGESTED_TAGS.filter((s) => !tags.includes(s)).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              className="cursor-pointer rounded-full border border-[#A99BFF]/15 bg-[#19152E]/45 px-2.5 py-0.5 font-mono text-[10px] text-[#F1E8D5]/45 transition-colors hover:border-[#A99BFF]/40 hover:text-[#A99BFF]"
            >
              + #{suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Validation Error */}
      {validationError && (
        <p role="alert" className="font-mono text-xs text-[#E9A7C8]">
          {validationError}
        </p>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDistractionFree((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#A99BFF]/25 bg-[#19152E]/70 px-3.5 py-2 font-mono text-xs text-[#F1E8D5]/80 transition-colors hover:border-[#8DEBFF]/50 hover:text-[#8DEBFF]"
          >
            {distractionFree ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Exit Focus Mode
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Focus Mode
              </>
            )}
          </button>

          {onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="cursor-pointer rounded-xl border border-[#A99BFF]/18 px-3.5 py-2 font-mono text-xs text-[#F1E8D5]/60 transition-colors hover:text-[#F1E8D5]"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <AnimatePresence>
            {justSaved && (
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8DEBFF]"
              >
                <Check className="h-3.5 w-3.5" />
                Memory Saved
              </motion.span>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={saving}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#8DEBFF]/50 bg-gradient-to-r from-[#A99BFF]/25 via-[#8DEBFF]/20 to-[#19152E] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F1E8D5] shadow-[0_0_22px_rgba(141,235,255,0.18)] transition-all hover:border-[#8DEBFF] disabled:cursor-wait disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5 text-[#8DEBFF]" />
            {saving ? 'Saving...' : effectiveSubmitLabel}
          </motion.button>
        </div>
      </div>
    </form>
  );

  if (distractionFree) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#070A15]/95 p-4 backdrop-blur-2xl sm:p-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-4xl"
        >
          <GamePanel
            hudLabel="DISTRACTION-FREE SANCTUARY // PRESS ESC TO EXIT"
            accent="cyan"
            className="p-6 sm:p-9"
            hudRight={
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E9A7C8]">
                <Sparkles className="h-3 w-3" />
                Quiet Hour
              </span>
            }
          >
            {editorBody}
          </GamePanel>
        </motion.div>
      </div>
    );
  }

  return (
    <GamePanel
      hudLabel={hudLabel}
      accent="lavender"
      className="p-5 sm:p-7"
      hudRight={
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8DEBFF]/80">
          {entryDate}
        </span>
      }
    >
      {editorBody}
    </GamePanel>
  );
}
