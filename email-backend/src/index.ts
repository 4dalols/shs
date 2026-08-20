export interface Env {
  MAILGUN_KEY: string;
}

type Field = { name: string; value: string };

const ALLOWED_ORIGINS = [
  'https://stevenson.space',
  'https://www.stevenson.space',
  'http://localhost:8080',
];

const MAX_FIELDS = 25;
const MAX_NAME_LENGTH = 100;
const MAX_VALUE_LENGTH = 2000;
const MAX_BODY_BYTES = 20 * 1024;

// Cloudflare Pages preview deploys of this site, e.g. https://pr-123.shs.pages.dev
const ALLOWED_ORIGIN_PATTERN = /^https:\/\/[a-z0-9-]+\.shs\.pages\.dev$/;

const isAllowedOrigin = (origin: string | null): boolean => (
  origin !== null && (ALLOWED_ORIGINS.includes(origin) || ALLOWED_ORIGIN_PATTERN.test(origin))
);

const EMAIL_PATTERN = /^[^\s@,;:<>]+@[^\s@,;:<>]+\.[^\s@,;:<>]+$/;

const corsHeaders = (origin: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (origin !== null && isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
};

const escapeHtml = (text: string): string => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// only accept a flat list of { name, value } strings, and cap the size of everything
const parseFields = (body: unknown): Field[] | null => {
  if (!Array.isArray(body) || body.length === 0 || body.length > MAX_FIELDS) {
    return null;
  }
  const fields: Field[] = [];
  for (const entry of body) {
    if (typeof entry !== 'object' || entry === null) return null;
    const { name, value } = entry as Record<string, unknown>;
    if (typeof name !== 'string' || typeof value !== 'string') return null;
    if (name.length === 0 || name.length > MAX_NAME_LENGTH) return null;
    if (value.length === 0 || value.length > MAX_VALUE_LENGTH) return null;
    fields.push({ name, value });
  }
  return fields;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { ...headers, Allow: 'POST, OPTIONS' },
      });
    }

    // the worker is only meant to serve the site's own forms, so require a known origin
    if (!isAllowedOrigin(origin)) {
      return new Response('Forbidden', { status: 403, headers });
    }

    if (!env.MAILGUN_KEY) {
      console.error('MAILGUN_KEY is not configured');
      return new Response('Internal Server Error', { status: 500, headers });
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > MAX_BODY_BYTES) {
      return new Response('Payload Too Large', { status: 413, headers });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch (e) {
      return new Response('Bad Request', { status: 400, headers });
    }

    const fields = parseFields(body);
    if (fields === null) {
      return new Response('Bad Request', { status: 400, headers });
    }

    const parsedMessage = fields.map(({ name, value }) => `${name}: ${value}`).join('\n');
    const replyTo = fields.find(({ name }) => name === 'contact-address')?.value.trim();

    const emailBody = new URLSearchParams();
    emailBody.append('from', 'stevenson.space Document Request <documents@stevenson.space>');
    emailBody.append('to', 'admin@stevenson.space');
    if (replyTo && replyTo.length <= 254 && EMAIL_PATTERN.test(replyTo)) {
      emailBody.append('h:Reply-To', replyTo);
    }
    emailBody.append('subject', '📚 New Document Request');
    emailBody.append('text', parsedMessage);
    emailBody.append('html', escapeHtml(parsedMessage).replace(/\n/g, '<br>'));

    try {
      const res = await fetch('https://api.mailgun.net/v3/stevenson.space/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${btoa(`api:${env.MAILGUN_KEY}`)}`,
        },
        body: emailBody.toString(),
      });
      if (res.ok) {
        return new Response('OK', { status: 200, headers });
      }
      console.error(`Mailgun request failed with status ${res.status}`);
      return new Response('Internal Server Error', { status: 500, headers });
    } catch (e) {
      console.error(e);
      return new Response('Internal Server Error', { status: 500, headers });
    }
  },
};
