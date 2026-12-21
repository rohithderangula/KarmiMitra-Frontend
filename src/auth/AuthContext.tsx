import { createContext } from 'react';
import type {
  AuthUser,
  EmployerRegistrationPayload,
  EmployerRegistrationResponse,
  WorkerRegistrationPayload,
  WorkerRegistrationResponse,
} from '../types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  registerWorker: (data: WorkerRegistrationPayload) => Promise<WorkerRegistrationResponse>;
  registerEmployer: (data: EmployerRegistrationPayload) => Promise<EmployerRegistrationResponse>;
  refreshUser: () => Promise<AuthUser | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
