import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { applyToJob, getOpenJob } from '../api/jobs';
import { useAuth } from '../auth/useAuth';
import { PublicLayout } from '../layouts/PublicLayout';
import type { Job } from '../types/job';
import { employmentBadgeClass, formatEmploymentType, formatSalary } from '../utils/jobFormat';

type JobState =
  | { status: 'loading' }
  | { status: 'not_found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; job: Job };

type ApplyState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'submitted' }
  | { status: 'already_applied'; message: string }
  | { status: 'error'; message: string };

export function JobDetails() {
  const { jobId } = useParams<{ jobId: string }>();
  const location = useLocation();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();

  const [jobState, setJobState] = useState<JobState>({ status: 'loading' });
  const [message, setMessage] = useState('');
  const [applyState, setApplyState] = useState<ApplyState>({ status: 'idle' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!jobId) {
      setJobState({ status: 'not_found' });
      return;
    }
    const controller = new AbortController();
    setJobState({ status: 'loading' });
    setApplyState({ status: 'idle' });

    getOpenJob(jobId, controller.signal).then(
      (job) => {
        if (!controller.signal.aborted) setJobState({ status: 'ready', job });
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 404) {
          setJobState({ status: 'not_found' });
          return;
        }
        setJobState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to load job details.',
        });
      },
    );

    return () => controller.abort();
  }, [jobId, reloadKey]);

  async function handleApply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!jobId || applyState.status === 'submitting') return;

    setApplyState({ status: 'submitting' });
    try {
      await applyToJob(jobId, { message: message.trim() || null });
      setApplyState({ status: 'submitted' });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          await refreshUser();
          setApplyState({
            status: 'error',
            message: 'Your session expired. Please sign in again to apply.',
          });
          return;
        }
        if (err.status === 400 && err.message.toLowerCase().includes('already applied')) {
          setApplyState({ status: 'already_applied', message: err.message });
          return;
        }
        setApplyState({ status: 'error', message: err.message });
        return;
      }
      setApplyState({
        status: 'error',
        message: 'Network error while submitting your application. Please try again.',
      });
    }
  }

  return (
    <PublicLayout>
      <main className="flex-1 max-w-5xl w-full mx-auto px-md md:px-lg py-xl flex flex-col gap-lg">
        <div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-xs font-label text-label-lg text-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Find Jobs</span>
          </Link>
        </div>

        {jobState.status === 'loading' && (
          <div
            role="status"
            className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
          >
            Loading job details…
          </div>
        )}

        {jobState.status === 'not_found' && (
          <div className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
            <span
              className="material-symbols-outlined text-[40px] text-on-surface-variant"
              aria-hidden="true"
            >
              work_off
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">Job not found</h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              This job posting may have been closed or removed. Browse other open opportunities on
              Karmi Mitra.
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              Browse Open Jobs
            </Link>
          </div>
        )}

        {jobState.status === 'error' && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
          >
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                error
              </span>
              <span className="font-body text-body-md">{jobState.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[40px] px-md py-xs rounded bg-surface text-on-surface border border-border font-label text-label-md shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {jobState.status === 'ready' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            {/* Main Job Details */}
            <article className="lg:col-span-7 bg-surface border border-border rounded-md p-xl flex flex-col gap-lg">
              <header className="flex flex-col gap-sm pb-lg border-b border-border">
                <div className="flex flex-wrap items-center gap-sm">
                  <span
                    className={`inline-flex items-center px-sm py-xs rounded-full font-label text-label-sm ${employmentBadgeClass(jobState.job.employment_type)}`}
                  >
                    {formatEmploymentType(jobState.job.employment_type)}
                  </span>
                  <span
                    className={
                      jobState.job.status === 'OPEN'
                        ? 'inline-flex items-center px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm'
                        : 'inline-flex items-center px-sm py-xs rounded-full bg-surface-variant text-on-surface-variant font-label text-label-sm'
                    }
                  >
                    {jobState.job.status === 'OPEN' ? 'Open' : 'Closed'}
                  </span>
                </div>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  {jobState.job.title}
                </h1>
                <p className="font-title text-title-md text-on-surface-variant">
                  {[jobState.job.employer.company_name, jobState.job.employer.city]
                    .filter(Boolean)
                    .join(' · ') || 'Verified Employer'}
                </p>
              </header>

              {/* Job Information Grid */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-md bg-background border border-border rounded p-md">
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">
                    location_on
                  </span>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">City</p>
                    <p className="font-title text-title-md text-on-surface">{jobState.job.city}</p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">
                    payments
                  </span>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Salary range</p>
                    <p className="font-title text-title-md text-on-surface tabular-nums">
                      {formatSalary(jobState.job)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">
                    category
                  </span>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Category</p>
                    <p className="font-title text-title-md text-on-surface">{jobState.job.category}</p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary mt-0.5" aria-hidden="true">
                    work
                  </span>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Employment type</p>
                    <p className="font-title text-title-md text-on-surface">
                      {formatEmploymentType(jobState.job.employment_type)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Full Job Description */}
              <section className="flex flex-col gap-md">
                <h2 className="font-headline text-headline-md text-on-surface">Job description</h2>
                <p className="font-body text-body-lg text-on-surface-variant text-pretty whitespace-pre-line max-w-prose">
                  {jobState.job.description}
                </p>
              </section>
            </article>

            {/* Right Column: Role-Aware Application Panel */}
            <aside className="lg:col-span-5 bg-surface border border-border rounded-md p-xl flex flex-col gap-md sticky top-24">
              {jobState.job.status !== 'OPEN' ? (
                <div className="p-md rounded bg-surface-variant text-on-surface-variant flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                    lock
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-on-surface">Applications closed</p>
                    <p className="font-body text-body-sm mt-xs">
                      This job posting is closed and is no longer accepting applications.
                    </p>
                  </div>
                </div>
              ) : authLoading ? (
                <p className="font-body text-body-md text-on-surface-variant" role="status">
                  Checking account status…
                </p>
              ) : !isAuthenticated || !user ? (
                <div className="flex flex-col gap-md">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Interested in this role?
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Sign in with your Worker account to apply directly and track your application
                    status.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: location.pathname }}
                    className="w-full min-h-[44px] inline-flex items-center justify-center px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                  >
                    Login to Apply
                  </Link>
                  <p className="font-body text-body-sm text-on-surface-variant text-center">
                    New to Karmi Mitra?{' '}
                    <Link to="/register" className="text-primary font-label hover:underline">
                      Create a Worker account
                    </Link>
                  </p>
                </div>
              ) : user.role === 'EMPLOYER' ? (
                <div className="flex flex-col gap-md">
                  <div className="p-md rounded bg-primary-container text-on-primary-container flex items-start gap-sm">
                    <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                      business_center
                    </span>
                    <div>
                      <p className="font-label text-label-lg">Employer view</p>
                      <p className="font-body text-body-sm mt-xs">
                        You are viewing this listing as an employer. Only Worker accounts can submit
                        applications.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-md">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Apply for this job
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Signed in as <strong className="text-on-surface">{user.username}</strong>. Your
                    worker profile will be shared with{' '}
                    {jobState.job.employer.company_name ?? 'the employer'}.
                  </p>

                  {applyState.status === 'submitted' ? (
                    <div
                      role="status"
                      className="p-md rounded bg-success-container text-on-success-container border border-success/20 flex flex-col gap-sm"
                    >
                      <div className="flex items-center gap-sm">
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="font-label text-label-lg">Application submitted</span>
                      </div>
                      <p className="font-body text-body-sm">
                        Your application has been sent. You can track its status anytime.
                      </p>
                      <Link to="/worker/applications" className="font-label text-label-md underline self-start">
                        Go to My Applications
                      </Link>
                    </div>
                  ) : applyState.status === 'already_applied' ? (
                    <div
                      role="alert"
                      className="p-md rounded bg-warning-container text-on-warning-container border border-warning/20 flex flex-col gap-sm"
                    >
                      <div className="flex items-center gap-sm">
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          info
                        </span>
                        <span className="font-label text-label-lg">Already applied</span>
                      </div>
                      <p className="font-body text-body-sm">{applyState.message}</p>
                      <Link to="/worker/applications" className="font-label text-label-md underline self-start">
                        View My Applications
                      </Link>
                    </div>
                  ) : (
                    <>
                      {applyState.status === 'error' && (
                        <div
                          role="alert"
                          className="p-md rounded bg-error-container text-on-error-container border border-error/20 flex items-center gap-sm"
                        >
                          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                            error
                          </span>
                          <span className="font-body text-body-sm">{applyState.message}</span>
                        </div>
                      )}

                      <form onSubmit={handleApply} className="flex flex-col gap-md">
                        <label className="flex flex-col gap-xs">
                          <span className="font-label text-label-md text-on-surface">
                            Application message (optional)
                          </span>
                          <textarea
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Mention your relevant experience, availability, or neighborhood..."
                            className="w-full px-md py-sm rounded border border-border bg-surface text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                          />
                        </label>
                        <button
                          type="submit"
                          disabled={applyState.status === 'submitting'}
                          className="w-full min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer"
                        >
                          {applyState.status === 'submitting' ? 'Submitting...' : 'Apply Now'}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </PublicLayout>
  );
}
