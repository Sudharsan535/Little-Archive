import { supabase } from './supabase';
import {
  deletePrivatePhoto,
  resolvePrivateImageUrl,
  uploadPrivatePhoto,
} from './memoryService';
import type { Collection, CollectionInput } from '../types/collection';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

async function hydrateCollections(items: Collection[]): Promise<Collection[]> {
  return Promise.all(
    items.map(async (item) => ({
      ...item,
      signed_cover_url: await resolvePrivateImageUrl(item.cover_image),
    }))
  );
}

export const collectionService = {
  async listCollections(): Promise<Collection[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('collections')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return hydrateCollections((data ?? []) as Collection[]);
  },

  async createCollection(userId: string, input: CollectionInput): Promise<Collection> {
    const client = requireClient();
    let coverPath: string | null = null;

    if (input.coverFile) {
      coverPath = await uploadPrivatePhoto(userId, input.coverFile, 'collections');
    }

    const { data, error } = await client
      .from('collections')
      .insert({
        user_id: userId,
        title: input.title.trim(),
        description: input.description.trim(),
        cover_image: coverPath,
      })
      .select()
      .single();

    if (error) {
      if (coverPath) {
        await deletePrivatePhoto(coverPath).catch(() => undefined);
      }
      throw new Error(error.message);
    }

    const [hydrated] = await hydrateCollections([data as Collection]);
    return hydrated;
  },

  async deleteCollection(collection: Collection): Promise<void> {
    const client = requireClient();

    if (collection.cover_image) {
      await deletePrivatePhoto(collection.cover_image);
    }

    const { error } = await client.from('collections').delete().eq('id', collection.id);
    if (error) {
      throw new Error(error.message);
    }
  },
};
