import express from "express";
import pool from "../db.js";
import {
  boardMemberFromParam,
  userHasBoardAccess,
  getBoardIdFromColumn,
  getBoardIdFromTask,
} from "../middleware/boardAccess.js";

const router = express.Router();

// GET semua task yang boleh dilihat user (untuk dashboard)
router.get("/", async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT tasks.*, columns.name AS column_name
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       JOIN boards ON columns.board_id = boards.id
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
        `SELECT tasks.*, columns.name AS column_name
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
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

// POST task baru (hanya di board yang user punya akses)
router.post("/", async (req, res) => {
  const { column_id, title, priority, goal_id } = req.body;

  try {
    if (!column_id || !title?.trim()) {
      return res
        .status(400)
        .json({ message: "column_id dan title wajib diisi" });
    }

    const boardId = await getBoardIdFromColumn(column_id);
    if (!boardId) {
      return res.status(404).json({ message: "Column tidak ditemukan" });
    }
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }

    const result = await pool.query(
      "INSERT INTO tasks (column_id, title, priority, goal_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [column_id, title, priority || "Medium", goal_id || null],
    );
    res
      .status(201)
      .json({ message: "Task berhasil ditambahkan", data: result.rows[0] });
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
    if (!boardId) {
      return res.status(404).json({ message: "Task tidak ditemukan" });
    }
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

// PUT task (update detail + pindah kolom)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, priority, goal_id, column_id } = req.body;

  try {
    const boardId = await getBoardIdFromTask(id);
    if (!boardId) {
      return res.status(404).json({ message: "Task tidak ditemukan" });
    }
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }

    // kalau column_id dikirim, pastikan masih di board yang sama
    if (column_id !== undefined && column_id !== null) {
      const columnBoardId = await getBoardIdFromColumn(column_id);
      if (!columnBoardId) {
        return res
          .status(404)
          .json({ message: "Column tujuan tidak ditemukan" });
      }
      if (columnBoardId !== boardId) {
        return res
          .status(400)
          .json({ message: "Kolom tujuan bukan milik board yang sama" });
      }
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           priority = COALESCE($3, priority),
           goal_id = $4,
           column_id = COALESCE($5, column_id)
       WHERE id = $6 RETURNING *`,
      [
        title ?? null,
        description ?? null,
        priority ?? null,
        goal_id || null,
        column_id ?? null,
        id,
      ],
    );

    res
      .status(200)
      .json({ message: "Task berhasil diupdate", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengupdate task" });
  }
});

export default router;
