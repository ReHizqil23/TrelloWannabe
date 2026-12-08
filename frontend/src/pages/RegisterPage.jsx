import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }) // Role otomatis 'Member' di backend
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mendaftar");
      }

      // Jika berhasil, arahkan ke halaman login
      alert("Registrasi Berhasil! Silakan Login.");
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      
      <div className="hidden lg:flex w-1/2 bg-gray-900 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="relative z-10 text-center text-white">
          <h1 className="text-4xl font-extrabold mb-4">Mulai Produktif.</h1>
          <p className="text-lg text-gray-300 max-w-md">Bergabunglah dengan ribuan tim lain dalam mengelola project secara modern.</p>
        </div>
      </div>

      {/* Kanan: Form Register */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Buat Akun Baru 🚀</h2>
          <p className="text-sm text-gray-500 mb-8">Daftar untuk mulai mengelola tugasmu.</p>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Budi Santoso"
                className="w-full border border-gray-300 px-4 py-3 rounded-lg text-sm outline-none focus:border-[#7b68ee] focus:ring-2 focus:ring-[#7b68ee]/20 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@kampus.ac.id"
                className="w-full border border-gray-300 px-4 py-3 rounded-lg text-sm outline-none focus:border-[#7b68ee] focus:ring-2 focus:ring-[#7b68ee]/20 transition-all"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                minLength={6}
                className="w-full border border-gray-300 px-4 py-3 rounded-lg text-sm outline-none focus:border-[#7b68ee] focus:ring-2 focus:ring-[#7b68ee]/20 transition-all"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-[#7b68ee] text-white py-3 rounded-lg font-bold hover:bg-[#6a58d8] transition-colors shadow-lg shadow-[#7b68ee]/30 disabled:opacity-50 mt-2"
            >
              {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Sudah punya akun? <Link to="/login" className="font-bold text-[#7b68ee] hover:underline">Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}