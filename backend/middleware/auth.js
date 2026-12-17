import jwt from "jsonwebtoken";
import pool from "../db.js";

export async function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Token tidak ada" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userRes = await pool.query(
      "SELECT id, role FROM users WHERE id = $1",
      [payload.id],
    );
    if (userRes.rowCount === 0) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }
    req.user = { id: userRes.rows[0].id, role: userRes.rows[0].role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid atau expired" });
  }
}
