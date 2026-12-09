import express from "express";
import pool from '../db.js';

const router = express.Router();

//Get semua task dengan assignee nya
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT tasks.*, users.name as assignee_name, users.avatar as assignee_avatar 
            FROM tasks
            LEFT JOIN users ON tasks.assignee_id = users.id
            ORDER BY tasks.id ASC 
            `
        );
        res.status(200).json(result.rows);
    } catch (error){
      console.error(error);
      res.status(500).json({message: "Failed to GET data task"});  
    }
});

//Post add new task
router.post('/', async (req,res)=>{
    const {title, status, stage, assignee} = req.body;

    try {
        const result = await pool.query(
            'INSERT INTO tasks (title, status, stage, assignee_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [title, status || 'issues', stage || 'Initiation', assignee || null]
        );
        res.status(201).json({message: "Task berhasil ditambahkan", data: result.rows[0]});
    } catch (error){
        console.error(error);
        res.status(500).json({message:"Gagal menambahkan task"});
    }
});
//update status/stage
router.put('/:id', async (req, res) => {
    const taskId = req.params.id;
    const {status, stage} = req.body;
    try {
        //query dinamis tergantung item yg dikirm
        let query = 'UPDATE tasks SET';
        let values = [];
        let paramCount = 1;

        if(status){
            query += `status = $${paramCount}, `;
            values.push(status);
            paramCount++;
        }
        if (stage){
            query += `stage = $${paramCount}, `;
            values.push(stage);
            paramCount++;
        }

        query = query.slice(0, -2);
        query += `WHERE id = $${paramCount} RETURNING *`;
        values.push(taskId);
        
        const result = await pool.query(query,values);

        if (result.rows.length === 0){
            return res.status(404).json({message: "Task tidak ditemukan"});
        }
        res.status(200).json({message: "Task diupdate", data: result.rows[0]});
    }catch(error){
        console.error(error);
        res.status(500).json({message: "Gagal mengupdate task"});
    }
});

//delete task
router.delete('/:id',async (req, res) => {
    try {
        await pool.query('DELETE FROM tasks WHERE ID = $1', [req.params.id]);
        res.status(200).json({message: "Task berhasil dihapus"});
    } catch (error){
        console.error(error);
        res.status(500).json({message: "Gagal menghapus task"})
    }
})

export default router;
