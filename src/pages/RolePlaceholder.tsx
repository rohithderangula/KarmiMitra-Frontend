import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export function RolePlaceholder({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  return (
    <main className="max-w-3xl mx-auto p-lg my-xl bg-surface border border-border rounded-lg flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div>
          <span className="font-label text-label-sm text-on-surface-variant">
            Phase 6.3 Temporary Placeholder
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface hover:bg-surface-variant font-label text-label-lg cursor-pointer"
        >
          {isLoggingOut ? 'Signing out...' : 'Logout'}
        </button>
      </div>
      {user && (
        <p className="font-body text-body-md text-on-surface-variant">
          Signed in as <strong className="text-on-surface">{user.username}</strong> ({user.role}).
          This route is protected and will be implemented in a later phase.
        </p>
      )}
      <div>
        <Link to="/" className="font-label text-label-lg text-primary hover:underline">
          Return home
        </Link>
      </div>
    </main>
  );
}
