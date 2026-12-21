import type { EmploymentTypeValue, Job, JobCreatePayload } from '../types/job.ts';

export const JOB_CATEGORIES = [
  'Delivery',
  'Construction',
  'Driving',
  'Security',
  'Housekeeping',
  'Retail',
  'Hospitality',
  'Manufacturing',
  'Office Support',
  'Skilled Trades',
] as const;

export const EMPLOYMENT_TYPE_OPTIONS: { value: EmploymentTypeValue; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'DAILY_WAGE', label: 'Daily Wage' },
];

const VALID_EMPLOYMENT_TYPES = new Set<string>(EMPLOYMENT_TYPE_OPTIONS.map((o) => o.value));

export interface EmployerJobCounts {
  total: number;
  open: number;
  closed: number;
}

export function computeEmployerJobCounts(jobs: Pick<Job, 'status'>[]): EmployerJobCounts {
  let open = 0;
  let closed = 0;
  for (const job of jobs) {
    const s = job.status.toUpperCase();
    if (s === 'OPEN') open += 1;
    else if (s === 'CLOSED') closed += 1;
  }
  return { total: jobs.length, open, closed };
}

export interface JobFormValues {
  title: string;
  description: string;
  category: string;
  city: string;
  employment_type: string;
  salary_min: string;
  salary_max: string;
}

export interface JobFormErrors {
  title?: string;
  description?: string;
  category?: string;
  city?: string;
  employment_type?: string;
  salary?: string;
}

export function validateJobForm(values: JobFormValues): {
  errors: JobFormErrors;
  payload: JobCreatePayload | null;
} {
  const errors: JobFormErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const category = values.category.trim();
  const city = values.city.trim();
  const employmentType = values.employment_type.trim().toUpperCase();

  if (!title) errors.title = 'Please enter a job title.';
  if (!description) errors.description = 'Please enter a job description.';
  if (!category) errors.category = 'Please select a category.';
  if (!city) errors.city = 'Please enter a city.';
  if (!VALID_EMPLOYMENT_TYPES.has(employmentType)) {
    errors.employment_type = 'Please select a valid employment type.';
  }

  let salaryMin: number | null = null;
  let salaryMax: number | null = null;

  if (values.salary_min.trim() !== '') {
    const parsed = Number(values.salary_min);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.salary = 'Salary minimum must be a non-negative number.';
    } else {
      salaryMin = parsed;
    }
  }

  if (values.salary_max.trim() !== '') {
    const parsed = Number(values.salary_max);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.salary = 'Salary maximum must be a non-negative number.';
    } else {
      salaryMax = parsed;
    }
  }

  if (!errors.salary && salaryMin !== null && salaryMax !== null && salaryMax < salaryMin) {
    errors.salary = 'Salary maximum cannot be lower than salary minimum.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors, payload: null };
  }

  return {
    errors: {},
    payload: {
      title,
      description,
      category,
      city,
      employment_type: employmentType as EmploymentTypeValue,
      salary_min: salaryMin,
      salary_max: salaryMax,
    },
  };
}
