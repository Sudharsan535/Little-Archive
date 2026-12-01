export type MemoryCategory =
  | 'photo'
  | 'thought'
  | 'achievement'
  | 'travel'
  | 'moment'
  | 'daily';

export const MEMORY_CATEGORIES: { id: MemoryCategory; label: string }[] = [
  { id: 'photo', label: 'Photo Memory' },
  { id: 'thought', label: 'Text Thought' },
  { id: 'achievement', label: 'Achievement' },
  { id: 'travel', label: 'Travel' },
  { id: 'moment', label: 'Important Moment' },
  { id: 'daily', label: 'Daily Life' },
];

export function getMemoryCategoryLabel(category: string): string {
  return MEMORY_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

export interface Memory {
  id: string;
  user_id: string;
  collection_id: string | null;
  caption: string;
  image_url: string | null;
  signed_image_url?: string | null;
  memory_date: string;
  category: string;
  mood: string;
  tags: string[];
  created_at: string;
}

export interface MemoryInput {
  caption: string;
  memory_date: string;
  category: string;
  mood: string;
  tags: string[];
  collection_id: string | null;
  imageFile?: File | null;
}
