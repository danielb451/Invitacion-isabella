const $=s=>document.querySelector(s), audio=$('#audio');
audio.addEventListener('playing',()=>$('#music').classList.add('playing')); audio.addEventListener('pause',()=>$('#music').classList.remove('playing'));
const translations={
es:{open:'Toca para abrir',skip:'Omitir animación',xv:'MIS XV AÑOS',date:'6 DE FEBRERO DE 2027',blessing:'Con la bendición y el amor de mis padres',moment:'Un momento inolvidable',message:'Quiero compartir contigo la alegría de celebrar mis quince años, una noche llena de sueños, amor y recuerdos que guardaré para siempre.',countdown:'La cuenta regresiva',event:'La celebración',day:'SÁBADO, 6 DE FEBRERO DE 2027',time:'16:00 · Hora local',map:'Cómo llegar',gallery:'Galería',galleryEmpty:'Próximamente',dress:'Código de vestimenta',rsvp:'Confirma tu asistencia',deadline:'Fecha límite: 18 de enero de 2027',seats:'Número de asistentes',confirm:'Guardar respuesta',preview:'Vista previa. Los pases se mostrarán al ingresar con tu enlace personalizado.',thanks:'Gracias por ser parte de mi historia.',units:['Días','Horas','Min','Seg'],reserved:'Pases reservados',decline:'No asistiré',saved:'¡Respuesta guardada!',missing:'Esta invitación no está disponible.',closed:'Confirmaciones cerradas.',error:'No se pudo guardar. Intenta nuevamente.'},
en:{open:'Tap to open',skip:'Skip animation',xv:'MY QUINCEAÑERA',date:'FEBRUARY 6, 2027',blessing:'With the blessing and love of my parents',moment:'An unforgettable moment',message:'I want to share the joy of celebrating my fifteenth birthday with you, a night full of dreams, love and memories I will cherish forever.',countdown:'The countdown',event:'The celebration',day:'SATURDAY, FEBRUARY 6, 2027',time:'4:00 PM · Local time',map:'Get directions',gallery:'Gallery',galleryEmpty:'Coming soon',dress:'Dress code',rsvp:'RSVP',deadline:'Please reply by January 18, 2027',seats:'Number of guests attending',confirm:'Save response',preview:'Preview. Your reserved seats appear when you open your personal invitation link.',thanks:'Thank you for being part of my story.',units:['Days','Hours','Min','Sec'],reserved:'Reserved seats',decline:'I cannot attend',saved:'Your response has been saved!',missing:'This invitation is unavailable.',closed:'RSVP is closed.',error:'Unable to save. Please try again.'}};
let lang='es', guest=null, failed=false, started=false, timer;
const offlinePreview = location.protocol === 'file:';
const code = offlinePreview || location.pathname==='/index.html' ? '' : location.pathname.slice(1);
const words = {
  revealLocation:['Revelar ubicación','Reveal location'], closeLocation:['Cerrar','Close'],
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
  q2:['¿Hasta cuándo puedo responder?','When is the RSVP deadline?'],a2:['Puedes confirmar o actualizar tu respuesta hasta el 18 de enero de 2027 inclusive, según la hora de Virginia.','You can reply or update your RSVP through January 18, 2027, Virginia time.'],
  q3:['¿Cómo cambio mi respuesta?','How can I change my RSVP?'],a3:['Vuelve a abrir tu enlace y pulsa “Modificar respuesta”. Envía de nuevo los datos de todo el grupo para reemplazar la respuesta anterior.','Open your link again and choose “Change response”. Resubmit the details for your entire party to replace the previous response.'],
  q4:['¿Dónde indico una alergia?','Where can I mention an allergy?'],a4:['Al elegir que asistirás, escribe el nombre de la persona y su restricción en el apartado de alimentación.','Choose that you will attend, then enter the person’s name and their dietary needs in the food section.'],
  q5:['¿Qué debo vestir?','What should I wear?'],a5:['La vestimenta es formal. Evita el champagne, el dorado, el blush y todos los tonos de rosa.','Formal attire. Please avoid champagne, gold, blush and all shades of pink.'],
  waitingDay:['¡Ya quiero celebrar contigo!','I can’t wait to celebrate with you!'],
  formal:['Formal','Formal attire'], outfit:['Vestido largo o traje formal.','An evening gown or a formal suit.'],
  colors:['Por favor, evita el champagne, el dorado, el blush y cualquier tono que lleve rosado.','Please avoid champagne, gold, blush and any color with pink undertones.'],
  schedule:['El programa','Schedule'],plan:['Así celebraremos mis quince años','Here’s what we have planned'],
  act0:['Recepción y bienvenida','Reception and welcome'],act1:['Gran entrada','Grand entrance'],act2:['Cena y fotos','Dinner and photos'],act3:['Baile sorpresa','Surprise dance'],act4:['Corte del pastel','Cake cutting'],act5:['¡A bailar!','The party begins'],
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
const locationDialog = $('#location-dialog');
const revealLocation = $('#reveal-location');
const venueMap = locationDialog.querySelector('iframe');
revealLocation.addEventListener('click', () => {
  locationDialog.showModal();
  if (!venueMap.hasAttribute('src')) venueMap.src = venueMap.dataset.src;
});
locationDialog.addEventListener('click', event => {
  if (event.target !== locationDialog) return;
  const box = locationDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) locationDialog.close();
});
locationDialog.addEventListener('close', () => revealLocation.focus({preventScroll:true}));
$('#copy').onclick = async () => {
  const address = '13590 Minnieville Rd, Woodbridge, VA 22192';
  try {
    await navigator.clipboard.writeText(address);
    $('#copied').textContent = tr('copied');
  } catch { window.prompt(tr('copy'),address); }
};
for(const [key,pair] of Object.entries({
  respond:['Confirmar asistencia','RSVP'],waiting:['Pendiente','Pending'],done:['Confirmado','Confirmed'],absent:['No asistirá','Not attending'],
  wa:['Abrir mensaje en WhatsApp','Open WhatsApp message'],made:['Hecho con cariño para celebrar tus quince años','Made with love to celebrate your quinceañera'],
  want:['¿Quieres la tuya?','Want your own invitation?'],kind:['Tipo de evento *','Event type *'],request:['Cuéntanos tu idea','Tell us about your event'],
  permission:['Autorizo a Bauttech a contactarme sobre mi solicitud.','I agree to be contacted by Bauttech about my request.'],
  quote:['Solicitar información','Request information'],received:['Solicitud registrada. Gracias por elegir Bauttech.','Request received. Thank you for choosing Bauttech.'],
  local:['Sábado 6 · 16:00 en Woodbridge, Virginia','Saturday the 6th · 4:00 PM in Woodbridge, Virginia'],
  a3:['Abre de nuevo tu enlace y pulsa Modificar respuesta.','Reopen your link and choose Change response.']
})){translations.es[key]=pair[0];translations.en[key]=pair[1];}
function startForm(){
  if(!guest)return;
  form.elements.fullName.value=guest.name;
  $('#seats').replaceChildren(...Array.from({length:guest.passes},(_,i)=>new Option(i+1,i+1)));
  $('#seats').value=guest.confirmed||guest.passes;
  $('#status').value=guest.status==='declined'?'declined':'accepted';
}
function renderGuest(){
  $('#preview').hidden=!!code;
  if(failed){$('#guest').textContent=tr('missing');return;}
  if(!guest)return;
  const state=tr({pending:'waiting',accepted:'done',declined:'absent'}[guest.status]);
  $('#guest').textContent=guest.name+' · '+tr('reserved')+' '+guest.passes+' · '+state+(guest.confirmed?' ('+guest.confirmed+')':'');
  $('#replyBtn').hidden=editing||guest.closed;
  $('#replyBtn').textContent=tr(guest.status==='pending'?'respond':'change');
  form.hidden=!editing||guest.closed;
  $('#quantity').hidden=$('#status').value!=='accepted';
  $('#feedback').textContent=guest.closed?tr('closed'):feedback?tr(feedback):'';
}
$('#status').onchange=renderGuest;
$('#replyBtn').onclick=()=>{editing=true;feedback='';$('#retry').hidden=true;renderGuest();};
$('#want').onclick=()=>{
  const lead=$('#lead');
  lead.hidden=!lead.hidden;
  $('#want').setAttribute('aria-expanded',String(!lead.hidden));
  if(!lead.hidden)lead.elements.fullName.focus();
};
$('#lead').onsubmit=async event=>{
  event.preventDefault();
  const lead=event.target;
  const data=Object.fromEntries(new FormData(lead));
  const link='https://wa.me/59177952882?text='+encodeURIComponent(['Bauttech',data.fullName,data.phone,data.email,data.kind,data.date,data.message].filter(Boolean).join('\n'));
  $('#business').href=link;
  if(offlinePreview){location.href=link;return;}
  const button=lead.querySelector('button');
  button.disabled=true;
  try{
    const result=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if(!result.ok)throw Error();
    $('#notice').textContent=tr('received');
    lead.reset();$('#want').click();
  }catch{$('#notice').textContent=tr('error');}
  finally{button.disabled=false;}
};
function setLang(value) {
  lang=value;
  document.documentElement.lang=value;
  $('#language').textContent=value==='es'?'EN':'ES';
  $('#music').setAttribute('aria-label',value==='es'?'Música':'Music');
  $('.scroll').setAttribute('aria-label',tr('countdown'));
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
const film = $('#film'), intro = $('#intro'), skipButton = $('#skip');
let done=false, frame=0, lastProgress=0;
if ('scrollRestoration' in history) history.scrollRestoration='manual';
window.scrollTo(0,0);
let frameStart, frameEnd;
function measureFilm(){
  if(done) return;
  const width=intro.clientWidth, height=intro.clientHeight;
  const w=Math.max(width,height*9/16);
  const h=w*16/9;
  frameStart={w,x:(width-w)/2,y:(height-h)/2};
  const box=$('.stationery').getBoundingClientRect();
  const origin=intro.getBoundingClientRect();
  frameEnd={w:box.width,x:box.left-origin.left,y:box.top-origin.top};
  intro.style.setProperty('--frame-w',w+'px');
  intro.style.setProperty('--frame-h', h+'px');
  intro.style.setProperty('--wax-x', (frameStart.x + .497*w)+'px');
  intro.style.setProperty('--wax-y', (frameStart.y + .528*h)+'px');
  positionFilm();
}
function positionFilm(){
  // El cambio de encuadre ocurre en el tramo marfil del único video.
  const progress=Number.isFinite(film.duration) && film.duration>0 ? film.currentTime/film.duration : 0;
  const u=Math.max(0,Math.min(1,(progress-.72)/.135));
  const t=u*u*(3-2*u);
  const mix=key=>frameStart[key]+(frameEnd[key]-frameStart[key])*t;
  film.style.transform='translate3d('+mix('x')+'px,'+mix('y')+'px,0) scale('+(mix('w')/frameStart.w)+')';
  intro.style.setProperty('--paper-opacity', 1-t);
  const seconds = film.currentTime;
  const pulse = Math.max(0, Math.min(1, (seconds-.13)/.52, (1.78-seconds)/.84));
  intro.style.setProperty('--wax-light', pulse*pulse*(3-2*pulse));
  const wash = Math.max(0, Math.min(1, (seconds-6.04)/.57, (7.16-seconds)/.5));
  intro.style.setProperty('--ivory-wash', wash*wash*(3-2*wash));
  skipButton.style.opacity=progress>.75?'0':'1';
  skipButton.disabled=progress>.75;
}
measureFilm();
window.addEventListener('resize',measureFilm);
function playBreeze() {
  if (!done || reducedMotion.matches || document.hidden) return;
  breeze.muted = true;
  breeze.play().catch(()=>{});
}
function finish() {
  if(done) return;
  done=true;
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  window.removeEventListener('resize',measureFilm);
  film.pause();
  intro.inert=true;
  // La película ya termina en el retrato. No se añade un segundo fundido marfil.
  if(film.ended) positionFilm();
  intro.classList.add('leaving');
  $('#main').inert=false;
  document.body.classList.remove('locked');
  document.body.classList.add('opened');
  playBreeze();
  setTimeout(()=>{
    intro.classList.add('hidden');
    film.removeAttribute('src');
    film.load();
  },reducedMotion.matches ? 0 : 520);
}
function watchFilm(){
  if(done || document.hidden) return;
  positionFilm();
  if(film.ended) return finish();
  frame=requestAnimationFrame(watchFilm);
}
function watchdog(){
  clearTimeout(timer);
  if (done || document.hidden) return;
  lastProgress=film.currentTime;
  timer=setTimeout(()=>{
    if(document.hidden || done) return;
    if(film.currentTime<=lastProgress+.01) finish();
    else watchdog();
  },5000);
}
function playIntro(){
  if (done || document.hidden) return;
  film.muted=true;
  film.play().catch(()=>{if(!document.hidden && film.paused) finish()});
  cancelAnimationFrame(frame);
  watchFilm();
  watchdog();
}
function start(skip=false){
  if(done) return;
  if(started){ if(skip) finish(); return; }
  started=true;
  window.scrollTo(0,0);
  audio.play().catch(()=>{});
  if(skip || reducedMotion.matches || film.error) return finish();
  intro.classList.add('opening');
  $('#open').disabled=true;
  skipButton.hidden=false;
  playIntro();
}
film.addEventListener('ended',()=>finish());
film.addEventListener('error',()=>{if(started)finish()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){film.pause();breeze.pause();cancelAnimationFrame(frame);clearTimeout(timer);}
  else if(done) playBreeze();
  else if(started) playIntro();
});
reducedMotion.addEventListener('change',()=>{
  if(reducedMotion.matches){breeze.pause();if(started && !done) finish();}
  else playBreeze();
});
$('#open').onclick=()=>start();
skipButton.onclick=()=>start(true);
$('#music').onclick=()=>{if(audio.paused)audio.play().catch(()=>{});else audio.pause()};
form.onsubmit=async event=>{
  event.preventDefault();
  const status=$('#status').value;
  const confirmed=status==='accepted'?Number($('#seats').value):0;
  const fullName=form.elements.fullName.value.trim();
  const note=form.elements.note.value.trim();
  if(!fullName)return;
  $('#send').disabled=true;
  try{
    const result=await fetch('/api/invite/'+encodeURIComponent(code),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status,confirmed,details:{fullName,note}})});
    if(result.status===409)guest.closed=true;
    if(!result.ok)throw Error();
    guest=await result.json();
    editing=false;feedback='saved';renderGuest();
    const text=['Isabella XV · '+guest.name,fullName,tr({accepted:'done',declined:'absent',pending:'waiting'}[status]),tr('seats')+': '+confirmed,note].filter(Boolean).join('\n');
    $('#retry').href='https://wa.me/12029576550?text='+encodeURIComponent(text);
    $('#retry').hidden=false;
    location.href=$('#retry').href;
  }catch{feedback='error';renderGuest();}
  finally{$('#send').disabled=false;}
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
async function prepare() {
  const bar = $('#loading progress');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const image = async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
  };
  async function loadMedia(element) {
    // Usa la descarga nativa una sola vez, incluso si se agota la espera.
    if (element.readyState >= 3 || element.error) return;
    await new Promise(resolve => {
      const ready=()=>{element.removeEventListener('canplay',ready);element.removeEventListener('error',ready);resolve()};
      element.addEventListener('canplay',ready);
      element.addEventListener('error',ready);
      if(element.networkState===0) element.load();
    });
  }
  async function getGuest() {
    if (!code) return;
    try {
      const res = await fetch('/api/invite/'+encodeURIComponent(code), {signal:AbortSignal.timeout(15000)});
      if (!res.ok) throw Error();
      guest = await res.json();
      lang = guest.lang;
    } catch { failed=true; }
  }
  async function album() {
    if (offlinePreview) return;
    const list=await (await fetch('/assets/gallery.json')).json();
    if(Array.isArray(list)) photos=list.filter(url=>typeof url==='string' && url.trim());
    await Promise.allSettled(photos.map(image));
  }
  const backgrounds = ['#details','.venue','.blush','.clock'].map((selector,i)=>{
    const pseudo = i===3 ? '::after' : '::before';
    const style=getComputedStyle($(selector),pseudo).backgroundImage;
    return style.slice(5,-2);
  });
  const tasks = [getGuest(),album(),document.fonts.ready,image(breeze.poster),image(film.poster),
    ...Array.from(document.images, img=>img.decode()),image('/assets/jardin-rosado-florido.webp'),image('/assets/rama-lateral.webp'),
    ...['32px Parisienne','19px Cormorant','italic 19px Cormorant'].map(f=>document.fonts.load(f)),
    ...backgrounds.filter(Boolean).map(image),loadMedia(film),loadMedia(audio),loadMedia(breeze)];
  let complete=0;
  await Promise.all([wait(1650),...tasks.map(async task=>{
    await Promise.race([task.catch(()=>{}),wait(16000)]);
    bar.value=Math.round(++complete/tasks.length*100);
    $('#percent').textContent=bar.value+'%';
  })]);
  startForm();
  setLang(lang);
  setInterval(count,1000);
  buildAlbum();
  $('#intro').inert=false;
  $('#loading').classList.add('ready');
  setTimeout(()=>$('#loading').remove(),650);
}
await prepare();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: 0});
  document.querySelectorAll('.section, .schedule li').forEach(section => {
    section.classList.add('reveal');
    reveal.observe(section);
  });
}
