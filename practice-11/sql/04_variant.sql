-- Вариант 6: невыполненные задачи категории «Проект», кроме низкого приоритета (ожидаются id 4, 28, 34).
SELECT
  t.id,
  t.title,
  t.completed,
  t.priority,
  t.category_id,
  c.name AS category_name
FROM public.tasks t
JOIN public.categories c ON c.id = t.category_id
WHERE c.name = 'Проект'
  AND NOT t.completed
  AND t.priority <> 'low'
ORDER BY t.id;
