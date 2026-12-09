import { useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const {user} = useContext(AuthContext);
  const isAdmin = user?.role === 'Admin';
  // State form
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [division, setDivision] = useState("Engineering");

  // State untuk Loading & Error
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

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

  // 2. Tambah Anggota (POST)
  const handleInvite = async (e) => {
    e.preventDefault();
    if (!name || !role) return;

    const newMemberData = {
      name: name,
      role: role,
      division: division,
      avatar: `https://i.pravatar.cc/150?u=${Date.now()}` 
    };

    try {
      const response = await fetch('http://localhost:5000/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMemberData)
      });
      
      if (!response.ok) throw new Error("Gagal menambahkan anggota");
      const result = await response.json();
      
      setMembers([...members, result.data]); 
      
      // Reset form
      setName("");
      setRole("");
      setDivision("Engineering");
      setShowForm(false);
    } catch (error) {
      alert("Terjadi kesalahan: " + error.message);
    }
  };

  const divisions = ['Engineering', 'Design', 'Product', 'Marketing'];

  return (
    <div className="p-8 w-full">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Team Members</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola anggota tim dan divisi mereka.</p>
        </div>
        {/*buat tampilan admin*/ }
        {isAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="bg-[#7b68ee] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors shadow-sm">
            {showForm ? 'Batal' : '+ Invite Member'}
          </button>
        )}
      </header>

      {/*invite memeber */}
      {isAdmin && showForm  (
        <form onSubmit={handleInvite} className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-gray-600 mb-1">Nama Lengkap</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee]" placeholder="Misal: Joko" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-gray-600 mb-1">Role / Jabatan</label>
            <input type="text" value={role} onChange={(e) => setRole(e.target.value)} required className="w-full border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee]" placeholder="Misal: Backend Dev" />
          </div>
          <div className="w-[180px]">
            <label className="block text-xs font-bold text-gray-600 mb-1">Divisi</label>
            <select value={division} onChange={(e) => setDivision(e.target.value)} className="w-full border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none bg-white focus:border-[#7b68ee]">
              {divisions.map(div => <option key={div} value={div}>{div}</option>)}
            </select>
          </div>
          <button type="submit" className="bg-gray-800 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-900 transition-colors shadow-sm">
            Simpan
          </button>
        </form>
      )}

      {/*tampilan loading dan error*/}
      {isLoading && (
        <div className="text-center py-10">
          <p className="text-blue-500 font-bold animate-pulse">Memuat data anggota tim...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}. Pastikan backend menyala.</span>
        </div>
      )}

      
      {!isLoading && !error && (
        <div className="space-y-8">
          {divisions.map(division => {
            const membersInDivision = members.filter(m => m.division === division);
            if (membersInDivision.length === 0) return null;

            return (
              <div key={division}>
                <h2 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-200">{division} Division</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {membersInDivision.map(member => (
                    <div key={member.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                      <img src={member.avatar || 'https://i.pravatar.cc/150'} alt={member.name} className="w-12 h-12 rounded-full bg-gray-200 object-cover" />
                      <div>
                        <h3 className="font-bold text-gray-800">{member.name}</h3>
                        <p className="text-xs text-gray-500 font-medium">{member.role}</p>
                        <span className="inline-block mt-2 text-[10px] font-bold bg-[#7b68ee]/10 text-[#7b68ee] px-2 py-0.5 rounded">
                          {member.division}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {members.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Belum ada anggota tim. Silakan invite di atas.
            </div>
          )}
        </div>
      )}

    </div>
  );
}