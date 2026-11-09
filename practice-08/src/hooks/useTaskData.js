import { useState, useEffect, useRef } from 'react';

// Основное задание ПР8. Реализовать эффекты и операции по контракту методички.
// api передаётся зависимостью, поэтому хук проверяется без настоящей сети.
export function useTaskData({ api, filters }) {
  const { q = '', completed = '', priority = '', categoryId = '' } = filters || {};

  const [snapshot, setSnapshot] = useState({
    tasks: [],
    categories: [],
    meta: { total: 0 },
  });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  const mountedRef = useRef(true);
  const pendingRef = useRef(false);
  const mutationControllerRef = useRef(null);

  // Следим за жизненным циклом компонента для StrictMode и unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mutationControllerRef.current?.abort();
    };
  }, []);

  // Эффект загрузки данных при изменении фильтров или ревизии
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setStatus('loading');
    setError(null);

    api
      .loadInitialData({ q, completed, priority, categoryId }, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setSnapshot(data);
        setStatus('ready');
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setError(err);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  // Общая функция мутации данных
  const mutate = async (action) => {
    if (!mountedRef.current || pendingRef.current) {
      return false;
    }

    pendingRef.current = true;
    const controller = new AbortController();
    mutationControllerRef.current = controller;
    setPending(true);
    setMutationError(null);

    try {
      await action(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) {
        return false;
      }
      setRevision((r) => r + 1);
      return true;
    } catch (err) {
      if (!mountedRef.current || controller.signal.aborted) {
        return false;
      }
      setMutationError(err);
      return false;
    } finally {
      if (mutationControllerRef.current === controller) {
        mutationControllerRef.current = null;
        pendingRef.current = false;
        if (mountedRef.current) {
          setPending(false);
        }
      }
    }
  };

  const refresh = () => {
    setRevision((r) => r + 1);
  };

  const saveTask = (id, value) =>
    mutate((signal) =>
      id ? api.updateTask(id, value, { signal }) : api.createTask(value, { signal })
    );

  const toggleTask = (task) =>
    mutate((signal) => api.setTaskCompleted(task.id, !task.completed, { signal }));

  const deleteTask = (id) =>
    mutate((signal) => api.deleteTask(id, { signal }));

  const resetData = () =>
    mutate((signal) => api.resetDemoData({ signal }));

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh,
    saveTask,
    toggleTask,
    deleteTask,
    resetData,
  };
}
