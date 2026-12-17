import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import pool from "../db.js";
import {
  userHasBoardAccess,
  getBoardIdFromTask,
} from "../middleware/boardAccess.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, "../public/uploads");

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error("Tipe file tidak didukung"));
    }
    cb(null, true);
  },
});

const selectAttachments = `
  SELECT a.id, a.task_id, a.file_name, a.file_url, a.uploaded_at,
         u.id AS uploader_id, u.name AS uploader_name, u.avatar AS uploader_avatar
  FROM attachments a
  LEFT JOIN users u ON u.id = a.uploaded_by
`;

async function assertTaskAccess(req, res, next) {
  try {
    const boardId = await getBoardIdFromTask(req.params.taskId);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    req.boardId = boardId;
    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal memverifikasi akses" });
  }
}

router.get("/task/:taskId", assertTaskAccess, async (req, res) => {
  try {
    const result = await pool.query(
      `${selectAttachments} WHERE a.task_id = $1 ORDER BY a.uploaded_at ASC`,
      [req.params.taskId],
    );
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal mengambil lampiran" });
  }
});

router.post(
  "/task/:taskId",
  assertTaskAccess,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "Ukuran file maksimal 20MB"
            : err.message || "Gagal upload file";
        return res.status(400).json({ message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File wajib diisi" });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      const inserted = await pool.query(
        `INSERT INTO attachments (task_id, file_name, file_url, uploaded_by)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [req.params.taskId, req.file.originalname, fileUrl, req.user.id],
      );
      const result = await pool.query(`${selectAttachments} WHERE a.id = $1`, [
        inserted.rows[0].id,
      ]);
      res
        .status(201)
        .json({ message: "Lampiran ditambahkan", data: result.rows[0] });
    } catch (e) {
      console.error(e);
      if (req.file?.path) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(500).json({ message: "Gagal menyimpan lampiran" });
    }
  },
);

router.delete("/:id", async (req, res) => {
  try {
    const attRes = await pool.query(
      "SELECT task_id, file_url, uploaded_by FROM attachments WHERE id = $1",
      [req.params.id],
    );
    if (attRes.rowCount === 0) {
      return res.status(404).json({ message: "Lampiran tidak ditemukan" });
    }
    const { task_id, file_url, uploaded_by } = attRes.rows[0];
    const boardId = await getBoardIdFromTask(task_id);
    if (!boardId)
      return res.status(404).json({ message: "Task tidak ditemukan" });
    if (!(await userHasBoardAccess(req.user.id, boardId))) {
      return res.status(403).json({ message: "Akses board ditolak" });
    }
    const isOwner = uploaded_by === req.user.id;
    const isAdmin = req.user.role === "Admin";
    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "Tidak boleh menghapus lampiran orang lain" });
    }
    await pool.query("DELETE FROM attachments WHERE id = $1", [req.params.id]);
    if (file_url?.startsWith("/uploads/")) {
      const filename = path.basename(file_url);
      const filePath = path.join(UPLOAD_DIR, filename);
      fs.unlink(filePath, () => {});
    }
    res.json({ message: "Lampiran dihapus" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal menghapus lampiran" });
  }
});

export default router;
