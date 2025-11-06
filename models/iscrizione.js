
/**
 * @file iscrizione.js
 * @description Modello Mongoose "Iscrizione" → rappresenta un utente iscritto ad un corso.
 */
const mongoose=require('mongoose');

/**
 * Schema iscrizione
 * - utente → ref Utente
 * - corso  → ref Corso
 * - data   → data iscrizione
 */
const iscrizioneSchema= new mongoose.Schema({
    utente: {type: mongoose.Schema.Types.ObjectId, ref: 'Utente', required: true},
    corso: {type: mongoose.Schema.Types.ObjectId, ref: 'Corso', required: true},
    data: {type: Date, default: Date.now}
});

const Iscrizione=mongoose.model('Iscrizione', iscrizioneSchema);

module.exports=Iscrizione;