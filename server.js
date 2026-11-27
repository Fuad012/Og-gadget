// OG Gadget server (no dependencies). Run:  ADMIN_PASSWORD=YourPassword node server.js
// Store: /      Owner panel (hidden, password only): /owner
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PW=process.env.ADMIN_PASSWORD||'finesse123',PORT=process.env.PORT||3000;
const PUB=path.join(__dirname,'public'),DB=path.join(PUB,'products.json'),UP=path.join(PUB,'images','uploads');
fs.mkdirSync(UP,{recursive:true});
const tokens=new Map(),fails=new Map();
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};
const send=(r,c,b,t='application/json',h={})=>{r.writeHead(c,{'Content-Type':t,'Cache-Control':'no-store',...h});r.end(typeof b==='string'||Buffer.isBuffer(b)?b:JSON.stringify(b))};
const raw=(q,max)=>new Promise((ok,no)=>{const a=[];let n=0;q.on('data',c=>{n+=c.length;if(n>max){no(new Error('big'));q.destroy()}else a.push(c)});q.on('end',()=>ok(Buffer.concat(a)));q.on('error',no)});
const authed=q=>{const e=tokens.get((q.headers.authorization||'').replace('Bearer ',''));return !!e&&e>Date.now()};
const okImg=x=>typeof x==='string'&&/^(images\/[\w\-\/\.]+|https:\/\/\S+)$/.test(x)&&!x.includes('..');
http.createServer(async(q,r)=>{try{
 const u=decodeURIComponent(q.url.split('?')[0]),ip=q.socket.remoteAddress;
 if(u==='/api/products'&&q.method==='GET')return send(r,200,fs.readFileSync(DB));
 if(u==='/api/login'&&q.method==='POST'){const f=fails.get(ip)||{n:0,until:0};
  if(f.n>=5&&f.until>Date.now())return send(r,429,{error:'Too many tries. Wait 10 minutes.'});
  let j={};try{j=JSON.parse((await raw(q,5e3)).toString())}catch{}
  if(j.password!==PW){f.n++;f.until=Date.now()+6e5;fails.set(ip,f);return send(r,401,{error:'Wrong password'})}
  fails.delete(ip);const t=crypto.randomBytes(24).toString('hex');tokens.set(t,Date.now()+864e5);return send(r,200,{token:t})}
 if(u==='/api/products'&&q.method==='PUT'){if(!authed(q))return send(r,401,{error:'Not allowed'});
  const a=JSON.parse((await raw(q,2e6)).toString());if(!Array.isArray(a))throw 0;
  const clean=a.map((p,i)=>({id:+p.id||i+1,cat:['phones','laptops','consoles','gadgets'].includes(p.cat)?p.cat:'phones',brand:String(p.brand||'Others').slice(0,30),name:String(p.name||'').slice(0,80),cond:['Brand New','UK Used','Naija Used','Used'].includes(p.cond)?p.cond:'Used',storage:String(p.storage||'').slice(0,30),price:Math.max(0,+p.price||0),stock:!!p.stock,easy:Math.max(0,+p.easy||0),note:String(p.note||'').slice(0,120),deal:!!p.deal,pop:i,images:(Array.isArray(p.images)?p.images:[]).filter(okImg).slice(0,12)}));
  fs.writeFileSync(DB,JSON.stringify(clean,null,1));fs.writeFileSync(path.join(PUB,'products-data.js'),'window.__P='+JSON.stringify(clean)+';');return send(r,200,{ok:true})}
 if(u==='/api/upload'&&q.method==='POST'){if(!authed(q))return send(r,401,{error:'Not allowed'});
  const ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[q.headers['content-type']];if(!ext)return send(r,400,{error:'Use JPG, PNG or WebP'});
  const buf=await raw(q,8e6),n=crypto.randomBytes(8).toString('hex')+ext;fs.writeFileSync(path.join(UP,n),buf);return send(r,200,{path:'images/uploads/'+n})}
 if(u==='/owner')return send(r,200,fs.readFileSync(path.join(PUB,'admin.html')),T['.html'],{'X-Robots-Tag':'noindex, nofollow'});
 if(u==='/admin.html'||u==='/server.js')return send(r,404,'Not found','text/plain');
 const f=path.join(PUB,u==='/'?'index.html':u);if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return send(r,404,'Not found','text/plain');
 const ext=path.extname(f);send(r,200,fs.readFileSync(f),T[ext]||'application/octet-stream',ext==='.webp'||ext==='.png'||ext==='.jpg'?{'Cache-Control':'public, max-age=86400'}:{});
}catch(e){send(r,400,{error:'Bad request'})}}).listen(PORT,()=>console.log('OG Gadget running: http://localhost:'+PORT+'  Owner panel: http://localhost:'+PORT+'/owner'));
