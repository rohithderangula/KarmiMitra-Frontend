import { PublicLayout } from '../layouts/PublicLayout';
import { Link } from 'react-router-dom';
import { FeaturedJob, LatestJobs } from '../components/HomeJobs';
import { useOpenJobs } from '../hooks/useOpenJobs';

export function Home() {
  const result = useOpenJobs();
  return (
    <PublicLayout>

    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-md md:px-lg py-2xl md:py-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-lg">
            <p className="font-label text-label-md bg-secondary-container text-on-secondary-container self-start px-md py-xs rounded-full">
              The right work. The right people. A better future.
            </p>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Find the right work. Build your future.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Karmi Mitra connects dependable workers with verified employers across India. Browse clear job listings, apply directly in minutes, and track every application in one calm place.
            </p>
            <div className="flex flex-wrap items-center gap-md pt-xs">
              <Link to="/jobs" className="inline-flex items-center justify-center gap-sm min-h-[48px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change">
                <span className="font-label text-label-lg">Find Jobs</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center min-h-[48px] px-lg py-sm rounded bg-surface text-on-surface border border-border hover:bg-surface-variant transition-colors duration-state-change">
                <span className="font-label text-label-lg">I&#39;m an Employer</span>
              </Link>
            </div>
          </div>

          {/* Calm Bento Summary Visual */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-md">
            <FeaturedJob result={result} />
            <div className="bg-secondary-container border border-border rounded-md p-lg flex flex-col gap-xs">
              <span className="material-symbols-outlined text-[24px] text-on-secondary-container" aria-hidden="true">engineering</span>
              <p className="font-title text-title-md text-on-secondary-container">For Workers</p>
              <p className="font-body text-body-sm text-on-secondary-container">Filter by city, category, and work type.</p>
            </div>
            <div className="bg-primary-container border border-border rounded-md p-lg flex flex-col gap-xs">
              <span className="material-symbols-outlined text-[24px] text-on-primary-container" aria-hidden="true">business_center</span>
              <p className="font-title text-title-md text-on-primary-container">For Employers</p>
              <p className="font-body text-body-sm text-on-primary-container">Post roles and review applicants easily.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Open Jobs */}
      <section className="max-w-7xl mx-auto px-md md:px-lg py-2xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-lg">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Latest open jobs</h2>
            <p className="font-body text-body-md text-on-surface-variant">Openings from employers across Indian cities.</p>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-xs font-label text-label-lg text-primary hover:underline">
            <span>Browse all jobs</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <LatestJobs result={result} />
      </section>

      {/* Popular Job Categories */}
      <section className="bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-md md:px-lg py-2xl">
          <h2 className="font-headline text-headline-md text-on-surface mb-xs">Popular job categories</h2>
          <p className="font-body text-body-md text-on-surface-variant mb-lg">Explore work across essential everyday industries.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-md">
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">construction</span>
              <span className="font-label text-label-lg text-on-surface">Construction</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">local_shipping</span>
              <span className="font-label text-label-lg text-on-surface">Driving</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">two_wheeler</span>
              <span className="font-label text-label-lg text-on-surface">Delivery</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">shield_person</span>
              <span className="font-label text-label-lg text-on-surface">Security</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">cleaning_services</span>
              <span className="font-label text-label-lg text-on-surface">Housekeeping</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">storefront</span>
              <span className="font-label text-label-lg text-on-surface">Retail</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">restaurant</span>
              <span className="font-label text-label-lg text-on-surface">Hospitality</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">precision_manufacturing</span>
              <span className="font-label text-label-lg text-on-surface">Manufacturing</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">desk</span>
              <span className="font-label text-label-lg text-on-surface">Office Support</span>
            </Link>
            <Link to="/jobs" className="p-md rounded-md border border-border bg-background hover:border-primary/40 flex items-center gap-sm transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">handyman</span>
              <span className="font-label text-label-lg text-on-surface">Skilled Trades</span>
            </Link>
          </div>
        </div>
      </section>

      {/* How Karmi Mitra Works */}
      <section className="max-w-7xl mx-auto px-md md:px-lg py-2xl">
        <h2 className="font-headline text-headline-md text-on-surface mb-xs">How Karmi Mitra works</h2>
        <p className="font-body text-body-md text-on-surface-variant mb-lg">Simple steps built for both workers and employers.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          <div className="bg-surface border border-border rounded-md p-lg flex flex-col gap-sm">
            <span className="w-10 h-10 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center font-headline text-title-md">1</span>
            <h3 className="font-title text-title-lg text-on-surface">Create an account</h3>
            <p className="font-body text-body-md text-on-surface-variant">Register as a Worker looking for employment or an Employer hiring for your team.</p>
          </div>
          <div className="bg-surface border border-border rounded-md p-lg flex flex-col gap-sm">
            <span className="w-10 h-10 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center font-headline text-title-md">2</span>
            <h3 className="font-title text-title-lg text-on-surface">Find or post a job</h3>
            <p className="font-body text-body-md text-on-surface-variant">Filter open roles by city, category, and employment type, or publish clear openings in minutes.</p>
          </div>
          <div className="bg-surface border border-border rounded-md p-lg flex flex-col gap-sm">
            <span className="w-10 h-10 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center font-headline text-title-md">3</span>
            <h3 className="font-title text-title-lg text-on-surface">Connect through applications</h3>
            <p className="font-body text-body-md text-on-surface-variant">Workers apply with an optional message and track status updates as employers accept or reject.</p>
          </div>
        </div>
      </section>

      {/* Separate Worker & Employer Benefit Sections */}
      <section className="max-w-7xl mx-auto px-md md:px-lg pb-2xl grid grid-cols-1 md:grid-cols-2 gap-lg">
        <div className="bg-surface border border-border rounded-lg p-xl flex flex-col justify-between gap-lg">
          <div className="flex flex-col gap-md">
            <span className="inline-flex items-center self-start px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">For Workers</span>
            <h2 className="font-headline text-headline-md text-on-surface">Clear work opportunities near you</h2>
            <ul className="flex flex-col gap-sm font-body text-body-md text-on-surface-variant">
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-success shrink-0" aria-hidden="true">check_circle</span>Filter jobs by your city, trade category, and preferred schedule.</li>
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-success shrink-0" aria-hidden="true">check_circle</span>Apply directly with an optional short note—no complicated forms.</li>
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-success shrink-0" aria-hidden="true">check_circle</span>See Pending, Accepted, or Rejected updates in My Applications.</li>
            </ul>
          </div>
          <Link to="/register" className="inline-flex items-center justify-center self-start min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg">Register as a Worker</Link>
        </div>

        <div className="bg-surface border border-border rounded-lg p-xl flex flex-col justify-between gap-lg">
          <div className="flex flex-col gap-md">
            <span className="inline-flex items-center self-start px-md py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">For Employers</span>
            <h2 className="font-headline text-headline-md text-on-surface">Reliable hiring without clutter</h2>
            <ul className="flex flex-col gap-sm font-body text-body-md text-on-surface-variant">
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">check_circle</span>Publish Full Time, Part Time, Contract, or Daily Wage openings.</li>
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">check_circle</span>Edit job details anytime or close positions once filled.</li>
              <li className="flex items-start gap-sm"><span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">check_circle</span>Review applicant messages and accept or reject with one click.</li>
            </ul>
          </div>
          <Link to="/register" className="inline-flex items-center justify-center self-start min-h-[44px] px-lg py-sm rounded bg-surface text-on-surface border border-border hover:bg-surface-variant font-label text-label-lg">Register as an Employer</Link>
        </div>
      </section>

      {/* Trust-focused Closing CTA */}
      <section className="bg-primary text-on-primary">
        <div className="max-w-7xl mx-auto px-md md:px-lg py-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div className="flex flex-col gap-xs max-w-xl">
            <h2 className="font-headline text-headline-md text-on-primary">Ready to get started?</h2>
            <p className="font-body text-body-md text-primary-container">Join Karmi Mitra today to find dependable work or hire trusted people for your business.</p>
          </div>
          <div className="flex flex-wrap items-center gap-md">
            <Link to="/jobs" className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-surface text-primary hover:bg-surface-variant font-label text-label-lg">Browse Open Jobs</Link>
            <Link to="/register" className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded border border-on-primary/40 text-on-primary hover:bg-primary-hover font-label text-label-lg">Create Account</Link>
          </div>
        </div>
      </section>
    </main>

    </PublicLayout>
  );
}
