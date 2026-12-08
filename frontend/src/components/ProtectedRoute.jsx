import { useContext } from "react";
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute(){
    const {token} = useContext(AuthContext);
 //jika tidak ada token(belum login), kick balik ke login page
    if (!token){
        return <Navigate to='/login' replace />;
    }
    //jika ada token bisa akses children page
    return <Outlet />;
}