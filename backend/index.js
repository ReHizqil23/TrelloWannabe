import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import './db.js';


dotenv.config();

import docsRouter from './routes/docs.js';
import tasksRouter from './routes/tasks.js';
import authRouter from './routes/auth.js';
import boardsRouter from './routes/boards.js';
import columnsRouter from './routes/columns.js'
import teamRouter from './routes/team.js';
import goalsRouter from './routes/goals.js';
import whiteboardsRouter from './routes/whiteboards.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/api/team', teamRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/docs', docsRouter);
app.use('/api/auth', authRouter);
app.use('/api/boards', boardsRouter);
app.use('/api/columns', columnsRouter);
app.use('/api/goals',goalsRouter);
app.use('/api/whiteboards', whiteboardsRouter);

app.get('/', (req, res) => {
    res.send('Trellow Wannabe up and running')
})


app.listen(PORT, () => {
    console.log(`server run on http://localhost:${PORT}`);
});