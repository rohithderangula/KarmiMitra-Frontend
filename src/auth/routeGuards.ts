import { roleLandingPath } from '../api/auth.ts';
import type { AuthUser, UserRole } from '../types/auth.ts';

export type ProtectedRouteDecision =
  | { type: 'loading' }
  | { type: 'redirect'; to: '/login'; from: string }
  | { type: 'forbidden' }
  | { type: 'allow' };

export type GuestRouteDecision =
  | { type: 'loading' }
  | { type: 'redirect'; to: string }
  | { type: 'allow' };

export function evaluateProtectedRoute(params: {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  allowedRole?: UserRole;
  currentPath: string;
}): ProtectedRouteDecision {
  if (params.isLoading) {
    return { type: 'loading' };
  }
  if (!params.isAuthenticated || !params.user) {
    return { type: 'redirect', to: '/login', from: params.currentPath };
  }
  if (params.allowedRole && params.user.role !== params.allowedRole) {
    return { type: 'forbidden' };
  }
  return { type: 'allow' };
}

export function evaluateGuestRoute(params: {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
}): GuestRouteDecision {
  if (params.isLoading) {
    return { type: 'loading' };
  }
  if (params.isAuthenticated && params.user) {
    return { type: 'redirect', to: roleLandingPath(params.user.role) };
  }
  return { type: 'allow' };
}
