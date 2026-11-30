const express = require('express');
const repo = require('../db/repository');
const { runGeminiTriage } = require('../services/gemini');

const router = express.Router();

router.post('/triage', async (req, res, next) => {
  try {
    const { message, history = [], location = null } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Describe tus síntomas o duda médica para orientarte.' });
    }
    const catalog = await repo.getCatalog();
    const result = await runGeminiTriage({
      message: String(message).trim(),
      history,
      userLocation: location,
      catalog,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
