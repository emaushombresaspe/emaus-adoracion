import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export const app=(location.pathname.endsWith('admin.html')?initializeApp(window.EMAUS_CONFIG.firebase,'admin'):initializeApp(window.EMAUS_CONFIG.firebase)),auth=getAuth(app),db=getFirestore(app);
export const $=id=>document.getElementById(id), el=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;return x}, fmt=t=>new Date(t).toLocaleString('es-ES',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'});
