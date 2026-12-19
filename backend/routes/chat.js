import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/:channelId", async (req, res) => {
  const { channelId } = req.params;
  try {
    const result = await pool.query(
      `SELECT m.id, m.channel_id, m.content, m.created_at,
              u.id AS sender_id, u.name AS sender_name, u.avatar AS sender_avatar
       FROM chat_messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.channel_id = $1
       ORDER BY m.created_at ASC`,
      [channelId],
    );
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal mengambil pesan" });
  }
});

router.post("/:channelId", async (req, res) => {
  const { channelId } = req.params;
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ message: "Pesan wajib diisi" });
  }
  try {
    const inserted = await pool.query(
      `INSERT INTO chat_messages (sender_id, channel_id, content)
       VALUES ($1, $2, $3) RETURNING id`,
      [req.user.id, channelId, content.trim()],
    );
    const result = await pool.query(
      `SELECT m.id, m.channel_id, m.content, m.created_at,
              u.id AS sender_id, u.name AS sender_name, u.avatar AS sender_avatar
       FROM chat_messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.id = $1`,
      [inserted.rows[0].id],
    );
    res.status(201).json({ message: "Pesan dikirim", data: result.rows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal mengirim pesan" });
  }
});

export default router;
