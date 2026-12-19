import express from "express";
import pool from "../db.js";
import {
  boardMemberFromParam,
  userHasBoardAccess,
  getBoardIdFromColumn,
  getBoardIdFromTask,
} from "../middleware/boardAccess.js";
import { validate } from "../middleware/validate.js";
import { createTaskSchema, updateTaskSchema } from "../schemas/index.js";

const router = express.Router();

async function getColumnInfo(columnId) {
  const res = await pool.query(
    "SELECT id, name, board_id FROM columns WHERE id = $1",
    [columnId],
  );
  return res.rows[0] || null;
}

// GET semua task yang bisa dilihat user (dashboard)
router.get("/", async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT tasks.*, columns.name AS column_name,
              a.name AS assignee_name, a.avatar AS assignee_avatar,
              r.name AS reviewer_name, r.avatar AS reviewer_avatar
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       JOIN boards ON columns.board_id = boards.id
       LEFT JOIN users a ON tasks.assignee_id = a.id
       LEFT JOIN users r ON tasks.reviewer_id = r.id
       WHERE boards.owner_id = $1
          OR boards.id IN (SELECT board_id FROM board_members WHERE user_id = $1)
       ORDER BY tasks.id ASC`,
      [userId],
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data task" });
  }
});

// GET task dalam satu board
router.get(
  "/board/:boardId",
  boardMemberFromParam("boardId"),
  async (req, res) => {
    const boardId = req.params.boardId;
    try {
      const result = await pool.query(
        `SELECT tasks.*, columns.name AS column_name,
              a.name AS assignee_name, a.avatar AS assignee_avatar,
              r.name AS reviewer_name, r.avatar AS reviewer_avatar
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       LEFT JOIN users a ON tasks.assignee_id = a.id
       LEFT JOIN users r ON tasks.reviewer_id = r.id
       WHERE columns.board_id = $1
       ORDER BY tasks.id ASC`,
        [boardId],
      );
      res.status(200).json(result.rows);
    } catch (error) {
      console.error("Error GET tasks:", error);
      res.status(500).json({ message: "Gagal mengambil data task" });
    }
  },
);

// POST task baru
router.post("/", validate(createTaskSchema), async (req, res) => {
  const { column_id, title, priority, goal_id, assignee_id, reviewer_id } =
    req.body;
  try {
    const boardId = await getBoardIdFromColumn(column_id);
    if (!boardId)
      return res.status(404).json({ message: "Column tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }

    if (assignee_id) {
      const ok = await userHasBoardAccess(assignee_id, boardId);
      if (!ok)
        return res
          .status(400)
          .json({ message: "Assignee harus member board ini" });
    }
    if (reviewer_id) {
      const ok = await userHasBoardAccess(reviewer_id, boardId);
      if (!ok)
        return res
          .status(400)
          .json({ message: "Reviewer harus member board ini" });
    }

    const result = await pool.query(
      `INSERT INTO tasks (column_id, title, priority, goal_id, assignee_id, reviewer_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        column_id,
        title,
        priority || "Medium",
        goal_id || null,
        assignee_id || null,
        reviewer_id || null,
      ],
    );

    const task = await pool.query(
      `SELECT tasks.*, columns.name AS column_name,
              a.name AS assignee_name, a.avatar AS assignee_avatar,
              r.name AS reviewer_name, r.avatar AS reviewer_avatar
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       LEFT JOIN users a ON tasks.assignee_id = a.id
       LEFT JOIN users r ON tasks.reviewer_id = r.id
       WHERE tasks.id = $1`,
      [result.rows[0].id],
    );

    res
      .status(201)
      .json({ message: "Task berhasil ditambahkan", data: task.rows[0] });
  } catch (error) {
    console.error("Error POST task:", error);
    res.status(500).json({ message: "Gagal menambahkan task" });
  }
});

// DELETE task
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const boardId = await getBoardIdFromTask(id);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
    res.status(200).json({ message: "Task berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus task" });
  }
});

// PUT task: detail + pindah kolom dengan aturan transisi
router.put("/:id", validate(updateTaskSchema), async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    priority,
    goal_id,
    column_id,
    assignee_id,
    reviewer_id,
  } = req.body;

  try {
    const boardId = await getBoardIdFromTask(id);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }

    if (assignee_id !== undefined && assignee_id !== null) {
      const ok = await userHasBoardAccess(assignee_id, boardId);
      if (!ok)
        return res
          .status(400)
          .json({ message: "Assignee harus member board ini" });
    }
    if (reviewer_id !== undefined && reviewer_id !== null) {
      const ok = await userHasBoardAccess(reviewer_id, boardId);
      if (!ok)
        return res
          .status(400)
          .json({ message: "Reviewer harus member board ini" });
    }

    // validasi transisi kolom kalau column_id dikirim
    if (column_id !== undefined && column_id !== null) {
      const currentTask = (
        await pool.query(
          "SELECT column_id, assignee_id, reviewer_id FROM tasks WHERE id = $1",
          [id],
        )
      ).rows[0];

      const fromColumn = await getColumnInfo(currentTask.column_id);
      const toColumn = await getColumnInfo(column_id);

      if (!toColumn)
        return res
          .status(404)
          .json({ message: "Column tujuan tidak ditemukan" });
      if (toColumn.board_id !== boardId) {
        return res
          .status(400)
          .json({ message: "Kolom tujuan bukan milik board yang sama" });
      }

      if (currentTask.column_id !== column_id) {
        const fromName = fromColumn?.name?.toLowerCase();
        const toName = toColumn?.name?.toLowerCase();
        const isAdmin = req.user.role === "Admin";
        const isAssignee = currentTask.assignee_id === req.user.id;
        const isReviewer = currentTask.reviewer_id === req.user.id;

        const allowed =
          isAdmin ||
          (fromName === "issues" &&
            toName === "review" &&
            (isAssignee || currentTask.assignee_id == null)) ||
          (fromName === "review" &&
            (toName === "issues" || toName === "ready") &&
            isReviewer) ||
          (fromName === "ready" &&
            (toName === "issues" || toName === "review") &&
            (isReviewer || isAssignee));

        if (!allowed) {
          return res.status(403).json({
            message: "Tidak boleh memindahkan task ke kolom itu",
          });
        }
      }
    }

    const currentTask = (
      await pool.query(
        "SELECT column_id, assignee_id, reviewer_id FROM tasks WHERE id = $1",
        [id],
      )
    ).rows[0];

    const isAdmin = req.user.role === "Admin";

    if (
      assignee_id !== undefined &&
      assignee_id !== currentTask.assignee_id &&
      !isAdmin
    ) {
      return res
        .status(403)
        .json({ message: "Hanya Admin yang bisa mengubah assignee" });
    }

    if (reviewer_id !== undefined && reviewer_id !== currentTask.reviewer_id) {
      const isAssignee = currentTask.assignee_id === req.user.id;
      if (!isAdmin && !isAssignee) {
        return res
          .status(403)
          .json({
            message: "Hanya Admin atau assignee yang bisa mengubah reviewer",
          });
      }
    }

    const updates = [];
    const values = [];
    let i = 1;

    if (title !== undefined) {
      updates.push(`title = $${i++}`);
      values.push(title);
    }
    if (description !== undefined) {
      updates.push(`description = $${i++}`);
      values.push(description);
    }
    if (priority !== undefined) {
      updates.push(`priority = $${i++}`);
      values.push(priority);
    }
    if (goal_id !== undefined) {
      updates.push(`goal_id = $${i++}`);
      values.push(goal_id);
    }
    if (column_id !== undefined) {
      updates.push(`column_id = $${i++}`);
      values.push(column_id);
    }
    if (assignee_id !== undefined) {
      updates.push(`assignee_id = $${i++}`);
      values.push(assignee_id);
    }
    if (reviewer_id !== undefined) {
      updates.push(`reviewer_id = $${i++}`);
      values.push(reviewer_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "Tidak ada perubahan" });
    }

    values.push(id);
    await pool.query(
      `UPDATE tasks SET ${updates.join(", ")} WHERE id = $${i}`,
      values,
    );

    const task = await pool.query(
      `SELECT tasks.*, columns.name AS column_name,
              a.name AS assignee_name, a.avatar AS assignee_avatar,
              r.name AS reviewer_name, r.avatar AS reviewer_avatar
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       LEFT JOIN users a ON tasks.assignee_id = a.id
       LEFT JOIN users r ON tasks.reviewer_id = r.id
       WHERE tasks.id = $1`,
      [id],
    );

    res
      .status(200)
      .json({ message: "Task berhasil diupdate", data: task.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengupdate task" });
  }
});

export default router;
