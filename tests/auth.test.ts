import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerEmployer,
  registerWorker,
  roleLandingPath,
  safeReturnPath,
} from '../src/api/auth.ts';
import { ApiError, createApiClient } from '../src/api/client.ts';
import { evaluateGuestRoute, evaluateProtectedRoute } from '../src/auth/routeGuards.ts';
import type { AuthUser } from '../src/types/auth.ts';

const workerUser: AuthUser = { id: 1, username: 'ramesh', email: 'r@example.com', role: 'WORKER' };
const employerUser: AuthUser = { id: 2, username: 'deccan', email: 'd@example.com', role: 'EMPLOYER' };

test('initial /api/auth/me returns 200 with authenticated user', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, '/api/auth/me');
    assert.equal(init.credentials, 'include');
    return Response.json(workerUser, { status: 200 });
  });

  const me = await getCurrentUser();
  assert.deepEqual(me, workerUser);
});

test('initial /api/auth/me returns 401 as ApiError without crashing', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ detail: 'Unauthorized' }, { status: 401 }),
  );

  await assert.rejects(
    getCurrentUser(),
    (err: unknown) => err instanceof ApiError && err.status === 401 && err.message === 'Unauthorized',
  );
});

test('network failure during authentication bootstrap propagates network error', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Failed to fetch');
  });

  await assert.rejects(
    getCurrentUser(),
    (err: unknown) => err instanceof TypeError && err.message === 'Failed to fetch',
  );
});

test('worker login and employer login send credentials and return user', async (t) => {
  const calls: { url: string; body: string; credentials: RequestCredentials | undefined }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({ url, body: String(init.body), credentials: init.credentials });
    const parsed = JSON.parse(String(init.body)) as { username: string };
    return Response.json({
      id: parsed.username === 'worker1' ? 10 : 20,
      username: parsed.username,
      email: `${parsed.username}@example.com`,
      role: parsed.username === 'worker1' ? 'WORKER' : 'EMPLOYER',
    });
  });

  const w = await loginUser({ username: 'worker1', password: 'secret' });
  const e = await loginUser({ username: 'emp1', password: 'secret' });

  assert.equal(w.role, 'WORKER');
  assert.equal(e.role, 'EMPLOYER');
  assert.equal(calls[0].url, '/api/auth/login');
  assert.equal(calls[0].credentials, 'include');
  assert.equal(roleLandingPath(w.role), '/worker/dashboard');
  assert.equal(roleLandingPath(e.role), '/employer/dashboard');
});

test('invalid login surfaces 401 detail', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ detail: 'Invalid username or password.' }, { status: 401 }),
  );

  await assert.rejects(
    loginUser({ username: 'bad', password: 'wrong' }),
    (err: unknown) =>
      err instanceof ApiError &&
      err.status === 401 &&
      err.message === 'Invalid username or password.',
  );
});

test('worker registration and employer registration post expected payloads', async (t) => {
  const calls: { url: string; payload: Record<string, unknown> }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    const payload = JSON.parse(String(init.body)) as Record<string, unknown>;
    calls.push({ url, payload });
    return Response.json(
      { id: 1, ...payload, role: url.endsWith('worker') ? 'WORKER' : 'EMPLOYER' },
      { status: 201 },
    );
  });

  const wr = await registerWorker({
    username: 'ramesh_k',
    email: 'ramesh@example.com',
    password: 'Password123!',
    full_name: 'Ramesh Kumar',
    city: 'Hyderabad',
  });
  const er = await registerEmployer({
    username: 'deccan_fresh',
    email: 'hiring@deccan.in',
    password: 'Password123!',
    company_name: 'Deccan Fresh',
    contact_person: 'Anita',
    city: 'Hyderabad',
  });

  assert.equal(calls[0].url, '/api/auth/register/worker');
  assert.equal(wr.role, 'WORKER');
  assert.equal(calls[1].url, '/api/auth/register/employer');
  assert.equal(er.role, 'EMPLOYER');
});

test('logout posts to /api/auth/logout with credentials', async (t) => {
  let calledUrl = '';
  let usedCredentials: RequestCredentials | undefined;
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calledUrl = url;
    usedCredentials = init.credentials;
    return Response.json({ message: 'Logged out successfully.' });
  });

  const res = await logoutUser();
  assert.equal(calledUrl, '/api/auth/logout');
  assert.equal(usedCredentials, 'include');
  assert.equal(res.message, 'Logged out successfully.');
});

test('CSRF cookie rotation after login and missing CSRF token behavior', async (t) => {
  let cookie = '';
  const csrfHeaders: (string | null)[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    csrfHeaders.push(new Headers(init.headers).get('X-CSRFToken'));
    return Response.json({ ok: true });
  });

  const client = createApiClient('/api', () => cookie);

  // Missing CSRF cookie: X-CSRFToken header is omitted (null)
  await client('/auth/login', { method: 'POST' });
  // Cookie set, then rotated after login
  cookie = 'csrftoken=initial_token';
  await client('/auth/login', { method: 'POST' });
  cookie = 'csrftoken=rotated_token';
  await client('/auth/logout', { method: 'POST' });

  assert.deepEqual(csrfHeaders, [null, 'initial_token', 'rotated_token']);
});

test('worker attempting employer routes results in 403 forbidden', () => {
  const decision = evaluateProtectedRoute({
    isLoading: false,
    isAuthenticated: true,
    user: workerUser,
    allowedRole: 'EMPLOYER',
    currentPath: '/employer/dashboard',
  });
  assert.deepEqual(decision, { type: 'forbidden' });
});

test('employer attempting worker routes results in 403 forbidden', () => {
  const decision = evaluateProtectedRoute({
    isLoading: false,
    isAuthenticated: true,
    user: employerUser,
    allowedRole: 'WORKER',
    currentPath: '/worker/applications',
  });
  assert.deepEqual(decision, { type: 'forbidden' });
});

test('unauthenticated protected route redirects to /login with return path', () => {
  const decision = evaluateProtectedRoute({
    isLoading: false,
    isAuthenticated: false,
    user: null,
    allowedRole: 'WORKER',
    currentPath: '/worker/profile',
  });
  assert.deepEqual(decision, { type: 'redirect', to: '/login', from: '/worker/profile' });
});

test('authenticated user redirects away from login/register to role landing page', () => {
  assert.deepEqual(
    evaluateGuestRoute({ isLoading: false, isAuthenticated: true, user: workerUser }),
    { type: 'redirect', to: '/worker/dashboard' },
  );
  assert.deepEqual(
    evaluateGuestRoute({ isLoading: false, isAuthenticated: true, user: employerUser }),
    { type: 'redirect', to: '/employer/dashboard' },
  );
});

test('no protected content allowed before authentication resolves', () => {
  assert.deepEqual(
    evaluateProtectedRoute({
      isLoading: true,
      isAuthenticated: false,
      user: null,
      allowedRole: 'EMPLOYER',
      currentPath: '/employer/jobs',
    }),
    { type: 'loading' },
  );
  assert.deepEqual(
    evaluateGuestRoute({ isLoading: true, isAuthenticated: false, user: null }),
    { type: 'loading' },
  );
});

test('safeReturnPath rejects external, protocol-relative, and auth paths', () => {
  assert.equal(safeReturnPath('/jobs/42'), '/jobs/42');
  assert.equal(safeReturnPath('/worker/profile?tab=1'), '/worker/profile?tab=1');
  assert.equal(safeReturnPath('https://evil.example'), null);
  assert.equal(safeReturnPath('//evil.example'), null);
  assert.equal(safeReturnPath('/login'), null);
  assert.equal(safeReturnPath('/register'), null);
  assert.equal(safeReturnPath(null), null);
});
