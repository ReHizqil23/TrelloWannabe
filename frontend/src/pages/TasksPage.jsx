import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Toast from "../components/Toast";
import { apiFetch } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TasksPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const {
    data: boards = [],
    setData: setBoards,
    isLoading,
    error,
  } = useFetch("/api/boards");

  const [newBoardName, setNewBoardName] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (error) setToast({ message: error, type: "error" });
  }, [error]);

  const handleAddBoard = async (e) => {
    e.preventDefault();
    if (newBoardName.trim() === "") return;

    try {
      const result = await apiFetch("/api/boards", {
        method: "POST",
        body: JSON.stringify({ name: newBoardName }),
      });
      setBoards([...boards, result.data]);
      setNewBoardName("");
      setToast({ message: "Board berhasil dibuat", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal membuat board",
        type: "error",
      });
    }
  };

  return (
    <div className="p-8 w-full">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Your Workspaces</h1>
          <p className="text-sm text-gray-500 mt-1">
            {isAdmin
              ? "Buat papan project dan assign member."
              : "Papan project yang di-assign ke kamu."}
          </p>
        </div>

        {isAdmin && (
          <form onSubmit={handleAddBoard} className="flex items-center gap-2">
            <Input
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="Nama Board Baru (ex: Skripsi)"
              className="w-64"
              required
            />
            <Button
              type="submit"
              className="bg-[#7b68ee] hover:bg-[#6a58d8] text-white"
            >
              + Create Board
            </Button>
          </form>
        )}
      </header>

      {isLoading && (
        <p className="text-blue-500 font-bold animate-pulse">
          Memuat daftar board...
        </p>
      )}

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/tasks/${board.id}`}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-[#7b68ee] transition-all cursor-pointer block"
            >
              <h2 className="text-xl font-bold text-[#2a2e34] mb-2">
                {board.name}
              </h2>
              <div className="w-full h-24 bg-gradient-to-br from-gray-50 to-gray-200 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                Kanban Board
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Owner ID: {board.owner_id}
              </p>
            </Link>
          ))}

          {boards.length === 0 && (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
              {isAdmin
                ? "Belum ada Board. Silakan buat Board baru di atas."
                : "Kamu belum di-assign ke board mana pun. Hubungi Admin/PM."}
            </div>
          )}
        </div>
      )}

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
