export type MoodId =
  | 'serene'
  | 'nostalgic'
  | 'inspired'
  | 'reflective'
  | 'melancholic'
  | 'triumphant';

export interface MoodOption {
  id: MoodId;
  label: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { id: 'serene', label: 'Serene' },
  { id: 'nostalgic', label: 'Nostalgic' },
  { id: 'inspired', label: 'Inspired' },
  { id: 'reflective', label: 'Reflective' },
  { id: 'melancholic', label: 'Melancholic' },
  { id: 'triumphant', label: 'Triumphant' },
];

export interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  entry_date: string;
  mood: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface JournalEntryInput {
  title: string;
  content: string;
  entry_date: string;
  mood: string;
  tags: string[];
}

export function getMoodOption(mood: string): MoodOption {
  return (
    MOOD_OPTIONS.find((item) => item.id === mood) ?? {
      id: 'reflective',
      label: mood ? mood.charAt(0).toUpperCase() + mood.slice(1) : 'Reflective',
    }
  );
}

export function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
