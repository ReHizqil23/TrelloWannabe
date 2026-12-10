import express from 'express';
import pool from '../db.js';

const router = express.Router();

// 1. GET: Ambil semua board milik user yang login
router.get('/', async (req, res) => {
  try {
    // Untuk sementara, kita ambil semua board (nanti bisa difilter berdasarkan user_id dari token)
    const result = await pool.query('SELECT * FROM boards ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data board" });
  }
});

// 2. POST: Buat board baru (Otomatis buat 3 kolom default!)
router.post('/', async (req, res) => {
  const { name, owner_id } = req.body;
  try {
    // Buat Board dulu
    const newBoard = await pool.query(
      'INSERT INTO boards (name, owner_id) VALUES ($1, $2) RETURNING *',
      [name, owner_id]
    );
    const boardId = newBoard.rows[0].id;

    // Otomatis buat 3 kolom default untuk board ini
    await pool.query(
      `INSERT INTO columns (board_id, name, position) VALUES 
      ($1, 'Issues', 1), 
      ($1, 'Review', 2), 
      ($1, 'Ready', 3)`,
      [boardId]
    );

    res.status(201).json({ message: "Board berhasil dibuat", data: newBoard.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat board" });
  }
});

export default router;