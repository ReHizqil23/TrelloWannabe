import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM goals ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil goals" });
  }
});

router.post('/', async (req, res) => {
  const { title, progress, color, due } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO goals (title, progress, color, due_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, progress || 0, color || 'bg-[#7b68ee]', due || 'Belum diset']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambah goal" });
  }
});

export default router;