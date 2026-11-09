import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

export default function TaskForm({
  categories = [],
  initialTask = null,
  onSave,
  onCancel,
}) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState(() => initialTask?.title ?? '');
  const [priority, setPriority] = useState(() => initialTask?.priority ?? 'medium');
  const [categoryId, setCategoryId] = useState(() =>
    initialTask ? String(initialTask.categoryId) : categories[0] ? String(categories[0].id) : '1'
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateTaskDraft({ title, priority, categoryId }, categories);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const success = onSave(validation.value);
    if (success) {
      if (!isEditing) {
        setTitle('');
        setPriority('medium');
        setCategoryId(categories[0] ? String(categories[0].id) : '1');
      }
    } else {
      setSubmitError('Не удалось сохранить задачу. Возможно, она была удалена.');
    }
  };

  return (
    <section aria-label="Форма задачи">
      <h2>{isEditing ? 'Редактирование задачи' : 'Новая задача'}</h2>
      {submitError && (
        <div role="alert" className="error">
          {submitError}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="task-title">Название задачи:</label>
          <input
            id="task-title"
            type="text"
            placeholder="Введите название задачи..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {errors.title && <div className="error">{errors.title}</div>}
        </div>

        <div>
          <label htmlFor="task-priority">Приоритет:</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
          {errors.priority && <div className="error">{errors.priority}</div>}
        </div>

        <div>
          <label htmlFor="task-category">Категория:</label>
          <select
            id="task-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <div className="error">{errors.categoryId}</div>}
        </div>

        <div className="actions">
          <button type="submit">
            {isEditing ? 'Сохранить изменения' : 'Создать задачу'}
          </button>
          {isEditing && (
            <button type="button" onClick={onCancel}>
              Отмена
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
