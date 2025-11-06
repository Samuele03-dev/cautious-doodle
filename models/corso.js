/**
 * @file corso.js
 * @description Modello Mongoose per i corsi 
 */

const mongoose = require('mongoose');


/**
 * Schema Corso
 * - creatoDa → riferimento a Utente (trainer)
 */
const corsoSchema = new mongoose.Schema({
  titolo: { type: String, required: true },
  descrizione: { type: String, required: true },
  orario: { type: String, required: true },
  immagine: { type: String },
  creatoDa: { type: mongoose.Schema.Types.ObjectId, ref: 'Utente', required: true },
  data_creazione: { type: Date, default: Date.now }
});

const Corso = mongoose.model('Corso', corsoSchema);

/**
 * Crea e salva un nuovo corso
 * @param {Object} dati - dati corso
 * @returns {Promise<Object>}
 */
async function creaCorso(dati) {
  const corso = new Corso(dati);
  return await corso.save();
}

/**
 * Trova corso tramite id
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function trovaCorsoPerId(id) {
  return await Corso.findById(id);
}

/**
 * Elimina un corso tramite id
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function eliminaCorso(id) {
  return await Corso.findByIdAndDelete(id);
}

module.exports = {
  Corso,
  creaCorso,
  eliminaCorso,
  trovaCorsoPerId
};
