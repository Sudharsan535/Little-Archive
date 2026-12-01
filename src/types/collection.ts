export interface Collection {
  id: string;
  user_id: string;
  title: string;
  description: string;
  cover_image: string | null;
  signed_cover_url?: string | null;
  created_at: string;
}

export interface CollectionInput {
  title: string;
  description: string;
  coverFile?: File | null;
}
