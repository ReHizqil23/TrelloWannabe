import jwt from 'jsonwebtoken';

export function verifyToken(req,res,next){
    const auth = req.headers.authorization;
    const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : null;

    if(!token) {
        return res.status (401).json({message: 'Token tidak ada'});
    }
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(403).json({message: 'Token tidak valid atau expired'});
    }
}