/**
 * @file middleware/errorHandler.js
 * @description Middleware globale per la gestione centralizzata degli errori. 
 * Catch finale dopo tutte le route.
 */

/**
 * Middleware di gestione errori Express.
 * Se un controller va in errore → questo middleware invia risposta 500 standard.
 *
 * @param {Error} err - errore catturato da Express
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */

module.exports=(err, req, res,  next)=>{
    console.error('Errore:', err.stack);
    res.status(500).json({ error: 'Errore interno del server'});
};