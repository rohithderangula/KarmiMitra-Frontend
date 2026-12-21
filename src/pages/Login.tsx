import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { roleLandingPath, safeReturnPath } from '../api/auth';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = safeReturnPath((location.state as { from?: unknown } | null)?.from);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedUsername = username.trim();
    const hasPassword = password.trim().length > 0;
    setUsernameError(!trimmedUsername);
    setPasswordError(!hasPassword);
    if (!trimmedUsername || !hasPassword) return;

    setFormError(null);
    setIsSubmitting(true);
    try {
      const user = await login(trimmedUsername, password);
      navigate(from ?? roleLandingPath(user.role), { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in right now. Please check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between p-md md:p-lg bg-background text-on-background">
      <header className="max-w-md w-full mx-auto pt-md flex items-center justify-between">
        <Link to="/" className="flex items-center gap-sm">
          <img
            src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
            alt="Karmi Mitra logo"
            className="w-9 h-9 rounded-full object-cover border border-border"
          />
          <span className="font-headline text-title-lg text-primary">Karmi Mitra</span>
        </Link>
        <Link to="/" className="font-label text-label-md text-on-surface-variant hover:text-primary">
          Back to Home
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-xl">
        <div className="bg-surface border border-border rounded-lg p-xl flex flex-col gap-lg">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Welcome back
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">
              Sign in to your Karmi Mitra account.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-sm p-md rounded bg-error-container text-on-error-container border border-error/20"
            >
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                error
              </span>
              <span className="font-body text-body-md">{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-md" noValidate>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Username</span>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (usernameError) setUsernameError(false);
                }}
                placeholder="Enter your username"
                autoComplete="username"
                className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              />
              {usernameError && (
                <span role="alert" className="font-body text-body-sm text-error">
                  Username is required.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative flex items-center">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full min-h-[44px] pl-md pr-2xl py-sm rounded border border-border bg-surface text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Show or hide password"
                  className="absolute right-xs w-10 h-10 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {passwordError && (
                <span role="alert" className="font-body text-body-sm text-error">
                  Password is required.
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg mt-xs cursor-pointer flex items-center justify-center gap-sm transition-colors duration-state-change"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
            </button>
          </form>

          <div className="pt-md border-t border-border flex flex-col gap-sm text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              Don&#39;t have an account?{' '}
              <Link to="/register" className="font-label text-primary hover:underline">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center pb-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Karmi Mitra · The right work. The right people. A better future.
        </p>
      </footer>
    </div>
  );
}
