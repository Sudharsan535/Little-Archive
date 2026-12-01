import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';
import {
  InteractiveMemoryRoom,
  ROOM_OBJECTS,
  type RoomObjectId,
} from '../components/room/InteractiveMemoryRoom';
import { useJournal } from '../hooks/useJournal';
import { useMemories } from '../hooks/useMemories';
import { collectionService } from '../services/collectionService';
import { getTodayLocalDate } from '../types/journal';
import type { Collection } from '../types/collection';

const ROOM_THOUGHTS = [
  '“Some rooms exist only in memory, yet you can return to them whenever you open a page.”',
  '“Every small note left on the desk tonight is a lantern for next year.”',
  '“Quiet progress still counts as progress.”',
];

export function MemoryRoomPage() {
  const prefersReducedMotion = useReducedMotion();
  const { entries } = useJournal();
  const { memories } = useMemories();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedObject, setSelectedObject] = useState<RoomObjectId>('desk');
  const [thoughtIndex, setThoughtIndex] = useState(0);

  useEffect(() => {
    collectionService
      .listCollections()
      .then(setCollections)
      .catch(() => setCollections([]));
  }, []);

  const today = getTodayLocalDate();
  const todayEntry = useMemo(
    () => entries.find((e) => e.entry_date === today) ?? null,
    [entries, today]
  );

  const randomThought = useMemo(() => {
    const excerpts = entries
      .filter((e) => e.content.trim().length > 0)
      .slice(0, 5)
      .map((e) =>
        e.content.length > 150 ? `“${e.content.slice(0, 147).trim()}...”` : `“${e.content}”`
      );
    const pool = excerpts.length > 0 ? [...excerpts, ...ROOM_THOUGHTS] : ROOM_THOUGHTS;
    return pool[thoughtIndex % pool.length];
  }, [entries, thoughtIndex]);

  const activeMeta = ROOM_OBJECTS.find((item) => item.id === selectedObject) ?? ROOM_OBJECTS[0];

  return (
    <ArchiveLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
              Interactive Sanctuary
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Dreamer&apos;s Memory Room
            </h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click or tap any object in the room to inspect that part of your archive.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <InteractiveMemoryRoom
              selectedId={selectedObject}
              onSelect={setSelectedObject}
            />
          </div>

          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedObject}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="editorial-card flex h-full flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                    {activeMeta.subtitle}
                  </span>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-zinc-950 dark:text-white">
                    {activeMeta.label}
                  </h2>

                  <div className="mt-5 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {selectedObject === 'desk' && (
                      <>
                        <p>
                          {todayEntry
                            ? `You wrote "${todayEntry.title || 'Untitled Entry'}" today.`
                            : "Today's page is still blank on the desk."}
                        </p>
                        {todayEntry && (
                          <p className="line-clamp-4 rounded-2xl bg-zinc-50 p-4 font-serif text-base italic text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                            {todayEntry.content}
                          </p>
                        )}
                      </>
                    )}

                    {selectedObject === 'bookshelf' && (
                      <>
                        <p>
                          {entries.length} {entries.length === 1 ? 'chronicle' : 'chronicles'} bound
                          on your shelf.
                        </p>
                        <div className="space-y-2">
                          {entries.slice(0, 3).map((entry) => (
                            <div
                              key={entry.id}
                              className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                            >
                              <p className="font-mono text-[10px] text-zinc-400">
                                {entry.entry_date}
                              </p>
                              <p className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                                {entry.title || 'Untitled Entry'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {selectedObject === 'photowall' && (
                      <>
                        <p>
                          {memories.length} {memories.length === 1 ? 'memory' : 'memories'} pinned
                          to your wall.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {memories.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
                            >
                              {m.signed_image_url ? (
                                <img
                                  src={m.signed_image_url}
                                  alt={m.caption || 'Memory'}
                                  className="h-20 w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-20 items-center justify-center bg-zinc-50 p-2 text-center text-[11px] dark:bg-zinc-900">
                                  {m.caption.slice(0, 40) || 'Thought'}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {selectedObject === 'calendar' && (
                      <p>
                        Today is <span className="font-mono font-semibold">{today}</span>. Step
                        through your archive by year and month or revisit past years with On This
                        Day.
                      </p>
                    )}

                    {selectedObject === 'window' && (
                      <div className="space-y-4">
                        <p className="rounded-2xl bg-zinc-50 p-4 font-serif text-lg italic leading-relaxed text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                          {randomThought}
                        </p>
                        <button
                          type="button"
                          onClick={() => setThoughtIndex((prev) => prev + 1)}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Another thought
                        </button>
                      </div>
                    )}

                    {selectedObject === 'keepsake' && (
                      <>
                        <p>
                          {collections.length}{' '}
                          {collections.length === 1 ? 'collection' : 'collections'} stored safely
                          in your keepsake box.
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {collections.slice(0, 6).map((c) => (
                            <span
                              key={c.id}
                              className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
                            >
                              {c.title}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <Link
                    to={
                      selectedObject === 'desk'
                        ? '/dashboard'
                        : selectedObject === 'bookshelf'
                          ? '/journal'
                          : selectedObject === 'photowall'
                            ? '/memories'
                            : selectedObject === 'calendar'
                              ? '/timeline'
                              : selectedObject === 'keepsake'
                                ? '/collections'
                                : '/journal'
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <span>
                      {selectedObject === 'desk' && "Open Today's Desk"}
                      {selectedObject === 'bookshelf' && 'Browse Journal Shelf'}
                      {selectedObject === 'photowall' && 'Open Memory Feed'}
                      {selectedObject === 'calendar' && 'Open Life Timeline'}
                      {selectedObject === 'keepsake' && 'Browse Collections'}
                      {selectedObject === 'window' && 'Write a Thought'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </ArchiveLayout>
  );
}
