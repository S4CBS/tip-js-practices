import { randomUUID } from 'node:crypto';

const LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEYS = new Set(['password', 'authorization', 'cookie', 'connectionstring']);

function redactValue(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen));
  }

  const copy = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      copy[key] = '[REDACTED]';
    } else {
      copy[key] = redactValue(entry, seen);
    }
  }
  return copy;
}

export function createLogger({
  level = 'info',
  output = process.stdout,
  clock = () => new Date(),
} = {}) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error(`Неизвестный уровень логирования: ${level}`);
  }
  const threshold = LEVELS[level];

  function write(entryLevel, event, fields = {}) {
    if (LEVELS[entryLevel] < threshold) {
      return;
    }
    const safeFields = redactValue(fields && typeof fields === 'object' ? fields : {});
    const record = {
      ...safeFields,
      timestamp: new Date(clock()).toISOString(),
      level: entryLevel,
      event,
    };
    output.write(`${JSON.stringify(record)}\n`);
  }

  return {
    debug: (event, fields) => write('debug', event, fields),
    info: (event, fields) => write('info', event, fields),
    warn: (event, fields) => write('warn', event, fields),
    error: (event, fields) => write('error', event, fields),
  };
}

export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
} = {}) {
  if (!logger || typeof logger.info !== 'function') {
    throw new TypeError('Для requestLogger требуется logger.');
  }

  return (req, res, next) => {
    const requestId = createRequestId();
    const startedAt = clock();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      const rawUrl = req.originalUrl || req.url || '/';
      const path = rawUrl.split('?')[0];
      const durationMs = Math.max(0, Number((clock() - startedAt).toFixed(2)));
      logger.info('http_request', {
        requestId,
        method: req.method,
        path,
        status: res.statusCode,
        durationMs,
      });
    });

    next();
  };
}
