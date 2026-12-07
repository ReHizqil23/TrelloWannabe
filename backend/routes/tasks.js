import express from "express";
const router = express.Router();

let tasks = [
    {id: 1, title: 'Belajar Express.js', status: 'issues', stage: 'Initiation'},
    {id: 2, title: 'Setup REST API', status: 'review', stage: 'Planning'}
]

router.get('/', (req, res) => res.status(200).json(tasks));

router.post('/', (req, res) => {
    const newTask = {
        id: Date.now(),
        ...req.body
    };
    tasks.push(newTask);
    res.status(201).json({message: "Task dibuat", data: newTask});
});

router.put('/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    const index = tasks.findIndex(t => t.id === taskId);
    if (index !== -1){
        tasks[index] = {...tasks[index], ...req.body};
        res.status(200).json({message: "Task diperbarui", data: tasks[index]});
    } else {
        res.status(404).json({message: "Task tidak ditemukan"});
    }
});

router.delete('/:id', (req, res) => {
    tasks = tasks.filter(t => t.id !== parseInt(req.params.id));
    res.status(200).json({message: "Task dihapus"});
});

export default router;
