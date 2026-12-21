import type { Job } from '../types/job.ts';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export function formatSalary(job: Pick<Job, 'salary_min' | 'salary_max'>): string {
  const values = [job.salary_min, job.salary_max].filter(
    (value): value is string | number => value !== null && value !== undefined && value !== '',
  );
  if (!values.length) return 'Salary not listed';
  const formatted = values.map((value) => currency.format(Number(value)));
  return [...new Set(formatted)].join(' – ');
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  DAILY_WAGE: 'Daily Wage',
};

const EMPLOYMENT_BADGE_CLASSES: Record<string, string> = {
  FULL_TIME: 'bg-secondary-container text-on-secondary-container',
  CONTRACT: 'bg-primary-container text-on-primary-container',
  PART_TIME: 'bg-warning-container text-on-warning-container',
  DAILY_WAGE: 'bg-surface-variant text-on-surface',
};

export function formatEmploymentType(type: string): string {
  const key = type.trim().toUpperCase();
  return EMPLOYMENT_LABELS[key] ?? type.replaceAll('_', ' ');
}

export function employmentBadgeClass(type: string): string {
  const key = type.trim().toUpperCase();
  return EMPLOYMENT_BADGE_CLASSES[key] ?? 'bg-secondary-container text-on-secondary-container';
}
