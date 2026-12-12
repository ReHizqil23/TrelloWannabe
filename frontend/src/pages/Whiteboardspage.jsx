import { useState, useEffect } from 'react';


const noteColors = ['bg-yellow-200', 'bg-pink-200', 'bg-blue-200', 'bg-green-200', 'bg-purple-200'];
const noteRotations = ['-rotate-2', 'rotate-2', '-rotate-1', 'rotate-1', 'rotate-3'];

export default function WhiteboardsPage() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // 1. Ambil data dari API
  useEffect(() => {
    fetch('http://localhost:5000/api/whiteboards')
      .then(res => res.json())
      .then(data => {
        setNotes(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Gagal ambil data whiteboard:", err);
        setIsLoading(false);
      });
  }, []);

  // 2. Fungsi Tambah Note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (newNote.trim() === "") return;

    // Ambil warna & rotasi secara acak
    const randomColor = noteColors[Math.floor(Math.random() * noteColors.length)];
    const randomRotate = noteRotations[Math.floor(Math.random() * noteRotations.length)];

    const noteBaru = {
      text: newNote,
      color: randomColor,
      rotate: randomRotate
    };

    try {
      const response = await fetch('http://localhost:5000/api/whiteboards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteBaru)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        // Tambahkan data dari server ke state React
        setNotes([...notes, result]);
        setNewNote(""); // Reset form
      }
    } catch (error) {
      console.error("Gagal menambah note:", error);
      alert("Gagal menambah catatan. Pastikan server menyala.");
    }
  };

  return (
    <div className="p-8 w-full h-full overflow-y-auto bg-[#f8f9fc] relative">
      {/* Efek Grid Papan Tulis */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#7b68ee 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      <header className="relative mb-8">
        <h1 className="text-2xl font-bold text-[#2a2e34] mb-4">Whiteboards</h1>
        
        {/* FORM TAMBAH CATATAN */}
        <form onSubmit={handleAddNote} className="flex gap-3 items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <input 
            type="text" 
            placeholder="Tulis ide atau catatan baru..." 
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="flex-1 border border-gray-300 px-4 py-2 rounded-lg text-sm outline-none focus:border-[#7b68ee]"
            required
          />
          <button 
            type="submit" 
            className="bg-[#7b68ee] text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors shadow-sm"
          >
            + Add Note
          </button>
        </form>
      </header>

      {/* LOADING STATE */}
      {isLoading && (
        <p className="relative text-blue-500 font-bold animate-pulse">Memuat papan tulis...</p>
      )}

      {/* DAFTAR CATATAN (STICKY NOTES) */}
      {!isLoading && (
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {notes.map((note) => (
            <div 
              key={note.id} 
              className={`${note.color} ${note.rotate} p-6 h-48 rounded-sm shadow-md hover:scale-105 transition-transform cursor-pointer flex flex-col justify-between`}
            >
              <p className="font-bold text-gray-800 text-lg leading-snug break-words">{note.text}</p>
              <div className="flex justify-between items-center text-gray-500 text-xs font-bold">
                <span>Admin</span>
                <span>Baru saja</span>
              </div>
            </div>
          ))}
          
          {notes.length === 0 && (
            <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
              Papan tulis masih kosong. Yuk, tambah catatan!
            </div>
          )}
        </div>
      )}
    </div>
  );
}