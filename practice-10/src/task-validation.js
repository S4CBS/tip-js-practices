import { ApiError } from './errors.js';

const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);
const CREATE_ALLOWED = new Set(['title', 'priority', 'categoryId']);
const PATCH_ALLOWED = new Set(['title', 'priority', 'categoryId', 'completed']);

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    const details = Object.create(null);
    details.body = 'Тело запроса должно быть JSON-объектом.';
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }

  const keys = Object.keys(value);
  const details = Object.create(null);

  if (partial && keys.length === 0) {
    details.body = 'Нужно передать хотя бы одно поле для обновления.';
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }

  const allowed = partial ? PATCH_ALLOWED : CREATE_ALLOWED;
  for (const key of keys) {
    if (!allowed.has(key)) {
      details[key] = `Недопустимое поле "${key}".`;
    }
  }

  if (!partial) {
    for (const requiredKey of CREATE_ALLOWED) {
      if (!Object.hasOwn(value, requiredKey)) {
        details[requiredKey] = `Поле "${requiredKey}" обязательно.`;
      }
    }
  }

  const normalized = {};

  if (Object.hasOwn(value, 'title')) {
    if (typeof value.title !== 'string') {
      details.title = 'Название должно быть строкой.';
    } else {
      const trimmed = value.title.trim();
      if (trimmed.length < 1 || trimmed.length > 100) {
        details.title = 'Название должно содержать от 1 до 100 символов.';
      } else {
        normalized.title = trimmed;
      }
    }
  }

  if (Object.hasOwn(value, 'priority')) {
    if (typeof value.priority !== 'string' || !VALID_PRIORITIES.has(value.priority)) {
      details.priority = 'Приоритет должен быть low, medium или high.';
    } else {
      normalized.priority = value.priority;
    }
  }

  if (Object.hasOwn(value, 'categoryId')) {
    const cid = value.categoryId;
    if (typeof cid !== 'number' || !Number.isSafeInteger(cid) || cid <= 0) {
      details.categoryId = 'categoryId должен быть положительным целым числом.';
    } else if (categoryIds && !categoryIds.has(cid)) {
      details.categoryId = 'Указанная категория не найдена.';
    } else {
      normalized.categoryId = cid;
    }
  }

  if (partial && Object.hasOwn(value, 'completed')) {
    if (typeof value.completed !== 'boolean') {
      details.completed = 'Поле completed должно быть логическим значением.';
    } else {
      normalized.completed = value.completed;
    }
  }

  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }

  return normalized;
}
