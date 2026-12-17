import express from 'express';
import pool from '../db.js';
import { validate } from "../middleware/validate.js";
import { createWhiteboardSchema } from "../schemas/index.js";

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM whiteboards ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil notes" });
  }
});

router.post("/", validate(createWhiteboardSchema), async (req, res) => {
  const { text, color, rotate } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO whiteboards (text, color, rotate) VALUES ($1, $2, $3) RETURNING *",
      [text, color, rotate],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambah note" });
  }
});

export default router;