import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createApp } from '../src/app.js';
import { countMessages, listMessages, openDatabase } from '../src/db.js';

function startServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

const validMessage = {
  name: 'Alex Rivera',
  email: 'alex@example.com',
  subject: 'New project',
  message: 'Hello, I would like to talk about a new web project.',
  website: '',
};

describe('portfolio API: content', () => {
  let db;
  let server;
  let baseUrl;

  before(async () => {
    db = openDatabase(':memory:');
    const started = await startServer(createApp({ db, rateLimitMax: 1000 }));
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await closeServer(server);
    db.close();
  });

  test('health endpoint reports ok', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'portfolio-api');
  });

  test('profile returns the site name, facts and skills', async () => {
    const response = await fetch(`${baseUrl}/api/profile`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.name, 'Gaurav Paudel');
    assert.equal(body.facts.length, 4);
    assert.equal(body.skills.length, 5);
    assert.ok(body.skills.every((group) => group.items.length > 0));
  });

  test('projects endpoint returns all projects grouped by collection', async () => {
    const response = await fetch(`${baseUrl}/api/projects`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.deepEqual(body.filters, ['All', 'Web App', 'Security Research', 'Forensics', 'Systems']);
    assert.equal(body.total, 6);
    assert.equal(body.groups.length, 2);
    assert.equal(body.groups[0].projects[0].slug, 'agri-app');
  });

  test('projects endpoint filters by type', async () => {
    const response = await fetch(`${baseUrl}/api/projects?type=Security%20Research`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.total, 3);
    assert.ok(
      body.groups
        .flatMap((group) => group.projects)
        .every((project) => project.type === 'Security Research'),
    );
  });

  test('projects endpoint rejects an unknown type', async () => {
    const response = await fetch(`${baseUrl}/api/projects?type=Design`);
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error, 'Unknown project type.');
  });

  test('single project endpoint returns details and handles missing slugs', async () => {
    const found = await fetch(`${baseUrl}/api/projects/agri-app`);
    assert.equal(found.status, 200);
    const foundBody = await found.json();
    assert.equal(foundBody.project.title, 'Agri-App');
    assert.ok(foundBody.project.approach.length > 20);

    const missing = await fetch(`${baseUrl}/api/projects/does-not-exist`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error, 'Project not found.');
  });
});

describe('portfolio API: contact form', () => {
  let db;
  let server;
  let baseUrl;

  before(async () => {
    db = openDatabase(':memory:');
    const started = await startServer(
      createApp({
        db,
        rateLimitMax: 3,
        rateLimitWindowMs: 60_000,
        now: () => new Date('2026-12-21T10:00:00.000Z'),
      }),
    );
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await closeServer(server);
    db.close();
  });

  test('rejects invalid input and returns field errors', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', subject: '', message: 'short' }),
    });

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error, 'Please check the highlighted fields.');
    assert.ok(body.fields.name);
    assert.ok(body.fields.email);
    assert.ok(body.fields.message);
    assert.equal(countMessages(db), 0);
  });

  test('rejects malformed JSON', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":',
    });

    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'Request body must be valid JSON.');
  });

  test('saves a valid message and returns a reference', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validMessage),
    });

    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.name, 'Alex Rivera');
    assert.match(body.reference, /^RF-20261221-[A-F0-9]{6}$/);

    assert.equal(countMessages(db), 1);
    const rows = listMessages(db, 5);
    assert.equal(rows[0].email, 'alex@example.com');
    assert.equal(rows[0].subject, 'New project');
  });

  test('honeypot submissions look successful but are not saved', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validMessage, website: 'https://spam.example' }),
    });

    assert.equal(response.status, 201);
    assert.equal((await response.json()).ok, true);
    assert.equal(countMessages(db), 1);
  });

  test('rate limit blocks a burst of messages', async () => {
    const first = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validMessage),
    });
    assert.equal(first.status, 201);

    const second = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validMessage),
    });
    assert.equal(second.status, 201);

    const third = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validMessage),
    });
    assert.equal(third.status, 429);
    assert.ok(Number(third.headers.get('retry-after')) > 0);
    assert.match((await third.json()).error, /Too many messages/);
    assert.equal(countMessages(db), 3);
  });
});
