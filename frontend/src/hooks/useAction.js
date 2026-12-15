import { useState, useCallback } from 'react';

// Hook untuk aksi mutasi (POST/PUT/DELETE): loading + error otomatis
export function useAction(actionFn) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(
    async (...args) => {
      setIsLoading(true);
      setError(null);
      try {
        return await actionFn(...args); // kembalikan hasil aksi
      } catch (err) {
        setError(err.message);          // simpan pesan error
        throw err;                      // lempar lagi biar pemanggil bisa handle
      } finally {
        setIsLoading(false);
      }
    },
    [actionFn]
  );

  return { run, isLoading, error };
}