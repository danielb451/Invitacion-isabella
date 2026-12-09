import http from 'node:http';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,extname,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import handler from './api/router.js';
const pub=resolve(dirname(fileURLToPath(import.meta.url)),'public');
const types={'.ttf':'font/ttf','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.webp':'image/webp','.mp4':'video/mp4','.mp3':'audio/mpeg','.svg':'image/svg+xml','.json':'application/json'};
function json(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));}
function serve(res, path) {
  try {
    const bytes = readFileSync(path);
    const extension = extname(path);
    const headers = {
      'Content-Type': types[extension] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    };
    if (extension === '.mp4' || extension === '.mp3') {
      headers['Accept-Ranges'] = 'bytes';
      const range = res.req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      if (range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(0, bytes.length - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + bytes.length });
          return res.end();
        }
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + bytes.length;
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        return res.end(bytes.subarray(start, end + 1));
      }
    }
    headers['Content-Length'] = bytes.length;
    res.writeHead(200, headers);
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}
const server=http.createServer(async(req,res)=>{
res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Robots-Tag','noindex, nofollow');
try{
const url=new URL(req.url,'http://localhost'), p=url.pathname, m=req.method;
if(p.startsWith('/api/'))return handler(req,res);
if(m!=='GET'){res.writeHead(405);return res.end();}
if(p==='/assets/gallery.json') {
  const directory=resolve(pub,'fotos');
  let photos=[];
  try {
    photos=readdirSync(directory,{withFileTypes:true})
      .filter(f=>f.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(f.name))
      .map(f=>f.name)
      .sort((a,b)=>a.localeCompare(b,'es',{numeric:true}))
      .map(name=>'/fotos/'+encodeURIComponent(name));
  } catch (e) { if(e.code!=='ENOENT') throw e; }
  if (photos.length) return json(res,200,photos);
}
if(p.startsWith('/fotos/')) {
  const name=decodeURIComponent(p.slice(7));
  if (/^[^/\\:]+\.(?:jpe?g|png|webp|avif)$/i.test(name)) return serve(res,resolve(pub,'fotos',name));
  res.writeHead(404);
  return res.end();
}
if(p==='/admin'||p==='/consultas')return serve(res,resolve(pub,'admin.html'));
if(p==='/'||/^\/[\w-]{1,100}$/.test(p))return serve(res,resolve(pub,'index.html'));
const file=resolve(pub,'.'+p);if(file.startsWith(pub+sep))return serve(res,file);res.writeHead(404);res.end();
}catch(e){json(res,400,{error:'No se pudo procesar la solicitud'});}
});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Isabella XV listo en puerto '+(process.env.PORT||3000)));
