import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { after, before, describe, test } from 'node:test';
import worker from '../src/worker.js';

const schema = readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8');

// Minimal D1-compatible adapter over node:sqlite so the Worker can run under node:test.
function createD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);

  const prepare = (sql) => {
    let params = [];
    const statement = {
      bind(...values) {
        params = values;
        return statement;
      },
      async first() {
        return db.prepare(sql).get(...params) ?? null;
      },
      async run() {
        db.prepare(sql).run(...params);
        return { success: true };
      },
      async all() {
        return { results: db.prepare(sql).all(...params) };
      },
    };
    return statement;
  };

  return {
    prepare,
    async batch(statements) {
      db.exec('BEGIN');
      try {
        for (const statement of statements) await statement.run();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return [];
    },
    raw: db,
  };
}

const validMessage = {
  name: 'Alex Rivera',
  email: 'alex@example.com',
  subject: 'New project',
  message: 'Hello, I would like to talk about a new web project.',
  website: '',
};

function countMessages(db) {
  return db.raw.prepare('SELECT COUNT(*) AS count FROM messages').get().count;
}

describe('Cloudflare Worker API', () => {
  let db;
  let env;

  before(() => {
    db = createD1();
    env = {
      DB: db,
      CONTACT_RATE_LIMIT_MAX: '2',
      CONTACT_RATE_LIMIT_WINDOW_MINUTES: '10',
    };
  });

  after(() => {
    db.raw.close();
  });

  const call = (path, init) => worker.fetch(new Request(`https://example.test${path}`, init), env);

  test('health and profile endpoints', async () => {
    const health = await call('/api/health');
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, 'ok');

    const profile = await call('/api/profile');
    assert.equal(profile.status, 200);
    assert.equal((await profile.json()).name, 'Gaurav Paudel');
  });

  test('projects endpoints match the Express API', async () => {
    const all = await call('/api/projects');
    assert.equal(all.status, 200);
    const allBody = await all.json();
    assert.deepEqual(allBody.filters, ['All', 'Web App', 'Security Research', 'Forensics', 'Systems']);
    assert.equal(allBody.total, 6);

    const filtered = await call('/api/projects?type=Security%20Research');
    assert.equal((await filtered.json()).total, 3);

    assert.equal((await call('/api/projects?type=Design')).status, 400);

    const found = await call('/api/projects/agri-app');
    assert.equal(found.status, 200);
    assert.equal((await found.json()).project.title, 'Agri-App');

    assert.equal((await call('/api/projects/does-not-exist')).status, 404);
  });

  test('rejects invalid input and malformed JSON', async () => {
    const invalid = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', message: 'short' }),
    });
    assert.equal(invalid.status, 400);
    const body = await invalid.json();
    assert.ok(body.fields.name);
    assert.ok(body.fields.email);
    assert.ok(body.fields.message);

    const malformed = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":',
    });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).error, 'Request body must be valid JSON.');
  });

  test('honeypot submissions are not saved', async () => {
    const response = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
      body: JSON.stringify({ ...validMessage, website: 'https://spam.example' }),
    });
    assert.equal(response.status, 201);
    assert.equal(countMessages(db), 0);
  });

  test('saves a valid message and returns a reference', async () => {
    const response = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
      body: JSON.stringify(validMessage),
    });

    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.name, 'Alex Rivera');
    assert.match(body.reference, /^RF-\d{8}-[A-F0-9]{6}$/);
    assert.equal(countMessages(db), 1);

    const row = db.raw.prepare('SELECT email, subject, status FROM messages').get();
    assert.equal(row.email, 'alex@example.com');
    assert.equal(row.subject, 'New project');
    assert.equal(row.status, 'new');
  });

  test('rate limit blocks a burst for one client only', async () => {
    const post = (ip) =>
      call('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
        body: JSON.stringify(validMessage),
      });

    assert.equal((await post('198.51.100.7')).status, 201);
    assert.equal((await post('198.51.100.7')).status, 201);

    const blocked = await post('198.51.100.7');
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) >= 1);

    assert.equal((await post('198.51.100.8')).status, 201);
  });

  test('rejects oversized bodies', async () => {
    const response = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validMessage, message: 'x'.repeat(17 * 1024) }),
    });
    assert.equal(response.status, 413);
  });

  test('uses env.ASSETS for non-API paths and returns 404 without it', async () => {
    const assetResponse = await worker.fetch(new Request('https://example.test/'), {
      ...env,
      ASSETS: { fetch: async () => new Response('asset', { status: 200 }) },
    });
    assert.equal(await assetResponse.text(), 'asset');

    const missing = await call('/not-api');
    assert.equal(missing.status, 404);
  });
});
