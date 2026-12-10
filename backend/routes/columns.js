import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET: Ambil semua kolom berdasarkan board_id
router.get('/:board_id', async (req, res) => {
  const { board_id } = req.params;
  try {
    const idAngka = parseInt(board_id);

    const result = await pool.query(
      'SELECT * FROM columns WHERE board_id = $1 ORDER BY position ASC',
      [idAngka]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data kolom" });
  }
});

export default router;