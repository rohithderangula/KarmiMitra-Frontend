import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { listEmployerJobs, updateJob } from '../api/employer';
import { useAuth } from '../auth/useAuth';
import { JobForm } from '../components/JobForm';
import { EmployerLayout } from '../layouts/EmployerLayout';
import type { Job, JobCreatePayload } from '../types/job';

type EditLoadState =
  | { status: 'loading' }
  | { status: 'not_found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; job: Job };

export function EditJob() {
  const { jobId } = useParams<{ jobId: string }>();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [loadState, setLoadState] = useState<EditLoadState>({ status: 'loading' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const id = Number(jobId);
    if (!jobId || !Number.isInteger(id)) {
      setLoadState({ status: 'not_found' });
      return;
    }

    const controller = new AbortController();
    setLoadState({ status: 'loading' });

    listEmployerJobs(controller.signal).then(
      (jobs) => {
        if (controller.signal.aborted) return;
        const found = jobs.find((j) => j.id === id);
        if (!found) {
          setLoadState({ status: 'not_found' });
          return;
        }
        setLoadState({ status: 'ready', job: found });
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setLoadState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to load job details.',
        });
      },
    );

    return () => controller.abort();
  }, [jobId, reloadKey, refreshUser]);

  async function handleSave(payload: JobCreatePayload) {
    if (!jobId) return;
    setApiError(null);
    setIsSubmitting(true);
    try {
      await updateJob(jobId, payload);
      navigate('/employer/jobs', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          await refreshUser();
          setApiError('Your session expired. Please sign in again.');
          return;
        }
        setApiError(err.message);
      } else {
        setApiError('Unable to save job changes right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <EmployerLayout contactName={user?.username}>
      <main className="flex-1 max-w-3xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        {loadState.status === 'loading' && (
          <div
            role="status"
            className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
          >
            Loading job details…
          </div>
        )}

        {loadState.status === 'not_found' && (
          <div className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
              work_off
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">Job not found</h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              This job posting does not exist or belongs to another employer account.
            </p>
            <Link
              to="/employer/jobs"
              className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg"
            >
              Back to My Jobs
            </Link>
          </div>
        )}

        {loadState.status === 'error' && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex items-center justify-between gap-md"
          >
            <span className="font-body text-body-md">{loadState.message}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[40px] px-md py-xs rounded bg-surface text-on-surface border border-border font-label text-label-md shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loadState.status === 'ready' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-md">
              <div>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Edit Job
                </h1>
                <p className="font-body text-body-md text-on-surface-variant mt-xs">
                  Update the details for this posting.
                </p>
              </div>
              <div className="flex items-center gap-sm">
                <span className="font-label text-label-md text-on-surface-variant">
                  Current status:
                </span>
                <span
                  className={
                    loadState.job.status.toUpperCase() === 'OPEN'
                      ? 'inline-flex items-center px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm'
                      : 'inline-flex items-center px-md py-xs rounded-full bg-surface-variant text-on-surface-variant font-label text-label-sm'
                  }
                >
                  {loadState.job.status.toUpperCase() === 'OPEN' ? 'Open' : 'Closed'}
                </span>
              </div>
            </div>

            <JobForm
              initialValues={{
                title: loadState.job.title,
                description: loadState.job.description,
                category: loadState.job.category,
                city: loadState.job.city,
                employment_type: loadState.job.employment_type,
                salary_min:
                  loadState.job.salary_min !== null ? String(loadState.job.salary_min) : '',
                salary_max:
                  loadState.job.salary_max !== null ? String(loadState.job.salary_max) : '',
              }}
              submitLabel="Save Changes"
              submittingLabel="Saving..."
              isSubmitting={isSubmitting}
              apiError={apiError}
              onSubmit={handleSave}
            />
          </>
        )}
      </main>
    </EmployerLayout>
  );
}
