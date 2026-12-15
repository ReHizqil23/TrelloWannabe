import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import Toast from '../components/Toast';


export default function TasksPage() {
  const { user } = useContext(AuthContext); // Ambil data user yang login
  const [boards, setBoards] = useState([]);
  const [newBoardName, setNewBoardName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // 1. GET boad from API
  const fetchBoards = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch('/api/boards');
      setBoards(data);
    } catch (err) {
      setError(err.message);
      setToast({ message: 'Gagal mengambil data dari api', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  // 2. logic add new board
  const handleAddBoard = async (e) => {
    e.preventDefault();
    if (newBoardName.trim() === "") return;
    const payload = {
      name: newBoardName,
      owner_id: user.id,
    };
    try {
      const result = await apiFetch('/api/boards', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
      setBoards([...boards, result.data]);
      setNewBoardName("");
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    }
  };

  return (
    <div className="p-8 w-full">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Your Workspaces</h1>
          <p className="text-sm text-gray-500 mt-1">Pilih papan project atau buat yang baru.</p>
        </div>
        
        {/* FORM TAMBAH BOARD BARU */}
        <form onSubmit={handleAddBoard} className="flex gap-2">
          <input 
            type="text" 
            value={newBoardName} 
            onChange={(e) => setNewBoardName(e.target.value)}
            placeholder="Nama Board Baru (ex: Skripsi)" 
            className="border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee] w-64"
            required
          />
          <button type="submit" className="bg-[#7b68ee] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors shadow-sm">
            + Create Board
          </button>
        </form>
      </header>

      {isLoading && <p className="text-blue-500 font-bold animate-pulse">Memuat daftar board...</p>}
      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">Error: {error}</div>}

      {/* GRID BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {boards.map((board) => (
          <Link 
            key={board.id} 
            to={`/tasks/${board.id}`} //route untuk lihat board
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-[#7b68ee] transition-all cursor-pointer block"
          >
            <h2 className="text-xl font-bold text-[#2a2e34] mb-2">{board.name}</h2>
            <div className="w-full h-24 bg-gradient-to-br from-gray-50 to-gray-200 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
              Kanban Board
            </div>
            <p className="text-xs text-gray-500 mt-4">Owner ID: {board.owner_id}</p>
          </Link>
        ))}

        {boards.length === 0 && !isLoading && (
          <div className="col-span-3 text-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
            Belum ada Board. Silakan buat Board baru di atas.
          </div>
        )}
      </div>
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