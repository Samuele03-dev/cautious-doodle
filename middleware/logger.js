/**
 * @file middleware/logger.js
 * @description Middleware che logga ogni richiesta HTTP in ingresso.
 */

/**
 * Logger middleware.
 * Logga in console metodo + url con timestamp ISO.
 *
 * @param {import('express').Request} req - richiesta
 * @param {import('express').Response} res - risposta
 * @param {import('express').NextFunction} next - callback per passare al prossimo middleware
 */

module.exports=(req, res, next)=>{
    const now=new Date().toISOString();
    console.log(`[${now}] ${req.method} ${req.url}`);
    next(); 
};