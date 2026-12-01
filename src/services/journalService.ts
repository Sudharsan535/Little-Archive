import { supabase } from './supabase';
import type { JournalEntry, JournalEntryInput } from '../types/journal';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export const journalService = {
  async listEntries(): Promise<JournalEntry[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('journal_entries')
      .select('*')
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []) as JournalEntry[];
  },

  async getEntryByDate(entryDate: string): Promise<JournalEntry | null> {
    const client = requireClient();
    const { data, error } = await client
      .from('journal_entries')
      .select('*')
      .eq('entry_date', entryDate)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      throw new Error(error.message);
    }

    return (data?.[0] as JournalEntry | undefined) ?? null;
  },

  async createEntry(userId: string, input: JournalEntryInput): Promise<JournalEntry> {
    const client = requireClient();
    const { data, error } = await client
      .from('journal_entries')
      .insert({
        user_id: userId,
        title: input.title.trim(),
        content: input.content.trim(),
        entry_date: input.entry_date,
        mood: input.mood,
        tags: input.tags,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data as JournalEntry;
  },

  async updateEntry(id: string, input: JournalEntryInput): Promise<JournalEntry> {
    const client = requireClient();
    const { data, error } = await client
      .from('journal_entries')
      .update({
        title: input.title.trim(),
        content: input.content.trim(),
        entry_date: input.entry_date,
        mood: input.mood,
        tags: input.tags,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data as JournalEntry;
  },

  async deleteEntry(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('journal_entries').delete().eq('id', id);

    if (error) {
      throw new Error(error.message);
    }
  },
};
