// Carica le variabili da .env
require('dotenv').config();

// Importa i moduli
const express = require('express');
const session=require('express-session');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middleware/logger'); //logging richieste
const errorHandler = require('./middleware/errorHandler'); //gestione errori

// REST API routes
const utentiApi = require('./api/utenti');
const corsiApi = require('./api/corsi');

const passport = require('passport');

// Inizializza l'app
const app = express();
const port = process.env.PORT || 3000;

// Middleware globali
app.use(logger); // Log ogni richiesta
app.use(cors()); // Abilita CORS
app.use(express.json()); // Per leggere JSON nel body
app.use(express.urlencoded({ extended: true })); // Per leggere form data

//Gestione sessione (necessaria per passport)
app.use(session({
  secret: 'gym_session',
  resave: false,
  saveUninitialized: false,
  cookie:{
    maxAge: 1000*60*60,
    httpOnly: true,
    sameSite: 'lax'
  }
}));

//PASSPORT
require('./controllers/auth');  //strategia locale
app.use(passport.initialize());
app.use(passport.session());
require('./controllers/authGoogle')(passport); //strategia Google


// Servire file statici dalla cartella "public"
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// ROTTE REST API
app.use('/api', utentiApi);
app.use('/api', corsiApi);


// Middleware per la gestione degli errori (deve essere dopo le rotte)
app.use(errorHandler);

// Connessione a MongoDB

/**
 * Connette l'app a MongoDB
 * @returns{Promise<void>}
 */
async function connectToMongoDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connessione a MongoDB riuscita');
  } catch (err) {
    console.error('❌ Errore di connessione a MongoDB:', err);
  }
}

/**
 * Avvio del server HTTP Express
 */
app.listen(port, async () => {
  await connectToMongoDB();
  console.log(`🚀 Server avviato su http://localhost:${port}`);
});
