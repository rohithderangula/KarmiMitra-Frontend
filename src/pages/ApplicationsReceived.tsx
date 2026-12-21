import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../api/client';
import { listEmployerApplications, updateApplicationStatus } from '../api/employer';
import { useAuth } from '../auth/useAuth';
import { EmployerLayout } from '../layouts/EmployerLayout';
import type { ApplicationResponse } from '../types/application';
import { formatShortDate, getApplicationStatusMeta } from '../utils/workerFormat';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; applications: ApplicationResponse[] };

export function ApplicationsReceived() {
  const { user, refreshUser } = useAuth();
  const detailModal = useRef<HTMLDialogElement>(null);

  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [selectedApp, setSelectedApp] = useState<ApplicationResponse | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    listEmployerApplications(controller.signal).then(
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
          message: err instanceof Error ? err.message : 'Unable to load applications.',
        });
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  function openDetails(app: ApplicationResponse) {
    setSelectedApp(app);
    detailModal.current?.showModal();
  }

  async function handleStatusUpdate(appId: number, nextStatus: 'ACCEPTED' | 'REJECTED') {
    if (updatingId !== null) return;
    setUpdatingId(appId);
    setActionError(null);
    setStatusMessage(null);
    try {
      await updateApplicationStatus(appId, nextStatus);
      const refreshed = await listEmployerApplications();
      setState({ status: 'ready', applications: refreshed });
      setStatusMessage(
        `Application marked as ${nextStatus === 'ACCEPTED' ? 'Accepted' : 'Rejected'}.`,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          await refreshUser();
          setActionError('Your session expired. Please sign in again.');
          return;
        }
        setActionError(err.message);
      } else {
        setActionError('Unable to update application status. Please try again.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <EmployerLayout contactName={user?.username}>
      <main className="flex-1 max-w-5xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Applications Received
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-xs">
            Review workers who applied to your job postings and update their application status.
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="p-md rounded bg-success-container text-on-success-container border border-success/20 flex items-center gap-sm"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{statusMessage}</span>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="p-md rounded bg-error-container text-on-error-container border border-error/20 flex items-center gap-sm"
          >
            <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
              error
            </span>
            <span className="font-body text-body-md">{actionError}</span>
          </div>
        )}

        {state.status === 'loading' && (
          <div
            role="status"
            className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
          >
            Loading received applications…
          </div>
        )}

        {state.status === 'error' && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex items-center justify-between gap-md"
          >
            <span className="font-body text-body-md">{state.message}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[40px] px-md py-xs rounded bg-surface text-on-surface border border-border font-label text-label-md shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {state.status === 'ready' && state.applications.length === 0 && (
          <section className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
              group
            </span>
            <h2 className="font-title text-title-lg text-on-surface">No applications received yet</h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              When workers apply to your open jobs, their applications will appear here for review.
            </p>
          </section>
        )}

        {state.status === 'ready' && state.applications.length > 0 && (
          <section className="flex flex-col gap-md">
            {state.applications.map((app) => {
              const statusMeta = getApplicationStatusMeta(app.status);
              const isPending = app.status.toUpperCase() === 'PENDING';
              const isUpdating = updatingId === app.id;
              return (
                <article
                  key={app.id}
                  className={`bg-surface border border-border rounded-md p-lg flex flex-col gap-md ${
                    app.status.toUpperCase() === 'REJECTED' ? 'opacity-85' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-sm">
                    <div>
                      <h2 className="font-title text-title-lg text-on-surface">
                        {app.worker.full_name ?? 'Applicant'}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Applied for <strong className="text-on-surface">{app.job.title}</strong> ·{' '}
                        {app.worker.city ? `${app.worker.city} · ` : ''}
                        <span className="tabular-nums">{formatShortDate(app.created_at)}</span>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm self-start ${statusMeta.badgeClass}`}
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        {statusMeta.icon}
                      </span>
                      {statusMeta.label}
                    </span>
                  </div>

                  {app.message.trim() ? (
                    <p className="font-body text-body-md text-on-surface bg-background border border-border rounded p-md">
                      &#34;{app.message}&#34;
                    </p>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant italic">
                      No optional message provided.
                    </p>
                  )}

                  <footer className="flex flex-wrap items-center justify-between gap-sm pt-xs">
                    <button
                      type="button"
                      onClick={() => openDetails(app)}
                      className="min-h-[40px] px-md py-xs rounded border border-border text-on-surface hover:bg-surface-variant font-label text-label-md cursor-pointer"
                    >
                      View Applicant Details
                    </button>
                    {isPending && (
                      <div className="flex items-center gap-sm">
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() => handleStatusUpdate(app.id, 'REJECTED')}
                          className="min-h-[44px] px-md py-sm rounded bg-error-container text-on-error-container hover:opacity-90 disabled:opacity-60 font-label text-label-lg cursor-pointer"
                        >
                          {isUpdating ? 'Updating...' : 'Reject'}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId !== null}
                          onClick={() => handleStatusUpdate(app.id, 'ACCEPTED')}
                          className="min-h-[44px] px-lg py-sm rounded bg-success text-on-success hover:opacity-90 disabled:opacity-60 font-label text-label-lg cursor-pointer"
                        >
                          {isUpdating ? 'Updating...' : 'Accept'}
                        </button>
                      </div>
                    )}
                  </footer>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Applicant Details Modal */}
      <dialog
        ref={detailModal}
        aria-labelledby="modal-app-name"
        className="p-0 bg-surface rounded-lg border border-border max-w-md w-full backdrop:bg-on-surface/40"
      >
        {selectedApp && (
          <div className="p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 id="modal-app-name" className="font-title text-title-lg text-on-surface">
                {selectedApp.worker.full_name ?? 'Applicant Details'}
              </h2>
              <button
                type="button"
                onClick={() => detailModal.current?.close()}
                aria-label="Close"
                className="w-[40px] h-[40px] inline-flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-sm bg-background border border-border rounded p-md">
              <p className="font-body text-body-sm text-on-surface-variant">
                Job: <strong className="text-on-surface">{selectedApp.job.title}</strong>
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                City:{' '}
                <strong className="text-on-surface">
                  {selectedApp.worker.city ?? 'Not provided'}
                </strong>
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Applied:{' '}
                <strong className="text-on-surface tabular-nums">
                  {formatShortDate(selectedApp.created_at)}
                </strong>
              </p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface mb-xs">Applicant message</p>
              <p className="font-body text-body-md text-on-surface-variant">
                {selectedApp.message.trim() || 'No optional message provided.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => detailModal.current?.close()}
              className="min-h-[44px] w-full rounded bg-primary text-on-primary font-label text-label-lg cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </dialog>
    </EmployerLayout>
  );
}
