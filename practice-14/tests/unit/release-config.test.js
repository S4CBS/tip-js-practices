import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

const baseEnv = { DATABASE_URL: 'postgresql://user:pass@127.0.0.1:5432/tip_tasks_test' };

test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  assert.equal(readConfig({ ...baseEnv, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const host of ['', '   ', '127.0.0.1 ', 'a'.repeat(256)]) {
    assert.throws(() => readConfig({ ...baseEnv, API_HOST: host }), /API_HOST/, host);
  }
});

test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const config = readConfig(baseEnv);
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.environment, 'development');
  assert.equal(config.logLevel, 'info');
  assert.equal(config.releaseVersion, '0.0.0-local');
  assert.equal(config.jsonBodyLimit, 16384);
});

test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  assert.throws(() => readConfig({ ...baseEnv, NODE_ENV: 'staging' }), /NODE_ENV/);
  assert.throws(() => readConfig({ ...baseEnv, LOG_LEVEL: 'trace' }), /LOG_LEVEL/);
  for (const version of ['', '1.0.0 beta', 'v1/0', 'a'.repeat(65)]) {
    assert.throws(
      () => readConfig({ ...baseEnv, RELEASE_VERSION: version }),
      /RELEASE_VERSION/,
      version,
    );
  }
});

test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.throws(
    () => readConfig({ ...baseEnv, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /ENABLE_DEBUG_RESET/,
  );
  const prod = readConfig({ ...baseEnv, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'false' });
  assert.equal(prod.environment, 'production');
  assert.equal(prod.enableDebugReset, false);
});

test('Вариант 8: readConfig проверяет JSON_BODY_LIMIT и отклоняет некорректные значения', () => {
  assert.equal(readConfig({ ...baseEnv, JSON_BODY_LIMIT: '1024' }).jsonBodyLimit, 1024);
  for (const badLimit of ['100', 'abc', '2000000']) {
    assert.throws(
      () => readConfig({ ...baseEnv, JSON_BODY_LIMIT: badLimit }),
      /JSON_BODY_LIMIT/,
      badLimit,
    );
  }
});
