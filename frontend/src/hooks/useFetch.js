import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api';

// Hook untuk GET data: data, loading, error, refetch
export function useFetch(path) {
  const [data, setData] = useState(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Trigger fetch ulang secara manual
  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!path) return;

    // Untuk batalkan request kalau komponen unmount / path berubah
    const controller = new AbortController();
    let active = true;

    setIsLoading(true);
    setError(null);

    apiFetch(path, { signal: controller.signal })
      .then((result) => {
        if (!active) return; // abaikan hasil kalau sudah unmount
        setData(result);
      })
      .catch((err) => {
        if (!active || err.name === 'AbortError') return; // abaikan cancel
        setError(err.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    // Cleanup: cegah race condition / memory leak
    return () => {
      active = false;
      controller.abort();
    };
  }, [path, reloadKey]);

  return { data, setData, isLoading, error, refetch };
}