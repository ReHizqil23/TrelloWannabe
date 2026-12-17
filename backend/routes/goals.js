import express from 'express';
import pool from '../db.js';
import { validate } from "../middleware/validate.js";
import { createGoalSchema } from "../schemas/index.js";

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        g.id, g.title, g.color, g.due_date,
        COUNT(t.id) as total_tasks,
        COUNT(CASE WHEN c.name = 'Ready' THEN 1 END) as completed_tasks,
        COALESCE(
          ROUND(
            (COUNT(CASE WHEN c.name = 'Ready' THEN 1 END)::numeric / NULLIF(COUNT(t.id), 0)) * 100
          ), 0
        ) as progress
      FROM goals g
      LEFT JOIN tasks t ON g.id = t.goal_id
      LEFT JOIN columns c ON t.column_id = c.id
      GROUP BY g.id
      ORDER BY g.id ASC
    `);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error GET Goals", error);
    res.status(500).json({ message: "Gagal mengambil goals" });
  }
});

router.post("/", validate(createGoalSchema), async (req, res) => {
  const { title, progress, color, due } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO goals (title, progress, color, due_date) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, progress || 0, color || "bg-[#7b68ee]", due || "Belum diset"],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambah goal" });
  }
});

export default router;