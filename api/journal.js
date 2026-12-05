import crypto from 'node:crypto';
import { DOC_VERSION, emptyDoc } from '../lib/store.js';

const REDIS_KEY = 'snowball:v1:doc';
const MAX_BODY_BYTES = 900 * 1024;

function getKvCredentials() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.STORAGE_KV_REST_API_URL ||
    process.env.VERCEL_KV_REST_API_URL;
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.STORAGE_KV_REST_API_TOKEN ||
    process.env.VERCEL_KV_REST_API_TOKEN;
  return { url, token };
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function checkAuth(req) {
  const expected = process.env.SNOWBALL_PASSCODE;
  if (!expected) {
    return { ok: false, status: 500, error: 'Server misconfigured: SNOWBALL_PASSCODE not set' };
  }
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  if (!header.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }
  const provided = header.slice('Bearer '.length);
  if (!safeEqual(provided, expected)) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }
  return { ok: true };
}

async function kvCommand(args) {
  const { url, token } = getKvCredentials();
  if (!url || !token) {
    const err = new Error('Upstash Redis credentials not configured');
    err.status = 500;
    throw err;
  }
  const base = url.replace(/\/+$/, '');
  const res = await fetch(`${base}/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!res.ok) {
    const err = new Error(`Upstash error: HTTP ${res.status}`);
    err.status = 502;
    throw err;
  }
  return res.json();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const auth = checkAuth(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    if (req.method === 'GET') {
      const data = await kvCommand(['GET', REDIS_KEY]);
      if (!data || data.result == null) {
        return res.status(200).json(emptyDoc());
      }
      const parsed =
        typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      return res.status(200).json(parsed);
    }

    if (req.method === 'PUT') {
      const rawBody =
        typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
      if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
        return res.status(413).json({ error: 'Payload too large (max 900KB)' });
      }
      let doc;
      try {
        doc = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body' });
      }
      if (
        !doc ||
        typeof doc !== 'object' ||
        doc.version !== DOC_VERSION ||
        !Array.isArray(doc.notes)
      ) {
        return res
          .status(400)
          .json({ error: 'Invalid document: version must be 1 and notes must be an array' });
      }
      const cleanDoc = {
        version: DOC_VERSION,
        notes: doc.notes,
        reviews: Array.isArray(doc.reviews) ? doc.reviews : []
      };
      await kvCommand(['SET', REDIS_KEY, JSON.stringify(cleanDoc)]);
      return res.status(200).json({ ok: true, notes: cleanDoc.notes.length });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || 'Internal server error' });
  }
}
