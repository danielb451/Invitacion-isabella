const $=s=>document.querySelector(s), audio=$('#audio');
const translations={
es:{open:'Toca para abrir',skip:'Omitir animación',xv:'MIS XV AÑOS',date:'6 DE FEBRERO DE 2027',blessing:'Con la bendición y el amor de mis padres',moment:'Un momento inolvidable',message:'Quiero compartir contigo la alegría de celebrar mis quince años, una noche llena de sueños, amor y recuerdos que guardaré para siempre.',countdown:'La cuenta regresiva',event:'La celebración',day:'SÁBADO, 6 DE FEBRERO DE 2027',time:'16:00 · Hora local',map:'Cómo llegar',gallery:'Galería',galleryEmpty:'Próximamente',dress:'Código de vestimenta',pending:'Falta definir',rsvp:'Confirma tu asistencia',deadline:'Fecha límite: 23 de enero de 2027',seats:'Número de asistentes',confirm:'Guardar respuesta',preview:'Vista previa. Los pases se mostrarán al ingresar con tu enlace personalizado.',thanks:'Gracias por ser parte de mi historia.',units:['Días','Horas','Min','Seg'],reserved:'Pases reservados',decline:'No asistiré',saved:'¡Respuesta guardada!',missing:'Esta invitación no está disponible.',closed:'Confirmaciones cerradas.',error:'No se pudo guardar. Intenta nuevamente.'},
en:{open:'Tap to open',skip:'Skip animation',xv:'MY QUINCEAÑERA',date:'FEBRUARY 6, 2027',blessing:'With the blessing and love of my parents',moment:'An unforgettable moment',message:'I want to share the joy of celebrating my fifteenth birthday with you, a night full of dreams, love and memories I will cherish forever.',countdown:'The countdown',event:'The celebration',day:'SATURDAY, FEBRUARY 6, 2027',time:'4:00 PM · Local time',map:'Get directions',gallery:'Gallery',galleryEmpty:'Coming soon',dress:'Dress code',pending:'To be determined',rsvp:'RSVP',deadline:'Please reply by January 23, 2027',seats:'Number of guests attending',confirm:'Save response',preview:'Preview. Your reserved seats appear when you open your personal invitation link.',thanks:'Thank you for being part of my story.',units:['Days','Hours','Min','Sec'],reserved:'Reserved seats',decline:'I cannot attend',saved:'Your response has been saved!',missing:'This invitation is unavailable.',closed:'RSVP is closed.',error:'Unable to save. Please try again.'}};
let lang='es', guest=null, failed=false, started=false, timer;
const offlinePreview = location.protocol === 'file:';
const code = offlinePreview || location.pathname==='/index.html' ? '' : location.pathname.slice(1);
const words = {
  when:['Fecha','Date'], where:['Lugar','Venue'], album:['Álbum','Album'], reply:['Confirmar','RSVP'],
  message:['Hay personas que han estado presentes en cada etapa de mi vida. Al cumplir quince años, quiero que estés conmigo para bailar, reír y guardar un recuerdo más a tu lado.','Some people have been there through every chapter of my life. As I turn fifteen, I want you by my side to dance, laugh and make one more memory together.'],
  parentsNote:['Mamá y papá, gracias por cada abrazo, cada consejo y por hacer de este día un sueño compartido.','Mom and Dad, thank you for every hug, every word of advice and for making this day a dream we share.'],
  save:['RESERVA LA FECHA','SAVE THE DATE'], month:['Febrero 2027','February 2027'],
  local:['Sábado 6 · 16:00 en Woodbridge, Virginia','Saturday the 6th · 4:00 PM in Woodbridge, Virginia'],
  calendar:['Agregar al calendario','Add to calendar'],copy:['Copiar dirección','Copy address'],copied:['Dirección copiada','Address copied'],
  gallery:['Mi álbum de recuerdos','My memory album'],photos:['Fotografías próximamente','Photos coming soon'],
  play:['Reanudar','Play'],stop:['Pausar','Pause'],previous:['Anterior','Previous'],next:['Siguiente','Next'],
  dance:['¡A bailar!','Let’s dance!'],songText:['¿Qué canción te haría correr a la pista? Déjame el título y el artista al confirmar tu asistencia.','Which song gets you on the dance floor? Leave the title and artist with your RSVP.'],
  suggest:['Sugerir una canción','Suggest a song'],questions:['Antes de la fiesta','Before the party'],
  q1:['¿Cuántos pases tengo?','How many seats do I have?'],a1:['Abre tu enlace personal. En la confirmación encontrarás el total reservado para tu grupo, incluyéndote.','Open your personal link. Your RSVP shows the total seats reserved for your group, including you.'],
  q2:['¿Hasta cuándo puedo responder?','When is the RSVP deadline?'],a2:['Puedes confirmar o actualizar tu respuesta hasta el 23 de enero de 2027 inclusive, según la hora de Virginia.','You can reply or update your RSVP through January 23, 2027, Virginia time.'],
  q3:['¿Cómo cambio mi respuesta?','How can I change my RSVP?'],a3:['Vuelve a abrir tu enlace y pulsa “Modificar respuesta”. Envía de nuevo los datos de todo el grupo para reemplazar la respuesta anterior.','Open your link again and choose “Change response”. Resubmit the details for your entire party to replace the previous response.'],
  q4:['¿Dónde indico una alergia?','Where can I mention an allergy?'],a4:['Al elegir que asistirás, escribe el nombre de la persona y su restricción en el apartado de alimentación.','Choose that you will attend, then enter the person’s name and their dietary needs in the food section.'],
  q5:['¿Qué debo vestir?','What should I wear?'],a5:['El código de vestimenta está por definir. Podrás consultarlo aquí cuando esté listo.','The dress code is still being decided. Check back here for updates.'],
  preview:['Vista previa con 4 pases de ejemplo. Puedes probar el formulario sin enviar datos.','Preview with 4 sample seats. You can try the form without sending any data.'],
  required:['* Campos obligatorios','* Required fields'],contact:['Tus datos','Your details'],full:['Nombre y apellido *','Full name *'],phone:['Teléfono con prefijo de país *','Phone with country code *'],email:['Correo electrónico','Email address'],channel:['Medio de contacto preferido','Preferred contact method'],call:['Llamada','Phone call'],
  attend:['¿Podrás acompañarme? *','Will you be there? *'],yes:['Sí, asistiré','Yes, I will attend'],group:['Tu grupo','Your party'],total:['Personas que asistirán, incluyéndote *','Guests attending, including you *'],companion:['Nombre del acompañante','Guest name'],kids:['Menores incluidos en el total','Children included in the total'],food:['Alergias o restricciones alimentarias por persona','Food allergies or dietary restrictions by guest'],access:['Apoyo de movilidad o accesibilidad','Mobility or accessibility requests'],forIsa:['Para Isabella','For Isabella'],song:['Canción y artista','Song and artist'],note:['Escríbele un mensaje a Isabella','Leave a message for Isabella'],consent:['Autorizo a la familia a usar los datos que comparto para organizar la celebración y contactarme sobre el evento. *','I agree that the family may use the information I provide to plan the celebration and contact me about this event. *'],
  change:['Modificar respuesta','Change response'],confirm:['Enviar respuesta','Submit RSVP'],try:['Probar respuesta','Test RSVP'],demo:['Prueba completada. No se envió ningún dato.','Preview complete. No data was sent.'],no:['Gracias por avisarnos. Te vamos a extrañar.','Thank you for letting us know. We’ll miss you.'],accepted:['¡Gracias! Asistentes confirmados','Thank you! Guests confirmed'],invalid:['Revisa el teléfono y los datos de los asistentes.','Check your phone number and guest details.'],top:['Volver al inicio ↑','Back to top ↑'],
  weekdays:['Lun Mar Mié Jue Vie Sáb Dom','Mon Tue Wed Thu Fri Sat Sun']
};
for (const [key, pair] of Object.entries(words)) {
  translations.es[key] = pair[0];
  translations.en[key] = pair[1];
}
translations.es.preview='Para confirmar, abre el enlace personal que recibiste de la familia.';
translations.en.preview='Please open your personal invitation link to RSVP.';
translations.es.confirm='Enviar';
translations.en.confirm='Send';
const tr = key => translations[lang][key];
const form = $('#rsvp-form');
let editing = false;
let feedback = '';
let slide = 0, photos = [], rotation;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
function renderCalendar() {
  const labels = tr('weekdays').split(' ');
  const days = Array.from({length:28}, (_,i) => i + 1);
  $('#calendar').replaceChildren(...[...labels,...days].map(value => {
    const cell = document.createElement(typeof value === 'number' ? 'span' : 'b');
    cell.textContent = value;
    if (value === 6) cell.className = 'special';
    return cell;
  }));
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bauttech//Isabella XV//ES',
    'BEGIN:VEVENT','UID:isabellaxv-20270206@bauttech','DTSTAMP:20261204T000000Z',
    'DTSTART:20270206T210000Z','SUMMARY:Isabella · '+tr('xv'),
    'LOCATION:Beautiful Creation Events Center\\, 13590 Minnieville Rd\\,',
    '  Woodbridge\\, VA 22192','URL:https://share.google/nC7cGha6hKx3TpQR6','END:VEVENT','END:VCALENDAR',''];
  $('#ics').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.join('\r\n'));
}
$('#copy').onclick = async () => {
  const address = '13590 Minnieville Rd, Woodbridge, VA 22192';
  try {
    await navigator.clipboard.writeText(address);
    $('#copied').textContent = tr('copied');
  } catch { window.prompt(tr('copy'),address); }
};
function updateParty() {
  const attending = form.elements.answer.value === 'yes';
  $('#party').disabled = $('#party').hidden = !attending;
  const count = Number($('#seats').value);
  const kids = $('#kids');
  const selected = Math.min(Number(kids.value),count);
  kids.replaceChildren(...Array.from({length:count+1},(_,i)=>new Option(i,i)));
  kids.value=String(selected);
  const group = $('#companions');
  while (group.children.length < count-1) {
    const label = document.createElement('label');
    const field = document.createElement('input');
    field.required=true;
    field.maxLength=100;
    field.pattern='.*\\S.*';
    field.autocomplete='off';
    label.append(document.createElement('span'),field);
    group.append(label);
  }
  [...group.children].forEach((label,i)=>{
    label.hidden=label.lastChild.disabled=i>=count-1;
    label.firstChild.textContent=tr('companion')+' '+(i+1)+' *';
  });
}
form.onchange=updateParty;
function renderGuest() {
  const guestBox=$('#guest');
  guestBox.replaceChildren();
  $('#preview').hidden=!!code;
  if (failed) {
    guestBox.textContent=tr('missing');
    return;
  }
  if (!guest) return;
  if (code) {
    const name=document.createElement('h3');
    name.textContent=guest.name;
    const passes=document.createElement('p');
    passes.textContent=tr('reserved')+' · '+guest.passes;
    guestBox.append(name,passes);
  }
  const closed=!!code && (guest.closed || Date.now()>=Date.parse('2027-01-24T05:00:00Z'));
  const answered=guest.status!=='pending' && !editing;
  form.hidden=closed || answered;
  $('#change').hidden=closed || !answered;
  $('#send').textContent=tr('confirm');
  let result=feedback ? tr(feedback) : '';
  if (answered && code) result=guest.confirmed ? tr('accepted')+' · '+guest.confirmed : tr('no');
  $('#feedback').textContent=closed ? result+' '+tr('closed') : result;
  $('#feedback').hidden=!$('#feedback').textContent;
  updateParty();
}
function startForm() {
  if (!guest) return;
  const select=$('#seats');
  select.replaceChildren(...Array.from({length:guest.passes},(_,i)=>new Option(i+1,i+1)));
  select.value=String(guest.confirmed || 1);
}
$('#change').onclick=()=>{
  editing=true;
  feedback='';
  renderGuest();
  form.elements.fullName.focus();
};
$('.music-note a').onclick=event=>{
  event.preventDefault();
  if (!$('#change').hidden) $('#change').click();
  if (!form.hidden) $('#song').focus();
  else $('#confirm').scrollIntoView();
};
function setLang(value) {
  lang=value;
  document.documentElement.lang=value;
  $('#language').textContent=value==='es'?'EN':'ES';
  $('#music').setAttribute('aria-label',value==='es'?'Música':'Music');
  $('.scroll').setAttribute('aria-label',tr('when'));
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));
  renderCalendar();
  renderGuest();
  albumLabels();
  count();
}

$('#language').onclick=()=>setLang(lang==='es'?'en':'es');
function count(){let n=Math.max(0,Math.floor((Date.parse('2027-02-06T21:00:00Z')-Date.now())/1000));let a=[Math.floor(n/86400),Math.floor(n%86400/3600),Math.floor(n%3600/60),n%60];$('#countdown').replaceChildren(...a.map((v,i)=>{const d=document.createElement('div');const b=document.createElement('b');b.textContent=String(v).padStart(2,'0');const s=document.createElement('small');s.textContent=translations[lang].units[i];d.append(b,s);return d;}));}
document.body.classList.add('locked');
const breeze = $('#brisa');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function playBreeze() {
  if (!started || reducedMotion.matches || document.hidden) return;
  breeze.muted = true;
  breeze.play().catch(() => { /* The illustrated poster stays visible. */ });
}
function finish() {
  clearTimeout(timer);
  $('#intro').classList.add('hidden');
  $('#main').inert = false;
  document.body.classList.remove('locked');
  document.body.classList.add('opened');
  if (!reducedMotion.matches) {
    if (breeze.readyState >= 1 && !breeze.error && breeze.currentTime > 2) breeze.currentTime = 0;
    playBreeze();
  }
}
function start(skip = false) {
  if (!started) {
    started = true;
    if (skip) playBreeze();
    audio.play().then(() => $('#music').textContent = '❚❚').catch(() => {});
  }
  if (skip || reducedMotion.matches) return finish();
  $('#intro').classList.add('opening');
  $('#open').disabled = true;
  setTimeout(playBreeze, 6700);
  timer = setTimeout(finish, 8000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) breeze.pause();
  else playBreeze();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) breeze.pause();
  else playBreeze();
});
$('#open').onclick=()=>start();$('#skip').onclick=()=>start(true);$('#music').onclick=()=>{if(audio.paused)audio.play().then(()=>$('#music').textContent='❚❚').catch(()=>{});else{audio.pause();$('#music').textContent='♫';}};
// Stagger the glints so that light travels outwards from the wax seal.
const glints = $('#glints');
for (let index = 0; index < 72; index++) {
  const spark = document.createElement('i');
  const angle = index * 2.39996;
  const radius = 0.24 + Math.random() * 0.76;
  spark.style.setProperty('--x', Math.cos(angle) * radius * 54 + '%');
  spark.style.setProperty('--y', Math.sin(angle) * radius * 50 - 6 + '%');
  spark.style.setProperty('--size', (index % 5 ? 2 + Math.random() * 5 : 12 + Math.random() * 10) + 'px');
  spark.style.setProperty('--delay', (0.55 + Math.random() * 3.35) + 's');
  spark.style.setProperty('--flight', (2.9 + Math.random() * 1.3) + 's');
  glints.append(spark);
}
form.onsubmit = async event => {
  event.preventDefault();
  const values = new FormData(form);
  const confirmed = values.get('answer') === 'yes' ? Number(values.get('seats')) : 0;
  const fields = ['fullName','phone','email','channel','diet','access','song','note'];
  const details = Object.fromEntries(fields.map(key=>[key,String(values.get(key)||'').trim()]));
  details.children = Number(values.get('children')||0);
  details.names = confirmed ? [...document.querySelectorAll('#companions input:not(:disabled)')].map(input=>input.value.trim()) : [];
  details.consent = values.has('consent');
  const digits=details.phone.replace(/\D/g,'');
  if(!details.fullName || digits.length<7 || digits.length>15 || !/^[+0-9(). -]+$/.test(details.phone) || details.names.some(n=>!n)) {
    feedback='invalid';
    renderGuest();
    $('#feedback').focus();
    return;
  }
  $('#send').disabled=true;
  try {
    if (code) {
      const res=await fetch('/api/invite/'+encodeURIComponent(code),{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({confirmed,details})
      });
      if(res.status===409) guest.closed=true;
      if(!res.ok) throw new Error();
      guest=await res.json();
      feedback='';
    } else {
      guest.confirmed=confirmed;
      guest.status=confirmed?'accepted':'declined';
      feedback='demo';
    }
    editing=false;
  } catch { feedback=guest.closed?'':'error'; }
  finally {
    $('#send').disabled=false;
    renderGuest();
    $('#feedback').focus();
  }
};
function albumLabels() {
  $('#prev').setAttribute('aria-label',tr('previous'));
  $('#next').setAttribute('aria-label',tr('next'));
  $('#pause').textContent=tr(paused?'play':'stop');
  $('#gallery').setAttribute('aria-label',tr('gallery'));
  document.querySelectorAll('.placeholder span').forEach(node=>node.textContent=tr('photos'));
}
function updateSlide(step) {
  const total=$('#reel').children.length;
  if (!total) return;
  slide=(slide+step+total)%total;
  $('#reel').style.transform='translateX('+(-slide*100)+'%)';
  $('#position').textContent=(slide+1)+' / '+total;
  [...$('#reel').children].forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==slide)));
  clearTimeout(rotation);
  if (!paused && !document.hidden && total>1) rotation=setTimeout(()=>updateSlide(1),3500);
}
function buildAlbum() {
  const reel=$('#reel');
  reel.replaceChildren();
  const items=photos.length ? photos : Array(6).fill(null);
  items.forEach((url,i)=>{
    const frame=document.createElement('div');
    frame.className='slide';
    const empty=()=>{
      frame.className='slide placeholder motif'+(i%6);
      const number=document.createElement('i');
      number.textContent=String(i+1).padStart(2,'0');
      const caption=document.createElement('span');
      caption.textContent=tr('photos');
      frame.replaceChildren(number,caption);
    };
    if(url) {
      const photo=new Image();
      photo.alt='Isabella · '+(i+1);
      photo.onerror=empty;
      photo.src=url;
      frame.append(photo);
    } else empty();
    reel.append(frame);
  });
  $('.controls').hidden=items.length<2;
  slide=0;
  updateSlide(0);
}
$('#prev').onclick=()=>updateSlide(-1);
$('#next').onclick=()=>updateSlide(1);
$('#pause').onclick=()=>{paused=!paused;albumLabels();updateSlide(0);};
let touch;
$('#gallery').addEventListener('touchstart',e=>{touch=e.touches[0];clearTimeout(rotation);},{passive:true});
$('#gallery').addEventListener('touchend',e=>{
  if (!touch) return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  updateSlide(Math.abs(dx)>Math.max(34,Math.abs(dy))?-Math.sign(dx):0);
  touch=null;
},{passive:true});
$('#gallery').addEventListener('touchcancel',()=>updateSlide(0));
document.addEventListener('visibilitychange',()=>updateSlide(0));
reducedMotion.addEventListener('change',()=>{paused=reducedMotion.matches;albumLabels();updateSlide(0);});
if (code) {
  try {
    const res=await fetch('/api/invite/'+encodeURIComponent(code));
    if(!res.ok) throw new Error();
    guest=await res.json();
    lang=guest.lang;
  } catch { failed=true; }
} else { $('.music-note a').hidden=true; }
startForm();
setLang(lang);
setInterval(count,1000);
buildAlbum();
if (!offlinePreview) {
  try {
    const list=await (await fetch('/assets/gallery.json')).json();
    if(Array.isArray(list)) photos=list.filter(url=>typeof url==='string' && url.trim());
    if(photos.length) buildAlbum();
  } catch { /* The illustrated album remains available offline. */ }
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: 0});
  document.querySelectorAll('.section').forEach(section => {
    section.classList.add('reveal');
    reveal.observe(section);
  });
}
