import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
const prefix='isabella:xv27:';
const owner=prefix+'user:admin';
const invites=prefix+'invites';
const token=()=>randomBytes(32).toString('hex');
const hash=(password,salt)=>scryptSync(password,salt,64);
async function redis(...args){
  const result=await fetch(process.env.UPSTASH_REDIS_REST_URL,{
    method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify(args),cache:'no-store'
  });
  const data=await result.json();
  if(!result.ok || data.error) throw Error('Database unavailable');
  return data.result;
}
const deadline=Date.parse('2027-01-24T05:00:00Z');
async function body(req){req.setEncoding('utf8');let s='';for await(const chunk of req){s+=chunk;if(s.length>65536)throw Error('Solicitud demasiado grande');}return JSON.parse(s||'{}');}
function valid(b){return typeof b.name==='string'&&b.name.trim().length>0&&b.name.length<=120&&Number.isInteger(b.passes)&&b.passes>=1&&b.passes<=100&&['es','en'].includes(b.lang);}
function publicInvite({name,passes,lang,status,confirmed},closed) {
  return {name,passes,lang,status,confirmed,closed};
}
function cleanResponse(d,count) {
  const clean = (value,limit,required=false) => {
    if(typeof value!=='string' || value.length>limit || (required && !value.trim())) throw Error('Invalid field');
    return value.trim();
  };
  if(d.consent!==true || !['WhatsApp','SMS','Call'].includes(d.channel)) throw Error('Missing consent or contact method');
  const phone=clean(d.phone,35,true);
  const email=clean(d.email,200);
  if(!/^[+0-9(). -]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,''))) throw Error('Invalid phone');
  if(email && !/^[^\s@]+@[^\s@]+$/.test(email)) throw Error('Invalid email');
  if(!Array.isArray(d.names) || d.names.length!==Math.max(0,count-1)) throw Error('Invalid names');
  if(!Number.isInteger(d.children) || d.children<0 || d.children>count) throw Error('Invalid children');
  return JSON.stringify({
    fullName:clean(d.fullName,100,true),phone,email,channel:d.channel,
    names:d.names.map(n=>clean(n,100,true)),children:d.children,
    diet:count?clean(d.diet,600):'',access:count?clean(d.access,400):'',
    song:clean(d.song,160),note:clean(d.note,1000),consent:true
  });
}
const compareAndSave = "if redis.call('HGET',KEYS[1],ARGV[1])~=ARGV[2] then return 0 end return redis.call('HSET',KEYS[1],ARGV[1],ARGV[3])+1";
export default async function handler(req,res){
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','private,no-store');
  function send(status,data){
    res.statusCode=status;
    res.end(JSON.stringify(data));
  }
  const error=(status,message)=>send(status,{error:message});
  try{
    const url=new URL(req.url,'http://localhost');
    const path=url.pathname==='/api/router'?url.searchParams.get('route')||'':url.pathname.slice(5);
    const method=req.method;
    if(method!=='GET' && req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)
      return error(403,'Origen inválido');
    let b={};
    if(method!=='GET' && method!=='DELETE'){
      try{b=req.body??await body(req);if(typeof b==='string')b=JSON.parse(b);}
      catch{return error(400,'Datos inválidos');}
    }
    const cookie=req.headers.cookie?.match(/(?:^|; *)session=([a-f0-9]{64})/)?.[1];
    const session=prefix+'session:'+cookie;
    const secure=process.env.VERCEL || req.headers['x-forwarded-proto']==='https';
    function setSession(id,age){
      res.setHeader('Set-Cookie','session='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':''));
    }
    if(path==='login' && method==='POST'){
      const limit=prefix+'login:'+ (req.headers['x-real-ip']||req.socket.remoteAddress);
      const tries=await redis('INCR',limit);
      if(tries===1)await redis('EXPIRE',limit,600);
      if(tries>10)return error(429,'Intenta nuevamente en 10 minutos');
      const account=JSON.parse(await redis('GET',owner));
      if(!account || b.username!==account.username || typeof b.password!=='string' ||
        !timingSafeEqual(hash(b.password,account.salt),Buffer.from(account.hash,'hex')))
        return error(401,'Usuario o contraseña incorrectos');
      if(account.initial){
        if(!b.newPassword)return send(200,{change:true});
        if(typeof b.newPassword!=='string'||b.newPassword.length<12)return error(400,'Usa al menos 12 caracteres');
        const old=await redis('GET',owner);
        if(JSON.parse(old).salt!==account.salt)return error(409,'Vuelve a ingresar');
        account.salt=token();
        account.hash=hash(b.newPassword,account.salt).toString('hex');
        account.initial=false;
        const ok=await redis('EVAL',"if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1",1,owner,old,JSON.stringify(account));
        if(!ok)return error(409,'Vuelve a ingresar');
      }
      const id=token();
      await redis('SET',prefix+'session:'+id,account.username,'EX',28800);
      await redis('DEL',limit);
      setSession(id,28800);
      return send(200,{ok:true});
    }
    if(path==='logout' && method==='POST'){
      if(cookie)await redis('DEL',session);
      setSession('',0);
      return send(200,{ok:true});
    }
    const admin=path.startsWith('admin/');
    if(admin && (!cookie || await redis('GET',session)!=='admin'))return error(401,'Inicia sesión');
    if(path==='admin/invites'){
      if(method==='GET'){
        const rows=await redis('HVALS',invites);
        return send(200,rows.map(x=>JSON.parse(x)).sort((x,y)=>x.name.localeCompare(y.name)));
      }
      if(method==='POST' && valid(b)){
        const code=randomBytes(12).toString('base64url');
        const row={code,name:b.name.trim(),passes:b.passes,lang:b.lang,active:1,confirmed:0,status:'pending',updated:null,response:null};
        if(await redis('HSETNX',invites,code,JSON.stringify(row)))return send(201,row);
      }
      return error(400,'Revisa el nombre y los pases');
    }
    const match=path.match(/^(?:admin\/invites|invite)\/([\w-]{16})$/);
    if(!match)return error(404,'Enlace inválido');
    const code=match[1];
    if(admin && method==='DELETE'){
      await redis('HDEL',invites,code);
      return send(200,{ok:true});
    }
    const raw=await redis('HGET',invites,code);
    const row=JSON.parse(raw);
    if(!row || (!admin&&!row.active))return error(404,'Invitación no disponible');
    if(admin && method==='PATCH'){
      const next={...row,...b};
      if(!valid(next)||![0,1].includes(next.active)||next.passes<row.confirmed)return error(400,'Revisa los pases ya confirmados');
      Object.assign(row,{name:next.name.trim(),passes:next.passes,lang:next.lang,active:next.active});
    }else if(!admin && method==='GET')return send(200,publicInvite(row,Date.now()>=deadline));
    else if(!admin && method==='POST'){
      if(Date.now()>=deadline)return error(409,'Plazo vencido');
      if(!Number.isInteger(b.confirmed)||b.confirmed<0||b.confirmed>row.passes)return error(400,'Pases inválidos');
      try{row.response=cleanResponse(b.details,b.confirmed);}catch{return error(400,'Revisa el formulario');}
      row.confirmed=b.confirmed;
      row.status=b.confirmed?'accepted':'declined';
      row.updated=new Date().toISOString();
    }else return error(405,'Método inválido');
    if(!await redis('EVAL',compareAndSave,1,invites,code,raw,JSON.stringify(row)))return error(412,'Los datos cambiaron. Actualiza la página.');
    return send(200,admin?row:publicInvite(row,false));
  }catch{return error(503,'No se pudo conectar con Upstash. Revisa la configuración.');}
}
