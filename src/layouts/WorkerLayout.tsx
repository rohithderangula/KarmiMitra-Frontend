import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export function WorkerLayout({
  displayName,
  children,
}: {
  displayName?: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const label = displayName?.trim() || user?.username || 'Worker';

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

  return (
    <div className="min-h-screen flex bg-background pb-20 lg:pb-0">
      {/* Worker Desktop Sidebar */}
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
          <nav className="flex flex-col gap-xs" aria-label="Worker navigation">
            <Link to="/worker/dashboard" className={sidebarLinkClass(pathname === '/worker/dashboard')}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                dashboard
              </span>
              <span>Dashboard</span>
            </Link>
            <Link to="/jobs" className={sidebarLinkClass(pathname.startsWith('/jobs'))}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                work
              </span>
              <span>Find Jobs</span>
            </Link>
            <Link
              to="/worker/applications"
              className={sidebarLinkClass(pathname === '/worker/applications')}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                assignment
              </span>
              <span>My Applications</span>
            </Link>
            <Link to="/worker/profile" className={sidebarLinkClass(pathname === '/worker/profile')}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                person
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
        {/* Top Bar */}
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
              Worker Workspace
            </span>
          </div>
          <div className="flex items-center gap-sm">
            <span className="inline-flex items-center px-sm py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
              Worker
            </span>
            <span className="font-label text-label-lg text-on-surface">{label}</span>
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
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border grid grid-cols-4 h-16"
        aria-label="Mobile worker navigation"
      >
        <Link to="/worker/dashboard" className={mobileLinkClass(pathname === '/worker/dashboard')}>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            dashboard
          </span>
          <span className="font-label text-label-sm">Dashboard</span>
        </Link>
        <Link to="/jobs" className={mobileLinkClass(pathname.startsWith('/jobs'))}>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            work
          </span>
          <span className="font-label text-label-sm">Find Jobs</span>
        </Link>
        <Link
          to="/worker/applications"
          className={mobileLinkClass(pathname === '/worker/applications')}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            assignment
          </span>
          <span className="font-label text-label-sm">Applications</span>
        </Link>
        <Link to="/worker/profile" className={mobileLinkClass(pathname === '/worker/profile')}>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            person
          </span>
          <span className="font-label text-label-sm">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
