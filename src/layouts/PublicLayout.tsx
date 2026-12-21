import { useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

export function PublicLayout({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isJobs = pathname.startsWith('/jobs');

  const desktopLinkClass = (active: boolean) =>
    active
      ? 'font-label text-label-lg text-primary'
      : 'font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change';

  const mobileLinkClass = (active: boolean) =>
    active
      ? 'min-h-[44px] px-md flex items-center rounded bg-primary-container text-on-primary-container font-label text-label-lg'
      : 'min-h-[44px] px-md flex items-center rounded text-on-surface hover:bg-surface-variant font-label text-label-lg';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Public Navigation */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-md md:px-lg h-16 flex items-center justify-between gap-md">
          <Link
            to="/"
            className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <img
              src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
              alt="Karmi Mitra logo"
              className="w-9 h-9 rounded-full object-cover border border-border"
            />
            <span className="font-headline text-title-lg text-primary">Karmi Mitra</span>
          </Link>

          <nav className="hidden md:flex items-center gap-lg" aria-label="Main navigation">
            <Link to="/" className={desktopLinkClass(isHome)}>
              Home
            </Link>
            <Link to="/jobs" className={desktopLinkClass(isJobs)}>
              Find Jobs
            </Link>
            <Link
              to="/login"
              className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center min-h-[40px] px-md py-xs rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Register</span>
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => drawer.current?.showModal()}
            aria-label="Open menu"
            className="md:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded text-on-surface hover:bg-surface-variant"
          >
            <span className="material-symbols-outlined text-[24px]">menu</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawer}
        aria-label="Mobile menu"
        className="p-0 m-0 ml-auto h-full max-h-screen w-72 bg-surface border-l border-border backdrop:bg-on-surface/40"
      >
        <div className="p-lg flex flex-col gap-lg min-h-screen">
          <div className="flex items-center justify-between">
            <span className="font-headline text-title-lg text-primary">Menu</span>
            <button
              type="button"
              onClick={() => drawer.current?.close()}
              aria-label="Close menu"
              className="w-[44px] h-[44px] inline-flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
          <nav
            onClick={() => drawer.current?.close()}
            className="flex flex-col gap-sm"
            aria-label="Mobile navigation"
          >
            <Link to="/" className={mobileLinkClass(isHome)}>
              Home
            </Link>
            <Link to="/jobs" className={mobileLinkClass(isJobs)}>
              Find Jobs
            </Link>
            <Link
              to="/login"
              className="min-h-[44px] px-md flex items-center rounded text-on-surface hover:bg-surface-variant font-label text-label-lg"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="min-h-[44px] px-md flex items-center justify-center rounded bg-primary text-on-primary font-label text-label-lg mt-sm"
            >
              Register
            </Link>
          </nav>
        </div>
      </dialog>

      {children}

      {/* Footer */}
      <footer className="bg-surface border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-md md:px-lg py-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <img
              src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
              alt="Karmi Mitra logo"
              className="w-8 h-8 rounded-full object-cover border border-border"
            />
            <div>
              <p className="font-title text-title-md text-on-surface">Karmi Mitra</p>
              <p className="font-body text-body-sm text-on-surface-variant">
                The right work. The right people. A better future.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-lg font-label text-label-md text-on-surface-variant">
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
            <Link to="/jobs" className="hover:text-primary">
              Find Jobs
            </Link>
            <Link to="/login" className="hover:text-primary">
              Login
            </Link>
            <Link to="/register" className="hover:text-primary">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
