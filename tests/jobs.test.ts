import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { applyToJob, buildJobsQuery, getOpenJob, listOpenJobs } from '../src/api/jobs.ts';
import type { Job } from '../src/types/job.ts';
import { employmentBadgeClass, formatEmploymentType, formatSalary } from '../src/utils/jobFormat.ts';

const sampleJobs: Job[] = [
  {
    id: 1,
    employer: { company_name: 'Deccan Fresh Logistics', city: 'Hyderabad' },
    title: 'Delivery Executive (Two-Wheeler)',
    description: 'Deliver daily grocery orders across Madhapur.',
    category: 'Delivery',
    city: 'Hyderabad',
    employment_type: 'FULL_TIME',
    salary_min: '18000.00',
    salary_max: '24000.00',
    status: 'OPEN',
    created_at: '2026-12-20T10:00:00Z',
    updated_at: '2026-12-20T10:00:00Z',
  },
  {
    id: 2,
    employer: { company_name: 'Nandi Infra Builders', city: 'Bengaluru' },
    title: 'Site Electrician',
    description: 'Residential wiring and DB panel installation.',
    category: 'Skilled Trades',
    city: 'Bengaluru',
    employment_type: 'CONTRACT',
    salary_min: null,
    salary_max: null,
    status: 'OPEN',
    created_at: '2026-12-19T10:00:00Z',
    updated_at: '2026-12-19T10:00:00Z',
  },
];

test('buildJobsQuery encodes supported backend filters and omits empty values', () => {
  assert.equal(buildJobsQuery({}), '');
  assert.equal(
    buildJobsQuery({ city: 'Hyderabad', category: 'Delivery', employment_type: 'FULL_TIME' }),
    '?city=Hyderabad&category=Delivery&employment_type=FULL_TIME',
  );
  assert.equal(buildJobsQuery({ city: '  ', category: 'Retail' }), '?category=Retail');
});

test('listOpenJobs handles success, empty, and error states', async (t) => {
  let mode: 'success' | 'empty' | 'error' = 'success';
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.ok(url.startsWith('/api/jobs'));
    if (mode === 'empty') return Response.json([]);
    if (mode === 'error') return Response.json({ detail: 'Server unavailable' }, { status: 503 });
    return Response.json(sampleJobs);
  });

  const controller = new AbortController();
  const loaded = await listOpenJobs(controller.signal, { city: 'Hyderabad' });
  assert.equal(loaded.length, 2);
  assert.equal(loaded[0].id, 1);

  mode = 'empty';
  const empty = await listOpenJobs(controller.signal);
  assert.deepEqual(empty, []);

  mode = 'error';
  await assert.rejects(
    listOpenJobs(controller.signal),
    (err: unknown) => err instanceof ApiError && err.status === 503 && err.message === 'Server unavailable',
  );
});

test('job formatting helpers format salary and employment types consistently', () => {
  assert.equal(formatSalary(sampleJobs[0]), '₹18,000.00 – ₹24,000.00');
  assert.equal(formatSalary(sampleJobs[1]), 'Salary not listed');
  assert.equal(formatEmploymentType('FULL_TIME'), 'Full Time');
  assert.equal(formatEmploymentType('DAILY_WAGE'), 'Daily Wage');
  assert.match(employmentBadgeClass('CONTRACT'), /bg-primary-container/);
  assert.match(employmentBadgeClass('PART_TIME'), /bg-warning-container/);
});

test('getOpenJob handles success, 404 not-found, and 500 error states', async (t) => {
  let status = 200;
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(url, '/api/jobs/1');
    if (status === 404) return Response.json({ detail: 'Job not found.' }, { status: 404 });
    if (status === 500) return Response.json({ detail: 'Internal error' }, { status: 500 });
    return Response.json(sampleJobs[0]);
  });

  const job = await getOpenJob(1);
  assert.equal(job.title, 'Delivery Executive (Two-Wheeler)');

  status = 404;
  await assert.rejects(
    getOpenJob(1),
    (err: unknown) => err instanceof ApiError && err.status === 404 && err.message === 'Job not found.',
  );

  status = 500;
  await assert.rejects(
    getOpenJob(1),
    (err: unknown) => err instanceof ApiError && err.status === 500,
  );
});

test('applyToJob sends payload with credentials and handles success, 401, 403, duplicate, and closed job', async (t) => {
  let scenario: 'success' | 'unauth' | 'employer' | 'duplicate' | 'closed' = 'success';
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, '/api/jobs/1/apply');
    assert.equal(init.method, 'POST');
    assert.equal(init.credentials, 'include');
    if (scenario === 'unauth') return Response.json({ detail: 'Unauthorized' }, { status: 401 });
    if (scenario === 'employer') return Response.json({ detail: 'Forbidden' }, { status: 403 });
    if (scenario === 'duplicate') {
      return Response.json({ detail: 'You have already applied to this job.' }, { status: 400 });
    }
    if (scenario === 'closed') {
      return Response.json(
        { detail: 'This job is closed and no longer accepts applications.' },
        { status: 400 },
      );
    }
    return Response.json(
      {
        id: 99,
        job: {
          id: 1,
          title: sampleJobs[0].title,
          category: sampleJobs[0].category,
          city: sampleJobs[0].city,
          employment_type: sampleJobs[0].employment_type,
          status: 'OPEN',
          employer: sampleJobs[0].employer,
        },
        worker: { full_name: 'Ramesh Kumar', city: 'Hyderabad' },
        message: 'Available immediately',
        status: 'PENDING',
        created_at: '2026-12-21T10:00:00Z',
        updated_at: '2026-12-21T10:00:00Z',
      },
      { status: 201 },
    );
  });

  const created = await applyToJob(1, { message: 'Available immediately' });
  assert.equal(created.status, 'PENDING');

  scenario = 'unauth';
  await assert.rejects(
    applyToJob(1, { message: null }),
    (err: unknown) => err instanceof ApiError && err.status === 401,
  );

  scenario = 'employer';
  await assert.rejects(
    applyToJob(1, { message: null }),
    (err: unknown) => err instanceof ApiError && err.status === 403,
  );

  scenario = 'duplicate';
  await assert.rejects(
    applyToJob(1, { message: null }),
    (err: unknown) =>
      err instanceof ApiError &&
      err.status === 400 &&
      err.message === 'You have already applied to this job.',
  );

  scenario = 'closed';
  await assert.rejects(
    applyToJob(1, { message: null }),
    (err: unknown) =>
      err instanceof ApiError &&
      err.status === 400 &&
      err.message.includes('closed'),
  );
});

test('applyToJob sends X-CSRFToken header from current csrftoken cookie', async (t) => {
  let sentToken: string | null = null;
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    sentToken = new Headers(init.headers).get('X-CSRFToken');
    return Response.json({ id: 1 }, { status: 201 });
  });

  const client = createApiClient('/api', () => 'csrftoken=apply_csrf_token');
  await client('/jobs/1/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: null }),
  });

  assert.equal(sentToken, 'apply_csrf_token');
});
