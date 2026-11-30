import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { createLogger, requestLogger } from '../../src/logger.js';

function createBufferOutput() {
  const lines = [];
  return {
    lines,
    write(chunk) {
      lines.push(chunk);
    },
  };
}

test('logger пишет одну JSON-запись с обязательными полями', () => {
  const output = createBufferOutput();
  const logger = createLogger({
    level: 'info',
    output,
    clock: () => new Date('2026-11-30T12:00:00.000Z'),
  });
  logger.info('server_started', { port: 5505 });
  assert.equal(output.lines.length, 1);
  assert.ok(output.lines[0].endsWith('\n'));
  const parsed = JSON.parse(output.lines[0]);
  assert.deepEqual(parsed, {
    timestamp: '2026-11-30T12:00:00.000Z',
    level: 'info',
    event: 'server_started',
    port: 5505,
  });
});

test('logger отбрасывает события ниже настроенного уровня', () => {
  const output = createBufferOutput();
  const logger = createLogger({ level: 'warn', output });
  logger.debug('dbg', {});
  logger.info('inf', {});
  logger.warn('wrn', {});
  logger.error('err', {});
  assert.equal(output.lines.length, 2);
  assert.equal(JSON.parse(output.lines[0]).level, 'warn');
  assert.equal(JSON.parse(output.lines[1]).level, 'error');
});

test('logger скрывает password, authorization, cookie и connectionString', () => {
  const output = createBufferOutput();
  const logger = createLogger({ level: 'info', output });
  logger.info('audit', {
    password: '123',
    Authorization: 'Bearer secret',
    nested: {
      Cookie: 'sid=abc',
      connectionString: 'postgresql://tip_app:secret@127.0.0.1/db',
      safe: 'visible',
    },
  });
  const parsed = JSON.parse(output.lines[0]);
  assert.equal(parsed.password, '[REDACTED]');
  assert.equal(parsed.Authorization, '[REDACTED]');
  assert.equal(parsed.nested.Cookie, '[REDACTED]');
  assert.equal(parsed.nested.connectionString, '[REDACTED]');
  assert.equal(parsed.nested.safe, 'visible');
});

test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', () => {
  const output = createBufferOutput();
  const logger = createLogger({
    level: 'info',
    output,
    clock: () => new Date('2026-11-30T12:00:00.000Z'),
  });
  let tick = 10;
  const middleware = requestLogger({
    logger,
    createRequestId: () => 'req-fixed-1',
    clock: () => {
      const value = tick;
      tick += 4.5;
      return value;
    },
  });

  const headers = {};
  const req = { method: 'GET', originalUrl: '/api/tasks?q=secret' };
  const res = Object.assign(new EventEmitter(), {
    statusCode: 200,
    setHeader(name, value) {
      headers[name] = value;
    },
  });

  let nextCalled = false;
  middleware(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(headers['X-Request-Id'], 'req-fixed-1');

  res.emit('finish');
  assert.equal(output.lines.length, 1);
  const entry = JSON.parse(output.lines[0]);
  assert.equal(entry.event, 'http_request');
  assert.equal(entry.requestId, 'req-fixed-1');
  assert.equal(entry.method, 'GET');
  assert.equal(entry.path, '/api/tasks');
  assert.equal(entry.status, 200);
  assert.equal(entry.durationMs, 4.5);
});
