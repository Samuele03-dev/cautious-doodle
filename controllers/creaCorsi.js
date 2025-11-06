
/**
 * @file creaNuovoCorso.js
 * @description Crea un nuovo corso (solo trainer)
 */

const { creaCorso } = require('../models/corso');

/**
 * POST /api/corsi
 * Crea un nuovo corso nel DB
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 */
async function creaNuovoCorso(req, res) {
  console.log('body', req.body);
  console.log('file', req.file);

  try {
    const { titolo, descrizione, orario, creatoDa } = req.body;
    const immagine=req.file?.filename;

    //validazione minima
    if (!titolo || !descrizione || !orario || !creatoDa || !immagine) {
      console.log('❌ Campi mancanti:', { titolo, descrizione, orario, creatoDa, immagine });
      return res.status(400).json({ error: 'Tutti i campi sono obbligatori' });
    }

    const nuovoCorso = await creaCorso({ titolo, descrizione, orario, immagine, creatoDa });

    res.status(201).json({ message: 'Corso creato con successo', corso: nuovoCorso });
    
  } catch (err) {
    console.error('❌ Errore creazione corso:', err);
    res.status(500).json({ error: 'Errore interno del server' });
  }

}

module.exports = creaNuovoCorso;
