import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import './db.js';

dotenv.config();

import docsRouter from './routes/docs.js';
import tasksRouter from './routes/tasks.js';
import teamRouter from './routes/team.js';
import authRouter from './routes/auth.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRouter);
app.use('/api/docs', docsRouter);
app.use('/api/team', teamRouter);
app.use('/api/auth', authRouter);

app.get('/', (req, res) => {
    res.send('Trellow Wannabe up and running')
})


app.listen(PORT, () => {
    console.log('server run on http://localhost:${PORT}');
});