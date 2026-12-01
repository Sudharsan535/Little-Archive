import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading, isRecoveryMode } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="dream-panel flex flex-col items-center gap-4 rounded-2xl px-8 py-7 text-center"
        >
          <Sparkles className="h-6 w-6 animate-pulse text-[#A99BFF]" />
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8DEBFF]">
              Verifying Keycard
            </p>
            <p className="font-serif text-lg italic text-[#F1E8D5]/80">
              Checking your private sanctuary session...
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!user || isRecoveryMode) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <>{children}</>;
}
