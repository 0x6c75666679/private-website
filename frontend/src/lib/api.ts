import type { ContactPayload, ContactResponse, Profile, ProjectsResponse } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  } catch {
    throw new ApiError('The server did not respond. Check your connection and try again.', 0);
  }

  const text = await response.text();
  let body: unknown = null;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!response.ok) {
    const errorBody = (body && typeof body === 'object' ? body : {}) as {
      error?: unknown;
      fields?: unknown;
    };

    const message =
      typeof errorBody.error === 'string' ? errorBody.error : `Request failed (${response.status}).`;

    let fields: Record<string, string> | undefined;

    if (errorBody.fields && typeof errorBody.fields === 'object' && !Array.isArray(errorBody.fields)) {
      fields = {};
      for (const [key, value] of Object.entries(errorBody.fields)) {
        if (typeof value === 'string') {
          fields[key] = value;
        }
      }
    }

    throw new ApiError(message, response.status, fields);
  }

  if (body === null) {
    throw new ApiError('The server returned an empty response.', response.status);
  }

  return body as T;
}

export function getProfile(): Promise<Profile> {
  return request<Profile>('/api/profile');
}

export function getProjects(): Promise<ProjectsResponse> {
  return request<ProjectsResponse>('/api/projects');
}

export function sendMessage(payload: ContactPayload): Promise<ContactResponse> {
  return request<ContactResponse>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
