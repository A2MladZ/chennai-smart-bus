const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { sub: String(user.id), id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d', jwtid: uuidv4() }
  );
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password required' });
    if (String(password).length < 6) return res.status(400).json({ message: 'Password too short' });

    const existing = await query('SELECT id FROM users WHERE email=:email LIMIT 1', { email });
    if (existing.length) return res.status(409).json({ message: 'Email already in use' });

    const password_hash = await bcrypt.hash(String(password), 10);
    const result = await query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (:name,:email,:phone,:password_hash,\'user\')',
      { name, email, phone: phone || null, password_hash }
    );
    const userId = result.insertId;
    const user = (await query('SELECT id,name,email,phone,role,created_at FROM users WHERE id=:id', { id: userId }))[0];
    const token = signToken(user);
    res.json({ token, user });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'email, password required' });

    const rows = await query('SELECT id,name,email,phone,role,password_hash FROM users WHERE email=:email LIMIT 1', {
      email
    });
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const ok = await bcrypt.compare(String(password), String(user.password_hash));
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    delete user.password_hash;
    const token = signToken(user);
    res.json({ token, user });
  } catch (e) {
    next(e);
  }
});

router.get('/me', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.user.id);
    const rows = await query('SELECT id,name,email,phone,role,created_at FROM users WHERE id=:id', { id: userId });
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    res.json({ user: rows[0] });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

