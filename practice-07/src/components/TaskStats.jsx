export default function TaskStats({ stats = { total: 0, completed: 0, active: 0 } }) {
  return (
    <section aria-label="Статистика">
      <h2>Статистика</h2>
      <div className="stats-list">
        <div className="stats-item">
          Всего: <span className="stats-num">{stats.total}</span>
        </div>
        <div className="stats-item">
          Выполнено: <span className="stats-num">{stats.completed}</span>
        </div>
        <div className="stats-item">
          В работе: <span className="stats-num">{stats.active}</span>
        </div>
      </div>
    </section>
  );
}
