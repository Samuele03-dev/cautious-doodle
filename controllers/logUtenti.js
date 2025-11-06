
/**
 * @file logUtenti.js
 * @description Controller Express per login utente manuale tramite Passport local strategy.
 */
const passport = require('passport');

/**
 * Esegue il login utente tramite strategia Local di Passport.
 * - se autenticazione ok → crea sessione req.login
 * - restituisce dati essenziali utente in JSON
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function loginUtente(req, res, next) {
  passport.authenticate('local', (err, utente, info) => {
    //errori server/passport
    if (err) return res.status(500).json({ error: 'Errore interno' });
    
    //credenziali non valide
    if (!utente) return res.status(401).json({ error: info.message });

    //crea sessione 
    req.login(utente, err => {
      if (err) return res.status(500).json({ error: 'Errore nella sessione' });

      const { nome, cognome, email, ruolo, _id } = utente;
      
      res.status(200).json({
        message: 'Login riuscito',
        utente: { _id, nome, cognome, email, ruolo }
      });
    });
  })(req, res, next);
}

module.exports = loginUtente;
