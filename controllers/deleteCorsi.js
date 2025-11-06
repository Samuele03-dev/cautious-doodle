/**
 * @file controllers/cancellaCorso.js
 * @description Elimina un corso se l'utente autenticato è il creatore
 */

const { eliminaCorso, trovaCorsoPerId } = require('../models/corso');

/**
 * DELETE /api/corsi/:id
 * elimina un corso se l'utente è il creatore del corso
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
async function cancellaCorso(req, res) {
  try {
    const { id } = req.params;
    const { utenteId } = req.body; // id trainer che richiede la cancellazione

    if (!utenteId) {
      return res.status(400).json({ error: 'ID utente mancante' });
    }

    const corso = await trovaCorsoPerId(id);
    if (!corso) {
      return res.status(404).json({ error: 'Corso non trovato' });
    }

    //verifica proprietario 
    if (corso.creatoDa.toString() !== utenteId) {
      return res.status(403).json({ error: 'Non sei il creatore di questo corso' });
    }

    await eliminaCorso(id);
    res.status(200).json({ message: 'Corso eliminato con successo' });
  
  } catch (err) {
    console.error('❌ Errore eliminazione corso:', err);
    res.status(500).json({ error: 'Errore interno del server' });
  }
}

module.exports = cancellaCorso;
