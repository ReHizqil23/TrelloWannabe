import express from "express";
import pool from "../db.js";
import { validate } from "../middleware/validate.js";
import { createFolderSchema } from "../schemas/index.js";

const router = express.Router();

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "Admin")
    return res.status(403).json({ message: "Hanya Admin" });
  next();
};

// GET semua folders/spaces
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM folders ORDER BY type, name",
    );
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal mengambil folders" });
  }
});

// POST folder baru (admin)
router.post("/", requireAdmin, validate(createFolderSchema), async (req, res) => {
  const { name, type = "folder" } = req.body;
  if (!name?.trim())
    return res.status(400).json({ message: "Nama wajib diisi" });
  if (!["space", "folder"].includes(type))
    return res.status(400).json({ message: "Type tidak valid" });
  try {
    const result = await pool.query(
      "INSERT INTO folders (name, type, created_by) VALUES ($1, $2, $3) RETURNING *",
      [name.trim(), type, req.user.id],
    );
    res.status(201).json({ message: "Folder dibuat", data: result.rows[0] });
  } catch (e) {
    if (e.code === "23505")
      return res.status(400).json({ message: "Nama sudah ada" });
    console.error(e);
    res.status(500).json({ message: "Gagal membuat folder" });
  }
});

// DELETE folder (admin) — docs yang pakai folder ini jadi folder_id NULL
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM folders WHERE id = $1", [req.params.id]);
    res.json({ message: "Folder dihapus" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal menghapus folder" });
  }
});

export default router;
