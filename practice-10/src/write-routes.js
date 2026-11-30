import { ApiError } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';

export function registerWriteRoutes(router, store) {
  const getCategoryIds = () => new Set(store.listCategories().map(category => category.id));

  router.post('/tasks', ...jsonBody, (req, res) => {
    const validated = validateTaskInput(req.body, {
      partial: false,
      categoryIds: getCategoryIds(),
    });
    const task = store.createTask(validated);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.patch('/tasks/:id', requireTask(store), ...jsonBody, (req, res) => {
    const changes = validateTaskInput(req.body, {
      partial: true,
      categoryIds: getCategoryIds(),
    });
    const task = store.updateTask(req.task.id, changes);
    if (!task) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id: req.task.id });
    }
    res.json({ data: task });
  });

  router.delete('/tasks/:id', requireTask(store), (req, res) => {
    const deleted = store.deleteTask(req.task.id);
    if (!deleted) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id: req.task.id });
    }
    res.status(204).end();
  });
}
