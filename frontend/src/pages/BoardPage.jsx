import { useAuth } from "../hooks/useAuth";
import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";
import { apiFetch } from "../lib/api";
import { useBoard } from "../hooks/useBoard";
import { useFetch } from "../hooks/useFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const quickAddSchema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter"),
});

const taskSchema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter"),
  description: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High"]),
  goal_id: z.string(),
  assignee_id: z.string(),
  reviewer_id: z.string(),
});

export default function BoardPage() {
  const { boardId } = useParams();
  const { user } = useAuth();

  const {
    columns,
    tasks,
    goals: goalsList,
    isLoading,
    error,
    setTasks,
  } = useBoard(boardId);

  const { data: boardMembers = [], refetch: refetchBoardMembers } = useFetch(
    `/api/boards/${boardId}/members`,
  );

  const { data: allUsers = [] } = useFetch("/api/team");

  // state kelola member board
  const [openMembers, setOpenMembers] = useState(false);
  const [memberBusyId, setMemberBusyId] = useState(null);

  const {
    register: registerComment,
    handleSubmit: handleCommentSubmit,
    reset: resetComment,
    formState: { errors: commentErrors, isSubmitting: commentSubmitting },
  } = useForm({
    resolver: zodResolver(
      z.object({
        content: z.string().trim().min(1, "Komentar wajib diisi").max(2000),
      }),
    ),
    defaultValues: { content: "" },
  });

  const [selectedTask, setSelectedTask] = useState(null);
  const [toast, setToast] = useState(null);
  const [addingTaskColumnId, setAddingTaskColumnId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // state komentar
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentDeleting, setCommentDeleting] = useState(null);

  // state attachments
  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState(null);
  const fileInputRef = useRef(null);

  // form quick add
  const {
    register: registerQuick,
    handleSubmit: handleQuickSubmit,
    reset: resetQuick,
    formState: { errors: quickErrors, isSubmitting: quickSubmitting },
  } = useForm({
    resolver: zodResolver(quickAddSchema),
    defaultValues: { title: "" },
  });

  // form detail task
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "Medium",
      goal_id: "none",
      assignee_id: "none",
      reviewer_id: "none",
    },
  });

  const watchedGoalId = watch("goal_id");
  const watchedAssigneeId = watch("assignee_id");
  const watchedReviewerId = watch("reviewer_id");

  const goalLabel =
    watchedGoalId === "none"
      ? "Tanpa Goal"
      : goalsList.find((g) => String(g.id) === watchedGoalId)?.title ||
        "Tanpa Goal";

  const assigneeLabel =
    watchedAssigneeId === "none"
      ? "Unassigned"
      : boardMembers.find((m) => String(m.id) === watchedAssigneeId)?.name ||
        "Unassigned";

  const reviewerLabel =
    watchedReviewerId === "none"
      ? "Tanpa reviewer"
      : boardMembers.find((m) => String(m.id) === watchedReviewerId)?.name ||
        "Tanpa reviewer";

  useEffect(() => {
    if (error) setToast({ message: error, type: "error" });
  }, [error]);

  const handleSaveNewTask = async (data, columnId) => {
    try {
      const result = await apiFetch("/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          column_id: columnId,
          title: data.title,
          priority: "Medium",
          goal_id: null,
        }),
      });
      setTasks([...tasks, result.data]);
      resetQuick();
      setAddingTaskColumnId(null);
      setToast({ message: "Tugas berhasil ditambahkan", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menambah tugas",
        type: "error",
      });
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await apiFetch(`/api/tasks/${taskToDelete}`, { method: "DELETE" });
      setTasks(tasks.filter((t) => t.id !== taskToDelete));
      setToast({ message: "Tugas berhasil dihapus", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus tugas",
        type: "error",
      });
    } finally {
      setTaskToDelete(null);
    }
  };

  const handleOpenModal = (task) => {
    setSelectedTask(task);
    reset({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "Medium",
      goal_id: task.goal_id ? String(task.goal_id) : "none",
      assignee_id: task.assignee_id ? String(task.assignee_id) : "none",
      reviewer_id: task.reviewer_id ? String(task.reviewer_id) : "none",
    });
    loadComments(task.id);
    loadAttachments(task.id);
  };

  const handleSaveTask = async (data) => {
    try {
      const payload = {
        title: data.title,
        description: data.description || "",
        priority: data.priority,
        goal_id: data.goal_id === "none" ? null : Number(data.goal_id),
        assignee_id:
          data.assignee_id === "none" ? null : Number(data.assignee_id),
        reviewer_id:
          data.reviewer_id === "none" ? null : Number(data.reviewer_id),
      };

      const result = await apiFetch(`/api/tasks/${selectedTask.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      setTasks(tasks.map((t) => (t.id === selectedTask.id ? result.data : t)));
      setSelectedTask(null);
      setToast({ message: "Perubahan disimpan", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menyimpan perubahan",
        type: "error",
      });
    }
  };

  const handleMoveTask = async (taskId, targetColumnId) => {
    try {
      const result = await apiFetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify({ column_id: targetColumnId }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...result.data } : t)),
      );
      setToast({ message: "Tugas dipindahkan", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal memindahkan tugas",
        type: "error",
      });
    }
  };

  // kelola member board
  const handleAddMemberToBoard = async (userId) => {
    setMemberBusyId(userId);
    try {
      await apiFetch(`/api/boards/${boardId}/members`, {
        method: "POST",
        body: JSON.stringify({ user_id: userId }),
      });
      refetchBoardMembers();
      setToast({ message: "Member ditambahkan ke board", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menambah member",
        type: "error",
      });
    } finally {
      setMemberBusyId(null);
    }
  };

  const handleRemoveMemberFromBoard = async (userId) => {
    setMemberBusyId(userId);
    try {
      await apiFetch(`/api/boards/${boardId}/members/${userId}`, {
        method: "DELETE",
      });
      refetchBoardMembers();
      setToast({ message: "Member dihapus dari board", type: "success" });
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus member",
        type: "error",
      });
    } finally {
      setMemberBusyId(null);
    }
  };

  if (isLoading) return <div className="p-10 font-bold">Memuat Board...</div>;

  const firstColumnId = columns[0]?.id;



  const loadComments = async (taskId) => {
    setCommentsLoading(true);
    try {
      const data = await apiFetch(`/api/comments/task/${taskId}`);
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({
        message: err.message || "Gagal memuat komentar",
        type: "error",
      });
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleAddComment = async (data) => {
    if (!selectedTask) return;
    try {
      const result = await apiFetch(`/api/comments/task/${selectedTask.id}`, {
        method: "POST",
        body: JSON.stringify({ content: data.content }),
      });
      setComments((prev) => [...prev, result.data]);
      resetComment();
    } catch (err) {
      setToast({
        message: err.message || "Gagal mengirim komentar",
        type: "error",
      });
    }
  };

  const handleDeleteComment = async (commentId) => {
    setCommentDeleting(commentId);
    try {
      await apiFetch(`/api/comments/${commentId}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus komentar",
        type: "error",
      });
    } finally {
      setCommentDeleting(null);
    }
  };

  const loadAttachments = async (taskId) => {
    setAttachmentsLoading(true);
    try {
      const data = await apiFetch(`/api/attachments/task/${taskId}`);
      setAttachments(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({
        message: err.message || "Gagal memuat lampiran",
        type: "error",
      });
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleUploadAttachment = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedTask) return;

    if (file.size > 20 * 1024 * 1024) {
      setToast({ message: "Ukuran file maksimal 20MB", type: "error" });
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await apiFetch(
        `/api/attachments/task/${selectedTask.id}`,
        {
          method: "POST",
          body: fd,
        },
      );
      setAttachments((prev) => [...prev, result.data]);
    } catch (err) {
      setToast({
        message: err.message || "Gagal upload lampiran",
        type: "error",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteAttachment = async (id) => {
    setDeletingAttachmentId(id);
    try {
      await apiFetch(`/api/attachments/${id}`, { method: "DELETE" });
      setAttachments((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setToast({
        message: err.message || "Gagal menghapus lampiran",
        type: "error",
      });
    } finally {
      setDeletingAttachmentId(null);
    }
  };


  const canMoveTo = (task, targetCol) => {
    const isAdmin = user?.role === "Admin";
    const isAssignee = task.assignee_id === user?.id;
    const isReviewer = task.reviewer_id === user?.id;

    const fromName = columns
      .find((c) => c.id === task.column_id)
      ?.name?.toLowerCase();
    const toName = targetCol.name.toLowerCase();

    if (fromName === toName) return true;
    if (isAdmin) return true;
    if (
      fromName === "issues" &&
      toName === "review" &&
      (isAssignee || task.assignee_id == null)
    )
      return true;
    if (
      fromName === "review" &&
      (toName === "issues" || toName === "ready") &&
      isReviewer
    )
      return true;
    if (
      fromName === "ready" &&
      (toName === "issues" || toName === "review") &&
      (isReviewer || isAssignee)
    )
      return true;

    return false;
  };

  const isAdmin = user?.role === "Admin";
  const isAssignee = selectedTask?.assignee_id === user?.id;
  const canEditAssignee = isAdmin;
  const canEditReviewer = isAdmin || isAssignee;

  return (
    <div className="h-full flex flex-col p-4 sm:p-8 w-full relative">
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/tasks"
            className="text-sm text-[#7b68ee] font-bold hover:underline mb-2 inline-block"
          >
            &larr; Kembali ke Workspaces
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Kanban Board</h1>
        </div>

        {user?.role === "Admin" && (
          <Button
            variant="outline"
            onClick={() => setOpenMembers(true)}
            className="self-start sm:self-auto"
          >
            Kelola Member
          </Button>
        )}
      </header>

      <div className="flex flex-col xl:flex-row gap-4 xl:gap-6 xl:overflow-x-auto items-stretch xl:items-start pb-4 flex-1">
        {columns.map((col) => (
          <div
            key={col.id}
            className="bg-gray-100 rounded-xl w-full xl:w-80 xl:shrink-0 flex flex-col max-h-full"
          >
            <div className="p-4 flex items-center justify-between border-b border-gray-200">
              <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">
                {col.name}
              </h2>
              <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
                {tasks.filter((t) => t.column_id === col.id).length}
              </span>
            </div>

            <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[150px]">
              {tasks
                .filter((t) => t.column_id === col.id)
                .map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleOpenModal(task)}
                    className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer relative group min-w-0"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTaskToDelete(task.id);
                      }}
                      className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                      title="Hapus Tugas"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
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

                    <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded">
                      {task.priority}
                    </span>
                    <h3 className="font-bold text-gray-800 mt-2 text-sm pr-6 break-words">
                      {task.title}
                    </h3>

                    {(task.assignee_name || task.reviewer_name) && (
                      <div className="flex items-center gap-2 mt-2">
                        {task.assignee_name && (
                          <img
                            src={
                              task.assignee_avatar ||
                              `https://i.pravatar.cc/150?u=${task.assignee_id}`
                            }
                            alt={task.assignee_name}
                            title={`Assignee: ${task.assignee_name}`}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        )}
                        {task.reviewer_name && (
                          <img
                            src={
                              task.reviewer_avatar ||
                              `https://i.pravatar.cc/150?u=${task.reviewer_id}`
                            }
                            alt={task.reviewer_name}
                            title={`Reviewer: ${task.reviewer_name}`}
                            className="w-5 h-5 rounded-full object-cover ring-2 ring-purple-300"
                          />
                        )}
                      </div>
                    )}

                    <select
                      value={task.column_id}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        handleMoveTask(task.id, Number(e.target.value))
                      }
                      className="mt-2 w-full text-[10px] border border-gray-200 rounded px-1 py-0.5 bg-white outline-none focus:border-[#7b68ee]"
                      title="Pindah kolom"
                    >
                      {columns.map((c) => (
                        <option
                          key={c.id}
                          value={c.id}
                          disabled={!canMoveTo(task, c)}
                        >
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
            </div>

            <div className="p-3 border-t border-gray-200">
              {col.id === firstColumnId ? (
                addingTaskColumnId === col.id ? (
                  <form
                    onSubmit={handleQuickSubmit((data) =>
                      handleSaveNewTask(data, col.id),
                    )}
                    className="flex flex-col gap-2"
                    noValidate
                  >
                    <Input
                      type="text"
                      autoFocus
                      placeholder="Judul tugas..."
                      {...registerQuick("title")}
                    />
                    {quickErrors.title && (
                      <p className="text-xs text-red-500 font-medium">
                        {quickErrors.title.message}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={quickSubmitting}
                      >
                        Simpan
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          resetQuick();
                          setAddingTaskColumnId(null);
                        }}
                      >
                        Batal
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => setAddingTaskColumnId(col.id)}
                    className="w-full justify-start text-gray-500"
                  >
                    + Add Task
                  </Button>
                )
              ) : (
                <p className="text-[11px] text-gray-400 italic px-2 py-1">
                  Pindahkan task dari Issues
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={!!selectedTask}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTask(null);
            setComments([]);
            setAttachments([]);
          }
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Tugas</DialogTitle>
            <DialogDescription>
              Ubah detail tugas di bawah ini.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(handleSaveTask)}
            className="space-y-4 py-2"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="edit-title">Judul Tugas</Label>
              <Input id="edit-title" {...register("title")} />
              {errors.title && (
                <p className="text-xs text-red-500 font-medium">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-desc">Deskripsi</Label>
              <Textarea
                id="edit-desc"
                rows={4}
                placeholder="Tambahkan deskripsi..."
                {...register("description")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prioritas</Label>
                <Controller
                  control={control}
                  name="priority"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Terkait Goal</Label>
                <Controller
                  control={control}
                  name="goal_id"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue>{goalLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Tanpa Goal</SelectItem>
                        {goalsList.map((goal) => (
                          <SelectItem key={goal.id} value={String(goal.id)}>
                            {goal.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Controller
                  control={control}
                  name="assignee_id"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={!canEditAssignee}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>{assigneeLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {boardMembers.map((m) => (
                          <SelectItem key={m.id} value={String(m.id)}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Reviewer</Label>
                <Controller
                  control={control}
                  name="reviewer_id"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={!canEditReviewer}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>{reviewerLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Tanpa reviewer</SelectItem>
                        {boardMembers.map((m) => (
                          <SelectItem key={m.id} value={String(m.id)}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div className="space-y-2 border-t pt-4">
              <Label>Komentar</Label>

              {commentsLoading ? (
                <p className="text-xs text-blue-500 font-bold animate-pulse">
                  Memuat komentar...
                </p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-gray-400 italic">
                  Belum ada komentar.
                </p>
              ) : (
                <ul className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {comments.map((c) => {
                    const canDelete =
                      user?.id === c.user_id || user?.role === "Admin";
                    return (
                      <li key={c.id} className="flex items-start gap-2">
                        <img
                          src={
                            c.user_avatar ||
                            `https://i.pravatar.cc/150?u=${c.user_id}`
                          }
                          alt={c.user_name}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs">
                              <span className="font-bold text-gray-800">
                                {c.user_name}
                              </span>{" "}
                              <span className="text-gray-400">
                                {new Date(c.created_at).toLocaleString("id-ID")}
                              </span>
                            </p>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(c.id)}
                                disabled={commentDeleting === c.id}
                                className="text-[10px] text-red-400 hover:text-red-600"
                              >
                                {commentDeleting === c.id ? "..." : "Hapus"}
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-gray-700 break-words">
                            {c.content}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="flex gap-2 pt-2">
                <Input
                  placeholder="Tulis komentar..."
                  {...registerComment("content")}
                  className="flex-1"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={commentSubmitting}
                  onClick={handleCommentSubmit(handleAddComment)}
                >
                  {commentSubmitting ? "Mengirim..." : "Kirim"}
                </Button>
              </div>
              {commentErrors.content && (
                <p className="text-xs text-red-500 font-medium">
                  {commentErrors.content.message}
                </p>
              )}
            </div>

            <div className="space-y-2 border-t pt-4">
              <Label>Lampiran</Label>

              {attachmentsLoading ? (
                <p className="text-xs text-blue-500 font-bold animate-pulse">
                  Memuat lampiran...
                </p>
              ) : attachments.length === 0 ? (
                <p className="text-xs text-gray-400 italic">
                  Belum ada lampiran.
                </p>
              ) : (
                <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {attachments.map((a) => {
                    const canDelete =
                      user?.id === a.uploader_id || user?.role === "Admin";
                    return (
                      <li
                        key={a.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <a
                          href={`http://localhost:5000${a.file_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#7b68ee] hover:underline truncate"
                        >
                          📎 {a.file_name}
                        </a>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAttachment(a.id)}
                            disabled={deletingAttachmentId === a.id}
                            className="text-[10px] text-red-400 hover:text-red-600 shrink-0"
                          >
                            {deletingAttachmentId === a.id ? "..." : "Hapus"}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="flex items-center gap-2 pt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleUploadAttachment}
                  disabled={uploading}
                  className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#7b68ee] file:text-white hover:file:bg-[#6a58d8]"
                />
                {uploading && (
                  <span className="text-xs text-blue-500 font-bold animate-pulse">
                    Mengunggah...
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-400">
                Maks 20MB. PDF, JPG, PNG, WEBP, ZIP, DOCX, XLSX.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedTask(null)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={openMembers} onOpenChange={setOpenMembers}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Member Board</DialogTitle>
            <DialogDescription>
              Pilih anggota yang bisa mengakses board ini. Mereka akan muncul di
              pilihan Assignee dan Reviewer.
            </DialogDescription>
          </DialogHeader>

          <ul className="space-y-2 py-2">
            {allUsers.map((u) => {
              const isMember = boardMembers.some((m) => m.id === u.id);
              const busy = memberBusyId === u.id;

              return (
                <li
                  key={u.id}
                  className="flex items-center justify-between gap-3 border rounded-lg p-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={u.avatar || `https://i.pravatar.cc/150?u=${u.id}`}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  {isMember ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleRemoveMemberFromBoard(u.id)}
                    >
                      {busy ? "..." : "Hapus"}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => handleAddMemberToBoard(u.id)}
                    >
                      {busy ? "..." : "Tambah"}
                    </Button>
                  )}
                </li>
              );
            })}

            {allUsers.length === 0 && (
              <li className="text-center text-sm text-gray-500 py-4">
                Belum ada user.
              </li>
            )}
          </ul>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={taskToDelete !== null}
        title="Hapus Tugas"
        message="Apakah kamu yakin ingin menghapus tugas ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />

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
