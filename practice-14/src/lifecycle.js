export function createShutdown({ server, pool, logger, timeoutMs = 10000 } = {}) {
  let pending = null;

  return function shutdown(signal = 'SIGTERM') {
    if (pending) {
      return pending;
    }

    logger?.info?.('shutdown_started', { signal });

    const closeResources = async () => {
      if (server && typeof server.close === 'function') {
        await new Promise((resolve, reject) => {
          server.close((error) => {
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          });
        });
      }
      if (pool && typeof pool.end === 'function') {
        await pool.end();
      }
      logger?.info?.('shutdown_completed', { signal });
    };

    let timer;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const error = new Error(`Таймаут завершения работы (${timeoutMs} мс).`);
        logger?.error?.('shutdown_timeout', { signal, timeoutMs });
        reject(error);
      }, timeoutMs);
    });

    pending = Promise.race([closeResources(), timeoutPromise]).finally(() => {
      clearTimeout(timer);
    });

    return pending;
  };
}
