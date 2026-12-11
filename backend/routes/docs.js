import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Ambil semua dokumen
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, title, folder, updated_at FROM docs ORDER BY updated_at DESC');
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data dokumen" });
  }
});

// Ambil 1 dokumen spesifik (termasuk isi kontennya)
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM docs WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Dokumen tidak ditemukan" });
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil dokumen" });
  }
});

// Tambah dokumen baru (kosong)
router.post('/', async (req, res) => {
  const { title, folder } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO docs (title, folder) VALUES ($1, $2) RETURNING *',
      [title, folder]
    );
    res.status(201).json({ message: "Dokumen dibuat", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Gagal membuat dokumen" });
  }
});

// Simpan isi dokumen (Update Content)
router.put('/:id', async (req, res) => {
  const { content, title } = req.body;
  try {
    const result = await pool.query(
      'UPDATE docs SET content = $1, title = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [content, title, req.params.id]
    );
    res.status(200).json({ message: "Dokumen disimpan", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Gagal menyimpan dokumen" });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM docs WHERE id = $1', [req.params.id]);
    res.status(200).json({ message: "Dokumen dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus dokumen" });
  }
});

export default router;