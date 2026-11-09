import { ApiError } from './errors.js';

// raw: строка; результат: безопасное положительное целое либо null.
export function parsePositiveId(raw) {
  if (typeof raw !== 'string') return null;
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
}

// URLSearchParams -> { completed: boolean|null, priority: string|null,
// categoryId: number|null, q: string }. Ошибка: ApiError(400, 'INVALID_QUERY', ...).
// Неизвестные и повторяющиеся параметры запрещены. Правила — в методичке.
export function parseFilters(searchParams) {
  const allowedKeys = new Set(['completed', 'priority', 'categoryId', 'q']);
  const seenKeys = new Set();

  for (const key of searchParams.keys()) {
    if (!allowedKeys.has(key)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр запроса: ${key}`);
    }
    if (seenKeys.has(key)) {
      throw new ApiError(400, 'INVALID_QUERY', `Повторяющийся параметр запроса: ${key}`);
    }
    seenKeys.add(key);
  }

  let completed = null;
  if (searchParams.has('completed')) {
    const rawCompleted = searchParams.get('completed');
    if (rawCompleted === 'true') {
      completed = true;
    } else if (rawCompleted === 'false') {
      completed = false;
    } else {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр completed должен быть "true" или "false".');
    }
  }

  let priority = null;
  if (searchParams.has('priority')) {
    const rawPriority = searchParams.get('priority');
    if (['low', 'medium', 'high'].includes(rawPriority)) {
      priority = rawPriority;
    } else {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр priority должен быть "low", "medium" или "high".');
    }
  }

  let categoryId = null;
  if (searchParams.has('categoryId')) {
    const rawCat = searchParams.get('categoryId');
    const parsedId = parsePositiveId(rawCat);
    if (parsedId === null) {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр categoryId должен быть положительным целым числом.');
    }
    categoryId = parsedId;
  }

  let q = '';
  if (searchParams.has('q')) {
    const rawQ = searchParams.get('q');
    const trimmedQ = rawQ.trim();
    if (trimmedQ.length > 100) {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр q не должен превышать 100 символов.');
    }
    q = trimmedQ;
  }

  return { completed, priority, categoryId, q };
}
