import { Link } from 'react-router-dom';
import { roleLandingPath } from '../api/auth';
import { useAuth } from '../auth/useAuth';

export function Forbidden() {
  const { user } = useAuth();
  const dashboardPath = user ? roleLandingPath(user.role) : '/login';

  return (
    <div className="min-h-screen flex flex-col justify-between p-md md:p-lg bg-background text-on-background">
      <header className="max-w-5xl w-full mx-auto pt-md flex items-center justify-between">
        <Link to="/" className="flex items-center gap-sm">
          <img
            src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
            alt="Karmi Mitra logo"
            className="w-9 h-9 rounded-full object-cover border border-border"
          />
          <span className="font-headline text-title-lg text-primary">Karmi Mitra</span>
        </Link>
      </header>

      <main className="max-w-lg w-full mx-auto my-xl bg-surface border border-border rounded-lg p-2xl text-center flex flex-col items-center gap-md">
        <div className="w-20 h-20 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
            lock
          </span>
        </div>
        <span className="font-label text-label-md text-on-surface-variant">Error 403</span>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Access denied
        </h1>
        <p className="font-body text-body-md text-on-surface-variant max-w-sm">
          Your current account does not have permission to view this page. For example, employer job
          management pages are only available to Employer accounts.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-md pt-sm">
          <Link
            to={dashboardPath}
            className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
          >
            Return to Dashboard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-surface border border-border text-on-surface hover:bg-surface-variant font-label text-label-lg"
          >
            Return to Home
          </Link>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center pb-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Karmi Mitra · The right work. The right people. A better future.
        </p>
      </footer>
    </div>
  );
}
