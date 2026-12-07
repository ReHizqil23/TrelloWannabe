import express from 'express';
const router = express.Router();

let team = [
    { id: 'm1', name: 'Budi', role: 'Frontend Dev', division: 'Engineering' },
];

router.get('/', (req, res) => res.json(team));

router.post('/', (req, res) => {
    const newMember = {id: 'm${Date.now()}', ...req.body};
    team.push(newMember);
    res.status(201).json({message:"Anggota Ditambahkan", data: newMember});

});

export default router;