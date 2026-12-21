import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import { listWorkerApplications } from '../api/worker';
import { useAuth } from '../auth/useAuth';
import { WorkerLayout } from '../layouts/WorkerLayout';
import type { ApplicationResponse } from '../types/application';
import { formatEmploymentType } from '../utils/jobFormat';
import {
  computeApplicationCounts,
  formatShortDate,
  getApplicationStatusMeta,
} from '../utils/workerFormat';

type AppsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; applications: ApplicationResponse[] };

export function MyApplications() {
  const { user, refreshUser } = useAuth();
  const [state, setState] = useState<AppsState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    listWorkerApplications(controller.signal).then(
      (applications) => {
        if (!controller.signal.aborted) setState({ status: 'ready', applications });
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setState({
          status: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'We could not connect to the server. Please check your connection and try again.',
        });
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  const counts =
    state.status === 'ready'
      ? computeApplicationCounts(state.applications)
      : { total: 0, pending: 0, accepted: 0, rejected: 0 };

  return (
    <WorkerLayout displayName={user?.username}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            My Applications
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-xs">
            Track the status of every job you have applied to.
          </p>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-md">
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Total</span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {state.status === 'loading' ? '—' : counts.total}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Pending</span>
            <p className="font-headline text-headline-lg text-on-warning-container tabular-nums">
              {state.status === 'loading' ? '—' : counts.pending}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Accepted</span>
            <p className="font-headline text-headline-lg text-on-success-container tabular-nums">
              {state.status === 'loading' ? '—' : counts.accepted}
            </p>
          </article>
          <article className="bg-surface border border-border rounded-md p-lg flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-variant">Rejected</span>
            <p className="font-headline text-headline-lg text-on-error-container tabular-nums">
              {state.status === 'loading' ? '—' : counts.rejected}
            </p>
          </article>
        </section>

        {/* LOADING STATE */}
        {state.status === 'loading' && (
          <section
            role="status"
            aria-label="Loading applications"
            className="bg-surface border border-border rounded-md p-lg flex flex-col gap-md"
          >
            <div className="h-6 w-48 bg-surface-variant rounded-sm animate-pulse" />
            <div className="h-12 w-full bg-surface-variant rounded-sm animate-pulse" />
            <div className="h-12 w-full bg-surface-variant rounded-sm animate-pulse" />
          </section>
        )}

        {/* ERROR STATE */}
        {state.status === 'error' && (
          <section
            role="alert"
            className="bg-error-container border border-error/20 rounded-md p-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md text-on-error-container"
          >
            <div className="flex items-start gap-sm">
              <span className="material-symbols-outlined text-[24px] shrink-0" aria-hidden="true">
                error
              </span>
              <div>
                <h2 className="font-title text-title-md">Unable to load applications</h2>
                <p className="font-body text-body-sm">{state.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[44px] px-md py-sm rounded bg-error text-on-error font-label text-label-lg shrink-0"
            >
              Retry
            </button>
          </section>
        )}

        {/* EMPTY STATE */}
        {state.status === 'ready' && state.applications.length === 0 && (
          <section className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
              assignment
            </span>
            <h2 className="font-title text-title-lg text-on-surface">No applications yet</h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Once you apply for a job, you can track whether it is Pending, Accepted, or Rejected
              right here.
            </p>
            <Link
              to="/jobs"
              className="min-h-[44px] inline-flex items-center px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              Find Jobs
            </Link>
          </section>
        )}

        {/* DATA VIEW: Desktop Table + Mobile Cards */}
        {state.status === 'ready' && state.applications.length > 0 && (
          <section>
            {/* Desktop Table */}
            <div className="hidden md:block bg-surface border border-border rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-variant border-b border-border">
                  <tr>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant">
                      Job Title
                    </th>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant">
                      Employer
                    </th>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant">
                      City &amp; Type
                    </th>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant">
                      Applied Date
                    </th>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant">
                      Status
                    </th>
                    <th className="px-lg py-md font-label text-label-md text-on-surface-variant text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {state.applications.map((app) => {
                    const statusMeta = getApplicationStatusMeta(app.status);
                    return (
                      <tr key={app.id}>
                        <td className="px-lg py-md font-title text-title-md text-on-surface">
                          {app.job.title}
                        </td>
                        <td className="px-lg py-md font-body text-body-md text-on-surface-variant">
                          {app.job.employer.company_name ?? 'Verified Employer'}
                        </td>
                        <td className="px-lg py-md font-body text-body-md text-on-surface-variant">
                          {app.job.city} · {formatEmploymentType(app.job.employment_type)}
                        </td>
                        <td className="px-lg py-md font-body text-body-md text-on-surface-variant tabular-nums">
                          {formatShortDate(app.created_at)}
                        </td>
                        <td className="px-lg py-md">
                          <span
                            className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm ${statusMeta.badgeClass}`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {statusMeta.icon}
                            </span>
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-lg py-md text-right">
                          <Link
                            to={`/jobs/${app.job.id}`}
                            className="font-label text-label-md text-primary hover:underline"
                          >
                            View Job
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Layout */}
            <div className="md:hidden flex flex-col gap-md">
              {state.applications.map((app) => {
                const statusMeta = getApplicationStatusMeta(app.status);
                return (
                  <article
                    key={app.id}
                    className="bg-surface border border-border rounded-md p-lg flex flex-col gap-sm"
                  >
                    <div className="flex items-start justify-between gap-sm">
                      <div>
                        <h2 className="font-title text-title-md text-on-surface">{app.job.title}</h2>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {app.job.employer.company_name ?? 'Verified Employer'} · {app.job.city}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-sm border-t border-border">
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        Applied {formatShortDate(app.created_at)}
                      </span>
                      <Link to={`/jobs/${app.job.id}`} className="font-label text-label-md text-primary">
                        View Job
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </WorkerLayout>
  );
}
