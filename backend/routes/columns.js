import express from "express";
import pool from "../db.js";
import { userHasBoardAccess } from "../middleware/boardAccess.js";

const router = express.Router();

router.get("/:board_id", async (req, res) => {
  const { board_id } = req.params;
  try {
    if (!(await userHasBoardAccess(req.user.id, board_id))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    const result = await pool.query(
      "SELECT * FROM columns WHERE board_id = $1 ORDER BY position ASC",
      [board_id],
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data kolom" });
  }
});

export default router;
