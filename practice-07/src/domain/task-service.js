export function validateTaskDraft(draft, categories = []) {
  const errors = {};

  // Title validation
  if (typeof draft?.title !== 'string') {
    errors.title = 'Название должно быть строкой.';
  } else {
    const trimmedTitle = draft.title.trim();
    if (trimmedTitle.length < 1 || trimmedTitle.length > 100) {
      errors.title = 'Название должно содержать от 1 до 100 символов.';
    }
  }

  // Priority validation
  const allowedPriorities = ['low', 'medium', 'high'];
  if (!allowedPriorities.includes(draft?.priority)) {
    errors.priority = 'Выберите приоритет: низкий, средний или высокий.';
  }

  // Category validation
  const rawCat = draft?.categoryId;
  const catNum = Number(rawCat);
  if (
    rawCat === '' ||
    rawCat === null ||
    rawCat === undefined ||
    !Number.isInteger(catNum) ||
    catNum <= 0 ||
    String(rawCat).trim() !== String(catNum) ||
    !categories.some((c) => c.id === catNum)
  ) {
    errors.categoryId = 'Укажите существующую категорию.';
  }

  const valid = Object.keys(errors).length === 0;
  const value = valid
    ? {
        title: draft.title.trim(),
        priority: draft.priority,
        categoryId: Number(draft.categoryId),
      }
    : null;

  return { valid, value, errors };
}

export function selectTasks(tasks = [], filters = {}) {
  const q = filters.q ? filters.q.trim().toLowerCase() : '';
  const completed = filters.completed;
  const priority = filters.priority;
  const categoryId = filters.categoryId !== '' && filters.categoryId !== undefined && filters.categoryId !== null
    ? Number(filters.categoryId)
    : null;

  return tasks.filter((task) => {
    if (q && !task.title.toLowerCase().includes(q)) {
      return false;
    }
    if (completed === 'true' && !task.completed) {
      return false;
    }
    if (completed === 'false' && task.completed) {
      return false;
    }
    if (priority && task.priority !== priority) {
      return false;
    }
    if (categoryId !== null && !Number.isNaN(categoryId) && task.categoryId !== categoryId) {
      return false;
    }
    return true;
  });
}

export function getTaskStats(tasks = []) {
  const total = tasks.length;
  let completed = 0;
  for (const t of tasks) {
    if (t.completed) completed++;
  }
  return {
    total,
    completed,
    active: total - completed,
  };
}

export function addTask(tasks = [], value, id) {
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    throw new TypeError('id должен быть положительным целым числом.');
  }
  if (tasks.some((t) => t.id === id)) {
    throw new Error(`Задача с id = ${id} уже существует.`);
  }
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks = [], id, value) {
  if (!tasks.some((t) => t.id === id)) {
    return tasks;
  }
  return tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          title: value.title,
          priority: value.priority,
          categoryId: value.categoryId,
        }
      : task
  );
}

export function toggleTask(tasks = [], id) {
  if (!tasks.some((t) => t.id === id)) {
    return tasks;
  }
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
}

export function removeTask(tasks = [], id) {
  if (!tasks.some((t) => t.id === id)) {
    return tasks;
  }
  return tasks.filter((task) => task.id !== id);
}
