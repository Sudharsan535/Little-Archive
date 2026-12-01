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
  hudCode: string;
  color: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { id: 'serene', label: 'Serene', hudCode: 'MP +2', color: '#8DEBFF' },
  { id: 'nostalgic', label: 'Nostalgic', hudCode: 'ECHO', color: '#A99BFF' },
  { id: 'inspired', label: 'Inspired', hudCode: 'SPARK', color: '#F1E8D5' },
  { id: 'reflective', label: 'Reflective', hudCode: 'CALM', color: '#A99BFF' },
  { id: 'melancholic', label: 'Melancholic', hudCode: 'RAIN', color: '#E9A7C8' },
  { id: 'triumphant', label: 'Triumphant', hudCode: 'CLEAR', color: '#8DEBFF' },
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
      label: mood || 'Reflective',
      hudCode: 'LOG',
      color: '#A99BFF',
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
