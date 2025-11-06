/**
 * @file iscritto.js
 * @description Mostra la lista degli iscritti ad un cert corso (front-end).
 * Gestisce anche un esempio di event bubbling su elementi annidati
 */

import { showHome } from "./home.js";

/**
 * Mostra nel DOM gli iscritti al corso selezionato.
 * @param {string} corsoId - id del corso nel DB
 * @param {string} corsoTitolo - titolo da mostrare nell'header della sezione
 */
export async function showIscritti(corsoId, corsoTitolo){
    const main=document.getElementById('mainContent');
    const backButton=document.getElementById('backButton');

    try{
        //chiamata al backend per ottenre gli iscritti
        const res= await fetch(`/api/corsi/${corsoId}/iscritti`);
        const iscritti= await res.json();

        //pulizia del contenuto principale
        main.innerHTML=`
        <section class="iscritti-section">
        <h2 class="mb-3 text-start">ISCRITTI AL CORSO: "${corsoTitolo}"</h2>
          ${
            iscritti.length
              ? `<ol class="list-group list-group-numbered text-start">
                ${iscritti.map(i => `
                  <li class="list-group-item border-0 p-1">
                    <strong>${i.nome} ${i.cognome}</strong>
                  </li>
                `).join('')}
              </ol>`
              : '<p>Nessun iscritto a questo corso.</p>'
          }
            <button id="backBtn"
            class="btn btn-outline-dark mt-3"
            style="display:block; text-align:left;">
            ⬅ Torna ai corsi
          </button>
        </section>
        `;

        // bubbling a tre livelli: strong → li → ol → section
      const iscrittiSection = document.querySelector('.iscritti-section');

      iscrittiSection.addEventListener('click', (e) => {
        if (e.target.tagName === 'STRONG') {
          // esempio: evidenzio la riga cliccata
          e.target.parentElement.style.backgroundColor = "#f2f2f2";
        }
      });

        backButton.style.display='inline-block';

        //Torna ai corsi
        document.getElementById('backBtn').addEventListener('click', async()=>{
            await showHome();
        });
    }catch(err){
        console.error(err);
    }
}