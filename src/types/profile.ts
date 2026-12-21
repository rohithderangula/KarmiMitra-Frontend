import type { UserRole } from './auth.ts';

export interface WorkerProfile {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  city: string;
}

export interface WorkerProfileUpdatePayload {
  full_name: string;
  city: string;
}

export interface EmployerProfile {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  company_name: string;
  contact_person: string;
  city: string;
}

export interface EmployerProfileUpdatePayload {
  company_name: string;
  contact_person: string;
  city: string;
}
