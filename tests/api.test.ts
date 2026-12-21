import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient } from '../src/api/client.ts';

test('configured base URL, credentials, and fresh CSRF cookie on unsafe requests', async (t) => {
  let cookie = 'other=1; csrftoken=first';
  const calls: { url: string; init: RequestInit }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return Response.json([]);
  });
  const api = createApiClient('https://example.test/api/', () => cookie);
  await api('/jobs');
  await api('/jobs', { method: 'POST' });
  cookie = 'csrftoken=rotated';
  await api('/jobs/1', { method: 'PATCH' });
  assert.equal(calls[0].url, 'https://example.test/api/jobs');
  assert.ok(calls.every(call => call.init.credentials === 'include'));
  assert.deepEqual(calls.map(call => new Headers(call.init.headers).get('X-CSRFToken')), [null, 'first', 'rotated']);
});

test('preserves API error detail and status', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ detail: 'Forbidden' }, { status: 403 }));
  await assert.rejects(createApiClient('/api', () => '')('/profile'), (error: unknown) =>
    error instanceof ApiError && error.status === 403 && error.message === 'Forbidden');
});
