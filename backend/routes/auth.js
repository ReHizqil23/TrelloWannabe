import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { validate } from "../middleware/validate.js";
import { loginSchema } from "../schemas/index.js";


const router = express.Router();

// register logic

router.post("/register", async (req, res) => {
  return res.status(403).json({
    message: "Registrasi publik ditutup. Hubungi Admin.",
  });
});

// login logic

router.post('/login', validate(loginSchema), async(req,res) => {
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