import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Hook untuk akses auth global (user, token, login, logout)
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}