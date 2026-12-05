import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { DOC_VERSION, emptyDoc } from '../lib/store.js';

const DOC_ID = 'snowball:v1:doc';
const MAX_BODY_BYTES = 900 * 1024;

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL ||
    ''
  );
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

function defaultGetSql() {
  const url = getDatabaseUrl();
  if (!url) {
    const err = new Error('Server misconfigured: DATABASE_URL not set');
    err.status = 500;
    throw err;
  }
  return neon(url);
}

export function createHandler(getSql = defaultGetSql) {
  let tableReady = false;

  async function ensureTable(sql) {
    if (tableReady) return;
    await sql`
      CREATE TABLE IF NOT EXISTS snowball_docs (
        id TEXT PRIMARY KEY,
        doc JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    tableReady = true;
  }

  return async function handler(req, res) {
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
      const sql = getSql();
      await ensureTable(sql);

      if (req.method === 'GET') {
        const rows = await sql`SELECT doc FROM snowball_docs WHERE id = ${DOC_ID}`;
        if (!rows || rows.length === 0 || rows[0]?.doc == null) {
          return res.status(200).json(emptyDoc());
        }
        const parsed =
          typeof rows[0].doc === 'string' ? JSON.parse(rows[0].doc) : rows[0].doc;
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
        const payload = JSON.stringify(cleanDoc);
        await sql`
          INSERT INTO snowball_docs (id, doc, updated_at)
          VALUES (${DOC_ID}, ${payload}::jsonb, NOW())
          ON CONFLICT (id)
          DO UPDATE SET doc = EXCLUDED.doc, updated_at = NOW()
        `;
        return res.status(200).json({ ok: true, notes: cleanDoc.notes.length });
      }

      return res.status(405).json({ error: 'Method not allowed' });
    } catch (err) {
      const status = err.status || 500;
      return res.status(status).json({ error: err.message || 'Internal server error' });
    }
  };
}

export default createHandler();
