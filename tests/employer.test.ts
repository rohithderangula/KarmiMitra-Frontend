import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient } from '../src/api/client.ts';
import {
  closeJob,
  createJob,
  getEmployerProfile,
  listEmployerApplications,
  listEmployerJobs,
  updateApplicationStatus,
  updateEmployerProfile,
  updateJob,
} from '../src/api/employer.ts';
import { evaluateProtectedRoute } from '../src/auth/routeGuards.ts';
import type { AuthUser } from '../src/types/auth.ts';
import type { Job } from '../src/types/job.ts';
import { computeEmployerJobCounts, validateJobForm } from '../src/utils/employerFormat.ts';

const workerUser: AuthUser = { id: 1, username: 'ramesh', email: 'r@example.com', role: 'WORKER' };
const employerUser: AuthUser = { id: 2, username: 'deccan', email: 'd@example.com', role: 'EMPLOYER' };

const sampleEmployerJobs: Job[] = [
  {
    id: 10,
    employer: { company_name: 'Deccan Fresh Logistics', city: 'Hyderabad' },
    title: 'Delivery Executive',
    description: 'Deliver orders',
    category: 'Delivery',
    city: 'Hyderabad',
    employment_type: 'FULL_TIME',
    salary_min: '18000',
    salary_max: '24000',
    status: 'OPEN',
    created_at: '2026-12-20T10:00:00Z',
    updated_at: '2026-12-20T10:00:00Z',
  },
  {
    id: 11,
    employer: { company_name: 'Deccan Fresh Logistics', city: 'Hyderabad' },
    title: 'Hub Supervisor',
    description: 'Manage hub',
    category: 'Office Support',
    city: 'Vijayawada',
    employment_type: 'FULL_TIME',
    salary_min: '25000',
    salary_max: '30000',
    status: 'CLOSED',
    created_at: '2026-12-18T10:00:00Z',
    updated_at: '2026-12-19T10:00:00Z',
  },
];

test('employer dashboard job counts calculate total, open, and closed', () => {
  assert.deepEqual(computeEmployerJobCounts(sampleEmployerJobs), {
    total: 2,
    open: 1,
    closed: 1,
  });
  assert.deepEqual(computeEmployerJobCounts([]), { total: 0, open: 0, closed: 0 });
});

test('employer profile GET and PATCH send expected payloads', async (t) => {
  const calls: { url: string; method: string; body?: string }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: init.method ?? 'GET',
      body: init.body ? String(init.body) : undefined,
    });
    return Response.json({
      id: 2,
      username: 'deccan',
      email: 'hiring@deccan.in',
      role: 'EMPLOYER',
      company_name: 'Deccan Fresh Logistics',
      contact_person: 'Anita Deshmukh',
      city: 'Hyderabad',
    });
  });

  const p = await getEmployerProfile();
  assert.equal(p.company_name, 'Deccan Fresh Logistics');

  const updated = await updateEmployerProfile({
    company_name: 'Deccan Fresh Logistics',
    contact_person: 'Anita Deshmukh',
    city: 'Hyderabad',
  });
  assert.equal(updated.contact_person, 'Anita Deshmukh');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].url, '/api/profile');
});

test('employer job listing, creation, editing, and closing', async (t) => {
  const calls: { url: string; method: string }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({ url, method: init.method ?? 'GET' });
    if (url === '/api/employer/jobs') return Response.json(sampleEmployerJobs);
    if (url === '/api/jobs' && init.method === 'POST') {
      return Response.json(sampleEmployerJobs[0], { status: 201 });
    }
    if (url === '/api/jobs/10' && init.method === 'PATCH') {
      return Response.json({ ...sampleEmployerJobs[0], title: 'Senior Delivery Executive' });
    }
    if (url === '/api/jobs/10/close' && init.method === 'PATCH') {
      return Response.json({ ...sampleEmployerJobs[0], status: 'CLOSED' });
    }
    return Response.json({ detail: 'Not found' }, { status: 404 });
  });

  const listed = await listEmployerJobs();
  assert.equal(listed.length, 2);

  const created = await createJob({
    title: 'Delivery Executive',
    description: 'Deliver orders',
    category: 'Delivery',
    city: 'Hyderabad',
    employment_type: 'FULL_TIME',
    salary_min: 18000,
    salary_max: 24000,
  });
  assert.equal(created.id, 10);

  const edited = await updateJob(10, { title: 'Senior Delivery Executive' });
  assert.equal(edited.title, 'Senior Delivery Executive');

  const closed = await closeJob(10);
  assert.equal(closed.status, 'CLOSED');
  assert.deepEqual(calls, [
    { url: '/api/employer/jobs', method: 'GET' },
    { url: '/api/jobs', method: 'POST' },
    { url: '/api/jobs/10', method: 'PATCH' },
    { url: '/api/jobs/10/close', method: 'PATCH' },
  ]);
});

test('validateJobForm enforces required fields, salary range, and employment type', () => {
  const invalidSalary = validateJobForm({
    title: 'Driver',
    description: 'City driving',
    category: 'Driving',
    city: 'Hyderabad',
    employment_type: 'FULL_TIME',
    salary_min: '25000',
    salary_max: '15000',
  });
  assert.equal(invalidSalary.payload, null);
  assert.match(invalidSalary.errors.salary ?? '', /cannot be lower/);

  const negativeSalary = validateJobForm({
    title: 'Driver',
    description: 'City driving',
    category: 'Driving',
    city: 'Hyderabad',
    employment_type: 'FULL_TIME',
    salary_min: '-100',
    salary_max: '',
  });
  assert.equal(negativeSalary.payload, null);
  assert.match(negativeSalary.errors.salary ?? '', /non-negative/);

  const invalidType = validateJobForm({
    title: 'Driver',
    description: 'City driving',
    category: 'Driving',
    city: 'Hyderabad',
    employment_type: 'INTERNSHIP',
    salary_min: '',
    salary_max: '',
  });
  assert.equal(invalidType.payload, null);
  assert.match(invalidType.errors.employment_type ?? '', /valid employment type/);

  const valid = validateJobForm({
    title: 'Driver',
    description: 'City driving',
    category: 'Driving',
    city: 'Hyderabad',
    employment_type: 'CONTRACT',
    salary_min: '',
    salary_max: '20000',
  });
  assert.deepEqual(valid.errors, {});
  assert.deepEqual(valid.payload, {
    title: 'Driver',
    description: 'City driving',
    category: 'Driving',
    city: 'Hyderabad',
    employment_type: 'CONTRACT',
    salary_min: null,
    salary_max: 20000,
  });
});

test('employer applications listing and accept/reject status updates', async (t) => {
  const calls: { url: string; method: string; body?: string }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: init.method ?? 'GET',
      body: init.body ? String(init.body) : undefined,
    });
    if (url === '/api/employer/applications') {
      return Response.json([]);
    }
    const parsed = JSON.parse(String(init.body)) as { status: string };
    return Response.json({ id: 5, status: parsed.status });
  });

  const apps = await listEmployerApplications();
  assert.deepEqual(apps, []);

  const accepted = await updateApplicationStatus(5, 'ACCEPTED');
  assert.equal(accepted.status, 'ACCEPTED');

  const rejected = await updateApplicationStatus(5, 'REJECTED');
  assert.equal(rejected.status, 'REJECTED');

  assert.equal(calls[1].url, '/api/applications/5/status');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].body, JSON.stringify({ status: 'ACCEPTED' }));
  assert.equal(calls[2].body, JSON.stringify({ status: 'REJECTED' }));
});

test('employer unsafe requests include X-CSRFToken and preserve API errors', async (t) => {
  const csrfTokens: (string | null)[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    csrfTokens.push(new Headers(init.headers).get('X-CSRFToken'));
    return Response.json({ detail: 'Job not found.' }, { status: 404 });
  });

  const client = createApiClient('/api', () => 'csrftoken=emp_csrf');
  await assert.rejects(
    client('/jobs/999', { method: 'PATCH', body: '{}' }),
    (err: unknown) => err instanceof ApiError && err.status === 404 && err.message === 'Job not found.',
  );
  assert.deepEqual(csrfTokens, ['emp_csrf']);
});

test('employer-only routes block unauthenticated and worker users', () => {
  const routes = [
    '/employer/dashboard',
    '/employer/profile',
    '/employer/jobs',
    '/employer/jobs/new',
    '/employer/jobs/10/edit',
    '/employer/applications',
  ];

  for (const path of routes) {
    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: false,
        user: null,
        allowedRole: 'EMPLOYER',
        currentPath: path,
      }),
      { type: 'redirect', to: '/login', from: path },
    );

    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: true,
        user: workerUser,
        allowedRole: 'EMPLOYER',
        currentPath: path,
      }),
      { type: 'forbidden' },
    );

    assert.deepEqual(
      evaluateProtectedRoute({
        isLoading: false,
        isAuthenticated: true,
        user: employerUser,
        allowedRole: 'EMPLOYER',
        currentPath: path,
      }),
      { type: 'allow' },
    );
  }
});
