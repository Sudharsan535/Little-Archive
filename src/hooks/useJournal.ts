import { useCallback, useEffect, useState } from 'react';
import { journalService } from '../services/journalService';
import { useAuth } from './useAuth';
import type { JournalEntry, JournalEntryInput } from '../types/journal';

export function useJournal() {
  const { user, isConfigured } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    if (!user || !isConfigured) {
      setEntries([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await journalService.listEntries();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load journal entries.');
    } finally {
      setLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    void fetchEntries();
  }, [fetchEntries]);

  const createEntry = useCallback(
    async (input: JournalEntryInput): Promise<JournalEntry | null> => {
      if (!user) return null;
      setSaving(true);
      setError(null);
      try {
        const created = await journalService.createEntry(user.id, input);
        setEntries((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save journal entry.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [user]
  );

  const updateEntry = useCallback(
    async (id: string, input: JournalEntryInput): Promise<JournalEntry | null> => {
      setSaving(true);
      setError(null);
      try {
        const updated = await journalService.updateEntry(id, input);
        setEntries((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update journal entry.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const deleteEntry = useCallback(async (id: string): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      await journalService.deleteEntry(id);
      setEntries((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete journal entry.');
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    entries,
    loading,
    saving,
    error,
    refresh: fetchEntries,
    createEntry,
    updateEntry,
    deleteEntry,
  };
}
