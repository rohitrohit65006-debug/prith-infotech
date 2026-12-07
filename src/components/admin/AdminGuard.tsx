import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { authReady, isAdmin } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#061A3A] flex flex-col items-center justify-center p-6 text-white">
        <div className="rounded-2xl bg-[#041229] border border-[#087BFF]/40 p-8 text-center max-w-sm w-full blue-glow-frame space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#087BFF]/20 text-[#3B99FF]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex items-center justify-center gap-2.5 text-sm font-semibold text-blue-100">
            <Loader2 className="h-4 w-4 animate-spin text-[#087BFF]" aria-hidden="true" />
            <span>Verifying admin session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}
