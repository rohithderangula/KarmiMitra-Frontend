import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import {
  getEmployerProfile,
  listEmployerApplications,
  listEmployerJobs,
} from '../api/employer';
import { useAuth } from '../auth/useAuth';
import { EmployerLayout } from '../layouts/EmployerLayout';
import type { ApplicationResponse } from '../types/application';
import type { Job } from '../types/job';
import type { EmployerProfile } from '../types/profile';
import { computeEmployerJobCounts } from '../utils/employerFormat';
import { formatEmploymentType } from '../utils/jobFormat';
import {
  computeApplicationCounts,
  formatShortDate,
  getApplicationStatusMeta,
} from '../utils/workerFormat';

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

export function EmployerDashboard() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<EmployerProfile | null>(null);
  const [jobsState, setJobsState] = useState<LoadState<Job[]>>({ status: 'loading' });
  const [appsState, setAppsState] = useState<LoadState<ApplicationResponse[]>>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setJobsState({ status: 'loading' });
    setAppsState({ status: 'loading' });

    getEmployerProfile(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
      });

    listEmployerJobs(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setJobsState({ status: 'ready', data });
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setJobsState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to load your job postings.',
        });
      },
    );

    listEmployerApplications(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setAppsState({ status: 'ready', data });
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setAppsState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to load applications.',
        });
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  const jobCounts =
    jobsState.status === 'ready'
      ? computeEmployerJobCounts(jobsState.data)
      : { total: 0, open: 0, closed: 0 };
  const appCounts =
    appsState.status === 'ready'
      ? computeApplicationCounts(appsState.data)
      : { total: 0, pending: 0, accepted: 0, rejected: 0 };

  const contactName = profile?.contact_person || user?.username || 'Employer';
  const companyName = profile?.company_name || 'Your Company';

  return (
    <EmployerLayout companyName={profile?.company_name} contactName={contactName}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-xl">
        {/* Welcome + Quick Action */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Welcome back, {contactName}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">
              {companyName} · Manage your job postings and review incoming applications.
            </p>
          </div>
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center justify-center gap-sm min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg self-start sm:self-center"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Post a Job</span>
          </Link>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-md">
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Total jobs</span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {jobsState.status === 'loading' ? '—' : jobCounts.total}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Open jobs</span>
            <p className="font-headline text-headline-lg text-on-success-container tabular-nums">
              {jobsState.status === 'loading' ? '—' : jobCounts.open}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Closed jobs</span>
            <p className="font-headline text-headline-lg text-on-surface-variant tabular-nums">
              {jobsState.status === 'loading' ? '—' : jobCounts.closed}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Applications received
            </span>
            <p className="font-headline text-headline-lg text-primary tabular-nums">
              {appsState.status === 'loading' ? '—' : appCounts.total}
            </p>
            {appsState.status === 'ready' && (
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {appCounts.pending} pending review
              </span>
            )}
          </article>
        </section>

        {/* Recent Postings & Recent Applications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          <section className="lg:col-span-6 bg-surface border border-border rounded-md p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Recent job postings</h2>
              <Link to="/employer/jobs" className="font-label text-label-md text-primary hover:underline">
                Manage all
              </Link>
            </div>

            {jobsState.status === 'loading' && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                Loading job postings…
              </p>
            )}

            {jobsState.status === 'error' && (
              <div
                role="alert"
                className="p-md rounded bg-error-container text-on-error-container border border-error/20 flex items-center justify-between gap-sm"
              >
                <span className="font-body text-body-sm">{jobsState.message}</span>
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="px-sm py-xs rounded bg-surface text-on-surface border border-border font-label text-label-sm shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {jobsState.status === 'ready' && jobsState.data.length === 0 && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                No jobs posted yet. Create your first job opening to start receiving applications.
              </p>
            )}

            {jobsState.status === 'ready' && jobsState.data.length > 0 && (
              <div className="flex flex-col divide-y divide-border">
                {jobsState.data.slice(0, 5).map((job) => (
                  <div key={job.id} className="py-md flex items-center justify-between gap-md">
                    <div className="min-w-0">
                      <Link
                        to={`/employer/jobs/${job.id}/edit`}
                        className="font-title text-title-md text-on-surface hover:underline break-words"
                      >
                        {job.title}
                      </Link>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {job.city} · {formatEmploymentType(job.employment_type)}
                      </p>
                    </div>
                    <span
                      className={
                        job.status === 'OPEN'
                          ? 'px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0'
                          : 'px-sm py-xs rounded-full bg-surface-variant text-on-surface-variant font-label text-label-sm shrink-0'
                      }
                    >
                      {job.status === 'OPEN' ? 'Open' : 'Closed'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-6 bg-surface border border-border rounded-md p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Recent applications</h2>
              <Link
                to="/employer/applications"
                className="font-label text-label-md text-primary hover:underline"
              >
                Review all
              </Link>
            </div>

            {appsState.status === 'loading' && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                Loading applications…
              </p>
            )}

            {appsState.status === 'error' && (
              <div
                role="alert"
                className="p-md rounded bg-error-container text-on-error-container border border-error/20 flex items-center justify-between gap-sm"
              >
                <span className="font-body text-body-sm">{appsState.message}</span>
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="px-sm py-xs rounded bg-surface text-on-surface border border-border font-label text-label-sm shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {appsState.status === 'ready' && appsState.data.length === 0 && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                No applications received yet.
              </p>
            )}

            {appsState.status === 'ready' && appsState.data.length > 0 && (
              <div className="flex flex-col divide-y divide-border">
                {appsState.data.slice(0, 5).map((app) => {
                  const statusMeta = getApplicationStatusMeta(app.status);
                  return (
                    <div key={app.id} className="py-md flex items-center justify-between gap-md">
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface">
                          {app.worker.full_name ?? 'Applicant'}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {app.job.title} · {formatShortDate(app.created_at)}
                        </p>
                      </div>
                      <span
                        className={`px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </EmployerLayout>
  );
}
