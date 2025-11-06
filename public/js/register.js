/**
 * @file register.js
 * @description Gestione della schermata di registrazione utente (front-end).
 * Viene generata dinamicamente e permette la registrazione manuale o tramite Google
 */

import { showHome } from "./home.js";
import { aggiornaMenu } from "./home.js";


/**
 * Mostra nel main la fomr di registrazione
 * @param {HTMLElement} main - contenitore principale (#mainContent)
 * @param {HTMLElement} reservedArea - bottone Area Riservata (header)
 * @param {HTMLElement} backButton - bottone "←" per tornare indietro
 * @returns 
 */
export function attachRegister(main, reservedArea, backButton) {
  
  //UI generata dinamicamente  
  main.innerHTML = `
    <section id="register">
      <h2>Registrazione</h2>
      <form id="registerForm">
        <label>Nome</label>
        <input type="text" id="nome" class="form-control" required />
        <label>Cognome</label>
        <input type="text" id="cognome" class="form-control" required />
        <label>Email</label>
        <input type="email" id="email" class="form-control" required />
        <label>Password</label>
        <input type="password" id="password" class="form-control" required />
        <label>Ruolo</label>
        <select id="ruolo" class="form-select">
          <option value="utente">Utente</option>
          <option value="trainer">Trainer</option>
        </select>
        <button type="submit" class="btn btn-outline-dark mt-3">Registrati</button>
        <button type="button" id="googleRegisterBtn" class="btn btn-outline-dark mt-3">Registrati con Google</button>
      </form>
    </section>
    `;
    backButton.style.display = 'inline-block';

    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;


    //Registrazione manuale
    registerForm.addEventListener('submit', async e => {
      e.preventDefault();
      
      //Raccolta dati dal form
      const dati = {
        nome: document.getElementById('nome').value,
        cognome: document.getElementById('cognome').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        ruolo: document.getElementById('ruolo').value
      };
  
      try {
        const res = await fetch('/api/registrazione', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(dati)
        });

        const json = await res.json();

        if (res.ok) {
          //memorizza utente localmente
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('userData', JSON.stringify(dati));
          
          alert(json.message);
          
          location.reload(); //ricarica per pulire il form
          
          await showHome();
          aggiornaMenu();
        } else {
          alert(json.error);
        }

      } catch (err) {
        console.error(err);
        alert('Errore di rete');
      }
    });

    //Registrazione con Google
    const googleRegisterBtn = document.getElementById('googleRegisterBtn');
    if (googleRegisterBtn) {
      googleRegisterBtn.addEventListener('click', async() => {
        window.location.href = '/api/auth/google'; // stessa route del login
      });
    }

  }
  