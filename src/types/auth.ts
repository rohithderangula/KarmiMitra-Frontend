export type UserRole = 'WORKER' | 'EMPLOYER';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface WorkerRegistrationPayload {
  username: string;
  email: string;
  password: string;
  full_name: string;
  city: string;
}

export interface EmployerRegistrationPayload {
  username: string;
  email: string;
  password: string;
  company_name: string;
  contact_person: string;
  city: string;
}

export interface WorkerRegistrationResponse {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  city: string;
}

export interface EmployerRegistrationResponse {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  company_name: string;
  contact_person: string;
  city: string;
}

export interface MessageResponse {
  message: string;
}
