import type { ApplicationResponse } from '../types/application.ts';

export interface ApplicationCounts {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
}

export function computeApplicationCounts(
  applications: Pick<ApplicationResponse, 'status'>[],
): ApplicationCounts {
  let pending = 0;
  let accepted = 0;
  let rejected = 0;

  for (const app of applications) {
    const status = app.status.toUpperCase();
    if (status === 'PENDING') pending += 1;
    else if (status === 'ACCEPTED') accepted += 1;
    else if (status === 'REJECTED') rejected += 1;
  }

  return {
    total: applications.length,
    pending,
    accepted,
    rejected,
  };
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'KM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface ApplicationStatusMeta {
  label: string;
  badgeClass: string;
  icon: string;
}

export function getApplicationStatusMeta(status: string): ApplicationStatusMeta {
  const normalized = status.trim().toUpperCase();
  if (normalized === 'ACCEPTED') {
    return {
      label: 'Accepted',
      badgeClass: 'bg-success-container text-on-success-container',
      icon: 'check_circle',
    };
  }
  if (normalized === 'REJECTED') {
    return {
      label: 'Rejected',
      badgeClass: 'bg-error-container text-on-error-container',
      icon: 'cancel',
    };
  }
  if (normalized === 'PENDING') {
    return {
      label: 'Pending',
      badgeClass: 'bg-warning-container text-on-warning-container',
      icon: 'schedule',
    };
  }
  return {
    label: status,
    badgeClass: 'bg-surface-variant text-on-surface-variant',
    icon: 'info',
  };
}
