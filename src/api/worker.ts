import type { ApplicationResponse } from '../types/application.ts';
import type { WorkerProfile, WorkerProfileUpdatePayload } from '../types/profile.ts';
import { api } from './client.ts';

export const getWorkerProfile = (signal?: AbortSignal) =>
  api<WorkerProfile>('/profile', { signal });

export const updateWorkerProfile = (payload: WorkerProfileUpdatePayload) =>
  api<WorkerProfile>('/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const listWorkerApplications = (signal?: AbortSignal) =>
  api<ApplicationResponse[]>('/worker/applications', { signal });
