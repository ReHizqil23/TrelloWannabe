import express from "express";
const router = express.Router();

let docs = [
    {id: 1, title: "Demmo", folder: 'releases', updated: 'monday at 8 pm'}
];

router.get('/', (req, res) =>  res.json(docs));

router.post('/', (req, res) => {
    const newDoc = {id: Date.now(), ...req.body, updated: 'Baru saja'};
    docs.push(newDoc);
    res.status(201).json({message: "Dokumen dibuat", data: newDoc});
});

router.delete('/:id', (req, res) => {
   docs = docs.filter(d => d.id !== parseInt(req.params.id));
   res.json({message: "Dokumen dihapus"});
 });

 export default router;