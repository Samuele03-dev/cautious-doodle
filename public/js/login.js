/**
 * @file login.js
 * @description Gestisce la schermata login utente (front-end). Supporta login 
 * manuale + login tramite Google 
 */

import { showHome } from "./home.js";
import {aggiornaMenu} from "./home.js"

/**
 * Mostra nel DOM la form di login e collega gli handler agli eventi
 * @param {HTMLElement} main - contenitore principale
 * @param {HTMLElement} reservedArea - bottone Area Riervata
 * @param {HTMLElement} backButton - bottone torna indietro 
 * @returns 
 */
export function attachLogin(main, reservedArea, backButton) {
  
  //UI generata dinamicamente
  main.innerHTML = `
    <section id="login">
      <h2>Login</h2>
      <form id="loginForm">
        <label>Email</label>
        <input type="email" id="email" class="form-control" required />
        <label>Password</label>
        <input type="password" id="password" class="form-control" required />
        <button type="submit" class="btn btn-outline-dark mt-3">Accedi</button>
        <button type="button" id="googleLoginBtn" class="btn btn-outline-dark mt-3">Accedi con Google</button>
       </form>
     </section>
    `;
  backButton.style.display = 'inline-block';

  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;
  
  //Login Tradizionale
  loginForm.addEventListener('submit', async e => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
  
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          credentials: 'include', // 👈 serve per inviare i cookie
          body: JSON.stringify({ email, password })
        });

        const json = await res.json();

        if (res.ok) {
          localStorage.setItem('isLoggedIn', 'true');

          //spread operator
          const previousUser=JSON.parse(localStorage.getItem('userData'))||{};
          const updateUser={...previousUser, ...json.utente};
          localStorage.setItem('userData', JSON.stringify(updateUser));
          
          alert(json.message);

          await showHome();
          aggiornaMenu();
          
        } else{
          alert(json.error||"Errore di login");
        }
      } catch (err) {
          alert('Errore di rete');
        }
    });

    //Login Google
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    if (googleLoginBtn) {
      googleLoginBtn.addEventListener('click', async() => {
        window.location.href = '/api/auth/google';
      });
    }
  }
  