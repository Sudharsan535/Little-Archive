import { useCallback, useEffect, useState } from 'react';
import { memoryService } from '../services/memoryService';
import { useAuth } from './useAuth';
import type { Memory, MemoryInput } from '../types/memory';

export function useMemories() {
  const { user, isConfigured } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMemories = useCallback(async () => {
    if (!user || !isConfigured) {
      setMemories([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await memoryService.listMemories();
      setMemories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load memories.');
    } finally {
      setLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    void fetchMemories();
  }, [fetchMemories]);

  const createMemory = useCallback(
    async (input: MemoryInput): Promise<Memory | null> => {
      if (!user) return null;
      setSaving(true);
      setError(null);
      try {
        const created = await memoryService.createMemory(user.id, input);
        setMemories((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save memory.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [user]
  );

  const assignCollection = useCallback(
    async (memoryId: string, collectionId: string | null): Promise<Memory | null> => {
      setSaving(true);
      setError(null);
      try {
        const updated = await memoryService.updateMemoryCollection(memoryId, collectionId);
        setMemories((prev) => prev.map((m) => (m.id === memoryId ? updated : m)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update collection.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const deleteMemory = useCallback(async (memory: Memory): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      await memoryService.deleteMemory(memory);
      setMemories((prev) => prev.filter((m) => m.id !== memory.id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete memory.');
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    memories,
    loading,
    saving,
    error,
    refresh: fetchMemories,
    createMemory,
    assignCollection,
    deleteMemory,
  };
}
