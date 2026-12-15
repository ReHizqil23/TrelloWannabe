import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT tasks.*, columns.name AS column_name
       FROM tasks
       JOIN columns ON tasks.column_id = columns.id
       ORDER BY tasks.id ASC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Gagal mengambil data task' });
  }
});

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
  const { column_id, title, priority, goal_id } = req.body; 

  try {
    const result = await pool.query(
      'INSERT INTO tasks (column_id, title, priority, goal_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [column_id, title, priority || 'Medium', goal_id|| null]
    );
    res.status(201).json({ message: "Task berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Error POST task:", error);
    res.status(500).json({ message: "Gagal menambahkan task" });
  }
})

//delete
router.delete('/:id', async(req,res) => {
  const {id} = req.params;
  try{
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);

    if(result.rows.length === 0) {
      return res.status(404).json({message: "Task tidak ditemukan"});
    }
    res.status(200).json({message: "Task berhasil dihapus"});
  } catch (error) {
    console.error(error);
    res.status(500).json({message: "Gagal menghapus task"})
  }
})

//update detail task (judul, deskripsi dan priority)
router.put('/:id', async (req, res) => {
  const {id} = req.params;
  const {title, description, priority, goal_id} = req.body;

  try{
    const result = await pool.query(
      `UPDATE tasks
      SET title = COALESCE($1, title),
          description = COALESCE($2, description),
          priority = COALESCE($3, priority),
          goal_id = $4
      WHERE id = $5 RETURNING *
      `,
      [title, description, priority, goal_id || null, id]
    );
    if (result.rows.length === 0){
      return res.status(404).json({
        message: "Task tidak ditemukan !"
      });
    }
    res.status(200).json({message: "Task berhasil diupdate", data: result.rows[0]});
  } catch (error) {
    console.error(error);
    res.status(500).json({message: "Gagal mengupdate task"});
  }
});

export default router;