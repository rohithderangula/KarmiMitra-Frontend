import type { ApplicationResponse } from '../types/application.ts';
import type { Job, JobCreatePayload, JobUpdatePayload } from '../types/job.ts';
import type { EmployerProfile, EmployerProfileUpdatePayload } from '../types/profile.ts';
import { api } from './client.ts';

const jsonHeaders = { 'Content-Type': 'application/json' };

export const getEmployerProfile = (signal?: AbortSignal) =>
  api<EmployerProfile>('/profile', { signal });

export const updateEmployerProfile = (payload: EmployerProfileUpdatePayload) =>
  api<EmployerProfile>('/profile', {
    method: 'PATCH',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export const listEmployerJobs = (signal?: AbortSignal) =>
  api<Job[]>('/employer/jobs', { signal });

export const createJob = (payload: JobCreatePayload) =>
  api<Job>('/jobs', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export const updateJob = (jobId: number | string, payload: JobUpdatePayload) =>
  api<Job>(`/jobs/${jobId}`, {
    method: 'PATCH',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });

export const closeJob = (jobId: number | string) =>
  api<Job>(`/jobs/${jobId}/close`, {
    method: 'PATCH',
  });

export const listEmployerApplications = (
  signal?: AbortSignal,
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED',
) => {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return api<ApplicationResponse[]>(`/employer/applications${qs}`, { signal });
};

export const updateApplicationStatus = (
  applicationId: number | string,
  status: 'ACCEPTED' | 'REJECTED',
) =>
  api<ApplicationResponse>(`/applications/${applicationId}/status`, {
    method: 'PATCH',
    headers: jsonHeaders,
    body: JSON.stringify({ status }),
  });
