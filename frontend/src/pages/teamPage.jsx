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
        console.log("Data tim yang diterima React:", data);
        setMembers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeam();
  }, []);

  
  const divisions = ['Engineering', 'Design', 'Product', 'Marketing', 'Uncategorized'];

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
        {divisions.map(division => {
            // Filter user berdasarkan divisi
            const membersInDivision = members.filter(m => (m.division || 'Uncategorized') === division);
            
            // Kalau nggak ada anggota di divisi ini, jangan tampilkan judul divisinya
            if (membersInDivision.length === 0) return null;

            return (
              <div key={division}>
                <h2 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                  {division} Division
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {membersInDivision.map(member => (
                    <div key={member.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                      <img 
                        src={member.avatar || `https://i.pravatar.cc/150?u=${member.id}`} 
                        alt={member.name} 
                        className="w-12 h-12 rounded-full bg-gray-200 object-cover" 
                      />
                      <div>
                        <h3 className="font-bold text-gray-800">{member.name}</h3>
                        <p className="text-xs text-gray-500 font-medium">{member.email}</p>
                        <span className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded ${member.role === 'Admin' ? 'bg-red-100 text-red-600' : 'bg-[#7b68ee]/10 text-[#7b68ee]'}`}>
                          {member.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Kalau sama sekali belum ada user yang daftar */}
          {members.length === 0 && (
            <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
              Belum ada anggota tim yang mendaftar.
            </div>
          )}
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