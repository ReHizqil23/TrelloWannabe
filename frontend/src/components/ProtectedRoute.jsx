import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute() {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center font-bold">Memuat sesi...</div>;
  }
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}