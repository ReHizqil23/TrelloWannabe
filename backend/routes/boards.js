import express from "express";
import pool from "../db.js";
import { userHasBoardAccess, isBoardOwner } from "../middleware/boardAccess.js";
import { validate } from "../middleware/validate.js";
import { createBoardSchema, addBoardMemberSchema } from "../schemas/index.js";

const router = express.Router();

// Daftar board yang boleh dilihat user
router.get("/", async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT DISTINCT b.*
       FROM boards b
       LEFT JOIN board_members bm ON bm.board_id = b.id
       WHERE b.owner_id = $1 OR bm.user_id = $1
       ORDER BY b.id ASC`,
      [userId],
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data board" });
  }
});

// Daftar member board (hanya member/owner)
router.get("/:id/members", async (req, res) => {
  const boardId = req.params.id;
  try {
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }

    const result = await pool.query(
      `SELECT DISTINCT u.id, u.name, u.email, u.role, u.division, u.avatar
       FROM users u
       WHERE u.id IN (
         SELECT bm.user_id FROM board_members bm WHERE bm.board_id = $1
         UNION
         SELECT owner_id FROM boards WHERE id = $1
       )
       ORDER BY u.name ASC`,
      [boardId],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil member board" });
  }
});

// Tambah member (hanya owner / Admin)
router.post("/:id/members", validate(addBoardMemberSchema), async (req, res) => {
  const boardId = req.params.id;
  const { user_id } = req.body;

  try {
    if (!user_id)
      return res.status(400).json({ message: "user_id wajib diisi" });

    const canManage =
      req.user.role === "Admin" || (await isBoardOwner(req.user.id, boardId));
    if (!canManage) {
      return res
        .status(403)
        .json({ message: "Hanya admin/owner yang bisa menambah member" });
    }

    await pool.query(
      "INSERT INTO board_members (board_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [boardId, user_id],
    );
    res.status(201).json({ message: "Member ditambahkan ke board" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambah member board" });
  }
});

// Hapus member (hanya owner / Admin; owner tidak bisa dihapus dari board_members)
router.delete("/:id/members/:userId", async (req, res) => {
  const boardId = req.params.id;
  const userIdToRemove = req.params.userId;

  try {
    const canManage =
      req.user.role === "Admin" || (await isBoardOwner(req.user.id, boardId));
    if (!canManage) {
      return res
        .status(403)
        .json({ message: "Hanya admin/owner yang bisa menghapus member" });
    }

    // jangan hapus owner
    const ownerCheck = await pool.query(
      "SELECT owner_id FROM boards WHERE id = $1",
      [boardId],
    );
    if (ownerCheck.rows[0]?.owner_id === parseInt(userIdToRemove, 10)) {
      return res
        .status(400)
        .json({ message: "Owner tidak bisa dihapus dari board" });
    }

    await pool.query(
      "DELETE FROM board_members WHERE board_id = $1 AND user_id = $2",
      [boardId, userIdToRemove],
    );
    res.json({ message: "Member dihapus dari board" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus member board" });
  }
});

// Buat board baru + auto kolom + auto owner jadi member
router.post("/", validate(createBoardSchema), async (req, res) => {
  if (req.user.role !== "Admin") {
    return res
      .status(403)
      .json({ message: "Hanya Admin yang bisa membuat board" });
  }
  const { name } = req.body;
  const ownerId = req.user.id;

  try {
    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Nama board wajib diisi" });
    }

    const newBoard = await pool.query(
      "INSERT INTO boards (name, owner_id) VALUES ($1, $2) RETURNING *",
      [name, ownerId], // ← FIX bug owner_id → ownerId
    );
    const boardId = newBoard.rows[0].id;

    await pool.query(
      "INSERT INTO board_members (board_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [boardId, ownerId],
    );

    await pool.query(
      `INSERT INTO columns (board_id, name, position) VALUES
       ($1, 'Issues', 1),
       ($1, 'Review', 2),
       ($1, 'Ready', 3)`,
      [boardId],
    );

    res
      .status(201)
      .json({ message: "Board berhasil dibuat", data: newBoard.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat board" });
  }
});

export default router;
