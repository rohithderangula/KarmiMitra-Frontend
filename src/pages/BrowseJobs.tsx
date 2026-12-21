import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listOpenJobs } from '../api/jobs';
import { PublicLayout } from '../layouts/PublicLayout';
import type { Job } from '../types/job';
import { employmentBadgeClass, formatEmploymentType, formatSalary } from '../utils/jobFormat';

const CITIES = ['Hyderabad', 'Bengaluru', 'Chennai', 'Vijayawada', 'Visakhapatnam', 'Pune'];
const CATEGORIES = [
  'Delivery',
  'Skilled Trades',
  'Security',
  'Hospitality',
  'Construction',
  'Retail',
  'Driving',
  'Housekeeping',
  'Manufacturing',
  'Office Support',
];
const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'DAILY_WAGE', label: 'Daily Wage' },
];

export function filterJobsBySearch(jobs: Job[], query: string): Job[] {
  const q = query.trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter((job) =>
    [job.title, job.description, job.city, job.category, job.employer.company_name ?? '']
      .join(' ')
      .toLowerCase()
      .includes(q),
  );
}

export function BrowseJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterDrawer = useRef<HTMLDialogElement>(null);

  const city = searchParams.get('city') ?? '';
  const category = searchParams.get('category') ?? '';
  const employmentType = searchParams.get('employment_type') ?? '';
  const query = searchParams.get('q') ?? '';

  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMessage('');

    listOpenJobs(controller.signal, {
      city: city || undefined,
      category: category || undefined,
      employment_type: employmentType || undefined,
    }).then(
      (data) => {
        if (controller.signal.aborted) return;
        setJobs(data);
        setStatus('ready');
      },
      (err) => {
        if (controller.signal.aborted) return;
        setStatus('error');
        setErrorMessage(
          err instanceof Error ? err.message : 'Could not load open jobs. Please try again.',
        );
      },
    );

    return () => controller.abort();
  }, [city, category, employmentType, reloadKey]);

  const filteredJobs = useMemo(() => filterJobsBySearch(jobs, query), [jobs, query]);

  const cityOptions = useMemo(() => {
    const set = new Set(CITIES);
    if (city) set.add(city);
    for (const j of jobs) {
      if (j.city) set.add(j.city);
    }
    return [...set];
  }, [city, jobs]);

  function updateFilter(key: 'city' | 'category' | 'employment_type' | 'q', value: string) {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  const hasActiveFilters = Boolean(city || category || employmentType || query.trim());

  const renderFilterControls = (idPrefix: string) => (
    <div className="flex flex-col gap-md">
      <label className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Search</span>
        <input
          id={`${idPrefix}-search`}
          type="search"
          value={query}
          onChange={(e) => updateFilter('q', e.target.value)}
          placeholder="Title, company, or keyword"
          className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </label>

      <label className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">City</span>
        <select
          id={`${idPrefix}-city`}
          value={city}
          onChange={(e) => updateFilter('city', e.target.value)}
          className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md"
        >
          <option value="">All cities</option>
          {cityOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Category</span>
        <select
          id={`${idPrefix}-category`}
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-xs">
        <span className="font-label text-label-md text-on-surface">Employment type</span>
        <select
          id={`${idPrefix}-type`}
          value={employmentType}
          onChange={(e) => updateFilter('employment_type', e.target.value)}
          className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md"
        >
          <option value="">All types</option>
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  return (
    <PublicLayout>
      <main className="flex-1 max-w-7xl w-full mx-auto px-md md:px-lg py-xl">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Find your next opportunity
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs tabular-nums">
              {status === 'loading'
                ? 'Loading open jobs…'
                : status === 'error'
                  ? 'Unable to load open jobs'
                  : `Showing ${filteredJobs.length} open ${filteredJobs.length === 1 ? 'job' : 'jobs'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => filterDrawer.current?.showModal()}
            className="lg:hidden inline-flex items-center justify-center gap-sm min-h-[44px] px-md py-sm rounded bg-surface border border-border text-on-surface font-label text-label-lg self-start"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span>Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-surface border border-border rounded-md p-lg sticky top-24">
            <div className="flex items-center justify-between mb-md">
              <h2 className="font-title text-title-md text-on-surface">Filter jobs</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-label text-label-md text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
            {renderFilterControls('filter')}
          </aside>

          {/* Job Cards Grid */}
          <section className="lg:col-span-9 flex flex-col gap-md">
            {status === 'loading' && (
              <div
                role="status"
                className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
              >
                Loading open jobs…
              </div>
            )}

            {status === 'error' && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
              >
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                    error
                  </span>
                  <span className="font-body text-body-md">{errorMessage}</span>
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

            {status === 'ready' && filteredJobs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md items-stretch">
                {filteredJobs.map((job) => (
                  <article
                    key={job.id}
                    className="bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-md h-full min-w-0"
                  >
                    <div className="flex flex-col gap-sm">
                      <header className="flex items-start justify-between gap-sm">
                        <div className="min-w-0">
                          <h2 className="font-title text-title-lg text-on-surface break-words">
                            {job.title}
                          </h2>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {job.employer.company_name ?? 'Verified Employer'}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center px-sm py-xs rounded-full font-label text-label-sm shrink-0 ${employmentBadgeClass(job.employment_type)}`}
                        >
                          {formatEmploymentType(job.employment_type)}
                        </span>
                      </header>
                      <div className="flex flex-wrap items-center gap-md text-on-surface-variant">
                        <span className="inline-flex items-center gap-xs font-body text-body-sm">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            location_on
                          </span>
                          {job.city}
                        </span>
                        <span className="font-body text-body-sm tabular-nums text-on-surface">
                          {formatSalary(job)}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
                        {job.description}
                      </p>
                    </div>
                    <footer className="pt-sm border-t border-border flex items-center justify-between gap-sm">
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {job.category}
                      </span>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="inline-flex items-center justify-center min-h-[40px] px-md py-xs rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                      >
                        View Details
                      </Link>
                    </footer>
                  </article>
                ))}
              </div>
            )}

            {status === 'ready' && filteredJobs.length === 0 && (
              <div className="bg-surface border border-border rounded-md p-2xl text-center flex flex-col items-center gap-md">
                <span
                  className="material-symbols-outlined text-[40px] text-on-surface-variant"
                  aria-hidden="true"
                >
                  search_off
                </span>
                <h2 className="font-title text-title-lg text-on-surface">No matching jobs found</h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  Try clearing one or more filters to see more open positions.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      <dialog
        ref={filterDrawer}
        aria-label="Filter jobs"
        className="p-0 m-0 ml-auto h-full max-h-screen w-80 bg-surface border-l border-border backdrop:bg-on-surface/40"
      >
        <div className="p-lg flex flex-col gap-lg min-h-screen">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">Filter jobs</h2>
            <button
              type="button"
              onClick={() => filterDrawer.current?.close()}
              aria-label="Close filters"
              className="w-[44px] h-[44px] inline-flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
          <div className="flex-1">{renderFilterControls('m-filter')}</div>
          <div className="flex items-center gap-sm pt-md border-t border-border">
            <button
              type="button"
              onClick={() => {
                clearFilters();
                filterDrawer.current?.close();
              }}
              className="flex-1 min-h-[44px] rounded border border-border text-on-surface font-label text-label-lg"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => filterDrawer.current?.close()}
              className="flex-1 min-h-[44px] rounded bg-primary text-on-primary font-label text-label-lg"
            >
              Show Results
            </button>
          </div>
        </div>
      </dialog>
    </PublicLayout>
  );
}
