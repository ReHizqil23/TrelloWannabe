import express from "express";
import pool from "../db.js";
import { validate } from "../middleware/validate.js";
import { createDocSchema, updateDocSchema } from "../schemas/index.js";

const router = express.Router();

// GET semua dokumen + nama folder
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT d.id, d.title, d.folder_id, d.updated_at, f.name AS folder_name
      FROM docs d
      LEFT JOIN folders f ON f.id = d.folder_id
      ORDER BY d.updated_at DESC
    `);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data dokumen" });
  }
});

// GET 1 dokumen
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, f.name AS folder_name
       FROM docs d
       LEFT JOIN folders f ON f.id = d.folder_id
       WHERE d.id = $1`,
      [req.params.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Dokumen tidak ditemukan" });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil dokumen" });
  }
});

// POST dokumen baru
router.post("/", validate(createDocSchema), async (req, res) => {
  const { title, folder_id } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Judul wajib diisi" });
  }
  try {
    const inserted = await pool.query(
      "INSERT INTO docs (title, folder_id) VALUES ($1, $2) RETURNING id",
      [title.trim(), folder_id || null],
    );
    const result = await pool.query(
      `SELECT d.id, d.title, d.folder_id, d.updated_at, f.name AS folder_name
       FROM docs d
       LEFT JOIN folders f ON f.id = d.folder_id
       WHERE d.id = $1`,
      [inserted.rows[0].id],
    );
    res.status(201).json({ message: "Dokumen dibuat", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat dokumen" });
  }
});

// PUT simpan isi dokumen
router.put("/:id", validate(updateDocSchema), async (req, res) => {
  const { content, title, folder_id } = req.body;
  try {
    const result = await pool.query(
      `UPDATE docs
       SET content = $1,
           title = COALESCE($2, title),
           folder_id = COALESCE($3, folder_id),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [content, title ?? null, folder_id ?? null, req.params.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Dokumen tidak ditemukan" });
    }
    res.status(200).json({ message: "Dokumen disimpan", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menyimpan dokumen" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM docs WHERE id = $1", [req.params.id]);
    res.status(200).json({ message: "Dokumen dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus dokumen" });
  }
});

export default router;
