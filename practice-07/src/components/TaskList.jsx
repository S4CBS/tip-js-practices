import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks = [], categories = [], onToggle, onEdit, onDelete }) {
  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => c.id === categoryId);
    return category ? category.name : 'Не указана';
  };

  return (
    <section aria-label="Список задач">
      <h2>Задачи ({tasks.length})</h2>
      {tasks.length === 0 ? (
        <p className="empty-message">Список задач пуст</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              categoryName={getCategoryName(task.categoryId)}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
