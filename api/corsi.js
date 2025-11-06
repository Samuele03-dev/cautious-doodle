
/**
 * @file corsi.js
 * @description Router API gestione corsi, iscrizioni e recpuero dati corsi/iscritti
 */
const express = require('express');
const router = express.Router();
const  creaNuovoCorso  = require('../controllers/creaCorsi');
const  cancellaCorso  = require('../controllers/deleteCorsi');
const { Corso } = require('../models/corso');
const multer=require('multer');
const upload=multer({dest: 'uploads/'});

const Iscrizione=require('../models/iscrizione');

// Recupera tutti i corsi 
router.get('/corsi', async (req, res) => {
  try {
    const corsi = await Corso.find().populate('creatoDa', 'nome cognome ruolo');
    res.json(corsi);
  } catch (err) {
    console.error('❌ Errore caricamento corsi:', err);
    res.status(500).json({ error: 'Errore caricamento corsi' });
  }
});

//Recupera se un utente è iscritto a un corso 
router.get('/corsi/:corsoId/iscrizione/:utenteid', async (req, res)=>{
  const {corsoId, utenteId}=req.params;
  try{
    const iscrizione=await Iscrizione.findOne({corso: corsoId, utente: utenteId});
    res.json({iscrizione: !!iscrizione}) //true se esiste, false se no
  }catch(err){
    console.error(err);
    res.status(500).json({error: 'Errore controllo iscrizione'});
  }
})

//recupero iscrizione di un utente
router.get('/iscrizioni/:utenteId', async(req,res)=>{
  const utenteId=req.params.utenteId;

  try{
    const iscrizioni=await Iscrizione.find({utente: utenteId}).populate('corso', 'titolo');
    res.json(iscrizioni);
  }catch (err){
    console.error(err);
    res.status(500).json([]);
  }
});

//iscrizione utente a un corso
router.post('/corsi/:id/iscrivi',async (req,res)=>{
  const userId=req.body.userId;
  const corsoId=req.params.id;

  try{
    const esiste= await Iscrizione.findOne({utente: userId, corso: corsoId});
    if(!esiste){
      await new Iscrizione({utente: userId, corso: corsoId}).save();
    }

    res.status(200).end();
  }catch(err){
    console.error(err);
    res.status(500).end();
  }
});

//disiscrizione utente a un corso 
router.post('/corsi/:id/disiscrivi', async(req, res)=>{
  const userId=req.body.userId;
  const corsoId=req.params.id;

  try{
    await Iscrizione.findOneAndDelete({utente: userId, corso: corsoId});
    res.status(200).end();
  }catch(err){
    console.error(err);
    res.status(500).end();
  }
});


//Recupero iscritti di un corso (per i trainer)
router.get('/corsi/:id/iscritti', async(req,res)=>{
  const corsoId= req.params.id;
  try{
    const iscrizioni=await Iscrizione.find({corso: corsoId}).populate('utente', 'nome cognome email');

    //Ritorna solo i dati utente
    const utenti=iscrizioni.map(i=>i.utente);
    res.json(utenti);
  }catch(err){
    console.error('Errore nel recupero iscritti:', err);
    res.status(500).json({error: 'Errore nel recupero iscritti'});
  }
});

// Creazione e cancellazione corsi
router.post('/corsi', upload.single('immagine'), creaNuovoCorso);
router.delete('/corsi/:id', cancellaCorso);

module.exports = router;
