import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";
import { apiFetch } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import ConfirmModal from "./ConfirmModal";
import Toast from "./Toast";

const folderSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  type: z.enum(["space", "folder"]),
});

const badgeColors = [
  "bg-purple-500",
  "bg-yellow-500",
  "bg-pink-500",
  "bg-blue-500",
  "bg-green-500",
];

export default function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "Admin";

  const [isDocsOpen, setIsDocsOpen] = useState(currentPath.startsWith("/docs"));

  const { data: folders = [], refetch: refetchFolders } =
    useFetch("/api/folders");

  const [toast, setToast] = useState(null);
  const [openNew, setOpenNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("folder");
  const [isCreating, setIsCreating] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState(null);

  const spaces = folders.filter((f) => f.type === "space");
  const docFolders = folders.filter((f) => f.type === "folder");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(folderSchema),
    defaultValues: { name: "", type: "folder" },
  });

    const openCreate = (type) => {
      reset({ name: "", type });
      setOpenNew(true);
    };

    const handleCreate = async (data) => {
      try {
        await apiFetch("/api/folders", {
          method: "POST",
          body: JSON.stringify({ name: data.name, type: data.type }),
        });
        setOpenNew(false);
        refetchFolders();
        window.dispatchEvent(new CustomEvent("folders:changed"));
        setToast({
          message: `${data.type === "space" ? "Space" : "Folder"} ditambahkan`,
          type: "success",
        });
      } catch (err) {
        setToast({ message: err.message || "Gagal menambah", type: "error" });
      }
    };

  const confirmDeleteFolder = async () => {
    if (!folderToDelete) return;
    try {
      await apiFetch(`/api/folders/${folderToDelete}`, { method: "DELETE" });
      refetchFolders();
      window.dispatchEvent(new CustomEvent("folders:changed"));
      setToast({ message: "Folder dihapus", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus folder",
        type: "error",
      });
    } finally {
      setFolderToDelete(null);
    }
  };

  const navItems = [
    { id: 1, label: "Tasks", to: "/tasks" },
    { id: 2, label: "Dashboards", to: "/dashboards" },
    { id: 3, label: "Chat", to: "/chat" },
    { id: 4, label: "Goals", to: "/goals" },
    { id: 5, label: "Whiteboards", to: "/whiteboards" },
    { id: 6, label: "Team", to: "/team" },
  ];

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col rounded-l-3xl bg-white pt-6 border-r border-gray-100 overflow-y-auto">
      <Link to="/" className="mb-5 flex items-center gap-2 px-6">
        <svg
          className="h-7 w-7 text-[#7b68ee]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2V7h2v10zm5 0h-2V7h2v10z" />
        </svg>
        <span className="text-lg font-extrabold tracking-tight text-[#2a2e34]">
          Trello Wannabe
        </span>
      </Link>

      <nav className="flex flex-col gap-1 px-4 pb-4 text-[15px] text-[#3d424a]">
        {navItems.slice(0, 2).map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className={`flex items-center gap-3 px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${
              currentPath === item.to
                ? "font-bold text-[#7b68ee] bg-[#ece9ff]"
                : ""
            }`}
          >
            {item.label}
          </Link>
        ))}

        <div>
          <div
            className={`flex items-center justify-between px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${
              currentPath === "/docs" ? "font-bold text-[#7b68ee]" : ""
            }`}
          >
            <Link to="/docs" className="flex-1 font-medium">
              Docs
            </Link>
            <button
              onClick={() => setIsDocsOpen(!isDocsOpen)}
              className="p-1 text-xs text-gray-400 hover:text-gray-700 outline-none"
            >
              {isDocsOpen ? "▼" : "▶"}
            </button>
          </div>

          {isDocsOpen && (
            <div className="pl-4 pr-2 py-2 space-y-4 text-sm mt-1">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Spaces
                  </p>
                  {isAdmin && (
                    <button
                      onClick={() => openCreate("space")}
                      className="text-gray-400 hover:text-[#7b68ee] text-base leading-none"
                      title="Tambah Space"
                    >
                      +
                    </button>
                  )}
                </div>
                <ul className="space-y-1 text-gray-600">
                  <li>
                    <Link
                      to="/docs"
                      className="hover:text-[#7b68ee] flex items-center gap-2"
                    >
                      <span className="w-4 h-4 flex items-center justify-center text-gray-400">
                        •
                      </span>
                      Everything
                    </Link>
                  </li>
                  {spaces.map((s, idx) => (
                    <li
                      key={s.id}
                      className="group flex items-center justify-between"
                    >
                      <Link
                        to={`/docs/${encodeURIComponent(s.name)}`}
                        className="hover:text-[#7b68ee] flex items-center gap-2 flex-1 min-w-0"
                      >
                        <span
                          className={`w-4 h-4 ${badgeColors[idx % badgeColors.length]} text-white rounded text-[9px] flex items-center justify-center font-bold shrink-0`}
                        >
                          {s.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate">{s.name}</span>
                      </Link>
                      {isAdmin && (
                        <button
                          onClick={() => setFolderToDelete(s.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 text-xs px-1"
                          title="Hapus space"
                        >
                          ×
                        </button>
                      )}
                    </li>
                  ))}
                  {spaces.length === 0 && (
                    <li className="text-xs text-gray-400 italic px-1">
                      Belum ada space
                    </li>
                  )}
                </ul>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Folders
                  </p>
                  {isAdmin && (
                    <button
                      onClick={() => openCreate("folder")}
                      className="text-gray-400 hover:text-[#7b68ee] text-base leading-none"
                      title="Tambah Folder"
                    >
                      +
                    </button>
                  )}
                </div>
                <ul className="space-y-1 text-gray-600">
                  {docFolders.map((f) => (
                    <li
                      key={f.id}
                      className="group flex items-center justify-between"
                    >
                      <Link
                        to={`/docs/${encodeURIComponent(f.name)}`}
                        className="hover:text-[#7b68ee] flex items-center gap-2 flex-1 min-w-0"
                      >
                        📁 <span className="truncate">{f.name}</span>
                      </Link>
                      {isAdmin && (
                        <button
                          onClick={() => setFolderToDelete(f.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 text-xs px-1"
                          title="Hapus folder"
                        >
                          ×
                        </button>
                      )}
                    </li>
                  ))}
                  {docFolders.length === 0 && (
                    <li className="text-xs text-gray-400 italic px-1">
                      Belum ada folder
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </div>

        {navItems.slice(2).map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className={`flex items-center gap-3 px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${
              currentPath === item.to
                ? "font-bold text-[#7b68ee] bg-[#ece9ff]"
                : ""
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#7b68ee] flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-gray-800 truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-[#7b68ee] font-bold">
              {user?.role || "Member"}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          Logout
        </Button>
      </div>

      <Dialog open={openNew} onOpenChange={setOpenNew}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tambah Space / Folder</DialogTitle>
            <DialogDescription>
              Space mengelompokkan dokumen tingkat tinggi, folder mengelompokkan
              dokumen.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(handleCreate)}
            className="space-y-4 py-2"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="folder-name">Nama</Label>
              <Input
                id="folder-name"
                placeholder="misal: Q4 Reports"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-500 font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Tipe</Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="space">Space</SelectItem>
                      <SelectItem value="folder">Folder</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenNew(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={folderToDelete !== null}
        title="Hapus Folder"
        message="Dokumen di dalam folder ini tidak dihapus, hanya menjadi tanpa folder. Lanjut?"
        onConfirm={confirmDeleteFolder}
        onCancel={() => setFolderToDelete(null)}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </aside>
  );
}
