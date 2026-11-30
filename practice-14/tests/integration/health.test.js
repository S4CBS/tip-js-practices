import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withServer(options, run) {
  const running = await startServer(createApp(options));
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  const base = createFakeStore();
  const throwingStore = {
    ...base,
    async ping() {
      throw new Error('ping must not be called for liveness');
    },
  };
  await withServer({ store: throwingStore, releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/live');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ok' });
  });
});

test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  await withServer({ store: createFakeStore(), releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/ready');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
  });
});

test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  const base = createFakeStore();
  const brokenStore = {
    ...base,
    async ping() {
      throw Object.assign(new Error('secret connection failed 08006'), { code: '08006' });
    },
  };
  await withServer({ store: brokenStore, releaseVersion: '1.0.0' }, async (origin) => {
    const { response, body } = await request(origin, '/health/ready');
    assert.equal(response.status, 503);
    assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
    assert.doesNotMatch(JSON.stringify(body), /08006|secret/);
  });
});

test('Вариант 8: превышение настроенного JSON_BODY_LIMIT возвращает 413 PAYLOAD_TOO_LARGE', async () => {
  await withServer({ store: createFakeStore(), jsonBodyLimit: 256 }, async (origin) => {
    const oversized = JSON.stringify({
      title: 'x'.repeat(300),
      priority: 'high',
      categoryId: 2,
    });
    const { response, body } = await request(origin, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: oversized,
    });
    assert.equal(response.status, 413);
    assert.equal(body.error.code, 'PAYLOAD_TOO_LARGE');
  });
});
