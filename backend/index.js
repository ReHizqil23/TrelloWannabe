import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import "./db.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

import { verifyToken } from "./middleware/auth.js";
import docsRouter from "./routes/docs.js";
import tasksRouter from "./routes/tasks.js";
import authRouter from "./routes/auth.js";
import boardsRouter from "./routes/boards.js";
import columnsRouter from "./routes/columns.js";
import teamRouter from "./routes/team.js";
import goalsRouter from "./routes/goals.js";
import whiteboardsRouter from "./routes/whiteboards.js";
import foldersRouter from './routes/folders.js';
import commentsRouter from "./routes/comments.js";
import attachmentsRouter from "./routes/attachments.js";

const app = express();
const PORT = 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());


app.use("/api/auth", authRouter);

app.use("/api/tasks", verifyToken, tasksRouter);
app.use("/api/boards", verifyToken, boardsRouter);
app.use("/api/columns", verifyToken, columnsRouter);
app.use("/api/docs", verifyToken, docsRouter);
app.use("/api/team", verifyToken, teamRouter);
app.use("/api/goals", verifyToken, goalsRouter);
app.use("/api/whiteboards", verifyToken, whiteboardsRouter);
app.use('/api/folders', verifyToken, foldersRouter);
app.use("/api/comments", verifyToken, commentsRouter);
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));
app.use("/api/attachments", verifyToken, attachmentsRouter);

app.get("/", (req, res) => {
  res.send("Trellow Wannabe up and running");
});

app.listen(PORT, () => {
  console.log(`server run on http://localhost:${PORT}`);
});
