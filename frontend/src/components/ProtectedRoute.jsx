import { useContext } from "react";
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute(){
    const {token, isLoading} = useContext(AuthContext);
    
    if (isLoading) {
    return <div className="flex h-screen items-center justify-center font-bold">Memuat sesi...</div>;
  }
 //jika tidak ada token(belum login), kick balik ke login page
    if (!token){
        return <Navigate to='/login' replace />;
    }
    //jika ada token bisa akses children page
    return <Outlet />;
}