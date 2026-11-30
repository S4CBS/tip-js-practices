-- Q1: все задачи с названием категории через JOIN, сортировка по t.id.
SELECT
  t.id,
  t.title,
  t.completed,
  t.priority,
  t.category_id,
  c.name AS category_name
FROM public.tasks t
JOIN public.categories c ON c.id = t.category_id
ORDER BY t.id;

-- Q2: невыполненные задачи высокого приоритета в категории 2 (id 4, 34).
SELECT
  t.id,
  t.title,
  t.completed,
  t.priority,
  t.category_id
FROM public.tasks t
WHERE NOT t.completed
  AND t.priority = 'high'
  AND t.category_id = 2
ORDER BY t.id;

-- Q3: поиск подстроки 'ПРОВЕР' в названии без учёта регистра (id 7, 16).
SELECT
  t.id,
  t.title,
  t.completed,
  t.priority,
  t.category_id
FROM public.tasks t
WHERE t.title ILIKE '%ПРОВЕР%'
ORDER BY t.id;

-- Q4: количество задач по каждой категории, включая пустые (LEFT JOIN).
SELECT
  c.id,
  c.name,
  count(t.id) AS task_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q5: количество выполненных и невыполненных задач по каждой категории.
SELECT
  c.id,
  c.name,
  count(t.id) FILTER (WHERE t.completed) AS completed_count,
  count(t.id) FILTER (WHERE NOT t.completed) AS active_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q6: категории, у которых не менее 4 задач (HAVING).
SELECT
  c.id,
  c.name,
  count(t.id) AS task_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
HAVING count(t.id) >= 4
ORDER BY c.id;

-- Q7: задача с id = 4 в формате полей API (category_id AS "categoryId").
SELECT
  t.id,
  t.title,
  t.completed,
  t.priority,
  t.category_id AS "categoryId"
FROM public.tasks t
WHERE t.id = 4
ORDER BY t.id;
