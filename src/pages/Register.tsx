import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';

type RoleTab = 'worker' | 'employer';

export function Register() {
  const { registerWorker, registerEmployer } = useAuth();
  const [role, setRole] = useState<RoleTab>('worker');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdRoleLabel, setCreatedRoleLabel] = useState<'Worker' | 'Employer' | null>(null);

  // Worker fields
  const [wUsername, setWUsername] = useState('');
  const [wFullName, setWFullName] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wCity, setWCity] = useState('');
  const [wPassword, setWPassword] = useState('');
  const [wConfirmPassword, setWConfirmPassword] = useState('');

  // Employer fields
  const [eUsername, setEUsername] = useState('');
  const [eCompanyName, setECompanyName] = useState('');
  const [eContactPerson, setEContactPerson] = useState('');
  const [eEmail, setEEmail] = useState('');
  const [eCity, setECity] = useState('');
  const [ePassword, setEPassword] = useState('');
  const [eConfirmPassword, setEConfirmPassword] = useState('');

  function selectRole(next: RoleTab) {
    setRole(next);
    setFormError(null);
    setCreatedRoleLabel(null);
  }

  async function handleWorkerSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    if (
      !wUsername.trim() ||
      !wFullName.trim() ||
      !wEmail.trim() ||
      !wCity.trim() ||
      !wPassword.trim() ||
      !wConfirmPassword.trim()
    ) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (wPassword !== wConfirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      await registerWorker({
        username: wUsername.trim(),
        full_name: wFullName.trim(),
        email: wEmail.trim(),
        city: wCity.trim(),
        password: wPassword,
      });
      setCreatedRoleLabel('Worker');
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to create account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEmployerSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    if (
      !eUsername.trim() ||
      !eCompanyName.trim() ||
      !eContactPerson.trim() ||
      !eEmail.trim() ||
      !eCity.trim() ||
      !ePassword.trim() ||
      !eConfirmPassword.trim()
    ) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (ePassword !== eConfirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      await registerEmployer({
        username: eUsername.trim(),
        company_name: eCompanyName.trim(),
        contact_person: eContactPerson.trim(),
        email: eEmail.trim(),
        city: eCity.trim(),
        password: ePassword,
      });
      setCreatedRoleLabel('Employer');
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to create account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between p-md md:p-lg bg-background text-on-background">
      <header className="max-w-2xl w-full mx-auto pt-md flex items-center justify-between">
        <Link to="/" className="flex items-center gap-sm">
          <img
            src="/assets/karmi_mitra_logo_circle_a9825d.png/screen.png"
            alt="Karmi Mitra logo"
            className="w-9 h-9 rounded-full object-cover border border-border"
          />
          <span className="font-headline text-title-lg text-primary">Karmi Mitra</span>
        </Link>
        <Link to="/login" className="font-label text-label-md text-primary hover:underline">
          Already registered? Login
        </Link>
      </header>

      <main className="max-w-2xl w-full mx-auto my-xl">
        <div className="bg-surface border border-border rounded-lg p-xl flex flex-col gap-lg">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Join Karmi Mitra
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">
              Choose how you want to use Karmi Mitra.
            </p>
          </div>

          {/* Step 1: Role Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md" role="radiogroup" aria-label="Account role">
            <button
              type="button"
              role="radio"
              aria-checked={role === 'worker'}
              onClick={() => selectRole('worker')}
              className={
                role === 'worker'
                  ? 'text-left p-lg rounded-md border-2 border-primary bg-primary-container/40 flex flex-col gap-xs cursor-pointer'
                  : 'text-left p-lg rounded-md border border-border bg-surface hover:border-primary/40 flex flex-col gap-xs cursor-pointer'
              }
            >
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">
                engineering
              </span>
              <span className="font-title text-title-md text-on-surface">I&#39;m looking for work</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Worker account — browse &amp; apply for jobs
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'employer'}
              onClick={() => selectRole('employer')}
              className={
                role === 'employer'
                  ? 'text-left p-lg rounded-md border-2 border-primary bg-primary-container/40 flex flex-col gap-xs cursor-pointer'
                  : 'text-left p-lg rounded-md border border-border bg-surface hover:border-primary/40 flex flex-col gap-xs cursor-pointer'
              }
            >
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">
                business_center
              </span>
              <span className="font-title text-title-md text-on-surface">I&#39;m hiring workers</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Employer account — post jobs &amp; review applicants
              </span>
            </button>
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

          {createdRoleLabel ? (
            <div
              role="status"
              className="p-lg rounded-md bg-success-container text-on-success-container border border-success/20 flex flex-col gap-md"
            >
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  check_circle
                </span>
                <h2 className="font-title text-title-lg">{createdRoleLabel} account created</h2>
              </div>
              <p className="font-body text-body-md">
                Your account is ready. Sign in now to get started on Karmi Mitra.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center self-start min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
              >
                Go to Login
              </Link>
            </div>
          ) : role === 'worker' ? (
            <form onSubmit={handleWorkerSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-md" noValidate>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Username</span>
                <input
                  type="text"
                  required
                  value={wUsername}
                  onChange={(e) => setWUsername(e.target.value)}
                  placeholder="e.g., ramesh_k"
                  autoComplete="username"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  value={wFullName}
                  onChange={(e) => setWFullName(e.target.value)}
                  placeholder="e.g., Ramesh Kumar"
                  autoComplete="name"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Email</span>
                <input
                  type="email"
                  required
                  value={wEmail}
                  onChange={(e) => setWEmail(e.target.value)}
                  placeholder="ramesh@example.com"
                  autoComplete="email"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">City</span>
                <input
                  type="text"
                  required
                  value={wCity}
                  onChange={(e) => setWCity(e.target.value)}
                  placeholder="e.g., Hyderabad"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <input
                  type="password"
                  required
                  value={wPassword}
                  onChange={(e) => setWPassword(e.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Confirm password</span>
                <input
                  type="password"
                  required
                  value={wConfirmPassword}
                  onChange={(e) => setWConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="sm:col-span-2 pt-xs">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer transition-colors duration-state-change"
                >
                  {isSubmitting ? 'Creating Worker Account...' : 'Create Worker Account'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleEmployerSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-md" noValidate>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Username</span>
                <input
                  type="text"
                  required
                  value={eUsername}
                  onChange={(e) => setEUsername(e.target.value)}
                  placeholder="e.g., deccan_fresh"
                  autoComplete="username"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Company name</span>
                <input
                  type="text"
                  required
                  value={eCompanyName}
                  onChange={(e) => setECompanyName(e.target.value)}
                  placeholder="e.g., Deccan Fresh Logistics"
                  autoComplete="organization"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Contact person</span>
                <input
                  type="text"
                  required
                  value={eContactPerson}
                  onChange={(e) => setEContactPerson(e.target.value)}
                  placeholder="e.g., Anita Deshmukh"
                  autoComplete="name"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Email</span>
                <input
                  type="email"
                  required
                  value={eEmail}
                  onChange={(e) => setEEmail(e.target.value)}
                  placeholder="hiring@deccanfresh.in"
                  autoComplete="email"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">City</span>
                <input
                  type="text"
                  required
                  value={eCity}
                  onChange={(e) => setECity(e.target.value)}
                  placeholder="e.g., Hyderabad"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <input
                  type="password"
                  required
                  value={ePassword}
                  onChange={(e) => setEPassword(e.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Confirm password</span>
                <input
                  type="password"
                  required
                  value={eConfirmPassword}
                  onChange={(e) => setEConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="sm:col-span-2 pt-xs">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer transition-colors duration-state-change"
                >
                  {isSubmitting ? 'Creating Employer Account...' : 'Create Employer Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="max-w-2xl w-full mx-auto text-center pb-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Karmi Mitra · The right work. The right people. A better future.
        </p>
      </footer>
    </div>
  );
}
