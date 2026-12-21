import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { JobCreatePayload } from '../types/job';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_CATEGORIES,
  validateJobForm,
  type JobFormErrors,
  type JobFormValues,
} from '../utils/employerFormat';

export function JobForm({
  initialValues,
  submitLabel,
  submittingLabel,
  isSubmitting,
  apiError,
  showSectionHeading,
  onSubmit,
}: {
  initialValues: JobFormValues;
  submitLabel: string;
  submittingLabel: string;
  isSubmitting: boolean;
  apiError: string | null;
  showSectionHeading?: boolean;
  onSubmit: (payload: JobCreatePayload) => Promise<void>;
}) {
  const [values, setValues] = useState<JobFormValues>(initialValues);
  const [errors, setErrors] = useState<JobFormErrors>({});

  function updateField<K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (key === 'salary_min' || key === 'salary_max') {
      setErrors((prev) => ({ ...prev, salary: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;
    const result = validateJobForm(values);
    setErrors(result.errors);
    if (!result.payload) return;
    await onSubmit(result.payload);
  }

  const categoryOptions = JOB_CATEGORIES.includes(values.category as (typeof JOB_CATEGORIES)[number])
    ? JOB_CATEGORIES
    : [values.category, ...JOB_CATEGORIES].filter(Boolean);

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-border rounded-md p-xl flex flex-col gap-lg"
      noValidate
    >
      {apiError && (
        <div
          role="alert"
          className="flex items-center gap-sm p-md rounded bg-error-container text-on-error-container border border-error/20"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
            error
          </span>
          <span className="font-body text-body-md">{apiError}</span>
        </div>
      )}

      {/* Group 1: Role Overview */}
      <div className="flex flex-col gap-md">
        {showSectionHeading && (
          <h2 className="font-title text-title-lg text-on-surface">Role details</h2>
        )}
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">Job title</span>
          <input
            type="text"
            required
            value={values.title}
            onChange={(e) => updateField('title', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g., Delivery Executive (Two-Wheeler)"
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {errors.title && (
            <span role="alert" className="font-body text-body-sm text-error">
              {errors.title}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">Description</span>
          <textarea
            rows={5}
            required
            value={values.description}
            onChange={(e) => updateField('description', e.target.value)}
            disabled={isSubmitting}
            placeholder="Describe daily duties, shift timings, and basic requirements..."
            className="w-full px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {errors.description && (
            <span role="alert" className="font-body text-body-sm text-error">
              {errors.description}
            </span>
          )}
        </label>
      </div>

      {/* Group 2: Location & Work Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-md border-t border-border">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">Category</span>
          <select
            value={values.category}
            onChange={(e) => updateField('category', e.target.value)}
            disabled={isSubmitting}
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <span role="alert" className="font-body text-body-sm text-error">
              {errors.category}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">City</span>
          <input
            type="text"
            required
            value={values.city}
            onChange={(e) => updateField('city', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g., Hyderabad"
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {errors.city && (
            <span role="alert" className="font-body text-body-sm text-error">
              {errors.city}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-xs sm:col-span-2">
          <span className="font-label text-label-md text-on-surface">Employment type</span>
          <select
            value={values.employment_type}
            onChange={(e) => updateField('employment_type', e.target.value)}
            disabled={isSubmitting}
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md"
          >
            {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.employment_type && (
            <span role="alert" className="font-body text-body-sm text-error">
              {errors.employment_type}
            </span>
          )}
        </label>
      </div>

      {/* Group 3: Optional Salary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-md border-t border-border">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">
            Minimum salary in INR (optional)
          </span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={values.salary_min}
            onChange={(e) => updateField('salary_min', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g., 18000"
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface">
            Maximum salary in INR (optional)
          </span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={values.salary_max}
            onChange={(e) => updateField('salary_max', e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g., 24000"
            className="w-full min-h-[44px] px-md py-sm rounded border border-border bg-surface text-on-surface font-body text-body-md tabular-nums"
          />
        </label>
        {errors.salary && (
          <span role="alert" className="sm:col-span-2 font-body text-body-sm text-error">
            {errors.salary}
          </span>
        )}
      </div>

      <div className="flex items-center justify-end gap-sm pt-md border-t border-border">
        <Link
          to="/employer/jobs"
          className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-surface border border-border text-on-surface hover:bg-surface-variant font-label text-label-lg"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
