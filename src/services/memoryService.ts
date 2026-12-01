import { supabase } from './supabase';
import type { Memory, MemoryInput } from '../types/memory';

const MEMORY_BUCKET = 'memory-photos';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export async function resolvePrivateImageUrl(path: string | null): Promise<string | null> {
  if (!path || !supabase) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from(MEMORY_BUCKET)
    .createSignedUrl(path, 3600);

  return error ? null : data.signedUrl;
}

async function attachSignedUrls(memories: Memory[]): Promise<Memory[]> {
  if (!supabase || memories.length === 0) return memories;

  return Promise.all(
    memories.map(async (memory) => ({
      ...memory,
      signed_image_url: await resolvePrivateImageUrl(memory.image_url),
    }))
  );
}

export async function uploadPrivatePhoto(
  userId: string,
  file: File,
  folder: 'memories' | 'collections' = 'memories'
): Promise<string> {
  const client = requireClient();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeName = `${crypto.randomUUID()}.${ext}`;
  const storagePath = `${userId}/${folder}/${safeName}`;

  const { error } = await client.storage
    .from(MEMORY_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (error) {
    throw new Error(error.message);
  }

  return storagePath;
}

export async function deletePrivatePhoto(path: string | null): Promise<void> {
  if (!path || !supabase) return;
  if (path.startsWith('http://') || path.startsWith('https://')) return;

  const { error } = await supabase.storage.from(MEMORY_BUCKET).remove([path]);
  if (error) {
    throw new Error(error.message);
  }
}

export const memoryService = {
  async listMemories(): Promise<Memory[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('memories')
      .select('*')
      .order('memory_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return attachSignedUrls((data ?? []) as Memory[]);
  },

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

  async createMemory(userId: string, input: MemoryInput): Promise<Memory> {
    const client = requireClient();
    let imagePath: string | null = null;

    if (input.imageFile) {
      imagePath = await uploadPrivatePhoto(userId, input.imageFile, 'memories');
    }

    const { data, error } = await client
      .from('memories')
      .insert({
        user_id: userId,
        collection_id: input.collection_id || null,
        caption: input.caption.trim(),
        image_url: imagePath,
        memory_date: input.memory_date,
        category: input.category,
        mood: input.mood,
        tags: input.tags,
      })
      .select()
      .single();

    if (error) {
      if (imagePath) {
        await deletePrivatePhoto(imagePath).catch(() => undefined);
      }
      throw new Error(error.message);
    }

    const [hydrated] = await attachSignedUrls([data as Memory]);
    return hydrated;
  },

  async updateMemoryCollection(id: string, collectionId: string | null): Promise<Memory> {
    const client = requireClient();
    const { data, error } = await client
      .from('memories')
      .update({ collection_id: collectionId })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const [hydrated] = await attachSignedUrls([data as Memory]);
    return hydrated;
  },

  async deleteMemory(memory: Memory): Promise<void> {
    const client = requireClient();

    if (memory.image_url) {
      await deletePrivatePhoto(memory.image_url);
    }

    const { error } = await client.from('memories').delete().eq('id', memory.id);
    if (error) {
      throw new Error(error.message);
    }
  },
};
