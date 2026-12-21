import { Link } from 'react-router-dom';
import type { JobResult } from '../hooks/useOpenJobs';
import type { Job } from '../types/job';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
function salary(job: Job) {
  const values = [job.salary_min, job.salary_max].filter(value => value !== null);
  return values.length ? [...new Set(values.map(value => currency.format(Number(value))))].join(' – ') : 'Salary not listed';
}

function JobsStatus({ result }: { result: JobResult }) {
  return <p className="font-body text-body-md text-on-surface-variant" role={result.status === 'error' ? 'alert' : 'status'}>
    {result.status === 'loading' ? 'Loading open jobs…' : result.status === 'error' ? 'Could not load jobs. Please try again later.' : 'No open jobs right now.'}
  </p>;
}

export function FeaturedJob({ result }: { result: JobResult }) {
  const job = result.status === 'ready' ? result.jobs[0] : undefined;
  return <div className="bg-background border border-border rounded-md p-lg flex flex-col gap-sm sm:col-span-2">
    <div className="flex items-center justify-between">
      <span className="font-label text-label-md text-on-surface-variant">Direct Hiring</span>
      {job && <span className="inline-flex items-center px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">Open</span>}
    </div>
    {job ? <>
      <Link to={`/jobs/${job.id}`} className="font-title text-title-lg text-on-surface hover:underline">{job.title}</Link>
      <p className="font-body text-body-sm text-on-surface-variant">{[job.employer.company_name, job.city].filter(Boolean).join(' · ')}</p>
      <p className="font-body text-body-md tabular-nums">{salary(job)}</p>
    </> : <JobsStatus result={result} />}
  </div>;
}

function JobCard({ job }: { job: Job }) {
  return <article className="bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-md h-full min-w-0">
    <div className="flex flex-col gap-sm">
      <header className="flex flex-wrap items-start justify-between gap-sm">
        <div><h3 className="font-title text-title-lg break-words">{job.title}</h3>
        <p className="font-body text-body-sm text-on-surface-variant">{job.employer.company_name}</p></div>
        <span className="px-sm py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm capitalize">{job.employment_type.replaceAll('_', ' ')}</span>
      </header>
      <div className="flex flex-wrap items-center gap-md text-on-surface-variant">
        <span className="inline-flex items-center gap-xs text-body-sm"><span className="material-symbols-outlined text-[16px]" aria-hidden="true">location_on</span>{job.city}</span>
        <span className="text-body-sm tabular-nums text-on-surface">{salary(job)}</span>
      </div>
      <p className="font-body text-body-md text-on-surface-variant line-clamp-3">{job.description}</p>
    </div>
    <footer className="pt-sm border-t border-border flex flex-wrap gap-sm items-center justify-between">
      <span className="text-body-sm text-on-surface-variant">{job.category}</span>
      <Link to={`/jobs/${job.id}`} className="inline-flex items-center justify-center min-h-[40px] px-md py-xs rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg">View Details</Link>
    </footer>
  </article>;
}

export function LatestJobs({ result }: { result: JobResult }) {
  if (result.status !== 'ready' || !result.jobs.length) return <JobsStatus result={result} />;
  return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md items-stretch">
    {result.jobs.map(job => <JobCard key={job.id} job={job} />)}
  </div>;
}
