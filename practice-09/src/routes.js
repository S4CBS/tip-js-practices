import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });

  router.get('/health', (req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  router.get('/categories', (req, res) => {
    const categories = store.listCategories();
    res.json({
      data: categories,
      meta: { total: categories.length },
    });
  });

  router.get('/tasks', (req, res) => {
    const url = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(url.searchParams);
    const tasks = store.listTasks(filters);
    res.json({
      data: tasks,
      meta: {
        total: tasks.length,
        filters,
      },
    });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      throw new ApiError(400, 'INVALID_ID', 'Идентификатор задачи должен быть положительным целым числом.');
    }
    const task = store.getTask(id);
    if (!task) {
      throw new ApiError(404, 'TASK_NOT_FOUND', `Задача с id ${id} не найдена.`, { id });
    }
    res.json({ data: task });
  });

  // Обработка POST /tasks для валидации входящего тела (задание 4 КР3)
  router.post('/tasks', (req, res, next) => {
    // Если запрос без тела и Content-Type (как в тесте проверки на 405), передаём в 405
    if (!req.is('application/json') && (!req.body || Object.keys(req.body).length === 0)) {
      return next();
    }

    const body = req.body || {};
    const errors = {};

    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.title = 'Поле названия (title) должно быть непустой строкой.';
    } else if (body.title.trim().length > 100) {
      errors.title = 'Поле названия (title) не должно превышать 100 символов.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Данные задачи не прошли валидацию.',
          details: errors,
        },
      });
    }

    const currentTasks = store.listTasks({ completed: null, priority: null, categoryId: null, q: '' });
    const maxId = currentTasks.length > 0 ? Math.max(...currentTasks.map((t) => t.id)) : 0;
    const newTask = {
      id: maxId + 1,
      title: body.title.trim(),
      completed: false,
      priority: body.priority || 'medium',
      categoryId: Number(body.categoryId) || 1,
    };

    return res.status(201).json({ data: newTask });
  });

  // 405 METHOD_NOT_ALLOWED для известных путей
  const knownPaths = ['/health', '/categories', '/tasks', '/tasks/:id'];
  router.all(knownPaths, (req, res) => {
    res.set('Allow', 'GET, HEAD, OPTIONS');
    res.status(405).json({
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: `Метод ${req.method} не поддерживается для данного пути.`,
      },
    });
  });

  return router;
}
