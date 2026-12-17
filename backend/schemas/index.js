import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const createMemberSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  division: z
    .enum(["Engineering", "Design", "Product", "Marketing", "Uncategorized"])
    .optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(["Admin", "Member"]),
});

export const createBoardSchema = z.object({
  name: z.string().trim().min(3, "Nama board minimal 3 karakter").max(100),
});

export const addBoardMemberSchema = z.object({
  user_id: z.coerce.number().int().positive(),
});

export const createTaskSchema = z.object({
  column_id: z.coerce.number().int().positive(),
  title: z.string().trim().min(2, "Judul minimal 2 karakter").max(255),
  priority: z.enum(["Low", "Medium", "High"]).optional().default("Medium"),
  goal_id: z.coerce.number().int().positive().nullable().optional(),
  assignee_id: z.coerce.number().int().positive().nullable().optional(),
  reviewer_id: z.coerce.number().int().positive().nullable().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(255).optional(),
  description: z.string().max(5000).nullable().optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  goal_id: z.coerce.number().int().positive().nullable().optional(),
  column_id: z.coerce.number().int().positive().optional(),
  assignee_id: z.coerce.number().int().positive().nullable().optional(),
  reviewer_id: z.coerce.number().int().positive().nullable().optional(),
});

export const createGoalSchema = z.object({
  title: z.string().trim().min(2).max(255),
  due: z.string().trim().max(50).optional().or(z.literal("")),
});

export const createDocSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(255),
  folder_id: z.coerce.number().int().positive().nullable().optional(),
});

export const updateDocSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  content: z.string().max(50000).optional(),
  folder_id: z.coerce.number().int().positive().nullable().optional(),
});

export const createFolderSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  type: z.enum(["space", "folder"]).default("folder"),
});

export const createWhiteboardSchema = z.object({
  text: z.string().trim().min(1).max(500),
  color: z.string().max(50).optional(),
  rotate: z.string().max(50).optional(),
});

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, "Komentar wajib diisi").max(2000),
});