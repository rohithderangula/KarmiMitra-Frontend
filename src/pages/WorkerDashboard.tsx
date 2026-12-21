import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import { listOpenJobs } from '../api/jobs';
import { getWorkerProfile, listWorkerApplications } from '../api/worker';
import { useAuth } from '../auth/useAuth';
import { WorkerLayout } from '../layouts/WorkerLayout';
import type { ApplicationResponse } from '../types/application';
import type { Job } from '../types/job';
import type { WorkerProfile } from '../types/profile';
import { employmentBadgeClass, formatEmploymentType, formatSalary } from '../utils/jobFormat';
import {
  computeApplicationCounts,
  formatShortDate,
  getApplicationStatusMeta,
} from '../utils/workerFormat';

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

export function WorkerDashboard() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [appsState, setAppsState] = useState<LoadState<ApplicationResponse[]>>({ status: 'loading' });
  const [jobsState, setJobsState] = useState<LoadState<Job[]>>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setAppsState({ status: 'loading' });
    setJobsState({ status: 'loading' });

    getWorkerProfile(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
      });

    listWorkerApplications(controller.signal).then(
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

    listOpenJobs(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setJobsState({ status: 'ready', data: data.slice(0, 3) });
      },
      (err) => {
        if (!controller.signal.aborted) {
          setJobsState({
            status: 'error',
            message: err instanceof Error ? err.message : 'Unable to load open jobs.',
          });
        }
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  const displayName = profile?.full_name || user?.username || 'Worker';
  const counts =
    appsState.status === 'ready'
      ? computeApplicationCounts(appsState.data)
      : { total: 0, pending: 0, accepted: 0, rejected: 0 };

  return (
    <WorkerLayout displayName={displayName}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-xl">
        {/* Greeting + Quick Action */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Good morning, {displayName}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">
              {profile?.city
                ? `Track your job applications and explore new openings in ${profile.city} and across India.`
                : 'Track your job applications and explore new openings across India.'}
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-sm min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              search
            </span>
            <span>Find Jobs</span>
          </Link>
        </section>

        {/* Application Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-md">
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Total applications</span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {appsState.status === 'loading' ? '—' : counts.total}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Pending</span>
            <p className="font-headline text-headline-lg text-on-warning-container tabular-nums">
              {appsState.status === 'loading' ? '—' : counts.pending}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Accepted</span>
            <p className="font-headline text-headline-lg text-on-success-container tabular-nums">
              {appsState.status === 'loading' ? '—' : counts.accepted}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Rejected</span>
            <p className="font-headline text-headline-lg text-on-error-container tabular-nums">
              {appsState.status === 'loading' ? '—' : counts.rejected}
            </p>
          </article>
        </section>

        {/* Recent Applications + Latest Open Jobs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          {/* Recent Applications */}
          <section className="lg:col-span-7 bg-surface border border-border rounded-md p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Recent applications</h2>
              <Link to="/worker/applications" className="font-label text-label-md text-primary hover:underline">
                View all
              </Link>
            </div>

            {appsState.status === 'loading' && (
              <p className="font-body text-body-md text-on-surface-variant py-md" role="status">
                Loading your applications…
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
              <div className="py-xl text-center flex flex-col items-center gap-sm">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
                  work_outline
                </span>
                <h3 className="font-title text-title-md text-on-surface">
                  You haven&#39;t applied to any jobs yet
                </h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  Browse open positions in your city and submit your first application in seconds.
                </p>
                <Link
                  to="/jobs"
                  className="mt-xs inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Browse Jobs
                </Link>
              </div>
            )}

            {appsState.status === 'ready' && appsState.data.length > 0 && (
              <div className="flex flex-col divide-y divide-border">
                {appsState.data.slice(0, 5).map((app) => {
                  const statusMeta = getApplicationStatusMeta(app.status);
                  return (
                    <div key={app.id} className="py-md flex items-center justify-between gap-md">
                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${app.job.id}`}
                          className="font-title text-title-md text-on-surface hover:underline break-words"
                        >
                          {app.job.title}
                        </Link>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {[
                            app.job.employer.company_name ?? 'Verified Employer',
                            `Applied ${formatShortDate(app.created_at)}`,
                          ].join(' · ')}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Latest Open Jobs */}
          <section className="lg:col-span-5 bg-surface border border-border rounded-md p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Latest open jobs</h2>
              <Link to="/jobs" className="font-label text-label-md text-primary hover:underline">
                See more
              </Link>
            </div>

            {jobsState.status === 'loading' && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                Loading open jobs…
              </p>
            )}

            {jobsState.status === 'error' && (
              <p className="font-body text-body-sm text-error" role="alert">
                {jobsState.message}
              </p>
            )}

            {jobsState.status === 'ready' && jobsState.data.length === 0 && (
              <p className="font-body text-body-md text-on-surface-variant" role="status">
                No open jobs right now.
              </p>
            )}

            {jobsState.status === 'ready' && jobsState.data.length > 0 && (
              <div className="flex flex-col gap-md">
                {jobsState.data.map((job) => (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.id}`}
                    className="p-md rounded border border-border hover:border-primary/40 flex flex-col gap-xs transition-colors"
                  >
                    <div className="flex items-center justify-between gap-sm">
                      <span className="font-title text-title-md text-on-surface">{job.title}</span>
                      <span
                        className={`font-label text-label-sm px-sm py-xs rounded-full shrink-0 ${employmentBadgeClass(job.employment_type)}`}
                      >
                        {formatEmploymentType(job.employment_type)}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {[job.employer.company_name ?? 'Verified Employer', job.city].join(' · ')}
                    </span>
                    <span className="font-body text-body-sm text-on-surface tabular-nums">
                      {formatSalary(job)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </WorkerLayout>
  );
}
