import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

export default function BoardPage() {
  const { boardId } = useParams();
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  //state untuk modal
  const [selectedTask, setSelectedTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPriority, setEditPriority] = useState();
  const [toast, setToast] = useState(null);
  const [addingTaskColumnId, setAddingTaskColumnId] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [taskToDelete, setTaskToDelete] = useState(null)
  //nampung daftar goals
  const [goalsList, setGoalsList] = useState([]);
  const [editGoalId, setEditGoalId] = useState("");
  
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
        
        //Fetch Goals:
        const goalsRes = await fetch('http://localhost:5000/api/goals');
        const goalsData = await goalsRes.json();
        setGoalsList(Array.isArray(goalsData) ? goalsData : []);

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
  const handleSaveNewTask = async (e, columnId) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ column_id: columnId, title: newTaskTitle, priority: 'Medium', goal_id: null })
      });
      const result = await response.json();
      
      if (response.ok) {
        setTasks([...tasks, result.data]); // Update UI
        setNewTaskTitle("");
        setAddingTaskColumnId(null);
        setToast({message: "Tugas berhasil ditambahkan", type: "success"});
      }
    } catch (error) {
      setToast({message: "Gagal menambah tugas.",type:"error"});
    }
  };
  //fungsi hapus tugas
  const confirmDeleteTask = async () => {
    if (!taskToDelete)return; //mencegah klik tembus ke card
     

    try{
      const response = await fetch(`http://localhost:5000/api/tasks/${taskToDelete}`,{
        method: 'DELETE'
      });
      
      
      if (response.ok){
        //menghapus dari state react agar langsung hilang dari layar
        setTasks(tasks.filter( t => t.id !== taskToDelete));
        setToast({message: "Tugas berhasil dihapus!",type: "success"})
      } else {
        setToast({ message: "Server menolak permintaan hapus.", type: "error" });
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      setToast({ message: "Gagal menghapus tugas.", type: "error" });
    } finally {
      setTaskToDelete(null); 
    }
  }

  // fungsi buka modal saat kartu di klik
  const handleOpenModal = (task) => {
    setSelectedTask(task);
    setEditTitle(task.title);
    setEditDesc(task.description || "");
    setEditPriority(task.priority || "Medium")
    setEditGoalId(task.goal_id || "");
  };
  
  //fungsi simpan perubahan dari modal
  const handleSaveTask = async () => {
    try{
      const response = await fetch(`http://localhost:5000/api/tasks/${selectedTask.id}`,
      {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          title: editTitle,
          description: editDesc,
          priority: editPriority,
          goal_id: editGoalId || null
        })
      });
      const result = await response.json();

      if (response.ok){
        //update state tasks agar ui langsung berubah tanpa refresh
        setTasks(tasks.map(t => t.id === selectedTask.id ? result.data : t));
        setSelectedTask(null); //buat nutup modal
      }
    } catch (error){
      alert("Gagal menyimpan perubahan");
    }
  };


  if (isLoading) return <div className="p-10 font-bold">Memuat Board...</div>;

return (
    <div className="h-full flex flex-col p-8 w-full relative">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/tasks" className="text-sm text-[#7b68ee] font-bold hover:underline mb-2 inline-block">
            &larr; Kembali ke Workspaces
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Kanban Board</h1>
        </div>
      </header>

      {/* AREA KOLOM */}
      <div className="flex gap-6 overflow-x-auto items-start pb-4 flex-1">
        {columns.map((col) => (
          <div key={col.id} className="bg-gray-100 rounded-xl w-80 shrink-0 flex flex-col max-h-full">
            <div className="p-4 flex items-center justify-between border-b border-gray-200">
              <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">{col.name}</h2>
              <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
                {tasks.filter(t => t.column_id === col.id).length}
              </span>
            </div>

            <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[150px]">
              {tasks.filter(t => t.column_id === col.id).map(task => (
                <div 
                  key={task.id} 
                  onClick={() => handleOpenModal(task)}//buat buka modal
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer relative group"
                >
                  <button 
                    
                    onClick={(e) => {
                      e.stopPropagation();
                      setTaskToDelete(task.id);
                    }}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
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
            </div>

            <div className="p-3 border-t border-gray-200">
              {addingTaskColumnId === col.id ? (
                <form onSubmit={(e) => handleSaveNewTask(e, col.id)} className="flex flex-col gap-2">
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="Judul tugas..." 
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full border border-gray-300 p-2 rounded text-sm outline-none focus:border-[#7b68ee]"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="bg-[#7b68ee] text-white px-3 py-1 rounded text-xs font-bold">Simpan</button>
                    <button type="button" onClick={() => setAddingTaskColumnId(null)} className="text-gray-500 text-xs font-bold hover:underline">Batal</button>
                  </div>
                </form>
              ) : (
                <button 
                  onClick={() => setAddingTaskColumnId(col.id)}
                  className="w-full text-left text-sm font-bold text-gray-500 hover:text-[#7b68ee] hover:bg-gray-200 p-2 rounded transition-colors"
                >
                + Add Task
              </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/*Modal tugas */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            
            {/* Header Modal */}
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="font-bold text-gray-700">Detail Tugas</h2>
              <button onClick={() => setSelectedTask(null)} className="text-gray-400 hover:text-red-500 text-xl font-bold">
                &times;
              </button>
            </div>

            {/* Body Modal */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              
              {/* Input Judul */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Judul Tugas</label>
                <input 
                  type="text" 
                  value={editTitle} 
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:border-[#7b68ee] focus:ring-1 focus:ring-[#7b68ee] outline-none transition-all"
                />
              </div>

              {/* Input Deskripsi */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Deskripsi</label>
                <textarea 
                  rows="4"
                  value={editDesc} 
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:border-[#7b68ee] focus:ring-1 focus:ring-[#7b68ee] outline-none resize-none transition-all"
                  placeholder="Tambahkan deskripsi..."
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Input Prioritas */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Prioritas</label>
                  <select 
                    value={editPriority} 
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:border-[#7b68ee] outline-none bg-white transition-all"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Input Goal */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Terkait Goal</label>
                  <select 
                    value={editGoalId} 
                    onChange={(e) => setEditGoalId(e.target.value)}
                    className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:border-[#7b68ee] outline-none bg-white transition-all"
                  >
                    <option value="">Tanpa Goal</option>
                    {goalsList.map(goal => (
                      <option key={goal.id} value={goal.id}>{goal.title}</option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* Footer Modal */}
            <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
              <button onClick={() => setSelectedTask(null)} className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-lg">
                Batal
              </button>
              <button onClick={handleSaveTask} className="px-4 py-2 text-sm font-bold text-white bg-[#7b68ee] hover:bg-purple-700 rounded-lg">
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal 
        isOpen={taskToDelete !== null}
        title="Hapus Tugas"
        message="Apakah kamu yakin ingin menghapus tugas ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />

      {/* Toast Notification */}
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