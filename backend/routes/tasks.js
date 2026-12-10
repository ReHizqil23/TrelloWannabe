import express from 'express';
import pool from '../db.js';

const router = express.Router();

//Get semua task berdasarkan board_id lewat tabel columns
router.get('/board/:boardId', async (req, res) => {
  try {
    // Langsung ambil dari req.params tanpa destructuring
    const boardId = req.params.boardId; 
    const result = await pool.query(
      `SELECT tasks.*, columns.name as column_name 
       FROM tasks 
       JOIN columns ON tasks.column_id = columns.id 
       WHERE columns.board_id = $1
       ORDER BY tasks.id ASC`,
      [boardId]
    );
    
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error GET tasks:", error);
    res.status(200).json([]); 
  }
});

//Lofic add task baru di kolom tertentu
router.post('/', async (req, res) => {
  const { column_id, title, priority } = req.body; 

  try {
    const result = await pool.query(
      'INSERT INTO tasks (column_id, title, priority) VALUES ($1, $2, $3) RETURNING *',
      [column_id, title, priority || 'Medium']
    );
    res.status(201).json({ message: "Task berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Error POST task:", error);
    res.status(500).json({ message: "Gagal menambahkan task" });
  }
})

export default router;