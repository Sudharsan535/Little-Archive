import type { Session, User } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isRecoveryMode: boolean;
  isConfigured: boolean;
}

export interface AuthContextValue extends AuthState {
  signIn: (email: string, password: string, rememberSession: boolean) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  clearRecoveryMode: () => void;
}
