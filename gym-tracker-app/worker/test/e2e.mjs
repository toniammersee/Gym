/* Worker-Test ohne Cloudflare-Konto: startet „wrangler dev --local“ mit einem eigenen Test-Schlüssel statt Googles,
   prüft /report, /feedback, /admin/*, /push/* und entschlüsselt die gesendete Push-Nachricht.
   Start:  cd worker/test && npm install && node e2e.mjs */
import http from 'node:http';import net from 'node:net';import os from 'node:os';import path from 'node:path';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),STATE=fs.mkdtempSync(path.join(os.tmpdir(),'upc-w-'));import nc from 'node:crypto';import {spawn} from 'node:child_process';import {createRequire} from 'node:module';
const ece=createRequire(import.meta.url)('http_ece');
const b64u=b=>Buffer.from(b).toString('base64url');
// 1) eigener "Google"-Schlüssel + JWKS
const {publicKey,privateKey}=nc.generateKeyPairSync('rsa',{modulusLength:2048});const jwk=publicKey.export({format:'jwk'});jwk.kid='k1';jwk.alg='RS256';jwk.use='sig';
const tok=(sub,email)=>{const now=Math.floor(Date.now()/1000);const h=b64u(JSON.stringify({alg:'RS256',kid:'k1',typ:'JWT'})),c=b64u(JSON.stringify({aud:'gymapp-55e4e',iss:'https://securetoken.google.com/gymapp-55e4e',sub,email,iat:now,auth_time:now,exp:now+3600}));return h+'.'+c+'.'+b64u(nc.sign('sha256',Buffer.from(h+'.'+c),privateKey))};
const got=[];
const srv=http.createServer((q,r)=>{if(q.url==='/jwks'){r.setHeader('content-type','application/json');r.end(JSON.stringify({keys:[jwk]}));return}
 const ch=[];q.on('data',d=>ch.push(d));q.on('end',()=>{got.push({h:q.headers,b:Buffer.concat(ch)});r.statusCode=201;r.end()})}).listen(0);await new Promise(r=>srv.once('listening',r));const FP=srv.address().port;
const WP=await new Promise(r=>{const x=net.createServer().listen(0,()=>{const p=x.address().port;x.close(()=>r(p))})});
const adminMail='admin@test.de',adminH=nc.createHash('sha256').update(adminMail).digest('hex');
const w=spawn(path.join(HERE,'node_modules','.bin','wrangler'),['dev','--local','--port',String(WP),'--persist-to',STATE,'--var','JWKS_URL:http://127.0.0.1:'+FP+'/jwks','--var','PUSH_TEST_HOST:127.0.0.1:'+FP+'','--var','ADMIN_H:'+adminH],{cwd:path.join(HERE,'..'),env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'},detached:true});
let log='';w.stdout.on('data',d=>log+=d);w.stderr.on('data',d=>log+=d);
const U='http://127.0.0.1:'+WP;
for(let i=0;i<60;i++){try{const r=await fetch(U+'/health');if(r.ok)break}catch{}await new Promise(r=>setTimeout(r,1000))}
const J=async(p,o={})=>{const r=await fetch(U+p,o);let j=null;try{j=await r.json()}catch{}return[r.status,j]};
const T=(sub,mail)=>({'Content-Type':'application/json',Authorization:'Bearer '+tok(sub,mail)});
const fails=[];const ok=(c,msg)=>{console.log((c?'✔ ':'✘ ')+msg);if(!c)fails.push(msg)};
try{
const [hs,h]=await J('/health');ok(hs===200&&h.hub,'Health mit Hub');
const rep={m:"Cannot read properties of undefined (reading 'sets')",s:"TypeError: x\n    at vActive (https://toniammersee.github.io/Gym/js/home.js:827:12)\n    at render (https://toniammersee.github.io/Gym/js/app.js:16:3)",v:'2.18.0',p:'iphone',route:'train',dev:'dev-a'};
ok((await J('/report',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(rep)}))[0]===200,'Fehler melden');
ok((await J('/report',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({...rep,s:rep.s.replace(':827:12',':830:5'),dev:'dev-b'})}))[0]===200,'Gleicher Fehler, andere Zeile');
ok((await J('/report',{method:'POST',body:'kein json'}))[0]===400,'Kaputte Meldung abgelehnt');
ok((await J('/feedback',{method:'POST',headers:T('u1','x@y.de'),body:JSON.stringify({text:'Abhaken hängt manchmal',v:'2.18.0',p:'android',dev:'dev-a',name:'Max'})}))[0]===200,'Feedback senden');
ok((await J('/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:'  ',dev:'dev-c'})}))[0]===400,'Leeres Feedback abgelehnt');
ok((await J('/admin/list'))[0]===401,'Admin ohne Anmeldung: 401');
ok((await J('/admin/list',{headers:T('u1','x@y.de')}))[0]===403,'Admin mit fremdem Konto: 403');
const [st,l]=await J('/admin/list',{headers:T('u9',adminMail)});
ok(st===200&&l.errors.length===1&&l.errors[0].n===2&&l.errors[0].devs===2,'Fehler zusammengefasst (1 Eintrag, 2×, 2 Geräte)');
ok(l.feedback.length===1&&l.feedback[0].name==='Max','Feedback in der Liste');
ok((await J('/admin/done',{method:'POST',headers:T('u9',adminMail),body:JSON.stringify({kind:'err',id:l.errors[0].sig})}))[0]===200,'Fehler erledigt');
const [,k]=await J('/push/key');ok(k&&k.key&&k.key.length===87,'VAPID-Schlüssel');
const ua=nc.createECDH('prime256v1');ua.generateKeys();const auth=nc.randomBytes(16);
const sub={endpoint:'http://127.0.0.1:'+FP+'/push/abc',keys:{p256dh:b64u(ua.getPublicKey()),auth:b64u(auth)}};
ok((await J('/push/sub',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub})}))[0]===401,'Push-Abo ohne Anmeldung: 401');
ok((await J('/push/sub',{method:'POST',headers:T('u1','x@y.de'),body:JSON.stringify({sub:{...sub,endpoint:'https://evil.example/x'}})}))[0]===400,'Fremde Push-Adresse abgelehnt');
ok((await J('/push/sub',{method:'POST',headers:T('u1','x@y.de'),body:JSON.stringify({sub})}))[0]===200,'Push-Abo');
const at=Date.now()+3000;
const [ss,sj]=await J('/push/sched',{method:'POST',headers:T('u1','x@y.de'),body:JSON.stringify({items:[{id:'rest',at,title:'Pause vorbei',body:'Nächster Satz: 80 kg × 8',urgent:true},{id:'supp',at:Date.now()+86400000,title:'Kreatin',body:'Noch offen'}]})});
ok(ss===200&&sj.n===2,'Zwei Nachrichten geplant');
await new Promise(r=>setTimeout(r,7000));
const push=got.filter(g=>g.h.authorization);
ok(push.length===1,'Genau eine fällige Nachricht gesendet');
if(push[0]){const d=JSON.parse(ece.decrypt(push[0].b,{version:'aes128gcm',privateKey:ua,authSecret:b64u(auth)}).toString());
  ok(d.title==='Pause vorbei'&&push[0].h.urgency==='high'&&push[0].h['content-encoding']==='aes128gcm','Nachricht entschlüsselt, dringend, aes128gcm');
  ok(/^vapid t=.+, k=.+/.test(push[0].h.authorization),'VAPID-Kopfzeile');}
const [ts,tj]=await J('/push/test',{method:'POST',headers:T('u1','x@y.de'),body:'{}'});ok(ts===200&&tj.ok,'Test-Push');
ok((await J('/push/off',{method:'POST',headers:T('u1','x@y.de'),body:'{}'}))[0]===200,'Push aus');
ok((await J('/push/sched',{method:'POST',headers:T('u1','x@y.de'),body:JSON.stringify({items:[]})}))[0]===409,'Nach Push aus kein Abo mehr');
ok((await J('/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"task":"chat"}'}))[0]===401,'KI ohne Anmeldung: 401');
}catch(e){fails.push(String(e));console.log('FEHLER',e,log.slice(-3000))}
try{process.kill(-w.pid,'SIGTERM')}catch{}srv.close();fs.rmSync(STATE,{recursive:true,force:true});
if(fails.length){console.error(fails.length+' Prüfungen fehlgeschlagen');process.exit(1)}
console.log('Worker-Test ok');process.exit(0);
