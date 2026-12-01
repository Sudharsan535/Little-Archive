import { useEffect, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { MOOD_OPTIONS, getTodayLocalDate } from '../../types/journal';
import { MEMORY_CATEGORIES, type MemoryInput } from '../../types/memory';
import type { Collection } from '../../types/collection';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

interface MemoryComposerModalProps {
  open: boolean;
  saving: boolean;
  collections: Collection[];
  defaultCollectionId?: string | null;
  onClose: () => void;
  onSave: (input: MemoryInput) => Promise<boolean>;
}

export function MemoryComposerModal({
  open,
  saving,
  collections,
  defaultCollectionId = null,
  onClose,
  onSave,
}: MemoryComposerModalProps) {
  const prefersReducedMotion = useReducedMotion();

  const [caption, setCaption] = useState('');
  const [memoryDate, setMemoryDate] = useState(getTodayLocalDate());
  const [category, setCategory] = useState('photo');
  const [mood, setMood] = useState('nostalgic');
  const [collectionId, setCollectionId] = useState<string>(defaultCollectionId ?? '');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCollectionId(defaultCollectionId ?? '');
  }, [defaultCollectionId]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image size must be 10 MB or smaller.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
  };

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!caption.trim() && !imageFile) {
      setError('Add a photograph or write a memory caption.');
      return;
    }

    const ok = await onSave({
      caption,
      memory_date: memoryDate,
      category,
      mood,
      tags,
      collection_id: collectionId || null,
      imageFile,
    });

    if (ok) {
      setCaption('');
      setTags([]);
      setTagDraft('');
      clearImage();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        className="editorial-card max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
            Add Memory
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Picker & Preview */}
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <img
                src={previewUrl}
                alt="Preview before upload"
                className="max-h-64 w-full object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-full bg-zinc-950/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-zinc-950"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center transition-colors hover:border-zinc-950 dark:border-zinc-700 dark:bg-zinc-900/60 dark:hover:border-white">
              <ImagePlus className="h-6 w-6 text-zinc-400" />
              <span className="mt-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Upload a photograph (optional)
              </span>
              <span className="mt-0.5 text-[11px] text-zinc-400">
                Stored privately in Supabase Storage · Up to 10 MB
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}

          {/* Caption */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Caption or Thought
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What makes this moment worth keeping..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-serif text-lg text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-white"
            />
          </div>

          {/* Date, Category, Mood */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Date
              </label>
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Mood
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Collection */}
          {collections.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Collection (optional)
              </label>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="">No collection</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Tags */}
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Add tags + Enter..."
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
              />
              {tagDraft.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    addTag(tagDraft);
                    setTagDraft('');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-300 px-3 py-2 text-xs font-medium dark:border-zinc-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              )}
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] text-white dark:bg-white dark:text-zinc-950"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {error && <p className="text-xs font-medium text-zinc-900 dark:text-zinc-200">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full px-4 py-2.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {saving ? 'Uploading & Saving...' : 'Save Memory'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
