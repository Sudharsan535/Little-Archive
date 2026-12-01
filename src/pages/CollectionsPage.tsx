import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, FolderHeart, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import { MemoryComposerModal } from '../components/memories/MemoryComposerModal';
import { MemoryDetailModal } from '../components/memories/MemoryDetailModal';
import { useAuth } from '../hooks/useAuth';
import { useMemories } from '../hooks/useMemories';
import { collectionService } from '../services/collectionService';
import type { Collection } from '../types/collection';
import { getMemoryCategoryLabel, type Memory } from '../types/memory';

const PRESET_TOPICS = [
  'Travel',
  'Friends',
  'College Memories',
  'Work Experiences',
  'Projects',
  'Games',
  'Books',
  'Achievements',
  'Random Thoughts',
];

export function CollectionsPage() {
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const {
    memories,
    saving: savingMemory,
    createMemory,
    assignCollection,
    deleteMemory,
  } = useMemories();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeCollection, setActiveCollection] = useState<Collection | null>(null);
  const [creatingOpen, setCreatingOpen] = useState(false);
  const [addMemoryOpen, setAddMemoryOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const loadCollections = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await collectionService.listCollections();
      setCollections(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load collections.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadCollections();
  }, [loadCollections]);

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const handleCoverChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleCreateCollection = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await collectionService.createCollection(user.id, {
        title,
        description,
        coverFile,
      });
      setCollections((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setCoverFile(null);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      setCoverPreview(null);
      setCreatingOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create collection.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCollection = async (collection: Collection) => {
    setSaving(true);
    try {
      await collectionService.deleteCollection(collection);
      setCollections((prev) => prev.filter((c) => c.id !== collection.id));
      if (activeCollection?.id === collection.id) {
        setActiveCollection(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete collection.');
    } finally {
      setSaving(false);
    }
  };

  const memoriesInActiveCollection = useMemo(() => {
    if (!activeCollection) return [];
    return memories.filter((m) => m.collection_id === activeCollection.id);
  }, [memories, activeCollection]);

  return (
    <ArchiveLayout>
      <div className="space-y-6">
        {activeCollection ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveCollection(null)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Collections
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddMemoryOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Memory Here
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDeleteCollection(activeCollection)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:border-zinc-800 dark:hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>

            <div className="editorial-card overflow-hidden rounded-3xl">
              {activeCollection.signed_cover_url && (
                <img
                  src={activeCollection.signed_cover_url}
                  alt={activeCollection.title}
                  className="h-52 w-full object-cover"
                />
              )}
              <div className="p-6 sm:p-8">
                <h1 className="font-serif text-4xl font-semibold text-zinc-950 dark:text-white">
                  {activeCollection.title}
                </h1>
                {activeCollection.description && (
                  <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
                    {activeCollection.description}
                  </p>
                )}
                <p className="mt-3 font-mono text-xs text-zinc-400">
                  {memoriesInActiveCollection.length}{' '}
                  {memoriesInActiveCollection.length === 1 ? 'memory' : 'memories'}
                </p>
              </div>
            </div>

            {memoriesInActiveCollection.length === 0 ? (
              <div className="editorial-card rounded-3xl p-10 text-center">
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  No memories in this collection yet
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Click &ldquo;Add Memory Here&rdquo; or assign existing memories from the feed.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {memoriesInActiveCollection.map((memory) => (
                  <article
                    key={memory.id}
                    onClick={() => setSelectedMemory(memory)}
                    className="editorial-card cursor-pointer overflow-hidden rounded-3xl transition-transform hover:-translate-y-1"
                  >
                    {memory.signed_image_url && (
                      <img
                        src={memory.signed_image_url}
                        alt={memory.caption || 'Memory'}
                        loading="lazy"
                        className="h-48 w-full object-cover"
                      />
                    )}
                    <div className="p-5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                        <span>{getMemoryCategoryLabel(memory.category)}</span>
                        <span>{memory.memory_date}</span>
                      </div>
                      <p className="mt-2 font-serif text-xl text-zinc-900 dark:text-zinc-100">
                        {memory.caption}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
                  Curated Chapters
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  Collections
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setCreatingOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Plus className="h-4 w-4" />
                {creatingOpen ? 'Close' : 'New Collection'}
              </button>
            </div>

            {error && (
              <div className="rounded-2xl border border-zinc-300 bg-zinc-100 px-4 py-3 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                {error}
              </div>
            )}

            <AnimatePresence>
              {creatingOpen && (
                <motion.form
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handleCreateCollection}
                  className="editorial-card space-y-4 rounded-3xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                      Create Collection
                    </h2>
                    <button
                      type="button"
                      onClick={() => setCreatingOpen(false)}
                      className="cursor-pointer p-1 text-zinc-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setTitle(topic)}
                        className="cursor-pointer rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-600 hover:border-zinc-950 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Collection title..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  />

                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                      <ImagePlus className="h-4 w-4" />
                      {coverFile ? coverFile.name : 'Optional cover image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverChange}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={saving}
                      className="cursor-pointer rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
                    >
                      {saving ? 'Creating...' : 'Create Collection'}
                    </button>
                  </div>

                  {coverPreview && (
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="h-36 w-full rounded-2xl object-cover"
                    />
                  )}
                </motion.form>
              )}
            </AnimatePresence>

            {loading ? (
              <div className="editorial-card rounded-2xl p-10 text-center text-xs text-zinc-500">
                Loading collections...
              </div>
            ) : collections.length === 0 ? (
              <div className="editorial-card rounded-3xl p-12 text-center">
                <FolderHeart className="mx-auto h-8 w-8 text-zinc-400" />
                <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
                  No collections yet
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Group your memories into chapters like Travel, Games, Books, or Friends.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {collections.map((collection) => {
                  const count = memories.filter((m) => m.collection_id === collection.id).length;
                  return (
                    <motion.button
                      key={collection.id}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                      onClick={() => setActiveCollection(collection)}
                      className="editorial-card group cursor-pointer overflow-hidden rounded-3xl text-left"
                    >
                      {collection.signed_cover_url ? (
                        <img
                          src={collection.signed_cover_url}
                          alt={collection.title}
                          loading="lazy"
                          className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-zinc-900">
                          <FolderHeart className="h-7 w-7" />
                        </div>
                      )}
                      <div className="p-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-2xl font-semibold text-zinc-950 dark:text-white">
                            {collection.title}
                          </h3>
                          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {count}
                          </span>
                        </div>
                        {collection.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                            {collection.description}
                          </p>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {addMemoryOpen && activeCollection && (
          <MemoryComposerModal
            open={addMemoryOpen}
            saving={savingMemory}
            collections={collections}
            defaultCollectionId={activeCollection.id}
            onClose={() => setAddMemoryOpen(false)}
            onSave={async (input) => {
              const created = await createMemory(input);
              return Boolean(created);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMemory && (
          <MemoryDetailModal
            memory={selectedMemory}
            collections={collections}
            saving={savingMemory}
            onClose={() => setSelectedMemory(null)}
            onDelete={deleteMemory}
            onAssignCollection={assignCollection}
          />
        )}
      </AnimatePresence>
    </ArchiveLayout>
  );
}
