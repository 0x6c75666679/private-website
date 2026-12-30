import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getProjects, sendMessage } from './api';

const payload = {
  name: 'Alex Rivera',
  email: 'alex@example.com',
  subject: 'New project',
  message: 'Hello, I would like to talk about a new web project.',
  website: '',
};

function mockFetch(response: Response | Error) {
  const fn = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api client', () => {
  it('sends JSON and returns the parsed body', async () => {
    const fetchMock = mockFetch(
      new Response(JSON.stringify({ ok: true, reference: 'RF-1' }), { status: 201 }),
    );

    const result = await sendMessage(payload);
    expect(result.reference).toBe('RF-1');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/contact');
    expect(init?.method).toBe('POST');
    expect((init?.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    expect(JSON.parse(init?.body as string).email).toBe('alex@example.com');
  });

  it('turns network failures into an ApiError with status 0', async () => {
    mockFetch(new TypeError('fetch failed'));
    await expect(getProjects()).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    });
  });

  it('exposes field errors from a 400 response', async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          error: 'Please check the highlighted fields.',
          fields: { email: 'Please enter a valid email address.' },
        }),
        { status: 400 },
      ),
    );

    const error = await sendMessage(payload).catch((caught) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Please check the highlighted fields.');
    expect(error.fields).toEqual({ email: 'Please enter a valid email address.' });
  });

  it('rejects an empty success body', async () => {
    mockFetch(new Response('', { status: 200 }));
    await expect(getProjects()).rejects.toMatchObject({
      message: 'The server returned an empty response.',
      status: 200,
    });
  });
});
