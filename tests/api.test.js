import test from 'node:test';
import assert from 'node:assert/strict';
import defaultHandler, { createHandler } from '../api/journal.js';

function makeRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    ended: false,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      this.body = obj;
      this.ended = true;
      return this;
    },
    end() {
      this.ended = true;
      return this;
    }
  };
}

function withEnv(vars, fn) {
  const prev = {};
  for (const k of Object.keys(vars)) {
    prev[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const k of Object.keys(vars)) {
        if (prev[k] === undefined) delete process.env[k];
        else process.env[k] = prev[k];
      }
    });
}

function makeFakeSql() {
  const rows = new Map();
  let tableCreated = false;
  const sql = async (strings, ...values) => {
    const query = strings.join('?').trim().toUpperCase();
    if (query.startsWith('CREATE TABLE')) {
      tableCreated = true;
      return [];
    }
    if (query.startsWith('SELECT DOC')) {
      const id = values[0];
      return rows.has(id) ? [{ doc: rows.get(id) }] : [];
    }
    if (query.startsWith('INSERT INTO SNOWBALL_DOCS')) {
      const [id, jsonStr] = values;
      rows.set(id, JSON.parse(jsonStr));
      return [];
    }
    throw new Error(`Unexpected query: ${query}`);
  };
  return { sql, isTableCreated: () => tableCreated };
}

const BASE_ENV = {
  SNOWBALL_PASSCODE: 'rahasia-123',
  DATABASE_URL: undefined,
  POSTGRES_URL: undefined,
  NEON_DATABASE_URL: undefined,
  STORAGE_DATABASE_URL: undefined,
  STORAGE_POSTGRES_URL: undefined
};

test('returns 500 when SNOWBALL_PASSCODE is unset', async () => {
  await withEnv({ ...BASE_ENV, SNOWBALL_PASSCODE: undefined }, async () => {
    const res = makeRes();
    await defaultHandler({ method: 'GET', headers: { authorization: 'Bearer x' } }, res);
    assert.equal(res.statusCode, 500);
  });
});

test('returns 500 when DATABASE_URL is unset', async () => {
  await withEnv(BASE_ENV, async () => {
    const res = makeRes();
    await defaultHandler({ method: 'GET', headers: { authorization: 'Bearer rahasia-123' } }, res);
    assert.equal(res.statusCode, 500);
    assert.match(res.body.error, /DATABASE_URL/);
  });
});

test('returns 401 on missing or wrong passcode', async () => {
  const { sql } = makeFakeSql();
  const handler = createHandler(() => sql);
  await withEnv(BASE_ENV, async () => {
    const res1 = makeRes();
    await handler({ method: 'GET', headers: {} }, res1);
    assert.equal(res1.statusCode, 401);

    const res2 = makeRes();
    await handler({ method: 'GET', headers: { authorization: 'Bearer salah' } }, res2);
    assert.equal(res2.statusCode, 401);
  });
});

test('GET empty returns empty doc and creates table; PUT then GET roundtrips', async () => {
  const fake = makeFakeSql();
  const handler = createHandler(() => fake.sql);
  await withEnv(BASE_ENV, async () => {
    const headers = { authorization: 'Bearer rahasia-123' };

    const r1 = makeRes();
    await handler({ method: 'GET', headers }, r1);
    assert.equal(r1.statusCode, 200);
    assert.equal(fake.isTableCreated(), true);
    assert.deepEqual(r1.body, { version: 1, notes: [], reviews: [] });

    const sampleDoc = {
      version: 1,
      notes: [
        {
          id: 'n1',
          date: '2026-12-05',
          type: 'learned',
          text: 'Inner scorecard',
          createdAt: '2026-12-05T10:00:00Z',
          updatedAt: '2026-12-05T10:00:00Z'
        }
      ],
      reviews: [{ week: '2026-W49', text: 'Minggu yang tenang', updatedAt: '2026-12-05T11:00:00Z' }]
    };

    const r2 = makeRes();
    await handler({ method: 'PUT', headers, body: sampleDoc }, r2);
    assert.equal(r2.statusCode, 200);
    assert.equal(r2.body.ok, true);

    const r3 = makeRes();
    await handler({ method: 'GET', headers }, r3);
    assert.equal(r3.statusCode, 200);
    assert.deepEqual(r3.body, sampleDoc);
  });
});

test('PUT rejects payloads larger than 900KB with 413', async () => {
  const { sql } = makeFakeSql();
  const handler = createHandler(() => sql);
  await withEnv(BASE_ENV, async () => {
    const huge = {
      version: 1,
      notes: [{ id: 'big', date: '2026-12-05', type: 'learned', text: 'x'.repeat(950 * 1024) }],
      reviews: []
    };
    const res = makeRes();
    await handler(
      { method: 'PUT', headers: { authorization: 'Bearer rahasia-123' }, body: huge },
      res
    );
    assert.equal(res.statusCode, 413);
  });
});

test('PUT rejects invalid schema with 400', async () => {
  const { sql } = makeFakeSql();
  const handler = createHandler(() => sql);
  await withEnv(BASE_ENV, async () => {
    const res = makeRes();
    await handler(
      { method: 'PUT', headers: { authorization: 'Bearer rahasia-123' }, body: { version: 2, notes: 'nope' } },
      res
    );
    assert.equal(res.statusCode, 400);
  });
});
