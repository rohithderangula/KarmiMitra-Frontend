import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import { closeJob, listEmployerJobs } from '../api/employer';
import { useAuth } from '../auth/useAuth';
import { EmployerLayout } from '../layouts/EmployerLayout';
import type { Job } from '../types/job';
import { computeEmployerJobCounts } from '../utils/employerFormat';
import { formatEmploymentType, formatSalary } from '../utils/jobFormat';

type StatusTab = 'all' | 'open' | 'closed';

export function MyJobs() {
  const { user, refreshUser } = useAuth();
  const closeModal = useRef<HTMLDialogElement>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [targetJob, setTargetJob] = useState<Job | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadStatus('loading');
    setLoadError('');

    listEmployerJobs(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setJobs(data);
        setLoadStatus('ready');
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setLoadStatus('error');
        setLoadError(err instanceof Error ? err.message : 'Unable to load job postings.');
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  const counts = useMemo(() => computeEmployerJobCounts(jobs), [jobs]);
  const filteredJobs = useMemo(() => {
    if (activeTab === 'open') return jobs.filter((j) => j.status.toUpperCase() === 'OPEN');
    if (activeTab === 'closed') return jobs.filter((j) => j.status.toUpperCase() === 'CLOSED');
    return jobs;
  }, [jobs, activeTab]);

  function openCloseModal(job: Job) {
    setActionError(null);
    setTargetJob(job);
    closeModal.current?.showModal();
  }

  async function confirmCloseJob() {
    if (!targetJob || isClosing) return;
    setIsClosing(true);
    setActionError(null);
    try {
      const updated = await closeJob(targetJob.id);
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
      closeModal.current?.close();
      setTargetJob(null);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) await refreshUser();
        setActionError(err.message);
      } else {
        setActionError('Unable to close job right now. Please try again.');
      }
      closeModal.current?.close();
    } finally {
      setIsClosing(false);
    }
  }

  const tabClass = (tab: StatusTab) =>
    activeTab === tab
      ? 'px-md py-sm rounded bg-primary text-on-primary font-label text-label-md cursor-pointer'
      : 'px-md py-sm rounded text-on-surface-variant hover:bg-surface-variant font-label text-label-md cursor-pointer';

  return (
    <EmployerLayout contactName={user?.username}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              My Job Postings
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">
              View, edit, or close your company&#39;s job listings.
            </p>
          </div>
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center justify-center gap-sm min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Post a Job</span>
          </Link>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-xs border-b border-border pb-sm" role="tablist">
          <button type="button" onClick={() => setActiveTab('all')} className={tabClass('all')}>
            All ({counts.total})
          </button>
          <button type="button" onClick={() => setActiveTab('open')} className={tabClass('open')}>
            Open ({counts.open})
          </button>
          <button type="button" onClick={() => setActiveTab('closed')} className={tabClass('closed')}>
            Closed ({counts.closed})
          </button>
        </div>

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

        {loadStatus === 'loading' && (
          <div
            role="status"
            className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
          >
            Loading job postings…
          </div>
        )}

        {loadStatus === 'error' && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex items-center justify-between gap-md"
          >
            <span className="font-body text-body-md">{loadError}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[40px] px-md py-xs rounded bg-surface text-on-surface border border-border font-label text-label-md shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loadStatus === 'ready' && filteredJobs.length === 0 && (
          <section className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
              work_outline
            </span>
            <h2 className="font-title text-title-lg text-on-surface">
              {jobs.length === 0 ? 'No job postings yet' : 'No jobs in this filter'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              {jobs.length === 0
                ? 'Publish your first job opening so workers across India can discover and apply.'
                : 'Switch tabs or post a new job opening.'}
            </p>
            <Link
              to="/employer/jobs/new"
              className="min-h-[44px] inline-flex items-center px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg"
            >
              Post a Job
            </Link>
          </section>
        )}

        {loadStatus === 'ready' && filteredJobs.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {filteredJobs.map((job) => {
              const isOpen = job.status.toUpperCase() === 'OPEN';
              return (
                <article
                  key={job.id}
                  className={`bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-md ${
                    isOpen ? '' : 'opacity-85'
                  }`}
                >
                  <div className="flex flex-col gap-sm">
                    <div className="flex items-start justify-between gap-sm">
                      <div>
                        <h2 className="font-title text-title-lg text-on-surface">{job.title}</h2>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {job.city} · {job.category} · {formatEmploymentType(job.employment_type)}
                        </p>
                      </div>
                      <span
                        className={
                          isOpen
                            ? 'inline-flex items-center px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0'
                            : 'inline-flex items-center px-sm py-xs rounded-full bg-surface-variant text-on-surface-variant font-label text-label-sm shrink-0'
                        }
                      >
                        {isOpen ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface tabular-nums">
                      {formatSalary(job)}
                    </p>
                  </div>
                  <footer className="pt-sm border-t border-border flex items-center justify-between gap-sm">
                    {!isOpen ? (
                      <span className="font-body text-body-sm text-on-surface-variant">
                        Closed for new applications
                      </span>
                    ) : (
                      <Link
                        to="/employer/applications"
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Applications
                      </Link>
                    )}
                    <div className="flex items-center gap-sm">
                      <Link
                        to={`/employer/jobs/${job.id}/edit`}
                        className="min-h-[40px] inline-flex items-center px-md py-xs rounded bg-surface border border-border text-on-surface hover:bg-surface-variant font-label text-label-md"
                      >
                        {isOpen ? 'Edit' : 'View / Edit'}
                      </Link>
                      {isOpen && (
                        <button
                          type="button"
                          onClick={() => openCloseModal(job)}
                          className="min-h-[40px] inline-flex items-center px-md py-xs rounded bg-error-container text-on-error-container hover:opacity-90 font-label text-label-md cursor-pointer"
                        >
                          Close Job
                        </button>
                      )}
                    </div>
                  </footer>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Close Job Confirmation Dialog */}
      <dialog
        ref={closeModal}
        role="alertdialog"
        aria-labelledby="close-modal-title"
        className="p-0 bg-surface rounded-lg border border-border max-w-md w-full backdrop:bg-on-surface/40"
      >
        <div className="p-lg flex flex-col gap-md">
          <h2 id="close-modal-title" className="font-title text-title-lg text-on-surface">
            Close this job posting?
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Workers will no longer be able to apply to{' '}
            <strong className="text-on-surface">{targetJob?.title}</strong>. Closed jobs remain
            visible in your list.
          </p>
          <div className="flex items-center justify-end gap-sm pt-sm">
            <button
              type="button"
              onClick={() => closeModal.current?.close()}
              disabled={isClosing}
              className="min-h-[44px] px-md py-sm rounded bg-surface border border-border text-on-surface font-label text-label-lg cursor-pointer"
            >
              Keep Open
            </button>
            <button
              type="button"
              onClick={confirmCloseJob}
              disabled={isClosing}
              className="min-h-[44px] px-md py-sm rounded bg-error text-on-error font-label text-label-lg cursor-pointer disabled:opacity-60"
            >
              {isClosing ? 'Closing...' : 'Close Job'}
            </button>
          </div>
        </div>
      </dialog>
    </EmployerLayout>
  );
}
