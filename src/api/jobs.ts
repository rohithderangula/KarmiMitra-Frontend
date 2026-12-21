import type { ApplicationCreatePayload, ApplicationResponse } from '../types/application.ts';
import type { Job } from '../types/job.ts';
import { api } from './client.ts';

export interface JobFilters {
  city?: string;
  category?: string;
  employment_type?: string;
}

export function buildJobsQuery(filters: JobFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.city?.trim()) params.set('city', filters.city.trim());
  if (filters.category?.trim()) params.set('category', filters.category.trim());
  if (filters.employment_type?.trim()) params.set('employment_type', filters.employment_type.trim());
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const listOpenJobs = (signal?: AbortSignal, filters?: JobFilters) =>
  api<Job[]>(`/jobs${buildJobsQuery(filters)}`, { signal });

export const getOpenJob = (jobId: number | string, signal?: AbortSignal) =>
  api<Job>(`/jobs/${jobId}`, { signal });

export const applyToJob = (jobId: number | string, payload: ApplicationCreatePayload) =>
  api<ApplicationResponse>(`/jobs/${jobId}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
