import pool from '../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/**
 * POST /api/auth/login
 * Login admin dengan verifikasi hash bcryptjs dan return JWT
 */
export async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    // Validasi input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username dan password wajib diisi'
      });
    }

    // Cari user berdasarkan username
    const [rows] = await pool.execute(
      'SELECT id, username, password_hash, name, role FROM users WHERE username = ? LIMIT 1',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Username atau password salah'
      });
    }

    const user = rows[0];

    // Normalize $2y$ prefix (PHP bcrypt) to $2a$ (Node.js bcryptjs compatibility)
    let hash = user.password_hash;
    if (hash.startsWith('$2y$')) {
      hash = '$2a$' + hash.slice(4);
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Username atau password salah'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Profil admin terautentikasi (membutuhkan token)
 */
export async function getMe(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, username, name, role FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
}
