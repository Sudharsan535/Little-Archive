import { supabase } from './supabase';
import type { Memory } from '../types/memory';

const MEMORY_BUCKET = 'memory-photos';

async function attachSignedUrls(memories: Memory[]): Promise<Memory[]> {
  if (!supabase || memories.length === 0) return memories;
  const client = supabase;

  return Promise.all(
    memories.map(async (memory) => {
      if (!memory.image_url) {
        return { ...memory, signed_image_url: null };
      }

      if (memory.image_url.startsWith('http://') || memory.image_url.startsWith('https://')) {
        return { ...memory, signed_image_url: memory.image_url };
      }

      const { data, error } = await client.storage
        .from(MEMORY_BUCKET)
        .createSignedUrl(memory.image_url, 3600);

      return {
        ...memory,
        signed_image_url: error ? null : data.signedUrl,
      };
    })
  );
}

export const memoryService = {
  async getRecentMemories(limit = 4): Promise<{ memories: Memory[]; totalCount: number }> {
    if (!supabase) {
      return { memories: [], totalCount: 0 };
    }

    const [{ data, error }, { count }] = await Promise.all([
      supabase
        .from('memories')
        .select('*')
        .order('memory_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit),
      supabase.from('memories').select('id', { count: 'exact', head: true }),
    ]);

    if (error) {
      throw new Error(error.message);
    }

    const withUrls = await attachSignedUrls((data ?? []) as Memory[]);
    return {
      memories: withUrls,
      totalCount: count ?? withUrls.length,
    };
  },
};
