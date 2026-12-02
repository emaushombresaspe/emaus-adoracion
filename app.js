import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getFirestore, collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp, writeBatch } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const cfg = window.EMAUS_CONFIG;
const $ = (id) => document.getElementById(id);
const slotsEl = $('slots'), notice = $('notice'), form = $('signup'), submit = $('submit');
let uid = null, db = null, records = [], selected = new Set(), busy = false, ready = false;
const date = cfg.fecha;
const hours = Array.from({length: Math.max(0, Math.min(24, cfg.horaFin - cfg.horaInicio + 1))}, (_,i) => `${String(cfg.horaInicio+i).padStart(2,'0')}:00`);
const eventOK = /^\d{4}-\d{2}-\d{2}$/.test(date) && hours.length > 0;
$('event-title').textContent = eventOK ? `Adoración · ${date.split('-').reverse().join('/')}` : 'Próxima adoración';
$('event-meta').textContent = eventOK ? `${cfg.lugar} · Elige las horas en las que puedes acompañar al Señor.` : 'La organización debe configurar la fecha antes de abrir inscripciones.';
function msg(text, error=false){notice.textContent=text;notice.classList.toggle('error',error)}
function own(h){return records.some(r=>r.uid===uid && r.hora===h)}
function count(h){return records.filter(r=>r.hora===h).length}
function render(){
  $('total').textContent = records.length;
  $('covered').textContent = hours.filter(h=>count(h)>0).length;
  $('free').textContent = hours.filter(h=>count(h)===0).length;
  slotsEl.replaceChildren();
  for(const h of hours){
    const b=document.createElement('button');b.type='button';b.className='slot'+(count(h)?' occupied':'')+(selected.has(h)?' selected':'');
    b.disabled=!ready||busy;
    const strong=document.createElement('strong');strong.textContent=h;
    const sub=document.createElement('span');sub.textContent=selected.has(h)?'Seleccionado':own(h)?'Tu turno · toca para cancelar':count(h)?`${count(h)} ${count(h)===1?'adorador':'adoradores'}`:'Sin cubrir';
    b.append(strong,sub);
    b.addEventListener('click',async()=>{
      if(own(h)){
        if(!confirm(`¿Cancelar tu inscripción de las ${h}?`))return;
        try {busy=true;render();await deleteDoc(doc(db,'turnos',`${date}_${h}_${uid}`));msg('Turno cancelado correctamente.');}
        catch(e){msg('No se ha podido cancelar. Comprueba tu conexión.',true)}
        finally{busy=false;render()}return;
      }
      if(selected.has(h))selected.delete(h);else selected.add(h);render();
    });
    slotsEl.append(b);
  }
  $('my-bookings').textContent = uid && records.some(r=>r.uid===uid) ? `Tus turnos: ${records.filter(r=>r.uid===uid).map(r=>r.hora).sort().join(', ')}. Pulsa uno para cancelarlo.` : '';
  submit.disabled=!ready||busy||selected.size===0;
}
render();
if(!eventOK){$('connection').textContent='Pendiente de configurar';msg('La organización debe indicar la fecha en config.js.',true)}
else {
  try{
    const app=initializeApp(cfg.firebase);db=getFirestore(app);const auth=getAuth(app);
    $('connection').textContent='Conectando…';
    onAuthStateChanged(auth, user=>{uid=user?.uid??null;ready=!!uid;render()});
    await signInAnonymously(auth);
    onSnapshot(collection(db,'turnos'),snap=>{
      records=snap.docs.map(d=>d.data()).filter(r=>r.fecha===date && hours.includes(r.hora));
      $('connection').textContent='Inscripciones conectadas';$('connection').classList.add('live');render();
    },err=>{ready=false;$('connection').textContent='Sin conexión';msg('No se pueden consultar turnos. Revisa las reglas de Firestore.',true);render()});
  }catch(e){ready=false;$('connection').textContent='Error de conexión';msg('No se ha podido conectar. Comprueba que Anonymous está activado en Firebase Authentication.',true);render()}
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(!ready||busy||!selected.size)return;
  const nombre=$('fullname').value.trim().replace(/\s+/g,' ');
  if(nombre.length<3||nombre.length>90){msg('Introduce un nombre y apellidos válidos.',true);return}
  busy=true;render();
  try{
    await setDoc(doc(db,'perfiles',uid),{nombre,actualizado:serverTimestamp()});
    const batch=writeBatch(db);
    for(const h of selected)batch.set(doc(db,'turnos',`${date}_${h}_${uid}`),{uid,hora:h,fecha:date,creado:serverTimestamp()});
    await batch.commit();selected.clear();msg('Inscripción confirmada. Puedes cancelar tus turnos desde este mismo navegador.');
  }catch(e){msg('No se pudo guardar la inscripción. Comprueba los permisos y la conexión.',true)}
  finally{busy=false;render()}
});
