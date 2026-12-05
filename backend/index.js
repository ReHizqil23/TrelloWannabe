import express from 'express';

const app = express();

import docsRouter from './routes/docs.js';

app.use(express.json());
app.use('/api/docs', docsRouter);

const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('API trello wannabe up and running');
});

app.listen(PORT, () => {
    console.log('server run on http://localhost:${PORT}');
});