
/**
 * @file main.js
 * @description front-end. Inizializza l'app, crea header + menu,
 * gestisce la navigazione client-side(SPA), richiama login/register/home.
 */

import { aggiornaMenu, showHome, verificaLoginGoogle} from './home.js';
import { attachLogin } from './login.js';
import { attachRegister } from './register.js';


//DOM ready
document.addEventListener('DOMContentLoaded', () => {
  
  const app = document.getElementById('app');

  // Main container dinamico
  const main = document.createElement('main');
  main.classList.add('container', 'mt-5', 'text-center');
  main.id = 'mainContent';
  app.appendChild(main);

  // ===============================
  // Header e menu
  // ===============================
  app.insertAdjacentHTML('afterbegin', `
    <header class="bg-white border-bottom py-3 position-relative">
      <div class="container-fluid d-flex justify-content-between align-items-center">
        <div class="d-flex gap-2 align-items-center">
          <button id="backButton" class="btn btn-outline-dark" style="display: none;">←</button>
          <button class="btn btn-outline-dark" type="button" data-bs-toggle="offcanvas" data-bs-target="#menuOffcanvas" aria-controls="menuOffcanvas">
            <span class="navbar-toggler-icon custom-icon"></span>
          </button>
        </div>
        <div class="flex-grow-1 text-center">
          <h1 class="m-0 fw-bold text-dark">MetodoloGym</h1>
        </div>
        <div>
          <button id="reservedArea" class="btn btn-outline-dark" style="display: none;">Area Riservata</button>
        </div>
      </div>
    </header>

    <div class="offcanvas offcanvas-start" tabindex="-1" id="menuOffcanvas">
      <div class="offcanvas-header">
        <h5 class="offcanvas-title">Menu</h5>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
      </div>
      <div class="offcanvas-body">
        <div class="d-grid gap-2">
          <button id="loginLink" class="btn btn-outline-dark">🔐 Login</button>
          <button id="homeLink" class="btn btn-outline-dark">Home</button>
          <button id="registerLink" class="btn btn-outline-dark">Registrati</button>
          <button id="contactLink" class="btn btn-outline-dark">Contatti</button>
          <button id="hoursLink" class="btn btn-outline-dark">Orari</button>
        </div>
      </div>
    </div>
  `);

  const backButton = document.getElementById('backButton');
  const reservedArea = document.getElementById('reservedArea');

  // ===============================
  // Sezioni statiche (contatti/orari)
  // ===============================
  const sections = {
    contact: `
      <section id="contact">
        <h2>Contattaci</h2>
        <p><strong>Indirizzo:</strong> Via Ghisa 25, Novara (NO)</p>
        <p><strong>Telefono:</strong> +39 0123 456789</p>
        <p><strong>Email:</strong> info@metodologym.it</p>
      </section>`,
    hours: `
      <section id="hours">
        <h2>Orari di apertura</h2>
        <ul class="list-group">
          <li class="list-group-item">Lunedì - Venerdì: 7:00 - 21:00</li>
          <li class="list-group-item">Sabato: 8:00 - 18:00</li>
          <li class="list-group-item">Domenica: Chiuso</li>
        </ul>
      </section>`
  };

  /**
   * Renderizza sezione statica o attach di login/register
   * @param {string} name
   */
  function renderSection(name) {
    chiudiMenu();
    if (name === 'login') {
      attachLogin();
    } else if (name === 'register') {
      attachRegister();
    } else {
      const main = document.getElementById('mainContent');
      main.innerHTML = sections[name] || '<p>Sezione non trovata</p>';
    }
  
    const backButton = document.getElementById('backButton');
    backButton.style.display = 'inline-block';
  }
  

  // ===============================
  // Eventi menu
  // ===============================

  //Chiude il menu offcanvas se aperto
  function chiudiMenu() {
    const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('menuOffcanvas'));
    if (offcanvas) offcanvas.hide();
  }

  //Eventi menu principali 
  document.getElementById('homeLink').addEventListener('click', () =>{
     showHome();
     chiudiMenu();
  });

  document.getElementById('loginLink').addEventListener('click', () => {
    attachLogin(main, reservedArea, backButton);
    chiudiMenu();
  });

  document.getElementById('registerLink').addEventListener('click', () => {
    attachRegister(main, reservedArea, backButton);
    chiudiMenu();
  });

  document.getElementById('contactLink').addEventListener('click', () => {
    renderSection('contact');
    chiudiMenu();
  });

  document.getElementById('hoursLink').addEventListener('click', () => {
    renderSection('hours');
    chiudiMenu();
  });

  backButton.addEventListener('click', () => {
    showHome();
    chiudiMenu();
  });

  
  //Area Riservata
  reservedArea.addEventListener('click', () => {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');

    main.innerHTML = `
      <section id="userArea">
        <h2>Area Riservata</h2>
        <p><strong>Nome:</strong> ${userData.nome || ''}</p>
        <p><strong>Cognome:</strong> ${userData.cognome || ''}</p>
        <p><strong>Email:</strong> ${userData.email || ''}</p>
        <p><strong>Ruolo:</strong> ${userData.ruolo || ''}</p>
        <button id="logoutBtn" class="btn btn-outline-dark mt-3">Esci</button>
      </section>
    `;
    backButton.style.display = 'inline-block';


    //Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userData');

      if (userData.nome) {
        reservedArea.style.display = 'inline-block';
      }
      aggiornaMenu();
      showHome();
    });
  });

  // ===============================
  // Avvio iniziale
  // ===============================
  showHome();
  aggiornaMenu();
  verificaLoginGoogle();
  
  const courseGrid = document.getElementById('courseGrid');

  //Google (ritorno errore email-registrata)
  const params = new URLSearchParams(window.location.search);
  if (params.get('errore') === 'email-registrata') {
      alert('⚠️ Questa email è già registrata con una password. Usa il login tradizionale.');

          // 🔧 Rimuove il parametro dalla URL dopo aver mostrato il messaggio
      const url = new URL(window.location);
      url.searchParams.delete('errore');
      window.history.replaceState({}, document.title, url);
  }

});
