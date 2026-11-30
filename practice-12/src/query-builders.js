export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

const UPDATE_FIELDS = [
  ['title', 'title'],
  ['completed', 'completed'],
  ['priority', 'priority'],
  ['categoryId', 'category_id'],
];
const ALLOWED_UPDATE_KEYS = new Set(UPDATE_FIELDS.map(([key]) => key));

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters = {}) {
  const conditions = [];
  const values = [];

  if (filters.completed !== null && filters.completed !== undefined) {
    values.push(filters.completed);
    conditions.push(`completed = $${values.length}`);
  }
  if (filters.priority !== null && filters.priority !== undefined && filters.priority !== '') {
    values.push(filters.priority);
    conditions.push(`priority = $${values.length}`);
  }
  if (filters.categoryId !== null && filters.categoryId !== undefined) {
    values.push(filters.categoryId);
    conditions.push(`category_id = $${values.length}`);
  }
  if (typeof filters.q === 'string' && filters.q.length > 0) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }

  const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  return {
    text: `SELECT ${taskColumns.trim()} FROM public.tasks${whereClause} ORDER BY id`,
    values,
  };
}

export function buildUpdateTaskQuery(id, changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    throw new TypeError('Набор изменений должен быть объектом.');
  }

  for (const key of Object.keys(changes)) {
    if (!ALLOWED_UPDATE_KEYS.has(key)) {
      throw new Error(`Неизвестное поле для обновления: ${key}`);
    }
  }

  const assignments = [];
  const values = [];

  for (const [key, column] of UPDATE_FIELDS) {
    if (Object.hasOwn(changes, key)) {
      values.push(changes[key]);
      assignments.push(`${column} = $${values.length}`);
    }
  }

  if (assignments.length === 0) {
    throw new Error('Отсутствуют поля для изменения.');
  }

  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns.trim()}`,
    values,
  };
}
