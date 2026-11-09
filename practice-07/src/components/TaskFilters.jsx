export default function TaskFilters({ filters, categories = [], onChange }) {
  const handleTextChange = (e) => {
    onChange({ ...filters, q: e.target.value });
  };

  const handleStatusChange = (status) => {
    onChange({ ...filters, completed: status });
  };

  const handlePriorityChange = (e) => {
    onChange({ ...filters, priority: e.target.value });
  };

  const handleCategoryChange = (e) => {
    onChange({ ...filters, categoryId: e.target.value });
  };

  const handleReset = () => {
    onChange({ q: '', completed: '', priority: '', categoryId: '' });
  };

  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>
      <div className="filters-grid">
        <div className="filter-group">
          <label htmlFor="filter-search">Поиск по названию:</label>
          <input
            id="filter-search"
            type="text"
            placeholder="Введите текст..."
            value={filters.q}
            onChange={handleTextChange}
          />
        </div>

        <div className="filter-group">
          <label>Статус:</label>
          <div className="status-buttons" role="group" aria-label="Фильтр по статусу">
            <button
              type="button"
              className={filters.completed === '' ? 'active' : ''}
              onClick={() => handleStatusChange('')}
            >
              Все
            </button>
            <button
              type="button"
              className={filters.completed === 'false' ? 'active' : ''}
              onClick={() => handleStatusChange('false')}
            >
              В работе
            </button>
            <button
              type="button"
              className={filters.completed === 'true' ? 'active' : ''}
              onClick={() => handleStatusChange('true')}
            >
              Завершенные
            </button>
          </div>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-priority">Приоритет:</label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={handlePriorityChange}
          >
            <option value="">Все приоритеты</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-category">Категория:</label>
          <select
            id="filter-category"
            value={filters.categoryId}
            onChange={handleCategoryChange}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <button type="button" onClick={handleReset}>
            Сбросить фильтры
          </button>
        </div>
      </div>
    </section>
  );
}
