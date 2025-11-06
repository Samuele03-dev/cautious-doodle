
/**
 * @file authGoogle.js
 * @description Strategia di autentificazione Google per Passport
 */
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { creaUtente, trovaUtentePerEmail } = require('../models/utente');
const passport = require('passport');

/**
 * Inizializza la strategia
 * @param {*} passport 
 */
module.exports= function(passport){
    passport.use(new GoogleStrategy({
        clientID: "1009799881609-uqnpshmnrjr5525j97a79qltv3cuc4ht.apps.googleusercontent.com" || process.env.GOOGLE_CLIENT_ID,
        clientSecret: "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" || process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:3000/api/auth/google/callback" || process.env.GOOGLE_CALLBACK_URL
      },

      /**
       * Callback Google → crea o recupera utente
       * @param {string} accessToken
       * @param {string} refreshToken
       * @param {object} profile
       * @param {Function} done
       */
      async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value;
            let nome = profile.name?.givenName;
            let cognome = profile.name?.familyName;
      
            // 🔹 Correzione parsing nomi
            if (!nome || !cognome) {
              const displayName = (profile.displayName || '').trim();
              const parts = displayName.split(' ');
              if (parts.length > 1) {
                nome = nome || parts.slice(0, -1).join(' ');
                cognome = cognome || parts[parts.length - 1];
              } else {
                nome = nome ||  '';
                cognome = cognome || '';
              }
            }
            
            //verifica esistenza utente
          let utente = await trovaUtentePerEmail(email.trim().toLowerCase());
      
          if (utente) {

            // se era registrato manuale → aggiorna login_method in google
            if (utente.login_method === 'manuale') {
              utente.login_method = 'google';
              await utente.save();
            }
          
            return done(null, utente);
          }
          
      //altrienti crealo 
          utente = await creaUtente({
            nome,
            cognome,
            email: email.trim().toLowerCase(),
            password: "",
            ruolo: 'utente',
            login_method: 'google'
          });
      
          return done(null, utente);
        } catch (err) {
          return done(err);
        }
      }
    ))}