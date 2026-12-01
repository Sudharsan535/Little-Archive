import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Maximize2, Minimize2, Plus, Save, Tag, X } from 'lucide-react';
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
  hudLabel = "Today's Journal",
  submitLabel,
  allowDateEdit = false,
}: JournalEditorProps) {
  const prefersReducedMotion = useReducedMotion();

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

  useEffect(() => {
    setTitle(initialEntry?.title ?? '');
    setContent(initialEntry?.content ?? '');
    setEntryDate(initialEntry?.entry_date ?? getTodayLocalDate());
    setMood(initialEntry?.mood ?? 'reflective');
    setTags(initialEntry?.tags ?? []);
    setValidationError(null);
  }, [initialEntry]);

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
      setValidationError('Write a few words before saving your entry.');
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
    submitLabel ?? (initialEntry ? 'Update Entry' : 'Save Entry');

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Entry title..."
          className="w-full flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 font-serif text-xl font-medium text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white dark:focus:bg-zinc-950"
        />

        {allowDateEdit && (
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 font-mono text-xs text-zinc-800 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-white"
          />
        )}
      </div>

      {/* Mood Pills */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Mood</span>
          <span className="font-mono text-[11px] text-zinc-400">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MOOD_OPTIONS.map((option) => {
            const selected = mood === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setMood(option.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={distractionFree ? 14 : 7}
        placeholder="Write your thoughts for today..."
        className={`w-full resize-y rounded-2xl border border-zinc-200 bg-zinc-50 p-4 font-serif text-lg leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white dark:focus:bg-zinc-950 ${
          distractionFree ? 'min-h-[46vh] text-xl leading-loose' : ''
        }`}
      />

      {/* Tags */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Add tag and press Enter..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white"
            />
          </div>
          {tagDraft.trim() && (
            <button
              type="button"
              onClick={() => {
                addTag(tagDraft);
                setTagDraft('');
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] text-white dark:bg-white dark:text-zinc-950"
            >
              #{tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="cursor-pointer opacity-75 hover:opacity-100"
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
              className="cursor-pointer rounded-full border border-zinc-200 px-2.5 py-0.5 font-mono text-[10px] text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white"
            >
              + #{suggestion}
            </button>
          ))}
        </div>
      </div>

      {validationError && (
        <p role="alert" className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
          {validationError}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDistractionFree((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
          >
            {distractionFree ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Exit Focus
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
              className="cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <AnimatePresence>
            {justSaved && (
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300"
              >
                <Check className="h-3.5 w-3.5" />
                Saved
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : effectiveSubmitLabel}
          </button>
        </div>
      </div>
    </form>
  );

  if (distractionFree) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-white p-4 sm:p-10 dark:bg-zinc-950">
        <div className="w-full max-w-3xl">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
              Focus Mode · Press Esc to exit
            </span>
            <span className="font-mono text-xs text-zinc-400">{entryDate}</span>
          </div>
          {formContent}
        </div>
      </div>
    );
  }

  return (
    <div className="editorial-card rounded-2xl p-5 sm:p-7">
      <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">{hudLabel}</h2>
        <span className="font-mono text-xs text-zinc-400">{entryDate}</span>
      </div>
      {formContent}
    </div>
  );
}
