import pool from "../db.js";

// Cek user (owner atau member) punya akses ke board
export async function userHasBoardAccess(userId, boardId) {
  const result = await pool.query(
    `SELECT 1 FROM boards WHERE id = $1 AND owner_id = $2
     UNION
     SELECT 1 FROM board_members WHERE board_id = $1 AND user_id = $2
     LIMIT 1`,
    [boardId, userId],
  );
  return result.rowCount > 0;
}

// Cek user adalah owner board (atau global Admin)
export async function isBoardOwner(userId, boardId) {
  const result = await pool.query(
    "SELECT 1 FROM boards WHERE id = $1 AND owner_id = $2 LIMIT 1",
    [boardId, userId],
  );
  return result.rowCount > 0;
}

export async function getBoardIdFromColumn(columnId) {
  const result = await pool.query(
    "SELECT board_id FROM columns WHERE id = $1",
    [columnId],
  );
  return result.rows[0]?.board_id ?? null;
}

export async function getBoardIdFromTask(taskId) {
  const result = await pool.query(
    `SELECT columns.board_id
     FROM tasks
     JOIN columns ON tasks.column_id = columns.id
     WHERE tasks.id = $1`,
    [taskId],
  );
  return result.rows[0]?.board_id ?? null;
}

// Middleware untuk parameter boardId di URL
export function boardMemberFromParam(paramName = "boardId") {
  return async (req, res, next) => {
    const boardId = req.params[paramName];
    const userId = req.user.id;
    try {
      if (!(await userHasBoardAccess(userId, boardId))) {
        return res.status(403).json({ message: "Akses board ditolak" });
      }
      next();
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Gagal memverifikasi akses board" });
    }
  };
}
