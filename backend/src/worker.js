import { getProject, getProjects, profile } from './content.js';
import { validateContact } from './validate.js';

const MAX_BODY_BYTES = 16 * 1024;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function readPositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function makeReference(date) {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const suffix = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  return `RF-${day}-${suffix}`;
}

function json(body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...headers,
    },
  });
}

async function readJsonBody(request) {
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BODY_BYTES) {
    return { tooLarge: true };
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    return { tooLarge: true };
  }

  if (!text) {
    return { value: {} };
  }

  try {
    return { value: JSON.parse(text) };
  } catch {
    return { invalidJson: true };
  }
}

async function handleContact(request, env, now) {
  const bodyResult = await readJsonBody(request);

  if (bodyResult.tooLarge) {
    return json({ error: 'Request body is too large.' }, { status: 413 });
  }

  if (bodyResult.invalidJson) {
    return json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const raw = bodyResult.value;
  const body = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json(
      {
        ok: true,
        reference: makeReference(now),
        name: 'there',
        message: 'Thanks for reaching out. Your message was received.',
      },
      { status: 201 },
    );
  }

  const result = validateContact(body);

  if (!result.valid) {
    return json(
      { error: 'Please check the highlighted fields.', fields: result.errors },
      { status: 400 },
    );
  }

  // Only valid messages use the rate limit, so a typo does not lock anyone out.
  const rateLimitMax = readPositiveNumber(env.CONTACT_RATE_LIMIT_MAX, 5);
  const rateLimitWindowMs =
    readPositiveNumber(env.CONTACT_RATE_LIMIT_WINDOW_MINUTES, 10) * 60_000;
  const moment = now.getTime();
  const cutoff = moment - rateLimitWindowMs;
  const clientKey = request.headers.get('CF-Connecting-IP') || 'unknown';

  await env.DB.prepare('DELETE FROM contact_attempts WHERE client_key = ? AND moment <= ?')
    .bind(clientKey, cutoff)
    .run();

  const stats = await env.DB.prepare(
    'SELECT COUNT(*) AS count, MIN(moment) AS oldest FROM contact_attempts WHERE client_key = ?',
  )
    .bind(clientKey)
    .first();

  const recentCount = Number(stats?.count || 0);

  if (recentCount >= rateLimitMax) {
    const oldest = Number(stats?.oldest || moment);
    const retryAfter = Math.max(1, Math.ceil((rateLimitWindowMs - (moment - oldest)) / 1000));
    return json(
      { error: 'Too many messages. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  const createdAt = now.toISOString();
  const reference = makeReference(now);

  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO contact_attempts (client_key, moment) VALUES (?, ?)').bind(
        clientKey,
        moment,
      ),
      env.DB.prepare(
        `INSERT INTO messages (reference, name, email, subject, message, created_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        reference,
        result.value.name,
        result.value.email,
        result.value.subject,
        result.value.message,
        createdAt,
        'new',
      ),
    ]);
  } catch (error) {
    console.error('Contact save failed:', error);
    return json({ error: 'Something went wrong on the server.' }, { status: 500 });
  }

  return json(
    {
      ok: true,
      reference,
      name: result.value.name,
      message: 'Your message is saved, and I will get back to you within two working days.',
    },
    { status: 201 },
  );
}

async function handleApi(request, env, url) {
  const { pathname } = url;
  const now = new Date();

  if (request.method === 'GET' && pathname === '/api/health') {
    return json({ status: 'ok', service: 'portfolio-api', timestamp: now.toISOString() });
  }

  if (request.method === 'GET' && pathname === '/api/profile') {
    return json(profile);
  }

  if (request.method === 'GET' && pathname === '/api/projects') {
    if (url.searchParams.getAll('type').length > 1) {
      return json({ error: 'Project type must be a single value.' }, { status: 400 });
    }

    const result = getProjects(url.searchParams.get('type') ?? undefined);

    if (!result) {
      return json({ error: 'Unknown project type.' }, { status: 400 });
    }

    return json(result);
  }

  const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)$/);

  if (request.method === 'GET' && projectMatch) {
    const project = getProject(decodeURIComponent(projectMatch[1]));

    if (!project) {
      return json({ error: 'Project not found.' }, { status: 404 });
    }

    return json({ project });
  }

  if (request.method === 'POST' && pathname === '/api/contact') {
    return handleContact(request, env, now);
  }

  if (request.method === 'GET' && pathname === '/api') {
    return json({
      service: 'portfolio-api',
      endpoints: ['/api/health', '/api/profile', '/api/projects', '/api/projects/:slug', 'POST /api/contact'],
    });
  }

  return json({ error: 'Not found.' }, { status: 404 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    try {
      if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
        return await handleApi(request, env, url);
      }

      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }

      return new Response('Not found.', { status: 404 });
    } catch (error) {
      console.error('Unhandled API error:', error);
      return json({ error: 'Something went wrong on the server.' }, { status: 500 });
    }
  },
};
