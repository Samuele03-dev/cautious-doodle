
/**
 * @file getCorsi.js
 * @description Restituisce tutti i corsi presenti nel DB (non paginato)
 */
const { Corso } = require('../models/corso');

/**
 * GET /api/corsi
 * Recupera tutti i corsi disponibili
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
async function getCorsi(req, res) {
  try {
    const corsi = await Corso.find();
    res.json(corsi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Errore nel recupero dei corsi' });
  }
}

module.exports = getCorsi;
