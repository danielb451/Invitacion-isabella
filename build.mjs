import {readdirSync,writeFileSync} from 'node:fs';
const photos=readdirSync('public/fotos').filter(f=>/\.(jpg|jpeg|png|avif|webp)$/i.test(f))
  .sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).map(f=>'/fotos/'+encodeURIComponent(f));
writeFileSync('public/assets/gallery.json',JSON.stringify(photos));
