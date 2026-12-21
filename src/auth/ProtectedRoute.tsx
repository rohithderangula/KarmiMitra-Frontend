import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Forbidden } from '../pages/Forbidden';
import type { UserRole } from '../types/auth';
import { evaluateGuestRoute, evaluateProtectedRoute } from './routeGuards';
import { useAuth } from './useAuth';

export function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-md">
      <p className="font-body text-body-md text-on-surface-variant" role="status">
        Checking session…
      </p>
    </div>
  );
}

export function ProtectedRoute({
  allowedRole,
  children,
}: {
  allowedRole?: UserRole;
  children: ReactNode;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const decision = evaluateProtectedRoute({
    isLoading,
    isAuthenticated,
    user,
    allowedRole,
    currentPath: `${location.pathname}${location.search}`,
  });

  if (decision.type === 'loading') {
    return <AuthLoadingScreen />;
  }
  if (decision.type === 'redirect') {
    return <Navigate to={decision.to} replace state={{ from: decision.from }} />;
  }
  if (decision.type === 'forbidden') {
    return <Forbidden />;
  }
  return <>{children}</>;
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const decision = evaluateGuestRoute({ isLoading, isAuthenticated, user });

  if (decision.type === 'loading') {
    return <AuthLoadingScreen />;
  }
  if (decision.type === 'redirect') {
    return <Navigate to={decision.to} replace />;
  }
  return <>{children}</>;
}
