import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import { useAction } from "../hooks/useAction";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const docSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi"),
  folder_id: z.string(),
});

export default function DocsPage() {
  const { folderName } = useParams();

  const {
    data: docs = [],
    setData: setDocs,
    isLoading,
    error,
  } = useFetch("/api/docs");
  const { data: folders = [], refetch: refetchFolders } =
    useFetch("/api/folders");

  const [toast, setToast] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [docToDelete, setDocToDelete] = useState(null);

  const { run: saveDocAction, isLoading: isSaving } = useAction((id, payload) =>
    apiFetch(`/api/docs/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(docSchema),
    defaultValues: { title: "", folder_id: "none" },
  });

  useEffect(() => {
    if (error) setToast({ message: error, type: "error" });
  }, [error]);

  useEffect(() => {
    const handler = () => refetchFolders();
    window.addEventListener("folders:changed", handler);
    return () => window.removeEventListener("folders:changed", handler);
  }, [refetchFolders]);

  useEffect(() => {
    if (folderName) {
      const match = folders.find(
        (f) => f.name.toLowerCase() === folderName.toLowerCase(),
      );
      if (match) {
        setValue("folder_id", String(match.id));
        return;
      }
    }
    setValue("folder_id", "none");
  }, [folderName, folders, setValue]);

  const handleAddDoc = async (data) => {
    try {
      const result = await apiFetch("/api/docs", {
        method: "POST",
        body: JSON.stringify({
          title: data.title,
          folder_id: data.folder_id === "none" ? null : Number(data.folder_id),
        }),
      });
      setDocs([result.data, ...docs]);
      reset({ title: "", folder_id: "none" });
      setToast({ message: "Dokumen dibuat", type: "success" });
      handleOpenDoc(result.data.id);
    } catch (err) {
      setToast({
        message: err.message || "Gagal membuat dokumen",
        type: "error",
      });
    }
  };

  const handleDeleteDoc = (e, id) => {
    e.stopPropagation();
    setDocToDelete(id);
  };

  const confirmDeleteDoc = async () => {
    if (!docToDelete) return;
    try {
      await apiFetch(`/api/docs/${docToDelete}`, { method: "DELETE" });
      setDocs(docs.filter((d) => d.id !== docToDelete));
      setToast({ message: "Dokumen dihapus", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus dokumen",
        type: "error",
      });
    } finally {
      setDocToDelete(null);
    }
  };

  const handleOpenDoc = async (id) => {
    try {
      const data = await apiFetch(`/api/docs/${id}`);
      setSelectedDoc(data);
      setEditTitle(data.title);
      setEditContent(data.content || "");
    } catch (err) {
      setToast({
        message: err.message || "Gagal membuka dokumen",
        type: "error",
      });
    }
  };

  const handleSaveDoc = async () => {
    if (!selectedDoc) return;
    try {
      await saveDocAction(selectedDoc.id, {
        title: editTitle,
        content: editContent,
      });
      setDocs(
        docs.map((d) =>
          d.id === selectedDoc.id ? { ...d, title: editTitle } : d,
        ),
      );
      setToast({ message: "Dokumen disimpan", type: "success" });
      setSelectedDoc(null);
    } catch (err) {
      setToast({
        message: err.message || "Gagal menyimpan dokumen",
        type: "error",
      });
    }
  };

  const filteredDocs = folderName
    ? docs.filter(
        (doc) =>
          (doc.folder_name || "").toLowerCase() === folderName.toLowerCase(),
      )
    : docs;

  return (
    <div className="p-4 sm:p-8 w-full h-full overflow-y-auto bg-[#f8f9fc] relative">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {folderName ? `Folder: ${folderName}` : "All Documents"}
      </h1>

      <form
        onSubmit={handleSubmit(handleAddDoc)}
        className="flex flex-wrap gap-3 items-start bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6"
        noValidate
      >
        <div className="flex-1 min-w-[200px] space-y-1">
          <Input placeholder="Judul dokumen baru..." {...register("title")} />
          {errors.title && (
            <p className="text-xs text-red-500 font-medium">
              {errors.title.message}
            </p>
          )}
        </div>

        <Controller
          control={control}
          name="folder_id"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tanpa Folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tanpa Folder</SelectItem>
                {folders
                  .filter((f) => f.type === "folder")
                  .map((f) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      {f.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          )}
        />

        <Button type="submit">+ Add Document</Button>
      </form>

      {isLoading ? (
        <p className="font-bold text-blue-500">Memuat dokumen...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {filteredDocs.map((doc) => (
              <li
                key={doc.id}
                onClick={() => handleOpenDoc(doc.id)}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl shrink-0">📄</span>
                  <span className="font-bold text-gray-800 group-hover:text-[#7b68ee] truncate">
                    {doc.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {doc.folder_name || "Uncategorized"}
                  </span>
                  <button
                    onClick={(e) => handleDeleteDoc(e, doc.id)}
                    className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                    title="Hapus Dokumen"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
            {filteredDocs.length === 0 && (
              <li className="text-center py-8 text-gray-500">
                Belum ada dokumen di sini.
              </li>
            )}
          </ul>
        </div>
      )}

      {selectedDoc && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="text-2xl font-bold text-gray-800 bg-transparent outline-none border-b-2 border-transparent focus:border-[#7b68ee] w-full mr-4"
                placeholder="Judul Dokumen"
              />
              <button
                onClick={() => setSelectedDoc(null)}
                className="text-gray-400 hover:text-red-500 text-3xl font-bold leading-none"
              >
                &times;
              </button>
            </div>

            <div className="flex-1 p-8 overflow-y-auto bg-white">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-full resize-none outline-none text-gray-700 leading-relaxed text-lg"
                placeholder="Mulai menulis catatan atau dokumentasi kamu di sini..."
              ></textarea>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
              <span className="text-xs text-gray-400">
                Terakhir diperbarui:{" "}
                {new Date(selectedDoc.updated_at).toLocaleString("id-ID")}
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="px-5 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveDoc}
                  disabled={isSaving}
                  className="px-6 py-2 text-sm font-bold text-white bg-[#7b68ee] hover:bg-purple-700 rounded-lg shadow-sm disabled:opacity-50"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Dokumen"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <ConfirmModal
        isOpen={docToDelete !== null}
        title="Hapus Dokumen"
        message="Yakin ingin menghapus dokumen ini?"
        onConfirm={confirmDeleteDoc}
        onCancel={() => setDocToDelete(null)}
      />
    </div>
  );
}
