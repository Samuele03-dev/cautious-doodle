/**
 * @file course.js
 * @description Gestione corsi (front-end): caricamento card, iscrizione/disiscrizione,
 * eliminazione corsi trainer, mostra lista iscritti, form creazione corso.
 */
import { showIscritti } from "./iscritto.js";

/**
 * Carica tutti i corsi dal backend e costruisce le relative card in DOM.
 * Riposiziona in due contenitori:
 * -Corsi a cui l'utente è iscritto
 * -Corsi disponibili
 */
export async function loadCourses() {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const subscribedContainer = document.getElementById('subscribedCourses');
  const availableContainer = document.getElementById('availableCourses');

  try {
    const res = await fetch('/api/corsi');
    if (!res.ok) throw new Error('Errore nel recupero dei corsi');
    const corsi = await res.json();

    // Pulisci entrambe le sezioni
    subscribedContainer.innerHTML = '';
    availableContainer.innerHTML = '';

    // Recupera tutte le iscrizioni dell'utente in un colpo solo
    let iscrizioniUtente = [];
    if (userData._id && userData.ruolo === 'utente') {
      const resIscrizioni = await fetch(`/api/iscrizioni/${userData._id}`);
      if (resIscrizioni.ok) {
        const json = await resIscrizioni.json();
        iscrizioniUtente = json
          .filter(i=>i.corso) //questo per evitare che l'id sia null
          .map(i=>i.corso._id);
      }
    }

    //creazione card
    for (const corso of corsi) {
      
      const isIscritto = iscrizioniUtente.includes(corso._id);

      const card = document.createElement('div');
      card.className = 'card mb-3 course-card';
      card.innerHTML = `
        <img src="${corso.immagine ? `/uploads/${corso.immagine}` : 'default.jpg'}" class="card-img-top img-fluid" alt="${corso.titolo}">
        <div class="card-body">
          <h5 class="card-title">${corso.titolo}</h5>
          <p class="card-text">${corso.descrizione}</p>
          <p class="card-text"><strong>Orario:</strong> ${corso.orario}</p>
          <p class="card-text"><strong>Trainer:</strong> ${corso.creatoDa?.nome || 'N/D'} ${corso.creatoDa?.cognome || ''}</p>
          ${renderCourseButtons(corso, isIscritto)}
        </div>
      `;

      (isIscritto ? subscribedContainer : availableContainer).appendChild(card);

      // Event listener iscrizione
      const enrollBtn = card.querySelector('.enrollCourse');
      if (enrollBtn) {
        enrollBtn.addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/corsi/${corso._id}/iscrivi`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ userId: userData._id })
            });
            if (res.ok) {
              alert(`✅ Sei iscritto al corso: ${corso.titolo}`);
              await loadCourses(); // ricarica le card aggiornate
            } else {
              const json = await res.json();
              alert('Errore: ' + (json.error || 'Non riuscito a iscrivere'));
            }
          } catch (err) {
            alert('Errore di rete');
            console.error(err);
          }
        });
      }

      // Event listener disiscrizione
      const unenrollBtn = card.querySelector('.unenrollCourse');
      if (unenrollBtn) {
        unenrollBtn.addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/corsi/${corso._id}/disiscrivi`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({ userId: userData._id })
            });
            if (res.ok) {
              alert(`❌ Disiscritto dal corso: ${corso.titolo}`);
              await loadCourses();
            } else {
              const json = await res.json();
              alert('Errore: ' + (json.error || 'Non riuscito a disiscrivere'));
            }
          } catch(err) {
            alert('Errore di rete');
            console.error(err);
          }
        });
      }

      // Event listener eliminazione (trainer)
      const deleteBtn = card.querySelector('.deleteCourse');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
          await fetch(`/api/corsi/${corso._id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ utenteId: userData._id })
          });
          await loadCourses();
        });
      }

  //Bottone "Vedi iscritti"
  const viewBtn=card.querySelector('.viewEnrolled');
  if(viewBtn){
    viewBtn.addEventListener('click', async()=>{
      showIscritti(corso._id, corso.titolo);
    });
  }
} //end for corso

} catch (err){
  subscribedContainer.innerHTML = '<p>Errore nel caricamento dei corsi.</p>';
  availableContainer.innerHTML='';
    console.error(err);
}
}

/**
 * Ritorna l'HTML dei pulsanti azione, in base al ruolo e stato di iscrizione
 */
function renderCourseButtons(corso, isIscritto) {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  let html = '';

  if(userData.ruolo === 'trainer' && userData._id === corso.creatoDa._id) {
    html += `<button class="btn btn-outline-dark w-100 deleteCourse mt-2">Elimina</button>
            <button class="btn btn-outline-dark w-100 viewEnrolled mt-2">Vedi iscritti</button>`;
  }

  if(userData._id && userData.ruolo === 'utente') {
    html += isIscritto
      ? `<button class="btn btn-outline-dark w-100 unenrollCourse mt-2">Disiscriviti</button>`
      : `<button class="btn btn-outline-dark w-100 enrollCourse mt-2">Iscriviti</button>`;
  }

  return html;
}



// Form per aggiungere nuovi corsi
export function attachCourseForm() {
  const form = document.getElementById('courseForm');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');

    const formData = new FormData();
    formData.append('titolo', form.courseTitle.value);
    formData.append('descrizione', form.courseDescription.value);
    formData.append('orario', form.courseTime.value);
    const fileInput = document.getElementById('courseImage');
    if(fileInput.files[0]){
      formData.append('immagine', fileInput.files[0]);
    }
    formData.append('creatoDa', userData._id);

    try {
      const res = await fetch('/api/corsi', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();

      if(res.ok){
        alert(json.message);
        form.reset();
        await loadCourses();
      } else {
        alert('❌ Errore: ' + (json.error || json.message || 'Errore sconosciuto'));
      }
    } catch(err) {
      alert('Errore di rete');
      console.error(err);
    }
  });
}
