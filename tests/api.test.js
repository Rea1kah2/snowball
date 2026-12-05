import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/journal.js';

function makeRes() {
  const res = {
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
  return res;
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

function stubUpstash() {
  const kv = new Map();
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (_url, opts) => {
    const cmd = JSON.parse(opts.body);
    if (cmd[0] === 'GET') {
      const val = kv.has(cmd[1]) ? kv.get(cmd[1]) : null;
      return { ok: true, status: 200, json: async () => ({ result: val }) };
    }
    if (cmd[0] === 'SET') {
      kv.set(cmd[1], cmd[2]);
      return { ok: true, status: 200, json: async () => ({ result: 'OK' }) };
    }
    return { ok: false, status: 400, json: async () => ({ error: 'bad cmd' }) };
  };
  return () => {
    globalThis.fetch = origFetch;
  };
}

const BASE_ENV = {
  SNOWBALL_PASSCODE: 'rahasia-123',
  KV_REST_API_URL: 'https://fake-upstash.example',
  KV_REST_API_TOKEN: 'fake-token'
};

test('returns 500 when SNOWBALL_PASSCODE is unset', async () => {
  await withEnv({ ...BASE_ENV, SNOWBALL_PASSCODE: undefined }, async () => {
    const res = makeRes();
    await handler({ method: 'GET', headers: { authorization: 'Bearer x' } }, res);
    assert.equal(res.statusCode, 500);
  });
});

test('returns 401 on missing or wrong passcode', async () => {
  await withEnv(BASE_ENV, async () => {
    const res1 = makeRes();
    await handler({ method: 'GET', headers: {} }, res1);
    assert.equal(res1.statusCode, 401);

    const res2 = makeRes();
    await handler({ method: 'GET', headers: { authorization: 'Bearer salah' } }, res2);
    assert.equal(res2.statusCode, 401);
  });
});

test('GET empty returns empty doc; PUT then GET roundtrips', async () => {
  const restore = stubUpstash();
  try {
    await withEnv(BASE_ENV, async () => {
      const headers = { authorization: 'Bearer rahasia-123' };

      const r1 = makeRes();
      await handler({ method: 'GET', headers }, r1);
      assert.equal(r1.statusCode, 200);
      assert.deepEqual(r1.body, { version: 1, notes: [], reviews: [] });

      const sampleDoc = {
        version: 1,
        notes: [
          { id: 'n1', date: '2026-12-05', type: 'learned', text: 'Inner scorecard', createdAt: '2026-12-05T10:00:00Z', updatedAt: '2026-12-05T10:00:00Z' }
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
  } finally {
    restore();
  }
});

test('PUT rejects payloads larger than 900KB with 413', async () => {
  const restore = stubUpstash();
  try {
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
  } finally {
    restore();
  }
});

test('PUT rejects invalid schema with 400', async () => {
  const restore = stubUpstash();
  try {
    await withEnv(BASE_ENV, async () => {
      const res = makeRes();
      await handler(
        { method: 'PUT', headers: { authorization: 'Bearer rahasia-123' }, body: { version: 2, notes: 'nope' } },
        res
      );
      assert.equal(res.statusCode, 400);
    });
  } finally {
    restore();
  }
});
