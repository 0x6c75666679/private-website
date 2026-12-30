import { randomBytes } from 'node:crypto';
import express from 'express';
import { getProject, getProjects, profile } from './content.js';
import { insertMessage } from './db.js';
import { validateContact } from './validate.js';

function readPositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function makeReference(date) {
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  return `RF-${day}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

export function createApp({
  db,
  rateLimitMax = readPositiveNumber(process.env.CONTACT_RATE_LIMIT_MAX, 5),
  rateLimitWindowMs = readPositiveNumber(process.env.CONTACT_RATE_LIMIT_WINDOW_MINUTES, 10) * 60_000,
  now = () => new Date(),
} = {}) {
  if (!db) {
    throw new Error('createApp needs an open database.');
  }

  const app = express();
  const attempts = new Map();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  function rateLimit(req, res, next) {
    const key = String(req.ip || req.socket.remoteAddress || 'unknown');
    const moment = Date.now();
    const recent = (attempts.get(key) || []).filter((time) => moment - time < rateLimitWindowMs);

    if (recent.length >= rateLimitMax) {
      const oldest = recent[0];
      const retryAfter = Math.max(1, Math.ceil((rateLimitWindowMs - (moment - oldest)) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Too many messages. Please wait a few minutes and try again.',
      });
    }

    recent.push(moment);
    attempts.set(key, recent);

    if (attempts.size > 1000) {
      for (const [address, times] of attempts) {
        if (!times.some((time) => moment - time < rateLimitWindowMs)) {
          attempts.delete(address);
        }
      }
    }

    return next();
  }

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'portfolio-api',
      timestamp: now().toISOString(),
    });
  });

  app.get('/api/profile', (req, res) => {
    res.json(profile);
  });

  app.get('/api/projects', (req, res) => {
    const rawType = req.query.type;

    if (rawType !== undefined && typeof rawType !== 'string') {
      return res.status(400).json({ error: 'Project type must be a single value.' });
    }

    const result = getProjects(rawType);

    if (!result) {
      return res.status(400).json({ error: 'Unknown project type.' });
    }

    return res.json(result);
  });

  app.get('/api/projects/:slug', (req, res) => {
    const project = getProject(req.params.slug);

    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    return res.json({ project });
  });

  app.post('/api/contact', (req, res, next) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};

    // Honeypot: real visitors never see or fill this field.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return res.status(201).json({
        ok: true,
        reference: makeReference(now()),
        name: 'there',
        message: 'Thanks for reaching out. Your message was received.',
      });
    }

    const result = validateContact(body);

    if (!result.valid) {
      return res.status(400).json({
        error: 'Please check the highlighted fields.',
        fields: result.errors,
      });
    }

    // Only valid messages use the rate limit, so a typo does not lock anyone out.
    return rateLimit(req, res, () => {
      const createdAt = now();
      const reference = makeReference(createdAt);

      try {
        insertMessage(db, {
          reference,
          ...result.value,
          createdAt: createdAt.toISOString(),
        });
      } catch (error) {
        return next(error);
      }

      return res.status(201).json({
        ok: true,
        reference,
        name: result.value.name,
        message: 'Your message is saved, and I will get back to you within two working days.',
      });
    });
  });

  app.get('/', (req, res) => {
    res.json({
      service: 'portfolio-api',
      endpoints: ['/api/health', '/api/profile', '/api/projects', '/api/projects/:slug', 'POST /api/contact'],
    });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    if (error?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' });
    }

    if (error instanceof SyntaxError && 'body' in error) {
      return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }

    console.error('Unhandled API error:', error);
    return res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}
