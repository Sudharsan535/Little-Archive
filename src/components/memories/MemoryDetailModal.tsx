import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Calendar, FolderHeart, Trash2, X } from 'lucide-react';
import { getMoodOption } from '../../types/journal';
import { getMemoryCategoryLabel, type Memory } from '../../types/memory';
import type { Collection } from '../../types/collection';

interface MemoryDetailModalProps {
  memory: Memory | null;
  collections: Collection[];
  saving: boolean;
  onClose: () => void;
  onDelete: (memory: Memory) => Promise<boolean>;
  onAssignCollection: (memoryId: string, collectionId: string | null) => Promise<Memory | null>;
}

export function MemoryDetailModal({
  memory,
  collections,
  saving,
  onClose,
  onDelete,
  onAssignCollection,
}: MemoryDetailModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!memory) return null;

  const handleDelete = async () => {
    const ok = await onDelete(memory);
    if (ok) {
      setConfirmDelete(false);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        className="editorial-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl"
      >
        {memory.signed_image_url && (
          <div className="relative bg-zinc-100 dark:bg-zinc-900">
            <img
              src={memory.signed_image_url}
              alt={memory.caption || 'Memory photograph'}
              className="max-h-[55vh] w-full object-contain"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-3 py-1 font-mono text-[11px] text-white dark:bg-white dark:text-zinc-950">
                <Calendar className="h-3 w-3" />
                {memory.memory_date}
              </span>
              <span className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                {getMemoryCategoryLabel(memory.category)}
              </span>
              <span className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {getMoodOption(memory.mood).label}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="cursor-pointer rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-5 whitespace-pre-wrap font-serif text-2xl leading-relaxed text-zinc-950 dark:text-white">
            {memory.caption || 'A quiet preserved moment.'}
          </p>

          {memory.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {memory.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {collections.length > 0 ? (
              <div className="flex items-center gap-2">
                <FolderHeart className="h-4 w-4 text-zinc-400" />
                <select
                  value={memory.collection_id ?? ''}
                  disabled={saving}
                  onChange={(e) =>
                    void onAssignCollection(memory.id, e.target.value || null)
                  }
                  aria-label="Assign to collection"
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-800 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <option value="">No collection</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span />
            )}

            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDelete()}
                  className="cursor-pointer rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                >
                  {saving ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="cursor-pointer px-2 py-1 text-xs text-zinc-500"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Memory
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
