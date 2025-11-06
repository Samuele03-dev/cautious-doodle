
/**
 * @file auth.js
 * @description Configurazione strategia Local (email + password) + serializzazione sessione
 */
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { trovaUtentePerEmail, verificaPassword, trovaUtentePerId } = require('../models/utente');

/**
 * Strategia Login Locale (email +password)
 */
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, 

/**
     * @param {string} email
     * @param {string} password
     * @param {Function} done
     */
async (email, password, done) => {
  try {
    const utente = await trovaUtentePerEmail(email);
    if (!utente) return done(null, false, { message: 'Email non registrata' });

    const passwordCorretta = await verificaPassword(email, password);
    if (!passwordCorretta) return done(null, false, { message: 'Password errata' });

    return done(null, utente);
  } catch (err) {
    return done(err);
  }
}));

/**
 * Serializza utente → salva SOLO l'_id nella sessione
 */
passport.serializeUser((utente, done) => done(null, utente._id));

/**
 * Deserializza utente → recupera i dati completi da Mongo
 * @param {string} id
 * @param {Function} done
 */
passport.deserializeUser(async (id, done) => {
  const utente = await trovaUtentePerId(id);
  done(null, utente);
});

