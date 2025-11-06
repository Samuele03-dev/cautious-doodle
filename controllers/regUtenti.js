/**
 * @file controllers/regUtenti.js
 * @description Controller Express per la registrazione manuale utente.
 */

const { trovaUtentePerEmail, creaUtente } = require('../models/utente');

/**
 * Registra un nuovo utente manuale (local).
 * - controlla required fields
 * - verifica unicità email
 * - crea utente con login_method="manuale"
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function registrazioneUtente(req, res) {
  try {
    const { nome, cognome, email, password, ruolo } = req.body;

    if (!email || !password || !nome || !cognome) {
      return res.status(400).json({ error: 'Tutti i campi sono obbligatori' });
    }

    const emailNormalizzata = email.trim().toLowerCase();
    
    //controllo email già esistente
    const esiste = await trovaUtentePerEmail(emailNormalizzata);
    if (esiste) {
      return res.status(400).json({ error: 'Email già registrata' });
    }

    await creaUtente({
      nome,
      cognome,
      email: emailNormalizzata,
      password,
      ruolo,
      login_method: 'manuale' // aggiunto per distinguere utenti manuali da Google
    });

    res.status(201).json({ message: 'Registrazione avvenuta con successo' });
  } catch (err) {
    console.error('❌ Errore registrazione:', err);
    res.status(500).json({ error: 'Errore interno del server' });
  }
}

module.exports = registrazioneUtente;
