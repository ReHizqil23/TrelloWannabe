import { useState, useEffect } from 'react';

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newTitle, setNewTitle] = useState("");
  const [newDue, setNewDue] = useState("");

  // Ambil data dari API
  const fetchGoals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/goals');
      const data = await response.json();

      if (!response.ok) {
      throw new Error(data.message || "Gagal mengambil data");
      }
      setGoals(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetch goals", error);
      setGoals([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Tambah Goal baru
  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (newTitle.trim() === "") return;

    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, due: newDue })
      });
      const result = await response.json();
      
      if (response.ok) {
        setNewTitle("");
        setNewDue("");
        fetchGoals();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-8 w-full">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Team Goals</h1>
        
        <form onSubmit={handleAddGoal} className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <input 
            type="text" 
            placeholder="Nama Goal baru..." 
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 min-w-[200px] border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee]"
            required
          />
          <input 
            type="date" 
            value={newDue}
            onChange={(e) => setNewDue(e.target.value)}
            className="w-[180px] border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee] text-gray-600"
          />
          <button 
            type="submit" 
            className="bg-[#7b68ee] text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors shadow-sm"
          >
            + Tambah Goal
          </button>
        </form>
      </header>

      {isLoading ? (
        <p className="font-bold text-blue-500 animate-pulse">Memuat data goals...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {goals.map((goal) => (
            <div key={goal.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-[#2a2e34] text-lg">{goal.title}</h3>
                <span className="text-xs font-bold text-gray-400">Tenggat: {goal.due_date}</span>
              </div>
              
              {/* Progress Bar Dinamis */}
              <div className="flex items-center gap-4 mb-3">
                <div className="flex-1 bg-gray-100 rounded-full h-3">
                  <div 
                    className={`${goal.color || 'bg-[#7b68ee]'} h-3 rounded-full transition-all duration-500`} 
                    style={{ width: `${goal.progress || 0}%` }}
                  ></div>
                </div>
                <span className="font-extrabold text-[#2a2e34] w-12 text-right">{goal.progress || 0}%</span>
              </div>

              {/* Statistik Task */}
              <div className="text-xs text-gray-500 font-medium flex gap-4 border-t border-gray-100 pt-3">
                <span>Total Tugas: <span className="font-bold text-gray-700">{goal.total_tasks || 0}</span></span>
                <span>Selesai: <span className="font-bold text-green-600">{goal.completed_tasks || 0}</span></span>
              </div>

            </div>
          ))}

          {goals.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              Belum ada Goals. Silakan tambah di atas.
            </div>
          )}
        </div>
      )}
    </div>
  );
}