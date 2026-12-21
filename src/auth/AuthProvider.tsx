import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerEmployer as apiRegisterEmployer,
  registerWorker as apiRegisterWorker,
} from '../api/auth';
import { ApiError, readCsrfCookie } from '../api/client';
import type {
  AuthUser,
  EmployerRegistrationPayload,
  WorkerRegistrationPayload,
} from '../types/auth';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshUser = useCallback(async (signal?: AbortSignal): Promise<AuthUser | null> => {
    try {
      const me = await getCurrentUser(signal);
      setUser(me);
      setAuthError(null);
      return me;
    } catch (err) {
      if (signal?.aborted) return null;
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        setAuthError(null);
        return null;
      }
      setUser(null);
      setAuthError(
        err instanceof Error ? err.message : 'Unable to verify session. Please check your connection.',
      );
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal).finally(() => {
      if (!controller.signal.aborted) setIsLoading(false);
    });
    return () => controller.abort();
  }, [refreshUser]);

  const login = useCallback(async (username: string, password: string): Promise<AuthUser> => {
    if (typeof document !== 'undefined' && !readCsrfCookie(document.cookie)) {
      await getCurrentUser().catch(() => undefined);
    }
    const loginResult = await loginUser({ username, password });
    const me = await getCurrentUser();
    setUser(me ?? loginResult);
    setAuthError(null);
    return me ?? loginResult;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) {
        throw err;
      }
    } finally {
      setUser(null);
      setAuthError(null);
    }
  }, []);

  const registerWorker = useCallback((data: WorkerRegistrationPayload) => {
    return apiRegisterWorker(data);
  }, []);

  const registerEmployer = useCallback((data: EmployerRegistrationPayload) => {
    return apiRegisterEmployer(data);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        authError,
        login,
        logout,
        registerWorker,
        registerEmployer,
        refreshUser: () => refreshUser(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
