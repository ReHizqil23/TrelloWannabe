import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api';

// Hook khusus BoardPage: fetch columns + tasks + goals sekaligus
export function useBoard(boardId) {
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!boardId) return;

    const controller = new AbortController();
    let active = true;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Jalankan 3 request paralel biar lebih cepat
        const [colsData, tasksData, goalsData] = await Promise.all([
          apiFetch(`/api/columns/${boardId}`, { signal: controller.signal }),
          apiFetch(`/api/tasks/board/${boardId}`, { signal: controller.signal }),
          apiFetch('/api/goals', { signal: controller.signal }),
        ]);

        if (!active) return;

        // Pastikan selalu array
        setColumns(Array.isArray(colsData) ? colsData : []);
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setGoals(Array.isArray(goalsData) ? goalsData : []);
      } catch (err) {
        if (!active || err.name === 'AbortError') return;
        setError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [boardId, reloadKey]);

  // setColumns/setTasks/setGoals diekspor agar BoardPage bisa update lokal setelah mutasi
  return {
    columns,
    tasks,
    goals,
    isLoading,
    error,
    refetch,
    setColumns,
    setTasks,
    setGoals,
  };
}