import { useState, useEffect } from "react";
import Toast from "../components/Toast";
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

export default function TeamPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const {
    data: members = [],
    isLoading,
    error,
    refetch,
  } = useFetch("/api/team");

  const [toast, setToast] = useState(null);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [division, setDivision] = useState("Engineering");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (error) setToast({ message: error, type: "error" });
  }, [error]);

  const divisions = [
    "Engineering",
    "Design",
    "Product",
    "Marketing",
    "Uncategorized",
  ];

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) return;

    setIsSubmitting(true);
    try {
      await apiFetch("/api/team", {
        method: "POST",
        body: JSON.stringify({ name, email, password, division }),
      });
      setOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      setDivision("Engineering");
      setToast({ message: "Member berhasil ditambahkan", type: "success" });
      refetch();
    } catch (err) {
      setToast({
        message: err.message || "Gagal menambah member",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId, role) => {
    try {
      await apiFetch(`/api/team/${memberId}/role`, {
        method: "PUT",
        body: JSON.stringify({ role }),
      });
      setToast({ message: "Role diperbarui", type: "success" });
      refetch();
    } catch (err) {
      setToast({
        message: err.message || "Gagal memperbarui role",
        type: "error",
      });
    }
  };

  return (
    <div className="p-4 sm:p-8 w-full relative">
      <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Team Members</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola anggota tim dan role mereka.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setOpen(true)}
            className="bg-[#7b68ee] hover:bg-[#6a58d8] text-white"
          >
            + Tambah Member
          </Button>
        )}
      </header>

      {isLoading && (
        <div className="text-center py-10">
          <p className="text-blue-500 font-bold animate-pulse">
            Memuat data anggota tim...
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong className="font-bold">Error! </strong>
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-8">
          {divisions.map((div) => {
            const membersInDivision = members.filter(
              (m) => (m.division || "Uncategorized") === div,
            );
            if (membersInDivision.length === 0) return null;

            return (
              <div key={div}>
                <h2 className="text-lg font-bold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                  {div} Division
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {membersInDivision.map((member) => {
                    const normalizedRole =
                      member.role?.toLowerCase() === "admin"
                        ? "Admin"
                        : "Member";
                    const isSelf = member.id === user?.id;

                    return (
                      <div
                        key={member.id}
                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              member.avatar ||
                              `https://i.pravatar.cc/150?u=${member.id}`
                            }
                            alt={member.name}
                            className="w-12 h-12 rounded-full bg-gray-200 object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-gray-800 truncate">
                              {member.name}
                            </h3>
                            <p className="text-xs text-gray-500 font-medium truncate">
                              {member.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                              normalizedRole === "Admin"
                                ? "bg-red-100 text-red-600"
                                : "bg-[#7b68ee]/10 text-[#7b68ee]"
                            }`}
                          >
                            {member.role}
                          </span>

                          {isAdmin && (
                            <Select
                              value={normalizedRole}
                              onValueChange={(value) =>
                                handleRoleChange(member.id, value)
                              }
                              disabled={isSelf}
                            >
                              <SelectTrigger className="h-8 text-xs w-[120px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Member">Member</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {members.length === 0 && (
            <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
              Belum ada anggota tim.
            </div>
          )}
        </div>
      )}

      {/* Dialog tambah member */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Member</DialogTitle>
            <DialogDescription>
              Akun baru akan langsung bisa login sebagai Member.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddMember} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="member-name">Nama Lengkap</Label>
              <Input
                id="member-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Budi Santoso"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-email">Email</Label>
              <Input
                id="member-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="budi@kampus.ac.id"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-password">Password</Label>
              <Input
                id="member-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                minLength={6}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Divisi</Label>
              <Select value={division} onValueChange={setDivision}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {divisions.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Tambah Member"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
