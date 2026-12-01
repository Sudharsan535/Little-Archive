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
