import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function BoardPage() {
  const { boardId } = useParams();
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // 1. Ambil data kolom & tugas dari API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [colsRes, tasksRes] = await Promise.all([
          fetch(`http://localhost:5000/api/columns/${boardId}`),
          fetch(`http://localhost:5000/api/tasks/board/${boardId}`)
        ]);
        const colsData = await colsRes.json();
        const tasksData = await tasksRes.json();
        
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setColumns(Array.isArray(colsData) ? colsData : []); 
      } catch (error) {
        console.error("Gagal load data", error);
        alert("ERROR BACKEND: " + error.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [boardId]);

  // 2. Fungsi Tambah Tugas (Sementara pakai prompt biar cepat)
  const handleAddTask = async (columnId) => {
    const title = window.prompt("Masukkan judul tugas baru:");
    if (!title) return;

    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ column_id: columnId, title })
      });
      const result = await response.json();
      
      if (response.ok) {
        setTasks([...tasks, result.data]); // Update UI
      }
    } catch (error) {
      alert("Gagal menambah tugas");
    }
  };
  //fungsi hapus tugas
  const handleDeleteTask = async (e, taskId) => {
    e.stopPropagation(); //mencegah klik tembus ke card

    if (!window.confirm("Yakin mau hapus tugas ini ?"))
      return;
    try{
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`,{
        method: 'DELETE'
      });
      
      if (response.ok){
        //menghapus dari state react agar langsung hilang dari layar
        setTasks(tasks.filter( t => t.id !== taskId));
      }
    } catch (error) {
      alert("Gagal menghapus tugas")
    }
  }


  if (isLoading) return <div className="p-10 font-bold">Memuat Board...</div>;

  return (
    <div className="h-full flex flex-col p-8 w-full">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/tasks" className="text-sm text-[#7b68ee] font-bold hover:underline mb-2 inline-block">
            &larr; Kembali ke Workspaces
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Kanban Board</h1>
        </div>
      </header>

      {/* AREA KOLOM (Horizontal Scroll) */}
      <div className="flex gap-6 overflow-x-auto items-start pb-4 flex-1">
        {columns.map((col) => (
          <div key={col.id} className="bg-gray-100 rounded-xl w-80 shrink-0 flex flex-col max-h-full">
            
            {/* Header Kolom */}
            <div className="p-4 flex items-center justify-between border-b border-gray-200">
              <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">{col.name}</h2>
              <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
                {tasks.filter(t => t.column_id === col.id).length}
              </span>
            </div>

            {/* List Tugas */}
            {tasks.filter(t => t.column_id === col.id).map(task => (
                <div key={task.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer relative group">
                  
                  {/* Tombol Hapus (Muncul saat di-hover) */}
                  <button 
                    onClick={(e) => handleDeleteTask(e, task.id)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    title="Hapus Tugas"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>

                  <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded">
                    {task.priority}
                  </span>
                  <h3 className="font-bold text-gray-800 mt-2 text-sm pr-6">{task.title}</h3>
                </div>
              ))}

            {/* Tombol Tambah Tugas */}
            <div className="p-3 border-t border-gray-200">
              <button 
                onClick={() => handleAddTask(col.id)}
                className="w-full text-left text-sm font-bold text-gray-500 hover:text-[#7b68ee] hover:bg-gray-200 p-2 rounded transition-colors"
              >
                + Add Task
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}