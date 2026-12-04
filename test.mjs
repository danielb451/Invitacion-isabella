import test from 'node:test';
import assert from 'node:assert/strict';
import {scryptSync,randomBytes} from 'node:crypto';
import handler from './api/router.js';
test('Acceso, edición, pases, respuesta privada y eliminación',async()=>{
  const password=randomBytes(10).toString('hex');
  const initial=JSON.stringify({username:'admin',salt:'test',hash:scryptSync(password,'test',64).toString('hex'),initial:true});
  const db=new Map([['isabella:xv27:user:admin',initial]]);
  const rows=new Map(),leads=[];
  const real=global.fetch;
  global.fetch=async(_,options)=>{
    const [cmd,key,a,b,c,d]=JSON.parse(options.body);
    let result=null;
    switch(cmd){
      case 'LPUSH':leads.unshift(a);break;
      case 'LRANGE':result=leads;break;
      case 'GET':result=db.get(key)??null;break;
      case 'SET':db.set(key,a);break;
      case 'INCR':result=1;break;
      case 'DEL':db.delete(key);break;
      case 'HSETNX':rows.set(a,b);result=1;break;
      case 'HGET':result=rows.get(a)??null;break;
      case 'HDEL':rows.delete(a);break;
      case 'HVALS':result=[...rows.values()];break;
      case 'EVAL':
        if(d===undefined){assert.equal(db.get(b),c);db.set(b,JSON.parse(options.body)[5]);}
        else if(key.includes('HGET')){assert.equal(rows.get(c),d);rows.set(c,JSON.parse(options.body)[6]);}
        else {assert.equal(db.get(b),c);db.set(b,d);}
        result=1;break;
    }
    return {ok:true,json:async()=>({result})};
  };
  let cookie='';
  async function call(path,method='GET',body,expected=200){
    let data;
    const res={setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0];},end(x){data=JSON.parse(x);}};
    await handler({url:'/api/'+path,method,body,headers:{cookie},socket:{remoteAddress:'test'}},res);
    assert.equal(res.statusCode,expected,path);
    return data;
  }
  try{
    const route='admin/invites';
    await call(route,'GET',null,401);
    await call('admin/leads','GET',null,401);
    await call('leads','POST',{fullName:'Ana',phone:'+591 77952882',email:'',kind:'XV',date:'',message:'Mensaje',ok:'on'},201);
    assert.equal((await call('login','POST',{username:'admin',password})).change,true);
    await call('login','POST',{username:'admin',password,newPassword:password+'z'});
    const row=await call(route,'POST',{name:'Familia',lang:'es',passes:2},201);
    const path=route+'/'+row.code,guest='invite/'+row.code;
    await call(path,'PATCH',{passes:3});
    await call(guest,'POST',{confirmed:4},400);
    const details={fullName:'Prueba',phone:'+15551234567',channel:'SMS',email:'',names:['Dos'],children:0,diet:'',access:'',note:'Saludos',song:'',consent:true};
    await call(guest,'POST',{confirmed:2,details});
    assert.equal((await call(guest)).response,undefined);
    assert.equal(JSON.parse((await call(route))[0].response).note,'Saludos');
    assert.equal((await call('admin/leads'))[0].fullName,'Ana');
    for(const status of ['pending','declined','accepted']){
      const updated=await call(guest,'POST',{status,confirmed:status==='accepted'?2:0,details:{fullName:'Ana',note:'Hola'}});
      assert.equal(updated.status,status);
    }
    await call(path,'DELETE');
    await call(guest,'GET',null,404);
    await call('logout','POST',{});
  }finally{global.fetch=real;}
});
