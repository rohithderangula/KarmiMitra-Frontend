// Django Ninja JobResponseSchema; decimal serialization can be a string or number.
export interface Job {
  id: number;
  employer: { company_name: string | null; city: string | null };
  title: string;
  description: string;
  category: string;
  city: string;
  employment_type: string;
  salary_min: string | number | null;
  salary_max: string | number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export type EmploymentTypeValue = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'DAILY_WAGE';

export interface JobCreatePayload {
  title: string;
  description: string;
  category: string;
  city: string;
  employment_type: EmploymentTypeValue;
  salary_min: number | null;
  salary_max: number | null;
}

export type JobUpdatePayload = Partial<JobCreatePayload>;
