import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const PERSISTENCE_PREF_KEY = 'little_archive_remember_session';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-supabase-anon-key');

/**
 * Switches between localStorage (remembered across browser restarts) and
 * sessionStorage (cleared when the tab/browser closes) based on the user's choice.
 */
const adaptiveStorage: SupportedStorage = {
  getItem: (key: string) => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof window === 'undefined') return;
    const remember = window.localStorage.getItem(PERSISTENCE_PREF_KEY) !== 'false';
    if (remember) {
      window.localStorage.setItem(key, value);
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
      window.localStorage.removeItem(key);
    }
  },
  removeItem: (key: string) => {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export function setRememberSessionPreference(remember: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PERSISTENCE_PREF_KEY, remember ? 'true' : 'false');
}

export function getRememberSessionPreference(): boolean {
  if (typeof window === 'undefined') return true;
  return window.localStorage.getItem(PERSISTENCE_PREF_KEY) !== 'false';
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storage: adaptiveStorage,
      },
    })
  : null;
