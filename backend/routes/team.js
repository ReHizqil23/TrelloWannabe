import express from "express";
import bcrypt from "bcryptjs";
import pool from "../db.js";
import { validate } from "../middleware/validate.js";
import { createMemberSchema, updateRoleSchema } from "../schemas/index.js";

const router = express.Router();

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "Admin") {
    return res.status(403).json({ message: "Hanya Admin" });
  }
  next();
};

// GET /api/team
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, role, division, avatar, email FROM users ORDER BY id ASC",
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data tim" });
  }
});

// POST /api/team — admin membuat akun member
router.post("/", requireAdmin, validate(createMemberSchema), async (req, res) => {
  const { name, email, password, division } = req.body;

  try {
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "name, email, password wajib diisi" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password minimal 6 karakter" });
    }

    const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [
      email,
    ]);
    if (exists.rowCount > 0) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role, division)
       VALUES ($1, $2, $3, 'Member', $4)
       RETURNING id, name, email, role, division, avatar`,
      [name, email, hash, division || "Engineering"],
    );

    res
      .status(201)
      .json({ message: "Member berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambah member" });
  }
});

// PUT /api/team/:id/role — promote/demote
router.put("/:id/role", requireAdmin, validate(updateRoleSchema), async (req, res) => {
  const targetId = Number(req.params.id);
  const { role } = req.body;

  try {
    if (!["Admin", "Member"].includes(role)) {
      return res.status(400).json({ message: "Role harus Admin atau Member" });
    }

    const target = await pool.query(
      "SELECT id, role FROM users WHERE id = $1",
      [targetId],
    );
    if (target.rowCount === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // cegah demote admin terakhir
    if (target.rows[0].role === "Admin" && role === "Member") {
      const adminCount = await pool.query(
        "SELECT COUNT(*)::int AS c FROM users WHERE role = 'Admin'",
      );
      if (adminCount.rows[0].c <= 1) {
        return res
          .status(400)
          .json({ message: "Tidak bisa demote Admin terakhir" });
      }
    }

    const updated = await pool.query(
      "UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role, division, avatar",
      [role, targetId],
    );

    res.status(200).json({ message: "Role diperbarui", data: updated.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memperbarui role" });
  }
});

export default router;
