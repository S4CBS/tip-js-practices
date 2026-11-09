export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  const priorityLabels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
  };

  return (
    <li>
      <div className={task.completed ? 'task-completed' : ''}>
        <strong>{task.title}</strong>
      </div>
      <div className="task-meta">
        <span>Статус: {task.completed ? 'Завершено' : 'В работе'}</span>
        <span>Приоритет: {priorityLabels[task.priority] || task.priority}</span>
        <span>Категория: {categoryName}</span>
      </div>
      <div className="actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Отметить выполненной'}
        </button>
        <button type="button" onClick={() => onEdit(task.id)}>
          Редактировать
        </button>
        <button type="button" onClick={() => onDelete(task.id)}>
          Удалить
        </button>
      </div>
    </li>
  );
}
