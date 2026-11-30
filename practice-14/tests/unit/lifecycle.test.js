import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const order = [];
  const logs = [];
  const server = {
    close(cb) {
      order.push('server.close');
      cb();
    },
  };
  const pool = {
    async end() {
      order.push('pool.end');
    },
  };
  const logger = {
    info(event, fields) {
      logs.push({ event, ...fields });
    },
  };

  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 200 });
  await shutdown('SIGTERM');

  assert.deepEqual(order, ['server.close', 'pool.end']);
  assert.equal(logs[0].event, 'shutdown_started');
  assert.equal(logs[1].event, 'shutdown_completed');
  assert.equal(logs[1].signal, 'SIGTERM');
});

test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let closeCount = 0;
  let endCount = 0;
  const server = {
    close(cb) {
      closeCount += 1;
      setTimeout(cb, 10);
    },
  };
  const pool = {
    async end() {
      endCount += 1;
    },
  };

  const shutdown = createShutdown({ server, pool, timeoutMs: 200 });
  const first = shutdown('SIGINT');
  const second = shutdown('SIGTERM');
  assert.equal(first, second);
  await Promise.all([first, second]);

  assert.equal(closeCount, 1);
  assert.equal(endCount, 1);
});

test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  const logs = [];
  const server = {
    close() {
      // Намеренно не вызываем callback, имитируя зависшее соединение.
    },
  };
  const pool = {
    async end() {},
  };
  const logger = {
    info() {},
    error(event, fields) {
      logs.push({ event, ...fields });
    },
  };

  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 25 });
  await assert.rejects(() => shutdown('SIGTERM'), /Таймаут завершения/);
  assert.equal(logs[0].event, 'shutdown_timeout');
});
