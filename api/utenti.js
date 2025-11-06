
/**
 * @file utenti.js
 * @description Router API per registrazione, login, Google
 * e gestione utente autenticato
 */
const { trovaUtentePerEmail }=require('../models/utente.js')
const express = require('express');
const router = express.Router();
const passport = require('passport');

const registrazioneUtente = require('../controllers/regUtenti');
const loginUtente = require('../controllers/logUtenti');




// 📥 Registrazione utente manuale
router.post('/registrazione', registrazioneUtente);

// 🔐 Login utente manuale con Passport Local 
router.post('/login', loginUtente);


// 🔐 Login con Google
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

//Callback dopo login Google
router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/?errore=email-registrata' }),
  async (req, res, next) => {
    // qui passport ha messo utente in req.user (quello google)
    const utenteGoogle = req.user;

    req.login(utenteGoogle, (err) => {
      if (err) return next(err);

      // dopo login forziamo salvataggio sessione
      req.session.save(() => {
        return res.redirect('/'); // o la dashboard che vuoi
      });
    });

  }
);

//Ritorna l'utente loggato (sessiona attiva)
router.get('/utente-loggato', (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ utente: req.user });
    } else {
      res.status(401).json({ error: 'Non autenticato' });
    }
  });


  //Usato per completare porfilo dopo login Google
  router.post('/completa-profilo', async (req, res) => {
    const { email, nome, cognome } = req.body;
    if (!email || !nome || !cognome) {
      return res.status(400).json({ error: 'Tutti i campi sono obbligatori' });
    }
  
    try {
      const utente = await trovaUtentePerEmail(email);
      if (!utente) return res.status(404).json({ error: 'Utente non trovato' });
  
      utente.nome = nome;
      utente.cognome = cognome;
      await utente.save();
  
      res.json({ utente });
    } catch (err) {
      res.status(500).json({ error: 'Errore interno del server' });
    }
  });
  
module.exports = router;