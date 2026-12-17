import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch } from "../lib/api";
import Toast from "../components/Toast";
import { useFetch } from "../hooks/useFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const noteColors = [
  "bg-yellow-200",
  "bg-pink-200",
  "bg-blue-200",
  "bg-green-200",
  "bg-purple-200",
];
const noteRotations = [
  "-rotate-2",
  "rotate-2",
  "-rotate-1",
  "rotate-1",
  "rotate-3",
];

const noteSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Teks wajib diisi")
    .max(500, "Maksimal 500 karakter"),
});

export default function WhiteboardsPage() {
  const {
    data: notes = [],
    setData: setNotes,
    isLoading,
    error,
  } = useFetch("/api/whiteboards");
  const [toast, setToast] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: { text: "" },
  });

  useEffect(() => {
    if (error) setToast({ message: error, type: "error" });
  }, [error]);

  const handleAddNote = async (data) => {
    const randomColor =
      noteColors[Math.floor(Math.random() * noteColors.length)];
    const randomRotate =
      noteRotations[Math.floor(Math.random() * noteRotations.length)];
    try {
      const result = await apiFetch("/api/whiteboards", {
        method: "POST",
        body: JSON.stringify({
          text: data.text,
          color: randomColor,
          rotate: randomRotate,
        }),
      });
      setNotes([...notes, result]);
      reset();
    } catch (err) {
      setToast({
        message: err.message || "Gagal menambah catatan",
        type: "error",
      });
    }
  };

  return (
    <div className="p-8 w-full h-full overflow-y-auto bg-[#f8f9fc] relative">
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#7b68ee 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      ></div>

      <header className="relative mb-8">
        <h1 className="text-2xl font-bold text-[#2a2e34] mb-4">Whiteboards</h1>
        <form
          onSubmit={handleSubmit(handleAddNote)}
          className="flex gap-3 items-start bg-white p-4 rounded-xl shadow-sm border border-gray-100"
          noValidate
        >
          <div className="flex-1 space-y-1">
            <Input
              placeholder="Tulis ide atau catatan baru..."
              {...register("text")}
            />
            {errors.text && (
              <p className="text-xs text-red-500 font-medium">
                {errors.text.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "+ Add Note"}
          </Button>
        </form>
      </header>

      {isLoading && (
        <p className="relative text-blue-500 font-bold animate-pulse">
          Memuat papan tulis...
        </p>
      )}

      {!isLoading && (
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {notes.map((note) => (
            <div
              key={note.id}
              className={`${note.color} ${note.rotate} p-6 h-48 rounded-sm shadow-md hover:scale-105 transition-transform cursor-pointer flex flex-col justify-between`}
            >
              <p className="font-bold text-gray-800 text-lg leading-snug break-words">
                {note.text}
              </p>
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
