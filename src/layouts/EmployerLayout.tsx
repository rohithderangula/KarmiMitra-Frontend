import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export function EmployerLayout({
  companyName,
  contactName,
  children,
}: {
  companyName?: string;
  contactName?: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayCompany = companyName?.trim() || 'Employer Workspace';
  const displayContact = contactName?.trim() || user?.username || 'Employer';

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarLinkClass = (active: boolean) =>
    active
      ? 'min-h-[44px] px-md rounded bg-primary-container text-on-primary-container flex items-center gap-sm font-label text-label-lg'
      : 'min-h-[44px] px-md rounded text-on-surface-variant hover:bg-surface-variant hover:text-on-surface flex items-center gap-sm font-label text-label-lg';

  const mobileLinkClass = (active: boolean) =>
    active
      ? 'flex flex-col items-center justify-center gap-0.5 text-primary'
      : 'flex flex-col items-center justify-center gap-0.5 text-on-surface-variant';

  const isJobsActive =
    pathname === '/employer/jobs' || /^\/employer\/jobs\/\d+\/edit$/.test(pathname);

  return (
    <div className="min-h-screen flex bg-background pb-20 lg:pb-0">
      {/* Employer Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-surface border-r border-border flex-col justify-between min-h-screen sticky top-0">
        <div className="p-lg flex flex-col gap-xl">
          <Link to="/" className="flex items-center gap-sm">
            <img
              src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
              alt="Karmi Mitra logo"
              className="w-9 h-9 rounded-full object-cover border border-border"
            />
            <span className="font-headline text-title-lg text-primary">Karmi Mitra</span>
          </Link>
          <nav className="flex flex-col gap-xs" aria-label="Employer navigation">
            <Link
              to="/employer/dashboard"
              className={sidebarLinkClass(pathname === '/employer/dashboard')}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                dashboard
              </span>
              <span>Dashboard</span>
            </Link>
            <Link to="/employer/jobs" className={sidebarLinkClass(isJobsActive)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                work
              </span>
              <span>My Jobs</span>
            </Link>
            <Link
              to="/employer/jobs/new"
              className={sidebarLinkClass(pathname === '/employer/jobs/new')}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_circle
              </span>
              <span>Post a Job</span>
            </Link>
            <Link
              to="/employer/applications"
              className={sidebarLinkClass(pathname === '/employer/applications')}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                group
              </span>
              <span>Applications</span>
            </Link>
            <Link
              to="/employer/profile"
              className={sidebarLinkClass(pathname === '/employer/profile')}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                business
              </span>
              <span>My Profile</span>
            </Link>
          </nav>
        </div>
        <div className="p-lg border-t border-border">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full min-h-[44px] px-md rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container flex items-center gap-sm font-label text-label-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              logout
            </span>
            <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-surface border-b border-border h-16 px-md md:px-xl flex items-center justify-between gap-md">
          <Link to="/" className="flex items-center gap-sm lg:hidden">
            <img
              src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
              alt="Karmi Mitra logo"
              className="w-8 h-8 rounded-full object-cover border border-border"
            />
            <span className="font-headline text-title-md text-primary">Karmi Mitra</span>
          </Link>
          <div className="hidden lg:block">
            <span className="font-label text-label-md text-on-surface-variant">
              {displayCompany}
            </span>
          </div>
          <div className="flex items-center gap-sm">
            <span className="inline-flex items-center px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              Employer
            </span>
            <span className="font-label text-label-lg text-on-surface">{displayContact}</span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label="Logout"
              className="lg:hidden inline-flex items-center justify-center w-[40px] h-[40px] rounded text-on-surface-variant hover:bg-surface-variant"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </header>

        {children}
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border grid grid-cols-5 h-16"
        aria-label="Mobile employer navigation"
      >
        <Link
          to="/employer/dashboard"
          className={mobileLinkClass(pathname === '/employer/dashboard')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            dashboard
          </span>
          <span className="font-label text-label-sm">Home</span>
        </Link>
        <Link to="/employer/jobs" className={mobileLinkClass(isJobsActive)}>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            work
          </span>
          <span className="font-label text-label-sm">My Jobs</span>
        </Link>
        <Link
          to="/employer/jobs/new"
          className={mobileLinkClass(pathname === '/employer/jobs/new')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add_circle
          </span>
          <span className="font-label text-label-sm">Post</span>
        </Link>
        <Link
          to="/employer/applications"
          className={mobileLinkClass(pathname === '/employer/applications')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            group
          </span>
          <span className="font-label text-label-sm">Applicants</span>
        </Link>
        <Link
          to="/employer/profile"
          className={mobileLinkClass(pathname === '/employer/profile')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            business
          </span>
          <span className="font-label text-label-sm">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
