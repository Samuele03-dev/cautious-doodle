
/**
 * @file home.js
 * @description Gestione schermata Home, aggiornato menu in base al login 
 * e gestione autenticazione Google lato front-end.
 */

import {loadCourses } from './courses.js';
import { attachCourseForm } from './courses.js';

/**
 * Mostra nel DOM la home page dell'app.
 * gestisce visibilità area riservata + pannello gestione corsi se è trainer.
 */
export async function showHome() {

  const main = document.getElementById('mainContent');
  const reservedArea = document.getElementById('reservedArea');
  const backButton = document.getElementById('backButton');

  //markup home dinamico 
  main.innerHTML = `
    <section id="home">
      <h2 class="mb-4 fw-bold text-dark text-start">💪 Benvenuto nel tuo spazio fitness personalizzato!</h2>
      <p class="lead text-dark text-start">Scopri i programmi, corsi e servizi dedicati a ogni tipo di utente:</p>

      <div id="courseList" class="mb-4" style="display: none;">
  <h3 class="mb-3">Gestione Corsi (solo Trainer)</h3>
  <form id="courseForm" class="row g-3">
    <div class="col-md-3">
      <input type="text" id="courseTitle" class="form-control" placeholder="Titolo corso" required>
    </div>
    <div class="col-md-3">
      <input type="text" id="courseDescription" class="form-control" placeholder="Descrizione" required>
    </div>
    <div class="col-md-2">
      <input type="text" id="courseTime" class="form-control" placeholder="Orario" required>
    </div>
    <div class="col-md-3">
      <input type="file" id="courseImage" class="form-control" accept="image/*">
    </div>
    <div class="col-md-1 d-flex align-items-center">
      <button type="submit" class="btn btn-outline-dark w-100">➕</button>
    </div>
  </form>
</div>

<!-- 🔹 Sezioni corsi -->
<div class="container mt-4">
  <h3 class="mb-3 fw-bold text-start">I TUOI CORSI:</h3>
  <div class="row row-cols-1 row-cols-md-3 g-4" id="subscribedCourses"></div>

  <h3 class="mb-3 mt-5 fw-bold text-start">CORSI DISPONIBILI:</h3>
  <div class="row row-cols-1 row-cols-md-3 g-4" id="availableCourses"></div>
</div>

    </section>
  `;

   // Mostra il bottone area riservata se loggato
   const userData = JSON.parse(localStorage.getItem('userData') || '{}');
   
   if(reservedArea){
    reservedArea.style.display = userData.nome ? 'inline-block' : 'none';
   }
   
   if(backButton){
    backButton.style.display = 'none';
  }

  //se trainer attiva form gestione corsi 
   if (userData.ruolo === 'trainer') {
    const courseList = document.getElementById('courseList');
    if (courseList) courseList.style.display = 'block';
    attachCourseForm();
  }
   // Carica i corsi dal DB
   await loadCourses();
}

 /**
  * Aggiorna visibilità dei link Login/Register in base allo stato login
  */
 export function aggiornaMenu(){

  const isLoggedIn=localStorage.getItem('isLoggedIn')==='true';
  const loginLink=document.getElementById('loginLink');
  const registerLink=document.getElementById('registerLink');

  if(loginLink) loginLink.style.display= isLoggedIn ? 'none' : 'inline-block';
  if(registerLink) registerLink.style.display= isLoggedIn ? 'none' : 'inline-block';
}

/**
 * Al caricamento: verifica se l'utente è loggato già tramite Google (sessione Express)
 * se si importa dati, salva localStorage e reindirizza alla home
 */
export async function verificaLoginGoogle() {
  try {
    const res = await fetch('/api/utente-loggato', { credentials: 'include' });
    if (res.ok) {
      const json = await res.json();

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userData', JSON.stringify(json.utente));
      aggiornaMenu();
      await showHome();
    }
  } catch (err) {
    console.log('Utente non autenticato via Google');
  }
}


/**
 * Mostra form per completare nome e cognome se Google non li ha forniti
 * @param {string} email 
 * @param {string} nomeIniziale 
 * @param {string} cognomeIniziale 
 */
export function mostraFormProfilo(email, nomeIniziale = '', cognomeIniziale = '') {
  
  const main = document.getElementById('mainContent');
  
  main.innerHTML = `
    <section id="completaProfilo">
      <h2 class="mb-4 fw-bold text-dark text-start">Conferma o modifica il tuo profilo</h2>
      <p class="lead text-dark text-start">Puoi modificare il tuo nome e cognome prima di accedere.</p>
      <form id="profiloForm" class="row g-3">
        <div class="col-md-6">
          <input type="text" id="nome" class="form-control" placeholder="Nome" value="${nomeIniziale}" required />
        </div>
        <div class="col-md-6">
          <input type="text" id="cognome" class="form-control" placeholder="Cognome" value="${cognomeIniziale}" required />
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-outline-dark w-100">Continua</button>
        </div>
      </form>
    </section>
  `;

  document.getElementById('profiloForm').addEventListener('submit', async e => {
    e.preventDefault();
    
    const nome = document.getElementById('nome').value.trim();
    const cognome = document.getElementById('cognome').value.trim();

    try {
      const res = await fetch('/api/completa-profilo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, nome, cognome })
      });

      const json = await res.json();
      
      if (res.ok) {
        localStorage.setItem('userData', JSON.stringify(json.utente));
        localStorage.setItem('isLoggedIn', 'true');
        aggiornaMenu();
        await showHome();
      } else {
        alert(json.error || 'Errore nel salvataggio');
      }
    } catch (err) {
      alert('Errore di rete');
    }
  });
}




