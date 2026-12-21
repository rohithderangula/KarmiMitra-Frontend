import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient } from '../src/api/client.ts';
import {
  getWorkerProfile,
  listWorkerApplications,
  updateWorkerProfile,
} from '../src/api/worker.ts';
import { evaluateProtectedRoute } from '../src/auth/routeGuards.ts';
import type { ApplicationResponse } from '../src/types/application.ts';
import type { AuthUser } from '../src/types/auth.ts';
import {
  computeApplicationCounts,
  formatShortDate,
  getApplicationStatusMeta,
  getInitials,
} from '../src/utils/workerFormat.ts';

const workerUser: AuthUser = { id: 1, username: 'ramesh', email: 'r@example.com', role: 'WORKER' };
const employerUser: AuthUser = { id: 2, username: 'deccan', email: 'd@example.com', role: 'EMPLOYER' };

const sampleApplications: ApplicationResponse[] = [
  {
    id: 1,
    job: {
      id: 10,
      title: 'Delivery Executive',
      category: 'Delivery',
      city: 'Hyderabad',
      employment_type: 'FULL_TIME',
      status: 'OPEN',
      employer: { company_name: 'Deccan Fresh Logistics', city: 'Hyderabad' },
    },
    worker: { full_name: 'Ramesh Kumar', city: 'Hyderabad' },
    message: 'Ready to start',
    status: 'ACCEPTED',
    created_at: '2026-12-20T10:00:00Z',
    updated_at: '2026-12-20T10:00:00Z',
  },
  {
    id: 2,
    job: {
      id: 11,
      title: 'Site Electrician',
      category: 'Skilled Trades',
      city: 'Bengaluru',
      employment_type: 'CONTRACT',
      status: 'OPEN',
      employer: { company_name: 'Nandi Infra Builders', city: 'Bengaluru' },
    },
    worker: { full_name: 'Ramesh Kumar', city: 'Hyderabad' },
    message: '',
    status: 'PENDING',
    created_at: '2026-12-18T10:00:00Z',
    updated_at: '2026-12-18T10:00:00Z',
  },
  {
    id: 3,
    job: {
      id: 12,
      title: 'Security Guard',
      category: 'Security',
      city: 'Chennai',
      employment_type: 'FULL_TIME',
      status: 'OPEN',
      employer: { company_name: 'Coromandel Services', city: 'Chennai' },
    },
    worker: { full_name: 'Ramesh Kumar', city: 'Hyderabad' },
    message: '',
    status: 'REJECTED',
    created_at: '2026-12-10T10:00:00Z',
    updated_at: '2026-12-10T10:00:00Z',
  },
];

test('worker dashboard computes application counts and formatting helpers', () => {
  assert.deepEqual(computeApplicationCounts(sampleApplications), {
    total: 3,
    pending: 1,
    accepted: 1,
    rejected: 1,
  });
  assert.deepEqual(computeApplicationCounts([]), {
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });
  assert.equal(getInitials('Ramesh Kumar'), 'RK');
  assert.equal(getInitials('Ramesh'), 'RA');
  assert.equal(formatShortDate('2026-12-20T10:00:00Z'), '20 Dec 2026');
});

test('worker profile GET and PATCH send expected requests and handle responses', async (t) => {
  const calls: { url: string; method: string; body?: string; credentials?: RequestCredentials }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: init.method ?? 'GET',
      body: init.body ? String(init.body) : undefined,
      credentials: init.credentials,
    });
    if ((init.method ?? 'GET') === 'PATCH') {
      return Response.json({
        id: 1,
        username: 'ramesh',
        email: 'r@example.com',
        role: 'WORKER',
        full_name: 'Ramesh K',
        city: 'Bengaluru',
      });
    }
    return Response.json({
      id: 1,
      username: 'ramesh',
      email: 'r@example.com',
      role: 'WORKER',
      full_name: 'Ramesh Kumar',
      city: 'Hyderabad',
    });
  });

  const profile = await getWorkerProfile();
  assert.equal(profile.full_name, 'Ramesh Kumar');

  const updated = await updateWorkerProfile({ full_name: 'Ramesh K', city: 'Bengaluru' });
  assert.equal(updated.city, 'Bengaluru');
  assert.equal(calls[0].url, '/api/profile');
  assert.equal(calls[0].credentials, 'include');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].body, JSON.stringify({ full_name: 'Ramesh K', city: 'Bengaluru' }));
});

test('worker profile PATCH validation and CSRF header handling', async (t) => {
  let sentCsrf: string | null = null;
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    sentCsrf = new Headers(init.headers).get('X-CSRFToken');
    return Response.json({ detail: 'Invalid full name.' }, { status: 400 });
  });

  const client = createApiClient('/api', () => 'csrftoken=worker_csrf');
  await assert.rejects(
    client('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: '', city: 'Hyderabad' }),
    }),
    (err: unknown) => err instanceof ApiError && err.status === 400 && err.message === 'Invalid full name.',
  );
  assert.equal(sentCsrf, 'worker_csrf');
});

test('listWorkerApplications handles data, empty, and API error states', async (t) => {
  let mode: 'data' | 'empty' | 'error' = 'data';
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, '/api/worker/applications');
    assert.equal(init.credentials, 'include');
    if (mode === 'empty') return Response.json([]);
    if (mode === 'error') return Response.json({ detail: 'Server error' }, { status: 500 });
    return Response.json(sampleApplications);
  });

  const apps = await listWorkerApplications();
  assert.equal(apps.length, 3);

  mode = 'empty';
  const empty = await listWorkerApplications();
  assert.deepEqual(empty, []);

  mode = 'error';
  await assert.rejects(
    listWorkerApplications(),
    (err: unknown) => err instanceof ApiError && err.status === 500 && err.message === 'Server error',
  );
});

test('application status rendering metadata maps PENDING, ACCEPTED, REJECTED', () => {
  assert.equal(getApplicationStatusMeta('ACCEPTED').label, 'Accepted');
  assert.match(getApplicationStatusMeta('ACCEPTED').badgeClass, /bg-success-container/);

  assert.equal(getApplicationStatusMeta('PENDING').label, 'Pending');
  assert.match(getApplicationStatusMeta('PENDING').badgeClass, /bg-warning-container/);

  assert.equal(getApplicationStatusMeta('REJECTED').label, 'Rejected');
  assert.match(getApplicationStatusMeta('REJECTED').badgeClass, /bg-error-container/);
});

test('worker routes enforce WORKER role and redirect unauthenticated users', () => {
  for (const path of ['/worker/dashboard', '/worker/profile', '/worker/applications']) {
    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: false,
        user: null,
        allowedRole: 'WORKER',
        currentPath: path,
      }),
      { type: 'redirect', to: '/login', from: path },
    );

    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: true,
        user: employerUser,
        allowedRole: 'WORKER',
        currentPath: path,
      }),
      { type: 'forbidden' },
    );

    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: true,
        user: workerUser,
        allowedRole: 'WORKER',
        currentPath: path,
      }),
      { type: 'allow' },
    );
  }
});
