/**
 * @file utente.js
 * @description Modello Mongoose Utente + funzioni creazione/ricerca/verifica
 */
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * Schema utente
 * -login_method = manuale password obbligatoria
 * -login_method = google, password null
 */

const utenteSchema = new mongoose.Schema({
  nome: { type: String, required: true },
  cognome: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: function(){return this.login_method!=='google'} },
  ruolo: { type: String, enum: ['utente', 'trainer'], default: 'utente' },
  login_method: { type: String, enum: ['manuale', 'google'], default: 'manuale' },
  data_registrazione: { type: Date, default: Date.now }
});

const Utente = mongoose.model('Utente', utenteSchema);

/**
 * Crea e salva un nuovo utente
 * @param {Object} param0
 * @param {string} param0.nome
 * @param {string} param0.cognome
 * @param {string} param0.email
 * @param {string|null} param0.password
 * @param {string} [param0.ruolo='utente']
 * @param {'manuale'|'google'} [param0.login_method='manuale'] 
 * @returns {Promise<Object>} documento utente mongoose
 */
async function creaUtente({ nome, cognome, email, password, ruolo = 'utente', login_method='manuale'}) {
  let hashedPassword = null;

  // se è manuale → hash password
  if (login_method === 'manuale') {
    hashedPassword = await bcrypt.hash(password, 10);
  }

  const nuovoUtente = new Utente({
    nome,
    cognome,
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    ruolo,
    login_method
  });

  return await nuovoUtente.save();
}

/**
 * Confronta password con hash su DB.
 *
 * @param {string} email
 * @param {string} passwordInserita
 * @returns {Promise<boolean>}
 */
async function verificaPassword(email, passwordInserita) {
  const utente = await Utente.findOne({ email: email.trim().toLowerCase()  });
  if (!utente) return false;
  return await bcrypt.compare(passwordInserita, utente.password);
}

/**
 * Trova utente per email (normalizzata lowercase).
 * @param {string} email
 * @returns {Promise<Object|null>}
 */
async function trovaUtentePerEmail(email) {
  return await Utente.findOne({ email: email.trim().toLowerCase() });
}

/**
 * Trova utente tramite id MongoDB.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function trovaUtentePerId(id) {
  try {
    return await Utente.findById(id);
  } catch (err) {
    console.error('❌ Errore nella ricerca utente per ID:', err);
    return null;
  }
}


module.exports = {
  creaUtente,
  verificaPassword,
  trovaUtentePerEmail,
  trovaUtentePerId
};
