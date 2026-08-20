import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { JourneyStore } from '../src/store.js';

let server;
let baseUrl;

before(async () => {
  const app = createApp({ store: new JourneyStore() });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(() => {
  server?.close();
});

test('health endpoint reports ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
});

test('starts with an empty journey', async () => {
  const res = await fetch(`${baseUrl}/api/entries`);
  const body = await res.json();
  assert.deepEqual(body, []);
});

test('creates and lists an entry', async () => {
  const create = await fetch(`${baseUrl}/api/entries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Learned fetch', notes: 'nice', tags: ['js', ' web '] }),
  });
  assert.equal(create.status, 201);
  const entry = await create.json();
  assert.equal(entry.title, 'Learned fetch');
  assert.deepEqual(entry.tags, ['js', 'web']);
  assert.ok(entry.id);

  const list = await (await fetch(`${baseUrl}/api/entries`)).json();
  assert.equal(list.length, 1);
  assert.equal(list[0].id, entry.id);
});

test('rejects an entry without a title', async () => {
  const res = await fetch(`${baseUrl}/api/entries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes: 'no title' }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /title/);
});

test('deletes an entry', async () => {
  const created = await (
    await fetch(`${baseUrl}/api/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'to delete' }),
    })
  ).json();

  const del = await fetch(`${baseUrl}/api/entries/${created.id}`, { method: 'DELETE' });
  assert.equal(del.status, 204);

  const missing = await fetch(`${baseUrl}/api/entries/${created.id}`, { method: 'DELETE' });
  assert.equal(missing.status, 404);
});
