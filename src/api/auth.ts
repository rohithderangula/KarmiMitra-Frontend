import { api } from './client.ts';
import type {
  AuthUser,
  EmployerRegistrationPayload,
  EmployerRegistrationResponse,
  LoginPayload,
  MessageResponse,
  UserRole,
  WorkerRegistrationPayload,
  WorkerRegistrationResponse,
} from '../types/auth.ts';

const jsonHeaders = { 'Content-Type': 'application/json' };

export const getCurrentUser = (signal?: AbortSignal) =>
  api<AuthUser>('/auth/me', { signal });

export const loginUser = (payload: LoginPayload) =>
  api<AuthUser>('/auth/login', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export const logoutUser = () =>
  api<MessageResponse>('/auth/logout', {
    method: 'POST',
  });

export const registerWorker = (payload: WorkerRegistrationPayload) =>
  api<WorkerRegistrationResponse>('/auth/register/worker', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export const registerEmployer = (payload: EmployerRegistrationPayload) =>
  api<EmployerRegistrationResponse>('/auth/register/employer', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export function roleLandingPath(role: UserRole): string {
  return role === 'WORKER' ? '/worker/dashboard' : '/employer/dashboard';
}

export function safeReturnPath(path: unknown): string | null {
  if (typeof path !== 'string') return null;
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  if (path === '/login' || path === '/register') return null;
  return path;
}
