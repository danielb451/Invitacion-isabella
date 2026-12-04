const $=s=>document.querySelector(s);let rows=[],editing;
async function api(path,method='GET',data){const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const b=await r.json();if(!r.ok)throw Error(b.error||'Error');return b;}
function show(v){$('#login').hidden=v;$('#panel').hidden=!v;$('#logout').hidden=!v;}
const inbox=location.pathname.replace(/\/$/,'')==='/consultas';
$('#management').hidden=inbox;
$('#inbox').hidden=!inbox;
if(inbox){
  document.title='Consultas · Bauttech';
  $('#login h2').textContent='Acceso a consultas';
  $('header h1').textContent='Bauttech';
}
async function load(){try{
  rows=await api(inbox?'admin/leads':'admin/invites');
  show(true);
  if(inbox)renderLeads();else render();
}catch(e){show(false);if(e.message!=='Inicia sesión')$('#loginError').textContent=e.message;}}
$('#loginForm').onsubmit=async e=>{e.preventDefault();try{const result=await api('login','POST',{username:$('#username').value.trim(),password:$('#password').value,newPassword:$('#newPassword').value});
if(result.change){
  $('#newLabel').hidden=false;
  $('#newPassword').required=true;
  $('#newPassword').focus();
  return;
}
$('#newLabel').hidden=true;
$('#newPassword').required=false;
$('#newPassword').value='';
$('#loginError').textContent='';
$('#password').value='';await load();}catch(e){$('#loginError').textContent=e.message;}};
$('#logout').onclick=async()=>{await api('logout','POST');show(false);};
$('#create').onsubmit=async e=>{e.preventDefault();try{const v=await api('admin/invites','POST',{name:$('#name').value,passes:Number($('#passes').value),lang:$('#lang').value});$('#message').textContent='Invitación creada: '+location.origin+'/'+v.code;e.target.reset();await load();}catch(e){$('#message').textContent=e.message;}};
function render(){const active=rows.filter(r=>r.active);let values=[['Invitaciones activas',active.length],['Pases asignados',active.reduce((a,r)=>a+r.passes,0)],['Pases confirmados',active.reduce((a,r)=>a+r.confirmed,0)],['Pendientes',active.filter(r=>r.status==='pending').length]];$('#stats').replaceChildren(...values.map(([s,n])=>{const d=document.createElement('div'),b=document.createElement('b'),t=document.createElement('span');b.textContent=n;t.textContent=s;d.append(b,t);
const filter=['','', 'accepted','pending'][values.findIndex(item=>item[0]===s)];
d.tabIndex=0;
d.setAttribute('role','button');
d.onclick=()=>{$('#filter').value=filter;$('#search').value='';render();$('.list-head').scrollIntoView({behavior:'smooth'});};
d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();d.click();}};
return d;}));const total=values[1][1], confirmed=values[2][1];
$('#ring').textContent=Math.round(total?100*confirmed/total:0)+'%';
$('#ring').style.setProperty('--amount',$('#ring').textContent);
$('#meter').style.width=(total?100*confirmed/total:0)+'%';
$('#summary').textContent=confirmed+' de '+total+' pases confirmados · '+active.filter(r=>r.status==='declined').length+' invitaciones declinadas';
const filter=$('#filter').value;
const q=$('#search').value.toLowerCase();$('#rows').replaceChildren();for(const r of rows.filter(r=>r.name.toLowerCase().includes(q)&&(!filter||filter===(r.active?r.status:'inactive')))){const tr=document.createElement('tr');const status=!r.active?'Desactivada':({pending:'Pendiente',accepted:'Confirmado',declined:'No asistirá'}[r.status]);for(const [i,v] of [r.name,r.passes,r.lang.toUpperCase(),status,r.confirmed].entries()){const td=document.createElement('td');if(i===3){const s=document.createElement('span');s.className='pill '+(r.active?r.status:'');s.textContent=v;td.append(s);}else td.textContent=v;tr.append(td);}const td=document.createElement('td');for(const [label,fn] of [['Respuesta',()=>showAnswer(r)],['Copiar',async()=>{const url=location.origin+'/'+r.code;try{await navigator.clipboard.writeText(url);$('#message').textContent='Enlace copiado.';}catch{prompt('Copia el enlace:',url);}}],['WhatsApp',()=>window.open('https://wa.me/?text='+encodeURIComponent('Isabella XV · '+location.origin+'/'+r.code),'_blank','noopener,noreferrer')],['Editar',()=>edit(r)],['Eliminar',()=>removeInvite(r)]]){const b=document.createElement('button');b.textContent=label;b.className=label==='Eliminar'?'danger':'secondary';b.onclick=fn;td.append(b);}tr.append(td);$('#rows').append(tr);}}
function edit(r){editing=r;$('#editName').value=r.name;$('#editPasses').value=r.passes;$('#editLang').value=r.lang;$('#editActive').value=r.active;$('#editError').textContent='';$('#edit').showModal();}
$('#cancel').onclick=()=>$('#edit').close();$('#editForm').onsubmit=async e=>{e.preventDefault();try{await api('admin/invites/'+editing.code,'PATCH',{name:$('#editName').value,passes:Number($('#editPasses').value),lang:$('#editLang').value,active:Number($('#editActive').value)});$('#edit').close();await load();}catch(e){$('#editError').textContent=e.message;}};
$('#search').oninput=render;

const fields=['Nombre completo','Teléfono','Correo','Contacto','Acompañantes','Menores','Alimentación','Accesibilidad','Canción','Mensaje','Consentimiento','Actualización (UTC)'];
function valuesFor(row) {
  const data=JSON.parse(row.response||'{}');
  return [data.fullName,data.phone,data.email,data.channel,data.names?.join(' · '),data.children,
    data.diet,data.access,data.song,data.note,data.consent?'Sí':'',row.updated];
}
function showAnswer(row) {
  const dialog=document.createElement('dialog');
  dialog.className='answer';
  const title=document.createElement('h3');
  title.textContent=row.name+' · '+row.confirmed+' / '+row.passes;
  dialog.append(title);
  const data=valuesFor(row);
  if (!row.response) dialog.append(row.status==='pending'?'Pendiente de respuesta.':'Respuesta registrada en la versión anterior.');
  else fields.forEach((field,i)=>{
    if (data[i]==null || data[i]==='') return;
    const label=document.createElement('strong');
    const value=document.createElement('p');
    label.textContent=field;
    value.textContent=data[i];
    dialog.append(label,value);
  });
  const close=document.createElement('button');
  close.textContent='Cerrar';
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.append(close);
  document.body.append(dialog);
  dialog.showModal();
}
$('#export').onclick=()=>{
  const quote=value=>'"'+String(value??'').replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  const header=['Invitado','Pases','Idioma','Estado','Confirmados','Enlace',...fields];
  const records=rows.map(r=>[r.name,r.passes,r.lang,r.active?r.status:'inactive',r.confirmed,location.origin+'/'+r.code,...valuesFor(r)]);
  const csv=[header,...records].map(row=>row.map(quote).join(',')).join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  link.download='invitados-isabella.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
load();

$('#refresh').onclick=load;
$('#filter').onchange=render;
async function removeInvite(row){
  if(!confirm('¿Eliminar la invitación de '+row.name+' y su respuesta? El enlace dejará de funcionar.'))return;
  try{
    await api('admin/invites/'+row.code,'DELETE');
    $('#message').textContent='Invitación eliminada.';
    await load();
  }catch(e){alert(e.message);}
}

function renderLeads(){
  const query=$('#findLead').value.trim().toLowerCase();
  const entries=$('#entries');
  entries.replaceChildren();
  for(const row of rows){
    if(!Object.values(row).join(' ').toLowerCase().includes(query))continue;
    const card=document.createElement('article');
    for(const text of [row.fullName,row.kind,row.date,row.phone,row.email,row.message,new Date(row.created).toLocaleString('es')]){
      if(!text)continue;
      const line=document.createElement('p');
      line.textContent=text;
      card.append(line);
    }
    entries.append(card);
  }
  if(!entries.children.length) entries.textContent=query?'Sin coincidencias.':'Aún no hay consultas.';
}
$('#reloadInbox').onclick=load;
$('#findLead').oninput=renderLeads;
