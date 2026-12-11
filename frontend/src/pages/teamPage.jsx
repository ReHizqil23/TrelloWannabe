import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast'; 

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'Admin';

  // State form
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [division, setDivision] = useState("Engineering");

  // State untuk Loading & Error
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk Toast
  const [toast, setToast] = useState(null);

  // 1. Ambil Data Tim dari API
  useEffect(() => {
    const fetchTeam = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch('http://localhost:5000/api/team');
        if (!response.ok) throw new Error("Gagal mengambil data tim");
        
        const data = await response.json();
        setMembers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeam();
  }, []);


  return (
    <div className="p-8 w-full relative">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Team Members</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola anggota tim dan divisi mereka.</p>
        </div>
      </header>


      {/* LOADING & ERROR STATE */}
      {isLoading && (
        <div className="text-center py-10">
          <p className="text-blue-500 font-bold animate-pulse">Memuat data anggota tim...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {/* KONTEN UTAMA (Daftar Anggota) */}
      {!isLoading && !error && (
        <div className="space-y-8">
          {/* ... (Kode map divisions dan render kartu anggota tetap sama) ... */}
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}