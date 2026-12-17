import express from "express";
import pool from "../db.js";
import {
  userHasBoardAccess,
  getBoardIdFromTask,
} from "../middleware/boardAccess.js";
import { validate } from "../middleware/validate.js";
import { createCommentSchema } from "../schemas/index.js";

const router = express.Router();

const commentSelect = `
  SELECT c.id, c.content, c.created_at, c.user_id,
         u.name AS user_name, u.avatar AS user_avatar, u.role AS user_role
  FROM comments c
  JOIN users u ON u.id = c.user_id
`;

router.get("/task/:taskId", async (req, res) => {
  const { taskId } = req.params;
  try {
    const boardId = await getBoardIdFromTask(taskId);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    const result = await pool.query(
      `${commentSelect} WHERE c.task_id = $1 ORDER BY c.created_at ASC`,
      [taskId],
    );
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal mengambil komentar" });
  }
});

router.post(
  "/task/:taskId",
  validate(createCommentSchema),
  async (req, res) => {
    const { taskId } = req.params;
    const { content } = req.body;
    try {
      const boardId = await getBoardIdFromTask(taskId);
      if (!boardId)
        return res.status(404).json({ message: "Task tidak ditemukan" });
      if (!(await userHasBoardAccess(req.user.id, boardId))) {
        return res.status(403).json({ message: "Akses board ditolak" });
      }
      const inserted = await pool.query(
        "INSERT INTO comments (task_id, user_id, content) VALUES ($1, $2, $3) RETURNING id",
        [taskId, req.user.id, content],
      );
      const result = await pool.query(`${commentSelect} WHERE c.id = $1`, [
        inserted.rows[0].id,
      ]);
      res
        .status(201)
        .json({ message: "Komentar ditambahkan", data: result.rows[0] });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Gagal menambah komentar" });
    }
  },
);

router.delete("/:id", async (req, res) => {
  try {
    const cRes = await pool.query(
      "SELECT task_id, user_id FROM comments WHERE id = $1",
      [req.params.id],
    );
    if (cRes.rowCount === 0) {
      return res.status(404).json({ message: "Komentar tidak ditemukan" });
    }
    const { task_id, user_id } = cRes.rows[0];
    const boardId = await getBoardIdFromTask(task_id);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    const isOwner = user_id === req.user.id;
    const isAdmin = req.user.role === "Admin";
    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "Tidak boleh menghapus komentar orang lain" });
    }
    await pool.query("DELETE FROM comments WHERE id = $1", [req.params.id]);
    res.json({ message: "Komentar dihapus" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal menghapus komentar" });
  }
});

export default router;
