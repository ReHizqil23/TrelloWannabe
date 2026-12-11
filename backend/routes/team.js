import express from 'express';
import pool from '../db.js';

const router = express.Router();

// 1. GET: Ambil semua user (sebagai anggota tim)
router.get('/', async (req, res) => {
  try {
    // tidak tampilkan password di API
    const result = await pool.query('SELECT id, name, role, division, avatar FROM users ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data tim" });
  }
});

export default router;