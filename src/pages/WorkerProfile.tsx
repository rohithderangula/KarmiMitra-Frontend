import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { getWorkerProfile, updateWorkerProfile } from '../api/worker';
import { useAuth } from '../auth/useAuth';
import { WorkerLayout } from '../layouts/WorkerLayout';
import type { WorkerProfile as WorkerProfileData } from '../types/profile';
import { getInitials } from '../utils/workerFormat';

export function WorkerProfile() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<WorkerProfileData | null>(null);
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [nameError, setNameError] = useState(false);
  const [cityError, setCityError] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadStatus('loading');
    setLoadError('');

    getWorkerProfile(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setProfile(data);
        setFullName(data.full_name);
        setCity(data.city);
        setLoadStatus('ready');
      },
      (err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          void refreshUser();
        }
        setLoadStatus('error');
        setLoadError(err instanceof Error ? err.message : 'Unable to load worker profile.');
      },
    );

    return () => controller.abort();
  }, [reloadKey, refreshUser]);

  function enableEdit() {
    setSaveSuccess(false);
    setSaveError(null);
    setIsEditing(true);
  }

  function cancelEdit() {
    if (profile) {
      setFullName(profile.full_name);
      setCity(profile.city);
    }
    setNameError(false);
    setCityError(false);
    setSaveError(null);
    setIsEditing(false);
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = fullName.trim();
    const trimmedCity = city.trim();
    setNameError(!trimmedName);
    setCityError(!trimmedCity);
    if (!trimmedName || !trimmedCity) return;

    setSaveError(null);
    setSaveSuccess(false);
    setIsSaving(true);
    try {
      const updated = await updateWorkerProfile({ full_name: trimmedName, city: trimmedCity });
      setProfile(updated);
      setFullName(updated.full_name);
      setCity(updated.city);
      setIsEditing(false);
      setSaveSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          await refreshUser();
          setSaveError('Your session expired. Please sign in again.');
          return;
        }
        setSaveError(err.message);
      } else {
        setSaveError('Unable to save profile right now. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  }

  const displayName = profile?.full_name || user?.username || 'Worker';

  return (
    <WorkerLayout displayName={displayName}>
      <main className="flex-1 max-w-3xl w-full mx-auto px-md md:px-xl py-xl flex flex-col gap-lg">
        {loadStatus === 'loading' && (
          <div
            role="status"
            className="bg-surface border border-border rounded-md p-2xl text-center text-on-surface-variant font-body text-body-md"
          >
            Loading your profile…
          </div>
        )}

        {loadStatus === 'error' && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/20 rounded-md p-lg flex items-center justify-between gap-md"
          >
            <span className="font-body text-body-md">{loadError}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[40px] px-md py-xs rounded bg-surface text-on-surface border border-border font-label text-label-md shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loadStatus === 'ready' && profile && (
          <>
            {/* Profile Header */}
            <section className="bg-surface border border-border rounded-md p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div className="flex items-center gap-md">
                <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-headline-md shrink-0">
                  {getInitials(profile.full_name)}
                </div>
                <div>
                  <div className="flex items-center gap-sm">
                    <h1 className="font-headline text-headline-md text-on-surface">
                      {profile.full_name}
                    </h1>
                    <span className="inline-flex items-center px-sm py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                      Worker
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">{profile.email}</p>
                </div>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={enableEdit}
                  className="inline-flex items-center justify-center gap-xs min-h-[44px] px-md py-sm rounded bg-surface border border-border text-on-surface hover:bg-surface-variant font-label text-label-lg cursor-pointer self-start sm:self-center"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    edit
                  </span>
                  <span>Edit Profile</span>
                </button>
              )}
            </section>

            {/* Success Alert */}
            {saveSuccess && (
              <div
                role="status"
                className="flex items-center gap-sm p-md rounded bg-success-container text-on-success-container border border-success/20"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-md">Your profile has been updated.</span>
              </div>
            )}

            {/* Save Error Alert */}
            {saveError && (
              <div
                role="alert"
                className="flex items-center gap-sm p-md rounded bg-error-container text-on-error-container border border-error/20"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  error
                </span>
                <span className="font-body text-body-md">{saveError}</span>
              </div>
            )}

            {/* Profile Form */}
            <section className="bg-surface border border-border rounded-md p-xl">
              <h2 className="font-headline text-headline-md text-on-surface mb-lg">
                Personal information
              </h2>
              <form onSubmit={handleSave} className="flex flex-col gap-md" noValidate>
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Full name</span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (nameError) setNameError(false);
                    }}
                    disabled={!isEditing || isSaving}
                    required
                    className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface disabled:bg-surface-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  {nameError && (
                    <span role="alert" className="font-body text-body-sm text-error">
                      Full name cannot be empty.
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">City</span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (cityError) setCityError(false);
                    }}
                    disabled={!isEditing || isSaving}
                    required
                    className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface disabled:bg-surface-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  {cityError && (
                    <span role="alert" className="font-body text-body-sm text-error">
                      City cannot be empty.
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Email (read-only)
                  </span>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface-variant text-on-surface-variant font-body text-body-md"
                  />
                </label>

                {isEditing && (
                  <div className="flex items-center justify-end gap-sm pt-md border-t border-border">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={isSaving}
                      className="min-h-[44px] px-lg py-sm rounded bg-surface border border-border text-on-surface hover:bg-surface-variant font-label text-label-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer"
                    >
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </form>
            </section>
          </>
        )}
      </main>
    </WorkerLayout>
  );
}
