import { useEffect, useState } from 'react';
import { listOpenJobs } from '../api/jobs';
import type { Job } from '../types/job';

export type JobResult = { status: 'loading' | 'error' } | { status: 'ready'; jobs: Job[] };

export function useOpenJobs() {
  const [result, setResult] = useState<JobResult>({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    listOpenJobs(controller.signal).then(
      jobs => { if (!controller.signal.aborted) setResult({ status: 'ready', jobs: jobs.slice(0, 3) }); },
      () => { if (!controller.signal.aborted) setResult({ status: 'error' }); },
    );
    return () => controller.abort();
  }, []);
  return result;
}
