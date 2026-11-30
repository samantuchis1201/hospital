const express = require('express');
const bcrypt = require('bcryptjs');
const repo = require('../db/repository');
const { signToken, authenticate } = require('../middlewares/auth');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, phone, password } = req.body || {};
    if (!full_name || !email || !password || String(password).length < 6) {
      return res.status(400).json({ error: 'Ingresa nombre, correo válido y contraseña (mínimo 6 caracteres).' });
    }
    const password_hash = await bcrypt.hash(password, 10);
    const user = await repo.createUser({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      phone: String(phone || '').replace(/\D/g, '').slice(0, 10),
      password_hash,
      role: 'paciente',
      doctor_id: null,
    });
    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        doctor_id: user.doctor_id,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    }
    const user = await repo.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Credenciales incorrectas.' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        doctor_id: user.doctor_id,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await repo.findUserById(req.user.sub);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
    res.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        doctor_id: user.doctor_id,
        allergies: user.allergies,
        medical_notes: user.medical_notes,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
