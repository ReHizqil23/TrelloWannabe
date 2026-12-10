import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const router = express.Router();

// register logic

router.post('/register', async (req,res) => {
    const {name, email, password} = req.body;
    try{
        const userExist = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExist.rows.length > 0){
            return res.status(400).json({message: "Email sudah terdaftar !"});
        }
    
    //cek apakah ini user pertama (RCBA pakai first registered user, user pertama otomatis jadi admin)
    const countUsers = await pool.query('SELECT COUNT(*) FROM users');
    const isFirstUser = parseInt(countUsers.rows[0].count) === 0;
    const assignedRole = isFirstUser ? 'Admin' : 'member';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);

    const newUser = await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role',
        [name, email, hashedPassword, assignedRole]
    );
    res.status (201).json({
        message : `Registrasi berhasil ! Anda terdaftar sebagai ${assignedRole}.`,
        user: newUser.rows[0]
    });
} catch (error) {
    console.error(error);
    res.status(500).json({message: "Terjadi kesalahan pada server"})
}

})

// login logic

router.post('/login', async(req,res) => {
    const { email, password } = req.body;

    try {
        //cari user berdasarkan email
        const user = await pool.query('SELECT * FROM users WHERE email =$1', [email]);
        if (user.rows.length === 0){
            return res.status(400).json({ message: "Email tidak ditemukan!" });
        }
        //cek kecocokan password dengan hash password di db
        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword){
            return res.status(400).json({ message: "Password salah!" });
        }
        //buat token jwt lalu simpan id dan role di token
        const token = jwt.sign(
            { id: user.rows[0].id, role: user.rows[0].role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: "Login Berhasil",
            token: token,
            user: {
                id: user.rows[0].id,
                name: user.rows[0].name,
                email: user.rows[0].email,
                role: user.rows[0].role
            }
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({message: "Terjadi kesalahan server"});
    }
});

export default router;