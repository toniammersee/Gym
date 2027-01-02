/* Upcurve: Motivation (Ränge, Spind, Effekte, aktiver Hamster, Coach, Import), Freunde, Einrichtung.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Motivation: Ränge, Quests, Spind, Effekte ---------- */
const RANKS=[['Bronze','#C9824A'],['Silber','#AEB8C6'],['Gold','#E8B931'],['Platin','#3FD0C9'],['Diamant','#7DB7FF'],['Meister','#B57BFF'],['Legende','#FF5D73']];
/* Ränge passen zu den Titeln: Bronze 1–4, Silber 5–9, Gold 10–14, Platin 15–19, Diamant 20–29, Meister 30–39, Legende ab 40. Stufen I–III innerhalb eines Rangs */
const RANK_LV=[1,5,10,15,20,30,40];
function rankOf(lv){
  let i=0;RANK_LV.forEach((v,k)=>{if(lv>=v)i=k});
  const last=i===RANKS.length-1,st=RANK_LV[i],sp=last?1:RANK_LV[i+1]-st,sub=last?0:Math.min(3,1+Math.floor((lv-st)*3/sp));
  return{i:i,sub:sub,name:RANKS[i][0]+(sub?' '+['I','II','III'][sub-1]:''),base:RANKS[i][0],c:RANKS[i][1],next:last?null:RANK_LV[i+1]};
}
function emblem(lv,sz){
  const r=rankOf(lv),P='M20 2 35 8v11c0 9-6.5 15.5-15 19C11.5 34.5 5 28 5 19V8z';
  return'<svg class="emb" width="'+sz+'" height="'+sz+'" viewBox="0 0 40 40" aria-hidden="true"><path d="'+P+'" fill="'+r.c+'" opacity=".2"/><path d="'+P+'" fill="none" stroke="'+r.c+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 9.5l2.7 5.6 6.1.7-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.7z" fill="'+r.c+'"/>'+
    (r.sub?'<g fill="'+r.c+'">'+Array.from({length:r.sub},(_,k)=>'<circle cx="'+(20+(k-(r.sub-1)/2)*6)+'" cy="31" r="1.9"/>').join('')+'</g>':'')+'</svg>';
}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const days7=wk=>[0,1,2,3,4,5,6].map(i=>addDays(wk,i));
function qIndex(table){
  const pr={},md={},prot={};
  table.forEach(r=>{pr[r.w.id]=r.pr});
  state.meals.forEach(m=>{md[m.day]=1;prot[m.day]=(prot[m.day]||0)+(m.p||0)});
  return{pr:pr,md:md,prot:prot};
}
const QPOOL=[
  {id:'sets',xp:50,mk:c=>{const n=Math.max(30,(state.weeklyGoal||3)*15);return{t:'Schaffe '+n+' Arbeitssätze',max:n,cur:c.ws.reduce((a,w)=>a+wkSets(w),0)}}},
  {id:'vol',xp:60,mk:c=>{
    const prev=state.workouts.filter(w=>w.day>=addDays(c.wk,-28)&&w.day<c.wk).reduce((a,w)=>a+wkVol(w),0)/4;
    const n=prev>0?Math.max(2000,Math.ceil(prev*1.05/500)*500):8000;
    return{t:'Bewege '+fmt(n/1000,1)+' t Volumen',max:n,cur:Math.round(c.ws.reduce((a,w)=>a+wkVol(w),0)),u:'t'};
  }},
  {id:'pr',xp:50,mk:c=>({t:'Einen neuen Rekord aufstellen',max:1,cur:c.ws.reduce((a,w)=>a+(c.I.pr[w.id]||0),0)})},
  {id:'legs',xp:40,mk:c=>{let n=0;c.ws.forEach(w=>{const l=loadOf(w);LEGS.forEach(m=>{n+=l[m]||0})});return{t:'Beine: 10 Sätze',max:10,cur:Math.floor(n)}}},
  {id:'meal',xp:40,mk:c=>({t:'An 5 Tagen Essen eintragen',max:5,cur:days7(c.wk).filter(d=>c.I.md[d]).length})},
  {id:'prot',xp:40,ok:()=>state.goals&&state.goals.p>0,mk:c=>({t:'Proteinziel an 4 Tagen',max:4,cur:days7(c.wk).filter(d=>(c.I.prot[d]||0)>=state.goals.p).length})},
  {id:'sleep',xp:40,mk:c=>({t:'Trag 4 Nächte mit 7+ Std. Schlaf ein',max:4,cur:state.recovery.filter(r=>r.day>=c.wk&&r.day<=c.end&&r.sleep>=7).length})},
  {id:'water',xp:30,mk:c=>({t:'Wasserziel an 3 Tagen',max:3,cur:days7(c.wk).filter(d=>((state.water||{})[d]||0)>=((state.goals&&state.goals.water)||3000)).length})},
  {id:'tasks',until:GYM_SINCE,xp:30,mk:c=>({t:'Erledige 5 Aufgaben',max:5,cur:(state.tasks||[]).filter(x=>x.done&&x.doneAt&&ymd(x.doneAt)>=c.wk&&ymd(x.doneAt)<=c.end).length})},
  {id:'new',xp:40,mk:c=>({t:'Eine Übung nach 30+ Tagen Pause wieder machen',max:1,cur:c.ws.some(w=>w.exercises.some(e=>{
    let last=null;for(const x of state.workouts){if(x.start>=w.start)break;if(x.exercises.some(y=>y.exId===e.exId))last=x}
    return last&&w.day>addDays(last.day,30);
  }))?1:0})}
];
function weekQuests(wk,I){
  const end=addDays(wk,6),ws=state.workouts.filter(w=>w.day>=wk&&w.day<=end),c={wk:wk,end:end,ws:ws,I:I},g=state.weeklyGoal||3;
  const out=[Object.assign({id:'wk',xp:60},{t:'Diese Woche '+g+' Trainings',max:g,cur:ws.length})];
  const pool=QPOOL.filter(q=>(!q.ok||q.ok())&&(!q.until||wk<q.until));let h=hashStr(wk);
  while(out.length<3&&pool.length){const q=pool.splice(h%pool.length,1)[0];h=Math.floor(h/7)+13;out.push(Object.assign({id:q.id,xp:q.xp},q.mk(c)))}
  out.forEach(q=>{q.done=q.cur>=q.max});
  return out;
}
const QBONUS=40;
function questHistory(table){return memo('qh',dataSig()+'|'+today(),()=>questHistory0(table))}
function questHistory0(table){
  const I=qIndex(table),now=weekStart(today()),firsts=[state.workouts[0]&&state.workouts[0].day,state.meals[0]&&state.meals.reduce((a,m)=>m.day<a?m.day:a,state.meals[0].day)].filter(Boolean).sort();
  let wk=firsts.length?weekStart(firsts[0]):now;if(wk<addDays(now,-7*156))wk=addDays(now,-7*156);
  let total=0,done=0,week=0,cur=null;
  for(;wk<=now&&wk<GYM_SINCE;wk=addDays(wk,7)){
    const qs=weekQuests(wk,I);let x=0;qs.forEach(q=>{if(q.done){x+=q.xp;done++}});if(qs.every(q=>q.done))x+=QBONUS;
    total+=x;if(wk===now){week=x;cur=qs}
  }
  const out={total:total,done:done,week:week};let c=cur;
  Object.defineProperty(out,'cur',{get(){return c||(c=weekQuests(now,I))}});
  return out;
}
function sportXp(){return memo('sportXp',today()+'|'+(state.events||[]).length,sportXp0)}
function sportXp0(){
  const t=today(),wk=weekStart(t),nowT=pad(new Date().getHours())+':'+pad(new Date().getMinutes());let total=0,week=0,n=0;
  for(let i=0;i<365;i++){
    const d=addDays(t,-i);
    evOn(d).forEach(e=>{if(e.cat!=='volley')return;if(d===t&&e.time&&(e.end||e.time)>nowT)return;n++;total+=30;if(d>=wk)week+=30});
  }
  return{total:total,week:week,n:n};
}
function taskXp(){
  const per={},wk=weekStart(today());let week=0;
  (state.tasks||[]).forEach(x=>{if(x.done&&x.doneAt){const d=ymd(x.doneAt);per[d]=(per[d]||0)+1}});
  let total=0;Object.keys(per).forEach(d=>{const v=Math.min(4,per[d])*5;total+=v;if(d>=wk)week+=v});
  return{total:total,week:week};
}
/* Saisonziele: Meilensteine bei 25, 50, 75 und 100 % */
const MSP=[.25,.5,.75,1];
function goalInfo(t){
  const ses=sessionsFor(t.exId),cur=ses.length?Math.max(...ses.map(x=>x.e1)):0;
  const s0=t.s0!=null?t.s0:(ses.length?ses[0].e1:0),span=Math.max(0.1,t.kg-s0);
  const ms=MSP.map(p=>{const v=s0+span*p,hit=ses.find(x=>x.e1>=v-0.01);return{p:p,v:v,ok:!!hit,day:hit?hit.w.day:null,id:t.id+':'+p}});
  const pct=cur>=t.kg?100:clamp((cur-s0)/span*100,0,100);
  let plan=null;
  if(t.by){
    const c0=t.created||today(),tot=Math.max(1,(parseDay(t.by)-parseDay(c0))/864e5),el=clamp((parseDay(today())-parseDay(c0))/864e5,0,tot);
    const exp=s0+span*el/tot,left=Math.max(0,(parseDay(t.by)-parseDay(today()))/864e5);
    plan={exp:exp,pct:clamp(el/tot*100,0,100),diff:cur-exp,left:Math.round(left),need:left>0?(t.kg-cur)/(left/7):null};
  }
  return{cur:cur,s0:s0,ms:ms,pct:pct,plan:plan,done:cur>=t.kg};
}
function milestoneXp(){let total=0;const ids=[];state.targets.forEach(t=>goalInfo(t).ms.forEach(m=>{if(m.ok){total+=m.p===1?100:40;ids.push(m.id)}}));return{total:total,ids:ids}}

/* XP gesamt (einmal pro Durchlauf berechnet) */
var XPC=null;
function xpInfo(){
  if(XPC)return XPC;
  const t=pointsTable(),st=streaks(),bdl=badges(),bd=bdl.filter(b=>b.ok).length,wk=weekStart(today());
  const mdays=[...new Set(state.meals.map(m=>m.day))],Q=questHistory(t),MS=milestoneXp(),SP=sportXp(),TK=taskXp(),DS=streakXp(),DQ=dayQuestXp(),SM=strengthXp(),P=PRS(),AC=achInfo(),OB=(state.opened||[]).reduce((a,d)=>a+dayBonus(d),0);
  const parts={train:t.reduce((a,x)=>a+x.pts,0),badge:bd*15,streak:st.cur*20,food:Math.min(mdays.length,400)*3,rec:state.recovery.length*2,quest:Q.total,goal:MS.total,sport:SP.total,task:TK.total,daily:DS.total,dq:DQ.total,str:SM.total,ach:AC.xp,open:OB};
  const total=Object.keys(parts).reduce((a,k)=>a+parts[k],0);
  const week=t.filter(x=>x.w.day>=wk).reduce((a,x)=>a+x.pts,0)+mdays.filter(d=>d>=wk).length*3+state.recovery.filter(r=>r.day>=wk).length*2+Q.week+SP.week+TK.week+DQ.today+(state.opened||[]).filter(d=>d>=wk).reduce((a,d)=>a+dayBonus(d),0);
  const rel=Math.max(0,total-P.base),lv=levelOf(rel),lo=LK*lv*(lv-1)+P.base,hi=LK*(lv+1)*lv+P.base;
  XPC={prestige:P.n,dstreak:dailyStreak(),sm:SM,total:total,week:week,lv:lv,lo:lo,hi:hi,title:levelTitle(lv),streak:st.cur,best:st.best,pct:clamp((total-lo)/(hi-lo)*100,0,100),table:t,parts:parts,quests:Q,ms:MS,badges:bdl,rank:rankOf(lv),sport:SP};
  Promise.resolve().then(()=>{XPC=null});
  return XPC;
}

/* Spind: freischaltbare Kosmetik */
const COS={
  frame:[['none','Ohne',{}],['bronze','Bronze',{lv:2}],['silver','Silber',{lv:10}],['fire','Feuer',{streak:4}],['neon','Neon',{pr:5}],['gold','Gold',{lv:20}],['diamond','Diamant',{pr:25}],['rainbow','Regenbogen',{lv:30}],['flame','Flammenring',{days:30}],['prestige','Prestige-Stern',{prestige:1}]],
  bg:[['none','Standard',{}],['oled','OLED-Schwarz',{lv:4}],['carbon','Carbon',{lv:7}],['aurora','Aurora',{lv:12}],['sunset','Sonnenuntergang',{streak:8}],['grid','Neon-Raster',{days:14}],['galaxy','Galaxie',{lv:25}],['ember','Glut',{days:7}],['ice','Eis',{days:100}]],
  fx:[['confetti','Konfetti',{}],['stars','Sterne',{lv:5}],['hearts','Herzen',{workouts:10}],['fire','Flammen',{workouts:25}],['gold','Goldregen',{pr:10}],['fireworks','Feuerwerk',{lv:15}]]
};
COS.frame.push(['century','Hunderter',{bench:100}],['iron','Eisenring',{tons:1000}],['eternal','Ewige Flamme',{days:365}],['platinum','Platin',{plat:1}]);
COS.banner=[['none','Standard',{}],['dusk','Abendrot',{lv:3}],['ocean','Ozean',{workouts:10}],['forest','Wald',{days:7}],['neon','Neon',{lv:8}],['lava','Lava',{pr:10}],['aurora','Polarlicht',{lv:15}],['gold','Gold',{days:30}],['galaxy','Galaxie',{lv:25}],['champion','Champion',{prestige:1}],['plasma','Plasma',{lv:40}],['legend','Legende',{prestige:2}]];
COS.frame.push(['pulse','Puls',{lv:6}],['spin','Wirbel',{workouts:40}],['sparks','Funken',{pr:15}],['storm','Gewitter',{days:60}],['frost','Frost',{month:12}]);
COS.banner.push(['stars','Sternenhimmel',{lv:6}],['storm','Gewitter',{pr:20}],['lavaflow','Lavastrom',{days:45}],['synth','Synthwave',{lv:18}],['winter','Winternacht',{month:12}],['summer','Sommer',{month:7}]);
COS.fx.push(['lightning','Blitze',{pr:15}],['bubbles','Blasen',{workouts:50}],['diamonds','Diamanten',{lv:40}],['snow','Schnee',{month:12}]);
COS.name=[['none','Standard',{}],['gold','Gold',{lv:8}],['fire','Feuer',{days:14}],['ice','Eis',{workouts:30}],['neon','Neon',{pr:8}],['rainbow','Regenbogen',{lv:20}],['chrome','Chrom',{tons:100}],['legend','Legende',{prestige:1}],['newyear','Neujahr',{month:1}]];
COS.aura=[['none','Ohne',{}],['glow','Schimmer',{lv:3}],['fire','Feuer',{days:21}],['frost','Frost',{workouts:50}],['electric','Strom',{pr:30}],['galaxy','Galaxie',{lv:35}],['halo','Heiligenschein',{prestige:1}],['spooky','Halloween',{month:10}]];
/* 2.15 neue Teile */
COS.frame.push(['rgb','RGB-Gamer',{lv:22}],['toxic','Giftgrün',{workouts:75}],['ocean','Tiefsee',{days:21}],['blood','Blutmond',{pr:40}],['cosmic','Kosmos',{lv:50}]);
COS.banner.push(['retro','Retro',{lv:12}],['sakura','Kirschblüte',{days:21}],['matrix','Matrix',{workouts:60}],['iron','Eisenwerk',{tons:250}],['blackhole','Schwarzes Loch',{lv:50}]);
COS.name.push(['pink','Bubblegum',{lv:12}],['sunset','Sonnenuntergang',{days:30}],['glitch','Glitch',{pr:25}],['toxic','Gift',{workouts:75}],['galaxy','Galaxie',{lv:35}]);
COS.aura.push(['sakura','Kirschblüte',{days:21}],['toxic','Gift',{workouts:75}],['shadow','Schatten',{days:45}],['rainbow','Regenbogen',{lv:45}]);
COS.fx.push(['pizza','Cheat Day',{lv:18}],['sakura','Blüten',{days:21}],['muscle','Muckis',{workouts:100}],['money','Geldregen',{tons:500}],['cosmic','Planeten',{lv:50}]);
COS.bg.push(['matrix','Matrix',{workouts:60}],['sakura','Kirschblüte',{days:21}]);
/* Sets: passende Teile mit einem Tipp anlegen (nur freigeschaltete) */
const COSSETS=[['fire','Feuer','🔥',{frame:'fire',banner:'lava',name:'fire',aura:'fire',fx:'fire'}],['ice','Eis','❄️',{frame:'diamond',banner:'ocean',name:'ice',aura:'frost',fx:'stars'}],['galaxy','Galaxie','🌌',{frame:'rainbow',banner:'galaxy',name:'rainbow',aura:'galaxy',fx:'fireworks'}],
  ['gold','Gold','👑',{frame:'gold',banner:'gold',name:'gold',aura:'glow',fx:'gold'}],['storm','Gewitter','⚡',{frame:'storm',banner:'storm',name:'neon',aura:'electric',fx:'lightning'}],['winter','Winter','☃️',{frame:'frost',banner:'winter',name:'ice',aura:'frost',fx:'snow'}],
  ['toxic','Gift','☢️',{frame:'toxic',banner:'matrix',name:'toxic',aura:'toxic',fx:'muscle'}],['sakura','Kirschblüte','🌸',{frame:'pulse',banner:'sakura',name:'pink',aura:'sakura',fx:'sakura'}],['cosmic','Kosmos','🪐',{frame:'cosmic',banner:'blackhole',name:'galaxy',aura:'rainbow',fx:'cosmic'}]];
const COSDESC={ham:'Outfits für deinen Hamster',accent:'Akzentfarbe der ganzen App',banner:'Hintergrund deines Profilkopfs',frame:'Rahmen um dein Level',aura:'Leuchten um dein Profilbild',name:'Farbe deines Namens',title:'Titel unter deinem Namen',fx:'Effekt beim Abhaken, bei Rekorden und Level-Aufstieg',bg:'Hintergrund der App',set:'Passende Teile auf einmal anlegen'};
const COSICO={ham:'🐹',accent:'🎨',banner:'🏳️',frame:'⭕',aura:'💫',name:'✍️',title:'🏷️',fx:'🎉',bg:'🖼️',set:'🧩'};
const COSCAT=[['ham','Hamster'],['accent','Farben'],['banner','Banner'],['frame','Rahmen'],['aura','Aura'],['name','Namensfarbe'],['title','Titel'],['fx','Effekte'],['bg','Hintergrund'],['set','Sets']];
const RAR=[['Gewöhnlich','#9aa3ad'],['Selten','#5EA8FF'],['Episch','#B07CFF'],['Legendär','#F2C94C'],['Saison','#5EE0D8']];
function rarOf(r){const k=Object.keys(r||{})[0],v=k?r[k]:0;if(!k)return 0;
  if(k==='month')return 4;if(k==='prestige'||k==='plat')return 3;
  if(k==='lv')return v<8?0:v<20?1:v<30?2:3;if(k==='workouts')return v<=10?0:v<=30?1:v<=50?2:3;
  if(k==='pr')return v<=5?1:v<=15?2:3;if(k==='days')return v<=7?0:v<=21?1:v<=60?2:3;
  if(k==='gold')return 3;if(k==='streak')return v<=4?1:2;if(k==='bench')return 2;if(k==='tons')return v<=100?1:3;return 1}
const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
/* Saison-Teile: in dem Monat (irgendein Jahr) 4× trainieren, dann für immer frei */
function monthCnt(m,y){return state.workouts.filter(w=>!w.demo&&+w.day.slice(5,7)===m&&(y==null||+w.day.slice(0,4)===y)).length}
function monthOk(m){const ys=new Set(state.workouts.map(w=>+w.day.slice(0,4)));return[...ys].some(y=>monthCnt(m,y)>=4)}
function cosStat(){const x=xpInfo();return{lv:x.lv+x.prestige*PRESTIGE_LV,streak:x.best,quests:x.quests.done,pr:prCount(),workouts:state.workouts.length,days:x.dstreak.best,prestige:x.prestige,bench:((strengthMs().find(m=>m.id==='bench')||{}).best||0),tons:Math.floor(state.workouts.reduce((a,w)=>a+wkVol(w),0)/1000),plat:achInfo().plat,gold:(state.hamGold||[]).length}}
function reqTxt(r){const k=Object.keys(r)[0];if(!k)return'';const v=r[k];if(k==='month')return'Im '+MONTHS[v-1]+' 4× trainieren';return{lv:'Level '+v,streak:v+' Wochen Serie',quests:v+' Quests',pr:v+' Rekorde',workouts:v+' Trainings',days:v+' Tage Streak',prestige:'Prestige '+v,bench:'Bankdrücken '+v+' kg',tons:v+' Tonnen gesamt',plat:'Ein Platin-Erfolg',gold:'Geheimnis: Finde den Goldhamster'}[k]}
/* Konten mit allen Spind-Teilen für immer (SHA-256 der Anmelde-E-Mail, damit sie nicht im Klartext im Code steht) */
const VIP_H=['22871e13c8cd9d8e47fd496ad93541ce6884f8b481b2032cc2c4a835a5da7b58'];let VIP=false;
async function vipCheck(){try{const e=String((SY.auth&&SY.auth.email)||'').trim().toLowerCase();let v=false;
  if(e&&window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(e));v=VIP_H.includes([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''))}
  if(v!==VIP){VIP=v;render();if(v)celebrateSoon(600)}}catch(e){}}
setTimeout(vipCheck,0);
function reqOk(r,S){if(VIP)return true;const k=Object.keys(r)[0];if(k==='month')return monthOk(r[k]);return!k||S[k]>=r[k]}
function reqPct(r,S){if(VIP)return 100;const k=Object.keys(r)[0];if(k==='month'){const n=new Date();return n.getMonth()+1===r[k]?clamp(monthCnt(r[k],n.getFullYear())/4*100,0,100):0}return k?clamp(S[k]/r[k]*100,0,100):100}
function accentReq(a){return a[3]?{lv:a[3]}:{}}
function titleList(){
  const x=xpInfo(),out=[['','Automatisch ('+levelTitle(x.lv)+')',true]];
  LEVELS.forEach(l=>out.push(['lv:'+l[1],l[1],(VIP||x.lv>=l[0]),'Level '+l[0]]));
  RANKS.forEach((r,i)=>{if(i)out.push(['rk:'+r[0],r[0]+'-Athlet',(VIP||x.lv>=RANK_LV[i]),'Level '+RANK_LV[i]])});
  x.badges.forEach(b=>out.push(['bd:'+b.name,b.name,VIP||b.ok,b.desc]));
  return out;
}
function cosAll(){
  const S=cosStat(),out=[];
  ACCENTS.forEach(a=>out.push({cat:'accent',id:a[0],name:a[1],ok:reqOk(accentReq(a),S),req:accentReq(a)}));
  ['banner','bg','frame','aura','name','fx'].forEach(c=>COS[c].forEach(x=>out.push({cat:c,id:x[0],name:x[1],ok:reqOk(x[2],S),req:x[2]})));
  HAM_OUT.forEach(x=>out.push({cat:'ham',id:x[0],name:x[1],ok:reqOk(x[2],S),req:x[2]}));
  return out;
}
function COSV(){return Object.assign({ham:'none',frame:'none',bg:'none',fx:'confetti',title:'',banner:'none',name:'none',aura:'none',fxpr:'',fxlv:''},(state.settings&&state.settings.cos)||{})}
function cosEq(cat){
  if(cat==='fxpr'||cat==='fxlv'){const v=COSV()[cat];const it=v&&cosAll().find(x=>x.cat==='fx'&&x.id===v);return it&&it.ok?v:cosEq('fx')}
  return cosEq0(cat)}
function cosEq0(cat){const v=cat==='accent'?(state.settings.accent||'lav'):COSV()[cat];const it=cosAll().find(x=>x.cat===cat&&x.id===v);return it&&it.ok?v:(cat==='accent'?'lav':cat==='fx'?'confetti':'none')}
const LOCK='<span class="lk-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V8a3 3 0 0 0-6 0v2Z"/></svg></span>';
function myTitle(){
  const v=COSV().title,x=xpInfo();if(!v)return x.title;
  const t=titleList().find(a=>a[0]===v);return t&&t[2]?t[1]:x.title;
}
function cosPreview(it){
  if(it.cat==='accent'){const a=ACCENTS.find(x=>x[0]===it.id);return'<span class="cpv" style="background:'+a[2]+'"></span>'}
  if(it.cat==='bg')return'<span class="cpv bgp bg-'+it.id+'"></span>';
  if(it.cat==='ham'){const o=Object.assign(hamOpts(),{out:it.id==='none'||it.id==='goldfur'?'':it.id,glow:false,chub:0,fur:it.id==='goldfur'?'golden':(SET().hamFur||'gold')});return'<span class="cpv hamp">'+hamSvg(hamStage(xpInfo().lv),'happy','',o)+'</span>'}
  if(it.cat==='banner')return'<span class="cpv banp ban-'+it.id+'"></span>';
  if(it.cat==='frame')return'<span class="cpv lfr f-'+it.id+'"><span class="fdot">'+xpInfo().lv+'</span></span>';
  if(it.cat==='aura')return'<span class="cpv avw au-'+it.id+'"><span class="fdot au-dot"></span></span>';
  if(it.cat==='name')return'<span class="cpv npv"><b class="nc-'+it.id+'">Aa</b></span>';
  return'<span class="cpv fxp">'+({confetti:'🎉',stars:'⭐',hearts:'❤️',fire:'🔥',gold:'🪙',fireworks:'🎆',lightning:'⚡',bubbles:'🫧',diamonds:'💎',snow:'❄️'}[it.id]||'✨')+'</span>';
}
/* 2.9 Spind als Vollbild-Seite: eine Vorschau oben, nur das Raster scrollt */
function spindPaint(){
  let o=document.getElementById('spindfs');
  if(!ui.spind){if(o){o.classList.add('out');setTimeout(()=>{if(!ui.spind&&o.parentNode)o.remove()},RM()?0:220)}document.body.classList.remove('spind-on');return}
  const fresh=!o;
  if(!o){o=document.createElement('div');o.id='spindfs';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Spind');document.body.appendChild(o)}
  o.classList.remove('out');
  const b=o.querySelector('#spbody'),y=b?b.scrollTop:0;
  o.innerHTML='<div id="spind" class="spfs">'+lockerSection()+'</div>';
  o.querySelectorAll('.coslk').forEach(d=>d.addEventListener('toggle',()=>{if(d.querySelector('.cos'))ui.cosMore=d.open}));
  const nb=o.querySelector('#spbody'),ck=(ui.cosCat||'banner')+(ui.fxSlot||'');if(nb&&!fresh&&o.dataset.ck===ck)nb.scrollTop=y;o.dataset.ck=ck;
  document.body.classList.add('spind-on');
}
function spindOpen(cat){ui.spind=true;ui.cosPrev=null;ui.cosCat=cat||'';spindPaint();try{history.pushState({sp:1},'')}catch(e){}}
function spindClose(){if(!ui.spind)return;if(history.state&&history.state.sp){history.back();return}ui.spind=false;ui.cosPrev=null;spindPaint()}
function lockerSection(){
  const cat=ui.cosCat||'',all=cosAll(),S=cosStat(),V=COSV();
  const n=all.filter(x=>x.ok).length+titleList().filter(t=>t[2]).length-1,N=all.length+titleList().length-1;
  const pv=ui.cosPrev,ov={};if(pv&&pv.cat!=='fx'&&pv.cat!=='accent'&&pv.cat!=='bg')ov[pv.cat]=pv.id;
  const pit=pv&&all.find(x=>x.cat===pv.cat&&x.id===pv.id);
  let slot='';
  if(cat==='fx'){const sl=ui.fxSlot||'fx';slot='<div class="seg" role="group" aria-label="Wann">'+[['fx','Abhaken'],['fxpr','Rekord'],['fxlv','Level-Aufstieg']].map(m=>'<button data-act="fx-slot" data-v="'+m[0]+'" aria-pressed="'+(sl===m[0])+'">'+m[1]+'</button>').join('')+'</div>'}
  const cnt=c=>{const L=c==='title'?titleList().slice(1):c==='set'?null:all.filter(x=>x.cat===c);return L?{n:c==='title'?L.filter(t=>t[2]).length:L.filter(x=>x.ok).length,m:L.length}:{n:COSSETS.length,m:COSSETS.length}};
  const seen=SET().cosSeen||null;
  if(!ui.cosCat){if(!seen){state.settings.cosSeen={};COSCAT.forEach(c=>state.settings.cosSeen[c[0]]=cnt(c[0]).n);save()}const SN=SET().cosSeen;
    return'<div class="spfs-top"><div class="spfs-bar"><button class="spfs-x" data-act="spind-close" aria-label="Zurück">‹</button><b>Spind</b><span class="spcnt">'+n+' / '+N+'</span></div></div><div class="spfs-body" id="spbody">'+
      '<div class="spbig">'+headHtml({mini:true})+'</div><div class="label">Bereiche</div><div class="sptiles">'+COSCAT.map(c=>{const k=cnt(c[0]),nw=c[0]!=='set'&&k.n>(SN[c[0]]||0);
      return'<button class="sptile" data-act="cos-cat" data-v="'+c[0]+'">'+(nw?'<i class="spnew" aria-label="neu"></i>':'')+'<span aria-hidden="true">'+(COSICO[c[0]]||'✨')+'</span><b>'+c[1]+'</b><small>'+(c[0]==='set'?COSSETS.length+' Sets':k.n+'/'+k.m)+'</small></button>'}).join('')+'</div>'+
      '<p class="small muted" style="margin:10px 0 0">Neue Teile bekommst du mit Level, Streak, Rekorden und Rängen. Ein Punkt zeigt, wo etwas Neues liegt.</p></div>';}
  if(seen&&cat!=='set'){const k=cnt(cat).n;if((seen[cat]||0)!==k){seen[cat]=k;save()}}
  const cn=cnt(cat),cname=(COSCAT.find(c=>c[0]===cat)||[0,''])[1];
  let h='<div class="spfs-top"><div class="spfs-bar"><button class="spfs-x" data-act="cos-cat" data-v="" aria-label="Zurück">‹</button><b>'+cname+'</b>'+(cat==='set'?'':'<span class="spcnt">'+cn.n+' / '+cn.m+'</span>')+'</div>'+
    '<div class="spv">'+(cat==='ham'?'<div class="hamspv">'+hamSvg(hamStage(xpInfo().lv),'happy','big',Object.assign(hamOpts(),pv&&pv.cat==='ham'?{out:pv.id==='none'||pv.id==='goldfur'?'':pv.id,fur:pv.id==='goldfur'?'golden':(SET().hamFur||'gold')}:{}))+'</div>':headHtml(Object.assign({mini:true},ov)))+(pit&&!pit.ok?'<div class="spv-l"><span>👁 Vorschau: <b>'+esc(pit.name)+'</b></span><small>🔒 '+esc(reqTxt(pit.req))+'</small></div>':'')+
    '</div>'+slot+'</div>';
  h+='<div class="spfs-body" id="spbody">'+(cat==='ham'?'<div class="cos-h">Fell</div>'+hamFurChips(SET().hamFur||'gold','sp-fur')+'<button class="btn sm block" data-act="ham-open">Name ändern · '+esc(hamName())+'</button>':'');
  h+='<p class="cosdesc">'+(COSDESC[cat]||'')+'</p>';
  if(cat==='title'){
    const cur=V.title;
    const TL=titleList(),row=t=>'<button class="meal tsel" data-act="cos-title" data-v="'+esc(t[0])+'"'+(t[2]?'':' disabled')+' aria-pressed="'+(cur===t[0])+'"><div class="grow"><b>'+esc(t[1])+'</b>'+(t[3]?'<small>'+esc(t[3])+'</small>':'')+'</div><span class="r">'+(cur===t[0]?'<span class="pill good">Aktiv</span>':t[2]?'':'🔒')+'</span></button>';
    let o='';[['','Automatisch'],['lv:','Nach Level'],['rk:','Nach Rang'],['bd:','Abzeichen']].forEach(g=>{const L=TL.filter(t=>g[0]===''?t[0]==='':t[0].startsWith(g[0]));if(!L.length)return;const ok=L.filter(t=>t[2]),lk=L.filter(t=>!t[2]);
      o+='<div class="cos-h">'+g[1]+(g[0]?' <small>'+ok.length+'/'+L.length+'</small>':'')+'</div><div class="card">'+ok.map(row).join('')+(lk.length?'<details class="coslk"><summary>'+lk.length+' noch gesperrt</summary>'+lk.map(row).join('')+'</details>':'')+'</div>'});
    return h+o+'</div>';
  }
  if(cat==='set'){
    return h+'<div class="cosgrid">'+COSSETS.map(st=>{const parts=Object.keys(st[3]).map(c=>all.find(x=>x.cat===c&&x.id===st[3][c])).filter(Boolean),ok=parts.filter(x=>x.ok).length,on=parts.every(x=>cosEq(x.cat)===x.id);
      return'<button class="cos set'+(ok?'':' lk')+(on?' on':'')+'" data-act="cos-setall" data-v="'+st[0]+'"><span class="cpw"><span class="cpv banp ban-'+st[3].banner+'"><span class="setic">'+st[2]+'</span></span></span><b>'+esc(st[1])+'</b><small>'+(on?'Angelegt':ok+' von '+parts.length+' Teilen frei')+'</small><span class="track"><i style="width:'+ok/parts.length*100+'%"></i></span></button>'}).join('')+'</div>'+
      '<p class="small muted" style="margin:0">Ein Set legt alle Teile an, die du schon freigeschaltet hast.</p></div>';
  }
  const eqKey=cat==='fx'?(ui.fxSlot||'fx'):cat,eq=cosEq(eqKey);
  const list=all.filter(x=>x.cat===cat).map(it=>Object.assign({r:it.cat==='accent'?(it.req.lv?rarOf(it.req):0):rarOf(it.req),pc:it.ok?100:reqPct(it.req,S)},it));
  const tile=it=>{const R=RAR[it.r],on=eq===it.id;
    return'<button class="cos r'+it.r+(it.ok?'':' lk')+(on?' on':'')+(pv&&pv.cat===it.cat&&pv.id===it.id?' pv':'')+'" style="--rc:'+R[1]+'" data-act="cos-set" data-c="'+it.cat+'" data-v="'+it.id+'" aria-pressed="'+on+'" title="'+R[0]+'" aria-label="'+esc(tl(it.name))+', '+R[0]+(it.ok?'':(LANG==='en'?', locked: ':', gesperrt: ')+esc(tl(reqTxt(it.req))))+'">'+
      '<span class="rdot" aria-hidden="true"></span>'+(on?'<span class="oncheck" aria-hidden="true">✓</span>':'')+'<span class="cpw">'+cosPreview(it)+(it.ok?'':LOCK)+'</span><b>'+esc(it.name)+'</b>'+
      (it.ok?'':'<small><span>'+esc(reqTxt(it.req))+'</span></small><span class="track"><i style="width:'+it.pc+'%"></i></span>')+'</button>'};
  const own=list.filter(x=>x.ok).sort((a,b)=>a.r-b.r),lk=list.filter(x=>!x.ok).sort((a,b)=>(b.pc-a.pc)||(a.r-b.r)),soon=lk.slice(0,3),rest=lk.slice(3);
  return h+'<div class="cos-h">Deine Teile <small>'+own.length+'</small></div><div class="cosgrid">'+own.map(tile).join('')+'</div>'+
    (soon.length?'<div class="cos-h">Als Nächstes <small>am nächsten dran</small></div><div class="cosgrid">'+soon.map(tile).join('')+'</div>':'')+
    (rest.length?'<details class="coslk"'+(ui.cosMore?' open':'')+'><summary>Weitere '+rest.length+' gesperrte Teile</summary><div class="cosgrid">'+rest.map(tile).join('')+'</div></details>':'')+
    '<div class="rarleg">'+RAR.map(r=>'<span><i style="background:'+r[1]+'"></i>'+r[0]+'</span>').join('')+'</div>'+
    '<p class="small muted" style="margin:0">Gesperrte Teile antippen zeigt eine Vorschau. Saison-Teile gibt es nur in ihrem Monat.</p></div>';
}
function rankCard(){
  const x=xpInfo(),r=x.rank,nx=r.next;
  return'<div class="card rankc">'+emblem(x.lv,54)+'<div class="grow"><small class="muted">Rang</small><b style="color:'+r.c+'">'+r.name+'</b><small>'+(nx?'Nächster Rang '+RANKS[r.i+1][0]+' ab Level '+nx:'Höchster Rang erreicht')+'</small></div></div>'+
    '<details class="card rladder"><summary><b>Alle Ränge und Titel</b></summary><div class="rl">'+RANKS.map((k,i)=>'<div class="rl-r'+(i===r.i?' cur':'')+(x.lv>=RANK_LV[i]?'':' lk')+'"><b style="color:'+k[1]+'">'+k[0]+'</b><small>ab Level '+RANK_LV[i]+'</small><span>'+LEVELS.filter(l=>l[0]>=RANK_LV[i]&&(i===RANKS.length-1?l[0]<=50:l[0]<RANK_LV[i+1])).map(l=>esc(tl(l[1]))).join(' · ')+'</span></div>').join('')+'</div><p class="small muted" style="margin:6px 0 0">Mit 3 Trainings pro Woche: Silber nach gut einem Monat, Gold nach etwa 4 Monaten, Diamant nach rund 1,5 Jahren.</p></details>';
}
function questSection(){
  const x=xpInfo(),qs=x.quests.cur,wk=weekStart(today()),left=Math.round((parseDay(addDays(wk,7))-parseDay(today()))/864e5),all=qs.every(q=>q.done);
  return'<section><div class="sec-h"><h3>Wochen-Quests</h3><small>noch '+left+(left===1?' Tag':' Tage')+'</small></div><div class="card quests">'+qs.map(q=>{
    const pct=clamp(q.cur/q.max*100,0,100),cv=q.u==='t'?fmt(q.cur/1000,1)+' / '+fmt(q.max/1000,1)+' t':Math.min(q.cur,q.max)+' / '+q.max;
    return'<div class="quest'+(q.done?' done':'')+'"><span class="qchk" aria-hidden="true">'+(q.done?'✓':'')+'</span><div class="grow"><b>'+esc(q.t)+'</b><div class="track"><i style="width:'+pct+'%"></i></div><small>'+cv+'</small></div><span class="qxp">+'+q.xp+'</span></div>';
  }).join('')+'<div class="quest bonus'+(all?' done':'')+'"><span class="qchk" aria-hidden="true">'+(all?'✓':'★')+'</span><div class="grow"><b>Alle drei geschafft</b><small>Wochenbonus</small></div><span class="qxp">+'+QBONUS+'</span></div></div>'+
    '<p class="small muted" style="margin:0">Jeden Montag gibt es neue Quests. '+x.quests.done+' Quests bisher geschafft.</p></section>';
}
function xpBreakdown(){
  const p=xpInfo().parts,L=[['train','Trainings'],['quest','Frühere Quests'],['goal','Ziel-Meilensteine'],['badge','Abzeichen'],['streak','Wochenserie'],['daily','Tages-Streak'],['dq','Tages- und Wochenziele'],['str','Kraft-Meilensteine'],['ach','Erfolge'],['open','Tagesbonus'],['food','Ernährung'],['rec','Erholung'],['sport','Frühere Bereiche: Volleyball'],['task','Frühere Bereiche: Aufgaben']];
  return'<details class="card xpb"><summary><b>Woher kommen meine Punkte?</b></summary>'+L.filter(l=>p[l[0]]>0).map(l=>'<div class="meal"><div class="grow">'+l[1]+'</div><div class="r"><b>'+fmt(p[l[0]])+'</b></div></div>').join('')+
    '<p class="small muted" style="margin:6px 0 0">Training 50 + 4 je Satz + Volumen, Rekord 25, Tagesziel 10 bis 20 (Training 20, Protein 15, Wasser 10, Supplements 10), Wochenziel 60, Saisonziel-Meilenstein 40 (Ziel 100), Abzeichen 15, Wochenserie 20, Streak-Tag 5 (Meilensteine 20 bis 1000), Kraft-Meilenstein 40, Erfolg 20 bis 200, Tagesbonus 5 bis 50, Essen 3 am Tag, Check-in 2.</p></details>';
}

/* Effekte */
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function buzz(p){try{if(SET().vib!==false&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function fxLayer(){let l=document.getElementById('fx');if(!l){l=document.createElement('div');l.id='fx';l.setAttribute('aria-hidden','true');document.body.appendChild(l)}return l}
const FXC=()=>{const c=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#B7A1F7';return[c,'#F2C94C','#FF7A8C','#5EE0D8','#8DB4FF','#6FD6A3']};
function fxPiece(kind,cols){
  const s=document.createElement('i');
  if(kind==='stars'){s.textContent='★';s.style.color=cols[Math.random()*cols.length|0];s.className='fxg'}
  else if(kind==='hearts'){s.textContent='❤';s.style.color=['#FF5D73','#EC6FA2','#FF8FA3'][Math.random()*3|0];s.className='fxg'}
  else if(kind==='fire'){s.textContent='🔥';s.className='fxg'}
  else if(kind==='gold'){s.className='fxd';s.style.background=['#F2C94C','#E0B341','#FFE08A'][Math.random()*3|0]}
  else if(kind==='lightning'){s.textContent='⚡';s.className='fxg'}
  else if(kind==='pizza'||kind==='sakura'||kind==='muscle'||kind==='money'||kind==='cosmic'){const E={pizza:['🍕','🍔','🍟'],sakura:['🌸','💮'],muscle:['💪','🏋️'],money:['💸','💰','🪙'],cosmic:['🪐','🌙','⭐','☄️']}[kind];s.textContent=E[Math.random()*E.length|0];s.className='fxg'}
  else if(kind==='snow'){s.textContent='❄';s.style.color='#dff3ff';s.className='fxg'}
  else if(kind==='diamonds'){s.textContent='◆';s.style.color=['#8FE3FF','#fff','#b9c6ff'][Math.random()*3|0];s.className='fxg';s.style.textShadow='0 0 6px #8FE3FF'}
  else if(kind==='bubbles'){s.className='fxb';s.style.borderColor=cols[Math.random()*cols.length|0]}
  else if(kind==='fireworks'){s.className='fxd';s.style.background=cols[Math.random()*cols.length|0];s.style.boxShadow='0 0 8px currentColor'}
  else{s.className='fxc';s.style.background=cols[Math.random()*cols.length|0]}
  return s;
}
function fxFlash(){if(RM())return;const f=document.createElement('div');f.className='fxflash';fxLayer().appendChild(f);setTimeout(()=>f.remove(),700)}
function fxBurst(x,y,n,kind){
  if(RM())return;kind=kind||cosEq('fx');const L=fxLayer(),cols=FXC();
  for(let i=0;i<n;i++){
    const s=fxPiece(kind,cols),a=Math.random()*Math.PI*2,v=30+Math.random()*60,dx=Math.cos(a)*v,dy=Math.sin(a)*v-20;
    s.style.left=x+'px';s.style.top=y+'px';L.appendChild(s);
    const an=s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+(dy+40)+'px)) rotate('+(Math.random()*540-270)+'deg) scale(.4)',opacity:0}],{duration:650+Math.random()*300,easing:'cubic-bezier(.2,.7,.4,1)'});
    an.onfinish=()=>s.remove();
  }
}
function fxRain(n,kind){
  if(RM())return;kind=kind||cosEq('fx');const L=fxLayer(),cols=FXC(),W=innerWidth,H=innerHeight;
  if(kind==='fireworks'){[0,350,700].forEach((d,k)=>setTimeout(()=>fxBurst(W*(.25+.25*k),H*(.25+.1*(k%2)),26,'fireworks'),d));return}
  for(let i=0;i<(n||70);i++){
    const s=fxPiece(kind,cols),x=Math.random()*W,dl=Math.random()*500,dur=1600+Math.random()*1300,sw=(Math.random()-.5)*160;
    s.style.left=x+'px';s.style.top='-20px';L.appendChild(s);
    const an=s.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+sw+'px,'+(H+60)+'px) rotate('+(Math.random()*900-450)+'deg)',opacity:.9}],{duration:dur,delay:dl,easing:'cubic-bezier(.3,.4,.6,1)',fill:'backwards'});
    an.onfinish=()=>s.remove();
  }
}
function setDoneFx(ck){
  buzz(15);if(!ck)return;const r=ck.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,12);
}
/* Rekord während des Trainings erkennen */
function livePr(ei,si){
  const A=state.active,e=A.exercises[ei],s=e.sets[si];if(!e||!s||s.t==='w')return null;
  const uni=!!exById(e.exId).uni,reps=uni?Math.min(Math.round(num(s.reps)),Math.round(num(s.repsR))||Math.round(num(s.reps))):Math.round(num(s.reps));
  const day=ymd(A.start),v=e1(effKg(e.exId,num(s.kg),day),reps);if(!(v>0))return null;
  const ses=sessionsFor(e.exId).filter(x=>x.t<A.start);if(!ses.length)return null;
  const prev=Math.max(...ses.map(x=>x.e1)),k=A.start+':'+e.exId;ui.livePr=ui.livePr||{};
  if(v>(ui.livePr[k]||prev)+0.01){ui.livePr[k]=v;return{name:exById(e.exId).name,kg:num(s.kg),reps:reps,v:v,gain:v-prev,bw:isBW(e.exId)}}
  return null;
}
function prBanner(p){
  const L=fxLayer(),b=document.createElement('div');b.className='prban';b.setAttribute('role','status');
  b.innerHTML='<span class="prb-i">🏆</span><div><small>Neuer Rekord</small><b>'+esc(p.name)+'</b><span>'+(p.bw?'+':'')+fmt(p.kg,2)+' kg × '+p.reps+' · ≈ '+fmt(p.v,1)+' kg 1RM (+'+fmt(p.gain,1)+')</span></div>';
  b.classList.add('pk-'+cosEq('fxpr'));L.appendChild(b);buzz([40,60,40,60,140]);fxFlash();fxRain(60,cosEq('fxpr'));
  setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),450)},3400);
}
/* Level-Aufstieg, neue Abzeichen, Meilensteine und Freischaltungen */
const SEEN_LS='gt.seen';
function seenGet(){try{return JSON.parse(localStorage.getItem(SEEN_LS)||'null')}catch(e){return null}}
function seenNow(){const x=xpInfo();return{pr:x.prestige,sd:STREAK_MS.filter(m=>x.dstreak.best>=m[0]).map(m=>m[0]),sm:x.sm.ids,lv:x.lv,cos:cosAll().filter(c=>c.ok).map(c=>c.cat+':'+c.id),bd:x.badges.filter(b=>b.ok).map(b=>b.name),ac:achInfo().ids,ms:x.ms.ids,sr:srNow()}}
/* Ränge pro Übung für den Vergleich vorher/nachher: {Übung:[Rang,1RM]} */
function srNow(){const o={};stdRows().forEach(r=>{o[r.name]=[r.lv,r1(r.e)]});return o}
var celT=0;
function celebrateSoon(ms){clearTimeout(celT);celT=setTimeout(celebrate,ms==null?900:ms)}
function celebrate(){
  if(!state||document.getElementById('lvup')||document.getElementById('rkup')||document.getElementById('wrap')||document.getElementById('prparty'))return;
  const prev=seenGet(),now=seenNow();localStorage.setItem(SEEN_LS,JSON.stringify(now));
  if(!prev)return;
  /* Rang-Aufstieg in einer Übung: erst die Karte(n) aufdecken, danach der Rest */
  const lw=state.workouts[state.workouts.length-1];
  if(prev.sr&&!(lw&&(lw.imp||lw.demo))){const inLw=n=>lw&&lw.exercises.some(e=>{const x=exById(e.exId);return x&&x.name===n}),ups=Object.keys(now.sr).filter(n=>{const a=prev.sr[n],b=now.sr[n];if(!a&&!inLw(n))return false;return b[1]>(a?a[1]:0)&&b[0]>(a?a[0]:-1)}).map(n=>({name:n,lv:now.sr[n][0],from:prev.sr[n]?prev.sr[n][0]:-1}));
    if(ups.length){const p2=Object.assign({},prev,{sr:now.sr});localStorage.setItem(SEEN_LS,JSON.stringify(p2));rankReveal(ups,()=>{localStorage.setItem(SEEN_LS,JSON.stringify(p2));celebrate()});return}}
  if(prev.pr!==now.pr){prev.lv=now.lv}
  const ns=(now.sd||[]).filter(v=>!(prev.sd||[]).includes(v)),nsm=prev.sm?(now.sm||[]).filter(v=>!prev.sm.includes(v)):[];
  const nc=now.cos.filter(c=>!prev.cos.includes(c)),nb=now.bd.filter(b=>!prev.bd.includes(b)),nm=now.ms.filter(m=>!(prev.ms||[]).includes(m)),na=prev.ac?(now.ac||[]).filter(a=>!prev.ac.includes(a)):[],up=now.lv>prev.lv;
  if(!up&&!nc.length&&!nb.length&&!nm.length&&!ns.length&&!nsm.length&&!na.length)return;
  const all=cosAll(),items=[];
  nc.forEach(k=>{const it=all.find(c=>c.cat+':'+c.id===k);if(it)items.push(['🎁',COSCAT.find(c=>c[0]===it.cat)[1]+': '+it.name])});
  ns.forEach(v=>items.push(['🔥',v+' Tage Streak!']));
  nsm.forEach(k=>{const i=k.lastIndexOf(':'),m=STRMS.find(x=>x[0]===k.slice(0,i));if(m)items.push(['💪',m[2]+': '+k.slice(i+1)+(m[3]==='kg'?' kg':' Wdh.')])});
  na.forEach(k=>{const q=k.split(':'),a=ACH.find(x=>x[0]===q[0]);if(a)items.push(['🏅','Erfolg '+TIERS[+q[1]][0]+': '+a[1]])});
  nb.forEach(b=>items.push(['🏅','Abzeichen: '+b]));
  nm.forEach(m=>{const i=m.lastIndexOf(':'),t=state.targets.find(x=>x.id===m.slice(0,i));if(t){const p=+m.slice(i+1);items.push(['🚩',exById(t.exId).name+': '+(p===1?'Ziel erreicht!':'Meilenstein '+Math.round(p*100)+' %')])}});
  const x=xpInfo(),r0=rankOf(prev.lv),r=x.rank,newRank=up&&r.i>r0.i;
  const o=document.createElement('div');o.id='lvup';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="lvu">'+(up?'<div class="lvu-e">'+emblem(x.lv,120)+'</div><small>'+(newRank?'Neuer Rang':'Level-Aufstieg')+'</small><b class="lvu-n">Level <span id="lvuN">'+prev.lv+'</span></b><span class="lvu-t" style="color:'+r.c+'">'+esc(newRank?r.name:levelTitle(x.lv))+'</span>':'<div class="lvu-e big">'+(nm.length?'🚩':nb.length?'🏅':'🎁')+'</div><b class="lvu-n sm">'+(nm.length?'Meilenstein geschafft':nb.length?'Abzeichen freigeschaltet':'Neu freigeschaltet')+'</b>')+
    (items.length?'<div class="lvu-l">'+items.slice(0,6).map((it,i)=>'<div style="animation-delay:'+(0.5+i*0.12)+'s"><span>'+it[0]+'</span>'+esc(it[1])+'</div>').join('')+'</div>':'')+
    '<div class="row">'+(nc.length?'<button class="btn grow" data-act="lvup-locker">Zum Spind</button>':'')+'<button class="btn primary grow" data-act="lvup-close">Weiter</button></div></div>';
  document.body.appendChild(o);buzz(up?[60,80,60,80,200]:[40,60,100]);setTimeout(()=>sfx(up?'level':nm.length?'goal':'pr'),200);
  setTimeout(()=>{fxFlash();fxRain(up?90:50,cosEq('fxlv'))},150);
  if(up){const el=o.querySelector('#lvuN');let k=prev.lv;const step=()=>{k++;el.textContent=k;if(k<x.lv)setTimeout(step,Math.max(60,500/(x.lv-prev.lv)))};if(RM())el.textContent=x.lv;else setTimeout(step,450)}
}
/* 2.21 PR-Party: der Hamster feiert neue Rekorde im Vollbild */
function prParty(prs){
  if(!prs||!prs.length||document.getElementById('prparty'))return;
  const o=document.createElement('div');o.id='prparty';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Neuer Rekord');
  const top=prs.slice().sort((a,b)=>b.e-a.e);
  o.innerHTML='<div class="prp"><div class="prp-h">'+(hamOn()?hamSvg(hamStage(xpInfo().lv),'happy','prp-ham',hamOpts()):'<span class="prp-cup">🏆</span>')+'</div>'+
    '<small>'+(prs.length>1?prs.length+' neue Rekorde':'Neuer Rekord')+'</small><b class="prp-t">'+esc(tl(top[0].name))+'</b><span class="prp-kg">'+(top[0].bw?'+':'')+fmt(top[0].kg,2)+' kg × '+top[0].reps+'</span>'+
    (top.length>1?'<div class="prp-l">'+top.slice(1,5).map((p,i)=>'<div style="animation-delay:'+(0.6+i*0.12)+'s">🏆 '+esc(tl(p.name))+' · '+(p.bw?'+':'')+fmt(p.kg,2)+' × '+p.reps+'</div>').join('')+'</div>':'')+
    '<p>'+esc(hamName())+' '+['flippt komplett aus!','macht einen Rückwärtssalto!','tanzt auf der Hantelbank!','will ein Autogramm!'][Math.floor(Math.random()*4)]+'</p><button class="btn primary" data-act="prp-close">Weiter</button></div>';
  document.body.appendChild(o);buzz([40,60,40,60,160]);sfx('pr');setTimeout(()=>{fxFlash();fxRain(70,cosEq('fxpr'))},150);
  const b=o.querySelector('button');if(b)setTimeout(()=>b.focus(),50);
}
/* Rang-Karte: verdeckt, beim Antippen (oder nach kurzer Zeit) dreht sie sich um */
function rankReveal(ups,done){
  let i=0;const o=document.createElement('div');o.id='rkup';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);
  const show=()=>{const u=ups[i],R=STDR[u.lv],row=stdRows().find(r=>r.name===u.name),st=hamStage(xpInfo().lv);
    o.classList.remove('open');o.style.setProperty('--sc',R[2]);
    o.innerHTML='<div class="rk-wrap"><small class="rk-k">'+(ups.length>1?(i+1)+' / '+ups.length+' · ':'')+'Neuer Rang</small>'+
      '<button class="rkc" data-act="rk-flip" aria-label="Karte aufdecken"><div class="rkc-in">'+
        '<div class="rkc-b"><span>?</span><b>UPCURVE</b></div>'+
        '<div class="rkc-f"><div class="rkc-sh"></div><small>'+esc(u.name)+'</small><b class="rkc-r">'+R[0]+'</b><span class="rkc-d">'+R[1]+'</span>'+
          '<div class="rkc-h">'+hamSvg(st,'cheer','big')+'</div>'+
          (row?'<small class="rkc-x">≈ '+fmt(row.e,1)+' kg 1RM · '+fmt(row.ratio,2)+' × Körpergewicht</small>':'')+
          (u.from>=0?'<small class="rkc-x">vorher '+STDR[u.from][0]+'</small>':'')+'</div>'+
      '</div></button>'+
      '<button class="btn primary rk-next" data-act="rk-next" hidden>'+(i<ups.length-1?'Nächste Karte':'Weiter')+'</button></div>';
    o._t=setTimeout(()=>rankFlip(),RM()?50:1400)};
  o._show=show;o._next=()=>{clearTimeout(o._t);i++;if(i<ups.length)show();else{o.remove();hamPeekPaint();if(done)setTimeout(done,250)}};
  show();
}
function rankFlip(){const o=document.getElementById('rkup');if(!o||o.classList.contains('open'))return;clearTimeout(o._t);
  o.classList.add('open');buzz([30,50,30,50,160]);setTimeout(()=>{sfx('level');fxFlash();fxRain(70,cosEq('fxlv'))},350);
  setTimeout(()=>{const b=o.querySelector('.rk-next');if(b){b.hidden=false;b.focus()}},700)}
/* Auswertung: Punkte hochzählen */
function animSummary(){
  const sh=document.querySelector('#sheet .sheet');if(!sh)return;
  const c=sh.querySelector('[data-count]');
  if(c){const to=+c.dataset.count;c.removeAttribute('data-count');if(RM()){c.textContent='+'+to}else{const t0=performance.now(),D=1100;const f=n=>{const p=Math.min(1,(n-t0)/D),e=1-Math.pow(1-p,3);c.textContent='+'+Math.round(to*e);if(p<1)requestAnimationFrame(f);else{c.classList.add('done')}};requestAnimationFrame(f)}}
  const b=sh.querySelector('[data-grow]');
  if(b){const to=b.dataset.grow;b.removeAttribute('data-grow');requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.width=to+'%'}))}
}

/* Saisonziele: Anzeige */
function goalCard(t){
  const G=goalInfo(t),ex=exById(t.exId),f=forecast(t);
  let st='';
  if(G.done)st='<span class="pill good">Erreicht</span>';
  else if(G.plan){
    if(G.plan.left<=0)st='<span class="pill warn">Frist vorbei</span>';
    else if(G.plan.diff>=-Math.max(0.5,t.kg*0.01))st='<span class="pill good">'+(G.plan.diff>t.kg*0.02?'Vor dem Plan':'Im Plan')+'</span>';
    else st='<span class="pill warn">'+fmt(-G.plan.diff,1)+' kg hinter Plan</span>';
  }
  let h='<div class="goal"><div class="h"><span><b>'+esc(ex.name)+'</b> · '+fmt(t.kg,1)+' kg'+(t.by?' bis '+shortDay(t.by):'')+'</span><span>'+st+' <button class="x" data-act="goal-open" data-id="'+esc(t.id)+'" aria-label="Ziel bearbeiten">✎</button></span></div>';
  h+='<div class="gtl"><div class="gl"><i style="width:'+G.pct+'%"></i></div>'+(G.plan&&!G.done?'<span class="gplan" style="left:'+G.plan.pct+'%" title="Plan"></span>':'')+
    G.ms.map(m=>'<span class="gms'+(m.ok?' ok':'')+'" style="left:'+(m.p*100)+'%"><i>'+(m.ok?'✓':(m.p===1?'🏁':''))+'</i><small>'+fmt(m.v,m.v<100?1:0)+'</small></span>').join('')+
    '<span class="gme" style="left:'+G.pct+'%" aria-hidden="true"></span></div>';
  h+='<div class="small muted">Jetzt '+fmt(G.cur,1)+' kg geschätztes 1RM'+(G.done?'':', noch '+fmt(t.kg-G.cur,1)+' kg')+'. Start '+fmt(G.s0,1)+' kg.</div>';
  if(G.plan&&!G.done&&G.plan.left>0&&G.plan.need!=null)h+='<div class="small">Nötig: +'+fmt(Math.max(0,G.plan.need),2)+' kg 1RM pro Woche, noch '+G.plan.left+' Tage.</div>';
  if(f)h+='<div class="small fc">'+esc(f.txt)+'</div>';
  const done=G.ms.filter(m=>m.ok&&m.day);if(done.length)h+='<div class="small muted">'+done.map(m=>Math.round(m.p*100)+' % am '+shortDay(m.day)).join(' · ')+'</div>';
  return h+'</div>';
}
/* 2.10 Ziel-Coach: der Hamster begleitet dich zu einem Saisonziel (z. B. 100 kg Bankdrücken).
   Tempo: gemessen (Trend der letzten 10 Wochen) oder realistisch geschätzt (Anfänger ~2 %/Woche, später ~0,7 %). */
function coachInfo(t){
  const G=goalInfo(t),ses=sessionsFor(t.exId).filter(x=>!x.w.demo||/demo=1/.test(location.search)),ex=exById(t.exId)||{name:'?'};
  const n=ses.length,cur=G.cur,left=Math.max(0,t.kg-cur);
  const real=Math.max(0.25,cur*(n<12?0.02:n<40?0.01:0.006));
  let trend=null;const from=Date.now()-70*864e5,rs=ses.filter(x=>x.t>=from);
  if(rs.length>=4){const xs=rs.map(x=>(x.t-from)/(7*864e5)),ys=rs.map(x=>x.e1),mx=xs.reduce((a,b)=>a+b,0)/xs.length,my=ys.reduce((a,b)=>a+b,0)/ys.length;
    let nu=0,de=0;xs.forEach((x,i)=>{nu+=(x-mx)*(ys[i]-my);de+=(x-mx)*(x-mx)});trend=de>0?nu/de:null}
  const rate=trend!=null&&trend>0.05?Math.min(trend,real*1.8):real,weeks=left/rate,eta=addDays(today(),Math.round(weeks*7));
  let verdict='ok',need=null;
  if(t.by&&!G.done){const wl=Math.max(0.1,(parseDay(t.by)-parseDay(today()))/(7*864e5));need=left/wl;verdict=need<=real*1.1?'ok':need<=real*1.8?'hart':'unreal'}
  /* Vorgabe fürs nächste Training: Wechsel aus Kraft, Volumen und schwer */
  const st=+ex.mstep||(cur<40?1:2.5),rd=v=>Math.max(st,Math.floor(v/st)*st),k=n%3;
  const P=[{n:'Kraft',sets:5,reps:5,p:0.8},{n:'Volumen',sets:4,reps:8,p:0.72},{n:'Schwer',sets:3,reps:3,p:0.88}][k];
  const base=cur>0?cur:0,kg=base?rd(base*P.p):0;
  return{G:G,ex:ex,cur:cur,left:left,rate:rate,trend:trend,real:real,weeks:weeks,eta:eta,verdict:verdict,need:need,pres:Object.assign({kg:kg},P),n:n};
}
function coachGoal(){return state.targets.find(t=>!goalInfo(t).done&&exById(t.exId))||null}
function coachSay(c,t){
  const nm=c.ex.name;
  if(c.G.done)return'Wir haben es geschafft! '+fmt(t.kg)+' kg '+nm+'! 🏆 Zeit für ein neues Ziel?';
  if(!c.cur)return'Mach zuerst ein Training mit '+nm+', dann rechne ich dir den Weg zu '+fmt(t.kg)+' kg aus.';
  const pct=Math.round(c.G.pct);
  if(c.verdict==='unreal')return'Ehrlich: '+fmt(t.kg)+' kg bis '+fmtDayY(t.by)+' ist zu schnell. Realistisch schaffen wir es um den '+fmtDayY(c.eta)+'. Soll ich das Datum anpassen?';
  if(c.verdict==='hart')return'Das wird sportlich! Wir brauchen +'+fmt(c.need,1)+' kg pro Woche. Kein Training auslassen. 😤';
  if(c.left<=c.cur*0.03)return'Nur noch '+fmt(c.left,1)+' kg! Beim nächsten schweren Tag versuchen wir es. 🔥';
  return pct>=50?'Schon '+pct+' % geschafft! Bei diesem Tempo sind wir um den '+fmtDayY(c.eta)+' da. 💪':'Noch '+fmt(c.left,1)+' kg bis '+fmt(t.kg)+'. Mit unserem Plan um den '+fmtDayY(c.eta)+'. Los geht’s!';
}
function coachCard(){
  const t=coachGoal();
  if(!t){if(state.workouts.filter(w=>!w.demo).length<2&&!/demo=1/.test(location.search))return'';
    return'<button class="card coachnew" data-act="goal-open"><span>🎯</span><span class="grow"><b>Ziel setzen mit <span data-notr>'+esc(hamName())+'</span></b><small>Zum Beispiel 100 kg Bankdrücken. Ich bin dein Coach auf dem Weg.</small></span><span class="muted">›</span></button>'}
  const c=coachInfo(t),P=c.pres;
  return'<section class="card coach"><div class="coach-h"><span class="coach-ham">'+hamSvg(hamStage(xpInfo().lv),c.verdict==='unreal'?'sad':'happy','',hamOpts())+'</span><div class="grow"><small>Ziel-Coach</small><b>'+esc(c.ex.name)+' '+fmt(t.kg)+' kg</b>'+
    '<div class="coach-bar"><i style="width:'+c.G.pct+'%"></i>'+[0.25,0.5,0.75].map(p=>'<em style="left:'+p*100+'%" class="'+(c.G.pct>=p*100?'ok':'')+'"></em>').join('')+'</div><small class="muted">'+fmt(c.cur,1)+' kg 1RM · noch '+fmt(c.left,1)+' kg'+(t.by?' · bis '+fmtDayY(t.by):'')+'</small></div>'+
    '<button class="ib" data-act="goal-open" data-id="'+esc(t.id)+'" aria-label="Ziel bearbeiten">✎</button></div>'+
    '<div class="hamb">'+esc(coachSay(c,t))+'</div>'+
    (c.cur&&!c.G.done?'<div class="coach-next"><span>Nächstes '+esc(c.ex.name)+'-Training</span><b>'+P.n+': '+P.sets+' × '+P.reps+' mit '+fmt(P.kg,1)+' kg</b></div>':'')+
    (c.verdict==='unreal'?'<button class="btn sm" data-act="coach-eta" data-id="'+esc(t.id)+'">Datum auf '+fmtDayY(c.eta)+' setzen</button>':'')+'</section>';
}
/* Im Training: Vorgabe an der Übung mit Ziel */
function coachStrip(a,e,i){
  const t=state.targets.find(x=>x.exId===e.exId&&!goalInfo(x).done);if(e.sets.some(x=>x.done))return'';
  if(!t){const st=e.deload?null:stuckList().find(x=>x.id===e.exId);return st?'<div class="coachs"><span>🐹 Steckt seit 3 Wochen fest · heute leichter: <b>3 × 8 mit '+fmt(deloadKg(st),1)+' kg</b></span><button class="btn sm" data-act="ah-deload" data-i="'+i+'">Übernehmen</button></div>':''}
  const c=coachInfo(t),P=c.pres;if(!P.kg)return'';
  return'<div class="coachs"><span>🐹 Ziel '+fmt(t.kg)+' kg · heute <b>'+P.n+': '+P.sets+' × '+P.reps+' mit '+fmt(P.kg,1)+' kg</b></span><button class="btn sm" data-act="coach-apply" data-i="'+i+'">Übernehmen</button></div>';
}
function coachAct(act,el){
  if(act==='coach-apply'){const A=state.active,i=+el.dataset.i,e=A&&A.exercises[i];if(!e)return true;const t=state.targets.find(x=>x.exId===e.exId);if(!t)return true;
    const P=coachInfo(t).pres,R=exRatio(exById(e.exId)),warm=e.sets.filter(x=>x.t==='w');
    e.sets=warm.concat(Array.from({length:P.sets},()=>({kg:P.kg,reps:P.reps,repsR:P.reps,done:false})));save();render();sfx('tick');hamTrSay&&hamTrSay(P.n+'-Tag! '+P.sets+' × '+P.reps+' mit '+fmt(P.kg,1)+' kg. Ich zähl mit! 💪','hop');return true}
  if(act==='coach-eta'){const t=state.targets.find(x=>x.id===el.dataset.id);if(t){t.by=coachInfo(t).eta;save();render();toast('Neues Zieldatum: '+fmtDayY(t.by))}return true}
  return false;
}
/* Live-Einschätzung im Ziel-Sheet */
function goalCoachPreview(d){
  const kg=num(d.kg);if(!d.exId)return'';
  const ses=sessionsFor(d.exId),cur=ses.length?Math.max(...ses.map(x=>x.e1)):0;
  const nowL=cur?'<p class="small muted" style="margin:0">Aktuell ≈ '+fmt(cur,1)+' kg 1RM.</p>':'';
  if(!(kg>0))return nowL;
  if(!cur)return'<div class="hamb">Mit '+esc(exById(d.exId).name)+' hast du noch kein Training. Ich rechne los, sobald es eins gibt.</div>';
  if(kg<=cur)return nowL+'<div class="hamb">Das hast du schon geschafft (≈ '+fmt(cur,1)+' kg). Nimm dir mehr vor! 😉</div>';
  const c=coachInfo({id:'x',exId:d.exId,kg:kg,s0:cur,created:today(),by:d.by||undefined});
  const line=c.verdict==='unreal'?'Ehrlich: Bis '+fmtDayY(d.by)+' wird das sehr knapp. Realistisch ist der '+fmtDayY(c.eta)+'.':c.verdict==='hart'?'Machbar, aber sportlich. Wir brauchen +'+fmt(c.need,1)+' kg pro Woche.':'Machbar! Realistisch um den '+fmtDayY(c.eta)+' ('+Math.ceil(c.weeks)+' Wochen).';
  return nowL+'<div class="gcp">'+hamSvg(hamStage(xpInfo().lv),c.verdict==='unreal'?'sad':'happy','',hamOpts())+'<div class="hamb">'+esc(line)+'</div></div>';
}
/* 2.10 Import aus anderen Apps: CSV (Strong, Hevy, Liftoff über liftoff-export-cli, eigene Tabellen) oder fitdown-Text.
   Erkennt Spalten selbst, rechnet lb in kg um und ordnet Übungen über deutsche und englische Namen zu. */
const LB=0.45359237;
function csvRows(t){
  t=t.replace(/^\uFEFF/,'');const first=t.split(/\r?\n/)[0]||'',cnt=c=>first.split(c).length;
  const sep=[',',';','\t'].sort((a,b)=>cnt(b)-cnt(a))[0],rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}
    else if(ch==='"')q=true;else if(ch===sep){row.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()))rows.push(row);row=[]}else f+=ch}
  row.push(f);if(row.some(x=>x.trim()))rows.push(row);return rows;
}
function impDate(v){
  v=(v||'').trim();if(!v)return null;let m;
  if((m=v.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/)))return{day:m[1]+'-'+m[2]+'-'+m[3],t:new Date(+m[1],m[2]-1,+m[3],m[4]?+m[4]:12,m[5]?+m[5]:0).getTime()};
  if((m=v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})(?:,?\s+(\d{1,2}):(\d{2}))?/))){const y=m[3].length===2?2000+ +m[3]:+m[3],d=new Date(y,m[2]-1,+m[1],m[4]?+m[4]:12,m[5]?+m[5]:0);return{day:ymd(d.getTime()),t:d.getTime()}}
  const x=Date.parse(v.replace(/,/g,''));if(isNaN(x))return null;return{day:ymd(x),t:x};
}
const IMP_COL={
  date:['started_at','start_time','date','datum','workout date','start','time','zeit'],
  wname:['workout name','workout_name','title','name of workout','training','routine_name','workout','name'],
  ex:['exercise name','exercise_name','exercise_title','exercise','übung','uebung','lift','exercise title'],
  kg:['weight_kg','weight (kg)','gewicht','gewicht (kg)','kg'],
  lb:['weight_lbs','weight (lbs)','weight (lb)','lbs','lb'],
  w:['weight','input_one','load'],
  reps:['reps','input_two','wiederholungen','wdh','repetitions'],
  type:['set_type','set type','set order','set_order','satztyp'],
  etype:['exercise_types'],
  unit:['weight unit','weight_unit','unit','einheit'],
  sec:['seconds','duration_seconds','sekunden'],
  bw:['bodyweight','body weight','körpergewicht']
};
function impParse(text){
  text=(text||'').trim();if(!text)return null;
  const l0=text.split(/\r?\n/)[0],rows=!/^workout\s+\S/i.test(l0)&&/[,;\t]/.test(l0)?csvRows(text):[];
  if(rows.length>1){
    const H=rows[0].map(h=>h.trim().toLowerCase()),col=k=>{for(const n of IMP_COL[k]){const i=H.indexOf(n);if(i>=0)return i}return -1};
    const C={};Object.keys(IMP_COL).forEach(k=>C[k]=col(k));
    const lift=H.includes('input_one'),src=lift?'Liftoff':H.includes('exercise_title')?'Hevy':H.includes('set order')?'Strong':'CSV';
    if(C.ex<0&&C.date>=0&&(C.w>=0||C.kg>=0||C.lb>=0||C.bw>=0)){ /* Körpergewicht-Liste */
      const wi=[C.kg,C.lb,C.w,C.bw].find(i=>i>=0),lo=H.length===2&&H[0]==='date'&&H[1]==='weight',lb=lift||lo||C.lb>=0,out=[];
      rows.slice(1).forEach(r=>{const d=impDate(r[C.date]),v=num(r[wi]);if(d&&v>0)out.push({day:d.day,v:v})});
      return{kind:'bw',src:lo?'Liftoff':src,bw:out,lb:lb};
    }
    if(C.ex<0||C.date<0||C.reps<0)return{err:'Ich finde keine Spalten für Datum, Übung und Wiederholungen.'};
    const wi=C.kg>=0?C.kg:C.lb>=0?C.lb:C.w,lb=lift||C.lb>=0||(C.kg<0&&C.unit>=0&&/lb/i.test((rows[1]||[])[C.unit]||'')),G=new Map();
    rows.slice(1).forEach(r=>{
      const d=impDate(r[C.date]),ex=(r[C.ex]||'').trim();if(!d||!ex)return;
      const et=C.etype>=0?(r[C.etype]||'').trim().toUpperCase():'';if(et&&!['WR','BR','WB','AB',''].includes(et))return;
      const reps=Math.round(num(r[C.reps]));if(!(reps>0))return;
      let w=wi>=0?num(r[wi]):0;if(et==='AB')w=0;
      const ty=C.type>=0?(r[C.type]||'').trim().toLowerCase():'',t=/^w|warm/.test(ty)?'w':/drop|^d$/.test(ty)?'d':/fail|^f$/.test(ty)?'f':'';
      const nm=C.wname>=0&&C.wname!==C.ex?(r[C.wname]||'').trim():'',key=r[C.date].trim()+'|'+nm;
      if(!G.has(key))G.set(key,{day:d.day,t:d.t,name:nm||'Training',ex:new Map()});
      const g=G.get(key);if(!g.ex.has(ex))g.ex.set(ex,[]);g.ex.get(ex).push(Object.assign({w:w,reps:reps},t?{t:t}:{}));
    });
    return impFinish([...G.values()],src,lb);
  }
  /* fitdown: "Workout January 30, 2025", Übungsname, Zeilen wie 12@110, 2x6@125, 3@-100, 10@+0 */
  const L=text.split(/\r?\n/),W=[];let cur=null,ex=null;
  L.forEach(l=>{l=l.trim();if(!l)return;let m;
    if((m=l.match(/^workout\s+(.+)$/i))){const d=impDate(m[1]);if(d){cur={day:d.day,t:d.t,name:'Training',ex:new Map()};W.push(cur);ex=null;return}}
    if((m=l.match(/^(?:(\d+)\s*x\s*)?(\d+)\s*@\s*([+-]?\d+(?:[.,]\d+)?)\s*(.*)$/i))){if(!cur||!ex)return;
      const n=+(m[1]||1),reps=+m[2],w=Math.max(0,num(m[3])),note=m[4].toLowerCase(),t=/warm/.test(note)?'w':/drop/.test(note)?'d':/fail/.test(note)?'f':'';
      for(let i=0;i<n;i++)cur.ex.get(ex).push(Object.assign({w:w,reps:reps},t?{t:t}:{}));return}
    if(/^[\d.:]+\s*(mi|km)?\b|^\d+:\d+/.test(l)){return}
    if(cur){ex=l;if(!cur.ex.has(ex))cur.ex.set(ex,[])}
  });
  W.forEach(w=>w.ex.forEach((v,k)=>{if(!v.length)w.ex.delete(k)}));
  if(!W.length)return{err:'Das sieht weder nach einer CSV-Tabelle noch nach fitdown-Text aus.'};
  return impFinish(W.filter(w=>w.ex.size),'Liftoff (Text)',true);
}
function impFinish(W,src,lb){
  W.sort((a,b)=>a.t-b.t);const names=new Map();
  W.forEach(w=>w.ex.forEach((v,k)=>names.set(k,(names.get(k)||0)+v.length)));
  const map={};names.forEach((n,k)=>{const e=impMatch(k);map[k]=e?e.id:''});
  if(!W.length)return{err:'Keine Sätze mit Wiederholungen gefunden.'};
  return{kind:'wk',src:src,w:W,lb:lb,names:[...names.entries()].sort((a,b)=>b[1]-a[1]),map:map};
}
function impNorm(s){return(s||'').toLowerCase().replace(/[()\[\],._-]/g,' ').replace(/\bbarbell\b|\blanghantel\b/g,'').replace(/\s+/g,' ').trim()}
function impMatch(name){
  const EN=window.GT_EN||{},cand=[name];let m=name.match(/^(.*)\(([^)]+)\)\s*$/);
  if(m){const base=m[1].trim(),eq=m[2].trim();cand.push(eq+' '+base,base)}
  const keys=cand.map(impNorm).filter(Boolean);
  for(const k of keys){const e=state.exercises.find(x=>impNorm(x.name)===k||impNorm(EN[x.name])===k);if(e)return e}
  /* Wort-Vergleich: "Triceps Pushdown" -> "Cable triceps pushdown", Geräte dürfen sich nicht widersprechen */
  const EQW=['dumbbell','cable','machine','smith','rope','kettlebell','ez','band'],tok=x=>impNorm(x).split(' ').filter(Boolean).map(w=>w.replace(/(?<=..)s$/,'').replace(/^tricep$/,'tricep'));
  let best=null,bs=0;const A=tok(keys[keys.length>1?1:0]||name);
  state.exercises.forEach(x=>{[EN[x.name],x.name].forEach(nm=>{if(!nm)return;const B=tok(nm),ea=A.filter(w=>EQW.includes(w)),eb=B.filter(w=>EQW.includes(w));
    if(ea.length&&eb.length&&!ea.some(w=>eb.includes(w)))return;if(!ea.length&&eb.some(w=>['dumbbell','smith','kettlebell','ez','band'].includes(w)))return;
    const inter=A.filter(w=>B.includes(w)).length,sc=2*inter/(A.length+B.length);if(sc>bs){bs=sc;best=x}})});
  return bs>0.7?best:null;
}
function impMuscle(n){
  const t=n.toLowerCase(),has=a=>a.some(x=>t.includes(x));
  if(has(['bench','chest','fly','brust','push up','push-up','dip']))return'Brust';
  if(has(['row','pull','lat','rudern','deadlift','kreuzheben','chin']))return'Rücken';
  if(has(['shoulder','overhead','lateral','military','schulter','seitheben','face pull']))return'Schultern';
  if(has(['curl','bizeps','biceps']))return t.includes('leg curl')||t.includes('beinbeuger')?'Beinbeuger':'Bizeps';
  if(has(['tricep','trizeps','skull','pushdown']))return'Trizeps';
  if(has(['squat','leg press','lunge','kniebeuge','beinpresse','extension','ausfall']))return'Quadrizeps';
  if(has(['hip thrust','glute','gesäß']))return'Gesäß';
  if(has(['calf','wade']))return'Waden';
  if(has(['crunch','plank','ab ','abs','bauch','sit-up','sit up']))return'Bauch';
  return'Brust';
}
function impSheet(d){
  const P=d.res;
  let h=hdr('Aus anderer App importieren')+
    '<p class="small muted" style="margin:0">Lies Trainings aus Strong, Hevy, Liftoff oder einer eigenen Tabelle ein. Datei wählen oder Text einfügen.</p>'+
    '<details class="card impinfo"><summary><b>So kommst du an deine Liftoff-Daten</b></summary><div class="small muted stack" style="margin-top:8px">'+
    '<span>Liftoff hat keinen Export-Knopf. Zwei Wege:</span><span>1. Den Liftoff-Support um einen CSV-Export deiner Trainings bitten.</span>'+
    '<span>2. Am Computer das inoffizielle Tool liftoff-export-cli nutzen. Es meldet sich mit deinem Liftoff-Konto an. Trainings:</span><code data-notr>liftoff-export workouts list --format csv</code><span>Körpergewicht:</span><code data-notr>liftoff-export bodyweights list --format csv</code>'+
    '<span>Liftoff speichert alles in Pfund. Das rechne ich automatisch um.</span></div></details>'+
    '<details class="card impinfo"><summary><b>Strong und Hevy</b></summary><div class="small muted stack" style="margin-top:8px"><span>Strong: Profil → Einstellungen → Daten exportieren.</span><span>Hevy: Profil → Einstellungen → Daten exportieren (CSV).</span></div></details>'+
    '<div class="row"><label class="btn grow" for="extfile" style="text-align:center">📄 Datei wählen</label><input type="file" id="extfile" accept=".csv,.txt,.tsv,text/csv,text/plain" hidden><button class="btn grow" data-act="imp-paste">📋 Text einfügen</button></div>';
  if(d.paste)h+='<textarea class="in" data-d="txt" rows="6" placeholder="CSV oder fitdown-Text hier einfügen" style="width:100%;text-align:left;font-family:monospace;font-size:12px">'+esc(d.txt||'')+'</textarea><button class="btn" data-act="imp-read">Einlesen</button>';
  if(!P)return h;
  if(P.err)return h+'<div class="card"><b>Das hat nicht geklappt</b><span class="small muted">'+esc(P.err)+'</span></div>';
  const lbS='<div class="seg sm" role="group" aria-label="Einheit">'+[[false,'kg'],[true,'Pfund (lb)']].map(m=>'<button data-act="imp-unit" data-v="'+(m[0]?1:0)+'" aria-pressed="'+(P.lb===m[0])+'">'+m[1]+'</button>').join('')+'</div>';
  if(P.kind==='bw'){
    const L=P.bw[P.bw.length-1];
    return h+'<div class="card stack"><b>'+P.bw.length+' Körpergewichte erkannt ('+esc(P.src)+')</b>'+(L?'<span class="small muted">'+fmtDayY(P.bw[0].day)+' bis '+fmtDayY(L.day)+', zuletzt '+fmt(r1(P.lb?L.v*LB:L.v),1)+' kg</span>':'')+'<span class="small">Gewichte in der Datei:</span>'+lbS+'<button class="btn primary" data-act="imp-go">Körpergewichte übernehmen</button></div>';
  }
  const W=P.w,sets=W.reduce((a,w)=>a+[...w.ex.values()].reduce((x,v)=>x+v.length,0),0),f=k=>P.lb?k*LB:k;
  const dup=W.filter(w=>impDup(w)).length;
  h+='<div class="card stack"><b>'+W.length+' Trainings mit '+sets+' Sätzen ('+esc(P.src)+')</b><span class="small muted">'+fmtDayY(W[0].day)+' bis '+fmtDayY(W[W.length-1].day)+(dup?' · '+dup+' schon vorhanden, die überspringe ich':'')+'</span>'+
    '<span class="small">Gewichte in der Datei:</span>'+lbS+
    '<span class="small muted">Beispiel: <span data-notr>'+esc(P.names[0][0])+'</span> '+(()=>{const s=W.find(w=>w.ex.has(P.names[0][0])).ex.get(P.names[0][0]).find(x=>x.w>0)||{w:0,reps:0};return s.reps+' × '+fmt(r1(f(s.w)),1)+' kg'})()+'</span></div>';
  const opts=[...state.exercises].sort((a,b)=>tl(a.name).localeCompare(tl(b.name),LANG));
  h+='<div class="label">Übungen zuordnen</div><div class="card stack impmap">'+P.names.map(([n,c],i)=>'<label class="field"><span><span data-notr>'+esc(n)+'</span> · '+c+' Sätze</span><select class="sel" data-imp="'+i+'"><option value="">➕ Neu anlegen</option>'+opts.map(e=>'<option value="'+esc(e.id)+'"'+(P.map[n]===e.id?' selected':'')+'>'+esc(e.name)+'</option>').join('')+'</select></label>').join('')+'</div>';
  return h+'<button class="btn primary block" data-act="imp-go">'+(W.length-dup)+' Trainings importieren</button><p class="small muted" style="margin:0">Importierte Trainings zählen für Verlauf, Rekorde, Ziele und Punkte. Du kannst sie im Verlauf einzeln löschen.</p>';
}
function fmtDayY(d){return shortDay(d)+d.slice(0,4)}
function impDup(w){return state.workouts.some(x=>x.start===w.t||(x.day===w.day&&x.imp&&x.name===w.name))}
async function impFile(f){
  if(!f)return;let t='';try{t=await f.text()}catch(e){toast('Datei lässt sich nicht lesen');return}
  if(!ui.sheet||ui.sheet.type!=='extimp')return;ui.sheet.draft.res=impParse(t);renderSheets();
}
function impAct(act,el){
  const d=ui.sheet&&ui.sheet.draft;
  if(act==='imp-open'){ui.sheet={type:'extimp',draft:{}};renderSheets();return true}
  if(!d)return false;
  if(act==='imp-paste'){d.paste=!d.paste;renderSheets();return true}
  if(act==='imp-read'){d.res=impParse(d.txt);renderSheets();return true}
  if(act==='imp-unit'){if(d.res)d.res.lb=el.dataset.v==='1';renderSheets();return true}
  if(act==='imp-go'){const P=d.res;if(!P)return true;
    if(P.kind==='bw'){state.bw=state.bw||[];let n=0;P.bw.forEach(x=>{if(!state.bw.some(y=>y.day===x.day)){state.bw.push({day:x.day,kg:Math.round((P.lb?x.v*LB:x.v)*10)/10});n++}});state.bw.sort((a,b)=>a.day<b.day?-1:1);save();ui.sheet=null;render();toast(n+' Körpergewichte übernommen');return true}
    const f=k=>P.lb?k*LB:k,ids={};let n=0,newEx=0;
    P.names.forEach(([nm])=>{let id=P.map[nm];if(!id||!exById(id)){const e=exByNameX(nm);if(e.isNew)newEx++;id=e.id}ids[nm]=id});
    P.w.forEach(w=>{if(impDup(w))return;
      const exs=[];w.ex.forEach((sets,nm)=>{const id=ids[nm],ex=exs.find(x=>x.exId===id);const ss=sets.map(s=>Object.assign({kg:Math.round(f(s.w)*4)/4,reps:s.reps},s.t?{t:s.t}:{}));if(ex)ex.sets.push(...ss);else exs.push({exId:id,sets:ss})});
      if(!exs.length)return;state.workouts.push({id:uid(),day:w.day,start:w.t,end:w.t+3600e3,name:w.name,exercises:exs,imp:P.src});n++});
    state.workouts.sort((a,b)=>a.start-b.start);XPC=null;DXC=null;save();ui.sheet=null;render();
    toast(n+' Trainings importiert'+(newEx?', '+newEx+' neue Übungen':''));sfx('done');return true}
  return false;
}
function exByNameX(n){
  const e=impMatch(n);if(e)return e;
  const nm=n.replace(/\s+/g,' ').trim(),old=state.exercises.find(x=>x.name.toLowerCase()===nm.toLowerCase());if(old)return old;
  const mu=impMuscle(nm),x={id:'x'+uid(),name:nm,muscle:mu,eq:guessEq(nm),sec:guessSec(nm,mu)};state.exercises.push(x);return Object.assign(Object.create(null),{id:x.id,isNew:true});
}
function goalSheet(d){
  const counts=exCounts(),ex=[...state.exercises].sort((a,b)=>(counts[b.id]||0)-(counts[a.id]||0)||tl(a.name).localeCompare(tl(b.name),LANG));
  const t=today(),y=+t.slice(0,4),sum=t<=y+'-06-21'?y+'-06-21':(y+1)+'-06-21',eoy=t<y+'-12-01'?y+'-12-31':(y+1)+'-12-31';
  const q=[['Sommer',sum],['Jahresende',eoy],['In 3 Monaten',addDays(t,91)],['In 6 Monaten',addDays(t,182)]];
  const cur=d.exId?(()=>{const s=sessionsFor(d.exId);return s.length?Math.max(...s.map(x=>x.e1)):0})():0;
  return hdr(d.id?'Ziel bearbeiten':'Neues Saisonziel')+'<label class="field"><span>Übung</span><select class="sel" data-d="exId"'+(d.id?' disabled':'')+'>'+ex.map(e=>'<option value="'+esc(e.id)+'"'+(e.id===d.exId?' selected':'')+'>'+esc(e.name)+'</option>').join('')+'</select></label>'+
    '<label class="field"><span>Zielgewicht (geschätztes 1RM in kg)</span><input class="in l" inputmode="decimal" data-d="kg" value="'+esc(d.kg)+'" placeholder="z. B. 100"></label>'+
'<div id="gcoach" class="stack">'+goalCoachPreview(d)+'</div>'+aiBox('goal','🤖 KI-Check: Ist das realistisch?','goal-ai')+
    '<label class="field"><span>Bis wann? (optional)</span><input class="in l" type="date" data-d="by" value="'+esc(d.by||'')+'"></label>'+
    '<div class="chips wrap">'+q.map(x=>'<button class="chip" data-act="goal-by" data-v="'+x[1]+'" aria-pressed="'+(d.by===x[1])+'">'+x[0]+'</button>').join('')+(d.by?'<button class="chip" data-act="goal-by" data-v="">Ohne Datum</button>':'')+'</div>'+
    '<p class="small muted" style="margin:0">Der Weg wird in vier Meilensteine geteilt (25, 50, 75 und 100 %). Jeder bringt Punkte. Mit Datum zeigt die App, ob du im Plan bist.</p>'+
    '<div class="row"><button class="btn primary grow" data-act="goal-save">Ziel speichern</button>'+(d.id?'<button class="btn danger" data-act="goal-del" data-id="'+esc(d.id)+'" data-confirm="1">Löschen</button>':'')+'</div>';
}

/* Teilen als Bild */
async function fontsReady(){try{await Promise.race([Promise.all([document.fonts.load('700 80px "Barlow Condensed"'),document.fonts.load('500 30px Inter')]),new Promise(r=>setTimeout(r,1500))])}catch(e){}}
const DF='"Barlow Condensed","Arial Narrow",sans-serif',BF='Inter,system-ui,sans-serif';
function cvAccent(){const c=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();return c||'#B7A1F7'}
function cvBase(W,H){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),ac=cvAccent();
  g.fillStyle='#0A0913';g.fillRect(0,0,W,H);
  let rg=g.createRadialGradient(W*.15,H*.05,0,W*.15,H*.05,W*.9);rg.addColorStop(0,ac+'66');rg.addColorStop(1,'transparent');g.fillStyle=rg;g.fillRect(0,0,W,H);
  rg=g.createRadialGradient(W,H*.75,0,W,H*.75,W*.8);rg.addColorStop(0,'#3FD0C933');rg.addColorStop(1,'transparent');g.fillStyle=rg;g.fillRect(0,0,W,H);
  g.globalAlpha=.06;g.strokeStyle='#fff';g.lineWidth=1;for(let x=0;x<W;x+=54){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=54){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.globalAlpha=1;
  return{cv:cv,g:g,ac:ac};
}
function cvText(g,t,x,y,font,col,al){g.font=font;g.fillStyle=col;g.textAlign=al||'left';g.fillText(tl(String(t)),x,y)}
function cvFit(g,t,max,font){g.font=font;t=tl(String(t));while(g.measureText(t).width>max&&t.length>3)t=t.slice(0,-2)+'…';return t}
function cvEmblem(g,x,y,s,lv){
  const r=rankOf(lv);g.save();g.translate(x,y);g.scale(s/40,s/40);
  const p=new Path2D('M20 2 35 8v11c0 9-6.5 15.5-15 19C11.5 34.5 5 28 5 19V8z');g.fillStyle=r.c+'33';g.fill(p);g.strokeStyle=r.c;g.lineWidth=2.4;g.stroke(p);
  g.fillStyle=r.c;g.fill(new Path2D('M20 9.5l2.7 5.6 6.1.7-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.7z'));g.restore();
}
async function yearImage(y){
  await fontsReady();
  const Y=yearData(y),R=Y.R,W=1080,H=1920,{cv,g,ac}=cvBase(W,H),x=xpInfo();
  cvText(g,'UPCURVE',80,130,'600 34px '+DF,'#ffffffaa');
  cvText(g,'MEIN TRAININGSJAHR',80,250,'700 92px '+DF,'#fff');
  g.font='700 300px '+DF;g.lineWidth=6;g.strokeStyle=ac;g.textAlign='left';g.strokeText(String(y),70,530);
  const st=[[Y.n,'Trainings'],[fmt(R.vol/1000,R.vol<1e5?1:0),'Tonnen bewegt'],[fmt(R.min/60,0),'Stunden'],[R.pr,'Rekorde']];
  st.forEach((s,i)=>{const cx=80+(i%2)*480,cy=640+Math.floor(i/2)*250;
    g.fillStyle='#ffffff10';g.beginPath();g.roundRect(cx,cy,440,210,28);g.fill();
    cvText(g,s[0],cx+36,cy+130,'700 120px '+DF,'#fff');cvText(g,s[1],cx+40,cy+178,'500 32px '+BF,ac)});
  /* Monate */
  const mo=[...Array(12)].map((_,i)=>state.workouts.filter(w=>w.day.slice(0,4)==y&&+w.day.slice(5,7)===i+1).length),mx=Math.max(1,...mo);
  cvText(g,'Trainings pro Monat',80,1200,'600 34px '+BF,'#ffffffcc');
  mo.forEach((v,i)=>{const bx=80+i*77,bh=Math.max(6,v/mx*220);g.fillStyle=v===mx?ac:'#ffffff40';g.beginPath();g.roundRect(bx,1460-bh,52,bh,10);g.fill();cvText(g,'JFMAMJJASOND'[i],bx+26,1505,'600 28px '+BF,'#ffffff99','center')});
  const hl=[Y.fav&&['Lieblingsübung',Y.fav],Y.bm&&['Stärkster Monat',Y.bm],['Längste Serie',Y.streak+' Wochen'],Y.top&&['Härtestes Training',fmt(wkVol(Y.top)/1000,1)+' t']].filter(Boolean).slice(0,3);
  hl.forEach((h,i)=>{const yy=1590+i*70;cvText(g,h[0],80,yy,'500 32px '+BF,'#ffffff99');g.font='600 36px '+BF;cvText(g,cvFit(g,h[1],560,'600 36px '+BF),1000,yy,'600 36px '+BF,'#fff','right')});
  cvEmblem(g,80,1785,90,x.lv);cvText(g,'Level '+x.lv+' · '+x.rank.name,190,1835,'700 54px '+DF,'#fff');cvText(g,myTitle(),190,1872,'500 28px '+BF,'#ffffff99');
  return cv.toDataURL('image/png');
}
async function workoutImage(w){
  await fontsReady();
  const W=1080,H=1350,{cv,g,ac}=cvBase(W,H),x=xpInfo(),row=x.table.find(r=>r.w===w),prs=row?row.pr:0;
  cvText(g,'UPCURVE · '+dayLabel(w.day).toUpperCase(),80,120,'600 32px '+DF,'#ffffffaa');
  g.font='700 110px '+DF;cvText(g,cvFit(g,(w.name||'Training').toUpperCase(),920,'700 110px '+DF),80,240,'700 110px '+DF,'#fff');
  const st=[[wkMin(w),'Minuten'],[wkSets(w),'Sätze'],[fmt(wkVol(w)/1000,1),'Tonnen']];
  st.forEach((s,i)=>{const cx=80+i*315;g.fillStyle='#ffffff10';g.beginPath();g.roundRect(cx,300,290,190,26);g.fill();cvText(g,s[0],cx+30,420,'700 104px '+DF,'#fff');cvText(g,s[1],cx+32,468,'500 30px '+BF,ac)});
  let yy=580;cvText(g,'Übungen',80,yy,'600 34px '+BF,'#ffffffcc');yy+=24;
  w.exercises.slice(0,7).forEach(e=>{const b=bestRaw(e.exId,work(e.sets),w.day);yy+=72;g.font='600 38px '+BF;cvText(g,cvFit(g,exById(e.exId).name,600,'600 38px '+BF),80,yy,'600 38px '+BF,'#fff');
    cvText(g,work(e.sets).length+(work(e.sets).length===1?' Satz · ':' Sätze · ')+(b?(isBW(e.exId)?'+':'')+fmt(b.kg,2)+' kg × '+repTxt(b):''),1000,yy,'500 34px '+BF,'#ffffffbb','right')});
  if(w.exercises.length>7)cvText(g,'+ '+(w.exercises.length-7)+' weitere',80,yy+60,'500 30px '+BF,'#ffffff88');
  if(prs){g.fillStyle=ac;g.beginPath();g.roundRect(80,1110,360,76,38);g.fill();cvText(g,'🏆 '+prs+(prs>1?' Rekorde':' Rekord'),260,1160,'700 40px '+BF,'#111','center')}
  cvEmblem(g,W-200,1080,110,x.lv);cvText(g,'Level '+x.lv,W-145,1240,'700 44px '+DF,'#fff','center');
  cvText(g,'+'+(row?row.pts:0)+' Punkte',80,1260,'700 54px '+DF,ac);
  return cv.toDataURL('image/png');
}
/* Wochenkarte im Story-Format (9:16) */
async function weekImage(){
  await fontsReady();
  const W=1080,H=1920,{cv,g,ac}=cvBase(W,H),x=xpInfo(),wk=weekStart(today()),ws=state.workouts.filter(w=>!w.demo&&w.day>=wk);
  const vol=ws.reduce((a,w)=>a+wkVol(w),0),sets=ws.reduce((a,w)=>a+wkSets(w),0),min=ws.reduce((a,w)=>a+wkMin(w),0),prs=x.table.filter(r=>r.w.day>=wk).reduce((a,r)=>a+(r.pr||0),0);
  cvText(g,'UPCURVE',80,170,'700 44px '+DF,'#ffffffcc');
  cvText(g,'MEINE WOCHE',80,330,'700 120px '+DF,'#fff');
  cvText(g,dayLabel(wk)+' – '+dayLabel(addDays(wk,6)),80,400,'500 38px '+BF,ac);
  const st=[[ws.length+'/'+(state.weeklyGoal||3),'Trainings'],[fmt(vol/1000,1),'Tonnen'],[sets,'Sätze'],[min,'Minuten']];
  st.forEach((v,i)=>{const cx=80+(i%2)*470,cy=480+Math.floor(i/2)*270;g.fillStyle='#ffffff10';g.beginPath();g.roundRect(cx,cy,450,240,30);g.fill();cvText(g,v[0],cx+36,cy+140,'700 110px '+DF,'#fff');cvText(g,v[1],cx+38,cy+200,'500 34px '+BF,ac)});
  let yy=1100;ws.slice(0,5).forEach(w=>{cvText(g,(w.name||'Training'),80,yy,'600 46px '+BF,'#fff');cvText(g,fmt(wkVol(w))+' kg',1000,yy,'500 40px '+BF,'#ffffffaa','right');yy+=74});
  if(!ws.length)cvText(g,'Diese Woche noch kein Training',80,yy,'500 44px '+BF,'#ffffff99');
  const ds=x.dstreak.cur;
  g.fillStyle='#ffffff10';g.beginPath();g.roundRect(80,1520,920,200,30);g.fill();
  cvText(g,'🔥 '+ds+(ds===1?' Tag':' Tage'),130,1640,'700 64px '+DF,'#fff');
  if(prs)cvText(g,'🏆 '+prs+(prs>1?' Rekorde':' Rekord'),560,1640,'700 56px '+DF,ac);
  cvEmblem(g,W-230,1780,90,x.lv);cvText(g,'Level '+x.lv,80,1830,'700 48px '+DF,'#fff');
  return cv.toDataURL('image/png');
}
async function shareImage(url,name){
  const C=CAP(),b64=url.split(',')[1];
  try{if(C&&C.Filesystem&&C.Share){const r=await C.Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});await C.Share.share({title:name,files:[r.uri],dialogTitle:'Bild teilen'});return'shared'}}
  catch(e){if(/cancel|dismiss/i.test(String(e&&e.message||e)))return'cancel'}
  try{const bl=await (await fetch(url)).blob(),f=new File([bl],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return'shared'}}catch(e){if(e&&e.name==='AbortError')return'cancel'}
  try{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();return'saved'}catch(e){return'fail'}
}
async function openShareImg(kind,arg){
  ui.sheet={type:'shareimg',draft:{kind:kind,name:kind==='year'?'jahresrueckblick-'+arg+'.png':kind==='week'?'woche-'+today()+'.png':'training-'+(arg.day||today())+'.png',url:''}};renderSheets();
  const d=ui.sheet.draft;
  try{d.url=kind==='year'?await yearImage(arg):kind==='week'?await weekImage():await workoutImage(arg)}catch(e){d.err=String(e&&e.message||e)}
  if(ui.sheet&&ui.sheet.draft===d)renderSheets();
}
function shareImgSheet(d){
  return hdr(d.kind==='year'?'Rückblick als Bild':'Training als Bild')+(d.url?'<img class="shimg" src="'+d.url+'" alt="Vorschau des Bildes">':d.err?'<p class="empty">Das Bild ließ sich nicht erzeugen: '+esc(d.err)+'</p>':'<p class="empty">Bild wird erstellt …</p>')+
    '<div class="row"><button class="btn primary grow" data-act="shareimg-go"'+(d.url?'':' disabled')+'>Teilen</button>'+(d.kind==='year'?'<button class="btn" data-act="year-text">Als Text</button>':'')+'</div>'+
    '<p class="small muted" style="margin:0">Hochformat für Instagram-Story und Status. Es werden keine persönlichen Daten außer den gezeigten Zahlen geteilt.</p>';
}

/* Übungs-Animationen: Strichfigur, zwei Posen */
const SEG={t:30,u:17,f:16,th:23,sh:23};
const dirv=a=>{const r=a*Math.PI/180;return[Math.sin(r),-Math.cos(r)]};
const addv=(p,a,l)=>{const d=dirv(a);return[p[0]+d[0]*l,p[1]+d[1]*l]};
function poseFK(P){
  let p,n,e,w,k,f;
  if(P.f){f=P.f;k=addv(f,P.sh,-SEG.sh);p=addv(k,P.th,-SEG.th);n=addv(p,P.t,SEG.t);e=addv(n,P.ua,SEG.u);w=addv(e,P.fa,SEG.f)}
  else if(P.w){w=P.w;e=addv(w,P.fa,-SEG.f);n=addv(e,P.ua,-SEG.u);p=addv(n,P.t,-SEG.t);k=addv(p,P.th,SEG.th);f=addv(k,P.sh,SEG.sh)}
  else{p=P.p;n=addv(p,P.t,SEG.t);e=addv(n,P.ua,SEG.u);w=addv(e,P.fa,SEG.f);k=addv(p,P.th,SEG.th);f=addv(k,P.sh,SEG.sh)}
  const k2=addv(p,P.th2!=null?P.th2:P.th,SEG.th),f2=addv(k2,P.sh2!=null?P.sh2:P.sh,SEG.sh);
  const e2=addv(n,P.ua2!=null?P.ua2:P.ua,SEG.u),w2=addv(e2,P.fa2!=null?P.fa2:P.fa,SEG.f);
  const h=addv(n,P.t+(P.hd||0),10);
  return{p:p,n:n,e:e,w:w,k:k,f:f,k2:k2,f2:f2,e2:e2,w2:w2,h:h};
}
const S_=(o,x)=>Object.assign({},o,x);
const ST={f:[60,108],t:0,ua:180,fa:180,th:180,sh:180};
const ANIM={
  squat:{load:'bar',A:S_(ST,{ua:205,fa:25}),B:S_(ST,{t:38,th:100,sh:215,ua:243,fa:63})},
  hinge:{load:'bar',A:S_(ST,{t:4}),B:S_(ST,{t:72,th:160,sh:192})},
  bench:{load:'bar',prop:'bench',A:{p:[56,77],t:-90,ua:0,fa:0,th:118,sh:180,hd:0},B:{p:[56,77],t:-90,ua:112,fa:0,th:118,sh:180}},
  pushup:{A:{w:[30,110],fa:180,ua:180,t:-64,th:116,sh:116},B:{w:[30,110],fa:200,ua:100,t:-76,th:106,sh:106}},
  press:{load:'bar',A:S_(ST,{ua:4,fa:0}),B:S_(ST,{ua:168,fa:10})},
  raise:{load:'db',A:S_(ST,{ua:182,fa:182}),B:S_(ST,{ua:95,fa:95})},
  fly:{load:'db',A:S_(ST,{t:8,ua:265,fa:250}),B:S_(ST,{t:8,ua:95,fa:80})},
  row:{load:'bar',A:S_(ST,{t:65,th:160,sh:195,ua:180,fa:180}),B:S_(ST,{t:65,th:160,sh:195,ua:245,fa:175})},
  cablerow:{prop:'seat',cable:[112,86],A:{p:[46,92],t:-12,ua:90,fa:90,th:84,sh:110},B:{p:[46,92],t:-12,ua:215,fa:70,th:84,sh:110}},
  pulldown:{prop:'seat',cable:[60,4],A:{p:[56,90],t:-4,ua:8,fa:0,th:92,sh:180},B:{p:[56,90],t:-10,ua:200,fa:20,th:92,sh:180}},
  pullup:{prop:'pullbar',A:{w:[60,14],fa:0,ua:0,t:0,th:180,sh:205},B:{w:[60,14],fa:8,ua:235,t:6,th:175,sh:210}},
  curl:{load:'db',A:S_(ST,{ua:178,fa:178}),B:S_(ST,{ua:172,fa:22})},
  pushdown:{cable:[78,6],A:S_(ST,{t:8,ua:176,fa:55}),B:S_(ST,{t:8,ua:176,fa:180})},
  ohtri:{load:'db',A:S_(ST,{ua:6,fa:0}),B:S_(ST,{ua:6,fa:205})},
  lunge:{load:'db',A:{f:[70,108],sh:180,th:172,t:0,ua:180,fa:180,th2:208,sh2:200},B:{f:[70,108],sh:186,th:110,t:4,ua:180,fa:180,th2:205,sh2:250}},
  legpress:{prop:'press',A:{p:[50,88],t:-52,ua:160,fa:110,th:58,sh:62},B:{p:[50,88],t:-52,ua:160,fa:110,th:22,sh:118}},
  legext:{prop:'seat',A:{p:[50,84],t:-6,ua:175,fa:175,th:90,sh:180},B:{p:[50,84],t:-6,ua:175,fa:175,th:90,sh:92}},
  legcurl:{prop:'bench',A:{p:[60,76],t:-90,ua:200,fa:180,th:90,sh:90,hd:20},B:{p:[60,76],t:-90,ua:200,fa:180,th:90,sh:10,hd:20}},
  calf:{A:S_(ST,{f:[60,108]}),B:S_(ST,{f:[60,101]})},
  thrust:{prop:'box',A:{f:[86,108],sh:168,th:62,t:-72,ua:120,fa:60},B:{f:[86,108],sh:168,th:96,t:-96,ua:110,fa:40}},
  crunch:{A:{p:[66,104],t:-90,ua:-20,fa:-160,th:55,sh:150},B:{p:[66,104],t:-48,ua:20,fa:-120,th:55,sh:150}},
  legraise:{prop:'pullbar',A:{w:[60,14],fa:0,ua:0,t:0,th:180,sh:180},B:{w:[60,14],fa:0,ua:0,t:-6,th:92,sh:100}},
  plank:{A:{w:[16,108],fa:270,ua:180,t:-74,th:104,sh:104},B:{w:[16,108],fa:270,ua:180,t:-77,th:101,sh:101}},
  dips:{prop:'dipbar',A:{w:[60,70],fa:180,ua:180,t:0,th:172,sh:215},B:{w:[60,70],fa:182,ua:118,t:16,th:168,sh:215}},
  hold:{load:'db',A:S_(ST,{}),B:S_(ST,{f:[60,106]})},
  kick:{A:S_(ST,{t:10}),B:S_(ST,{t:14,th2:230,sh2:215})}
};
const ANIMRE=[[/beinbeuger|nordic/,'legcurl'],[/beinstreck/,'legext'],[/wadenheb|wadenpresse/,'calf'],[/beinpresse|hackenschmidt/,'legpress'],[/hip thrust|glute bridge/,'thrust'],[/ausfall|split|step-up/,'lunge'],[/kniebeug|squat/,'squat'],
  [/kreuzheb|rack pull|good morning|hyperext/,'hinge'],[/liegestütz/,'pushup'],[/fliegende|butterfly|crossover/,'fly'],[/dips/,'dips'],[/bankdr|brustpresse/,'bench'],[/schulterdr|military|arnold/,'press'],
  [/seitheb|frontheb/,'raise'],[/klimmz/,'pullup'],[/latzieh|pullover/,'pulldown'],[/kabel.*rud|rudern.*kabel|rudern maschine|face pull/,'cablerow'],[/rudern|t-bar/,'row'],[/aufrechtes|shrug|farmer/,'hold'],
  [/french|überkopf|skull/,'ohtri'],[/trizeps|kickbacks$|pushdown/,'pushdown'],[/curl/,'curl'],[/plank|unterarmstütz|ab wheel/,'plank'],[/hängendes beinheb/,'legraise'],[/crunch|russian|beinheben|sit-?up/,'crunch'],[/abduktor|kickbacks gesäß/,'kick']];
const ANIMMUS={Brust:'bench',Rücken:'row',Schultern:'press',Bizeps:'curl',Trizeps:'pushdown',Unterarme:'curl',Quadrizeps:'squat',Beinbeuger:'hinge',Gesäß:'thrust',Waden:'calf',Bauch:'crunch'};
function animKey(e){const n=String(e.name||'').toLowerCase(),r=ANIMRE.find(x=>x[0].test(n));return r?r[1]:(ANIMMUS[e.muscle]||'squat')}
function exAnim(e,big){
  const K=animKey(e),D=ANIM[K],a=poseFK(D.A),b=poseFK(D.B),f1=v=>v.toFixed(1);
  const an=(attr,va,vb)=>'<animate attributeName="'+attr+'" values="'+f1(va)+';'+f1(vb)+';'+f1(va)+'" dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>';
  const ln=(j1,j2,cls)=>'<line class="'+cls+'" x1="'+f1(a[j1][0])+'" y1="'+f1(a[j1][1])+'" x2="'+f1(a[j2][0])+'" y2="'+f1(a[j2][1])+'">'+an('x1',a[j1][0],b[j1][0])+an('y1',a[j1][1],b[j1][1])+an('x2',a[j2][0],b[j2][0])+an('y2',a[j2][1],b[j2][1])+'</line>';
  const cc=(j,r,cls)=>'<circle class="'+cls+'" cx="'+f1(a[j][0])+'" cy="'+f1(a[j][1])+'" r="'+r+'">'+an('cx',a[j][0],b[j][0])+an('cy',a[j][1],b[j][1])+'</circle>';
  let props='';
  if(D.prop==='bench')props='<rect class="pr" x="18" y="79" width="72" height="5" rx="2"/><line class="pr" x1="26" y1="84" x2="26" y2="110"/><line class="pr" x1="82" y1="84" x2="82" y2="110"/>';
  if(D.prop==='seat')props='<rect class="pr" x="34" y="'+(D.A.p[1]+2)+'" width="30" height="5" rx="2"/><line class="pr" x1="49" y1="'+(D.A.p[1]+7)+'" x2="49" y2="110"/>';
  if(D.prop==='box')props='<rect class="pr" x="14" y="80" width="26" height="30" rx="3"/>';
  if(D.prop==='press')props='<line class="pr" x1="'+f1(a.p[0]+3)+'" y1="'+f1(a.p[1]+5)+'" x2="'+f1(a.n[0]+2)+'" y2="'+f1(a.n[1]+5)+'"/><line class="pr" x1="'+f1(a.p[0])+'" y1="'+f1(a.p[1]+5)+'" x2="'+f1(a.p[0])+'" y2="110"/>';
  if(D.prop==='pullbar')props='<line class="pr" x1="30" y1="14" x2="92" y2="14"/>';
  if(D.prop==='dipbar')props='<line class="pr" x1="40" y1="72" x2="84" y2="72"/><line class="pr" x1="78" y1="72" x2="78" y2="110"/>';
  const cable=D.cable?'<circle class="pr" cx="'+D.cable[0]+'" cy="'+D.cable[1]+'" r="3"/><line class="cb" x1="'+D.cable[0]+'" y1="'+D.cable[1]+'" x2="'+f1(a.w[0])+'" y2="'+f1(a.w[1])+'">'+an('x2',a.w[0],b.w[0])+an('y2',a.w[1],b.w[1])+'</line>':'';
  const load=D.load==='bar'?cc('w',7,'ld'):D.load==='db'?cc('w',4,'ld'):'';
  const foot=K==='legpress'?'<line class="pr" x1="0" y1="0" x2="0" y2="0"><animate attributeName="x1" values="'+f1(a.f[0]-8)+';'+f1(b.f[0]-8)+';'+f1(a.f[0]-8)+'" dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/></line>':'';
  return'<figure class="exanim'+(big?' big':'')+'" aria-label="Bewegungsablauf"><svg viewBox="0 0 120 116" role="img"><title>Bewegungsablauf '+esc(e.name)+'</title><line class="gnd" x1="4" y1="110.5" x2="116" y2="110.5"/>'+props+cable+
    ln('p','k2','lb')+ln('k2','f2','lb')+ln('n','e2','lb')+ln('e2','w2','lb')+
    ln('p','n','lm')+ln('p','k','lm')+ln('k','f','lm')+ln('n','e','lm')+ln('e','w','lm')+cc('h',6.5,'hd')+load+'</svg><figcaption>Bewegungsablauf, schematisch</figcaption></figure>';
}

/* Klicks */
function motAct(act,el){
  switch(act){
    case'cos-cat':ui.cosCat=el.dataset.v;ui.cosPrev=null;ui.cosMore=false;render();{const b=document.getElementById('spbody');if(b)b.scrollTop=0}return true;
    case'spind-ham':spindOpen('ham');return true;
    case'sp-fur':state.settings.hamFur=el.dataset.v;save();render();return true;
    case'me-m':ui.meM=+el.dataset.v;render();return true;
    case'spind-open':spindOpen();return true;
    case'spind-close':spindClose();return true;
    case'prof-tab':ui.profTab=el.dataset.v;ui.cosPrev=null;render();window.scrollTo(0,0);return true;
    case'ach-tab':ui.achTab=el.dataset.v;render();return true;
    case'rk-f':ui.rkF=el.dataset.v;render();return true;
    case'rk-open':ui.sheet={type:'rkx',draft:{id:el.dataset.id}};renderSheets();return true;
    case'ach-info':ui.sheet={type:'achinfo',draft:{id:el.dataset.id}};renderSheets();return true;
    case'prof-peek':ui.sheet={type:'peek'};renderSheets();return true;
    case'vit-edit':ui.sheet={type:'vit'};renderSheets();return true;
    case'vit-tog':case'vit-add':{const v=el.dataset.v;let L=(SET().vit||vitItems().map(x=>x.id)).filter(x=>x!==v||act==='vit-add');
      if(act==='vit-add'||!(SET().vit||vitItems().map(x=>x.id)).includes(v)){L=L.filter(x=>x!==v);L.unshift(v)}
      state.settings.vit=L.slice(0,3);save();frPublishSoon&&frPublishSoon();if(act==='vit-add'){ui.sheet=null;toast('In der Vitrine')}render();renderSheets();return true}
    case'rk-goal':{const kg=+el.dataset.kg,id=el.dataset.id;state.targets=state.targets||[];const ex=state.targets.find(t=>t.exId===id);
      if(ex)ex.kg=kg;else state.targets.push({id:uid(),exId:id,kg:kg,s0:Math.round((stdOf(id)||{e:0}).e*10)/10,created:today()});save();ui.sheet=null;renderSheets();render();toast('Ziel gesetzt: '+fmt(kg,1)+' kg');return true}
    case'fx-slot':ui.fxSlot=el.dataset.v;render();return true;
    case'cos-go':{const c=el.dataset.v;ui.sheet=null;renderSheets();if(location.hash!=='#profile')location.hash='#profile';setTimeout(()=>spindOpen(c),150);return true}
    case'cos-setall':{const st=COSSETS.find(x=>x[0]===el.dataset.v);if(!st)return true;const all=cosAll(),c=Object.assign({},COSV());let k=0;
      Object.keys(st[3]).forEach(cat=>{const it=all.find(x=>x.cat===cat&&x.id===st[3][cat]);if(it&&it.ok){c[cat]=it.id;k++}});
      if(!k){toast('Noch kein Teil aus diesem Set freigeschaltet');return true}
      state.settings.cos=c;save();applyTheme();render();buzz(15);if(!RM()){const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,24,c.fx)}toast(st[1]+'-Set angelegt ('+k+' Teile)');return true}
    case'av-rm':delete state.settings.avatar;try{localStorage.removeItem(AVSRC)}catch(e){}save();render();renderSheets();return true;
    case'prof-edit':ui.sheet={type:'profedit',draft:{name:SET().name||''}};renderSheets();return true;
    case'prof-save':{const v=String((ui.sheet.draft||{}).name||'').trim().slice(0,24);if(v!==(SET().name||'')){state.settings.name=v;save();if(syncOn()&&SY.fcode)frPublish(true)}ui.sheet=null;renderSheets();render();toast('Profil gespeichert');return true}
    case'crop-re':ui.cropBack=ui.sheet&&ui.sheet.type==='profedit';cropRe();return true;
    case'crop-rot':ui.crop.rot=(ui.crop.rot+90)%360;cropPaint();return true;
    case'crop-ok':cropSave();return true;
    case'cos-jump':spindOpen('banner');return true;
    case'cos-set':{
      const c=el.dataset.c,v=el.dataset.v,it=cosAll().find(x=>x.cat===c&&x.id===v);if(!it)return true;
      if(!it.ok){ui.cosPrev={cat:c,id:v};render();if(c==='fx'){const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,22,v)}return true}
      ui.cosPrev=null;const key=c==='fx'?(ui.fxSlot||'fx'):c;
      if(c==='accent')state.settings.accent=v;else{state.settings.cos=Object.assign({},COSV(),{[key]:v})}
      save();applyTheme();render();
      if(c==='fx'){const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,22,v)}
      else buzz(10);
      return true}
    case'cos-title':{const t=titleList().find(x=>x[0]===el.dataset.v);if(!t||!t[2])return true;state.settings.cos=Object.assign({},COSV(),{title:el.dataset.v});save();render();return true}
    case'rk-flip':{rankFlip();return true}
    case'rk-next':{const o=document.getElementById('rkup');if(o&&o._next)o._next();return true}
    case'lvup-close':{const o=document.getElementById('lvup');if(o)o.remove();hamPeekPaint();return true}
    case'prp-close':{const o=document.getElementById('prparty');if(o)o.remove();celebrateSoon(300);return true}
    case'lvup-locker':{const o=document.getElementById('lvup');if(o)o.remove();const had=!!ui.sheet;ui.sheet=null;renderSheets();if(location.hash!=='#profile')location.hash='#profile';setTimeout(()=>spindOpen(),had?150:0);return true}
    case'goal-by':ui.sheet.draft.by=el.dataset.v;renderSheets();return true;
    case'shareimg-go':{const d=ui.sheet&&ui.sheet.draft;if(d&&d.url)shareImage(d.url,d.name).then(r=>{if(r==='saved')toast('Bild gespeichert');else if(r==='fail')toast('Teilen nicht möglich')});return true}
    case'year-text':doExport('year');return true;
    case'summary-img':openShareImg('workout',ui.sheet.w);return true;
  }
  return false;
}

/* Trainingspartner: gemeinsames Training über Firebase (partner/{code}/m/{uid}) */
const PT_LS='gt.partner',PTCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PT={code:'',me:null,others:{},timer:0,busy:false,err:'',seen:{},fresh:{}};
try{const o=JSON.parse(localStorage.getItem(PT_LS)||'null');if(o&&o.code){PT.code=o.code;PT.me=o.me}}catch(e){}
function ptSave(){try{localStorage.setItem(PT_LS,JSON.stringify(PT.code?{code:PT.code,me:PT.me}:null))}catch(e){}}
function ptNewCode(){const a=new Uint32Array(8);crypto.getRandomValues(a);return Array.from(a,x=>PTCH[x%PTCH.length]).join('')}
const ptOkCode=c=>/^[A-HJ-NP-Z2-9]{8}$/.test(c);
function ptMeBase(){return{n:String(SET().name||'Ich').slice(0,24)||'Ich',ex:'',last:'',sets:0,vol:0,prs:0,feed:[],cheer:0,fin:false,tpl:'',top:''}}
function ptFields(m){
  return{n:{stringValue:m.n},ex:{stringValue:String(m.ex).slice(0,60)},last:{stringValue:String(m.last).slice(0,40)},sets:{integerValue:String(Math.min(1000,m.sets|0))},vol:{doubleValue:Math.min(1e7,Math.max(0,+m.vol||0))},
    prs:{integerValue:String(Math.min(200,m.prs|0))},feed:{stringValue:m.feed.slice(-6).map(x=>String(x).slice(0,90)).join('\n').slice(0,600)},cheer:{integerValue:String(m.cheer|0)},ts:{integerValue:String(Date.now())},fin:{booleanValue:!!m.fin},tpl:{stringValue:String(m.tpl||'').slice(0,1500)},top:{stringValue:String(m.top||'').slice(0,600)}};
}
function ptParse(doc){
  const f=doc.fields||{},v=k=>{const x=f[k]||{};return x.stringValue!=null?x.stringValue:x.integerValue!=null?+x.integerValue:x.doubleValue!=null?+x.doubleValue:x.booleanValue!=null?x.booleanValue:null};
  return{id:doc.name.split('/').pop(),n:v('n')||'Partner',ex:v('ex')||'',last:v('last')||'',sets:v('sets')||0,vol:v('vol')||0,prs:v('prs')||0,feed:String(v('feed')||'').split('\n').filter(Boolean),cheer:v('cheer')||0,ts:v('ts')||0,fin:!!v('fin'),tpl:v('tpl')||'',top:v('top')||''};
}
async function ptWrite(){
  if(!PT.code||!PT.me||!syncOn())return;
  try{await fsReq('/partner/'+PT.code+'/m/'+SY.auth.uid,{method:'PATCH',body:JSON.stringify({fields:ptFields(PT.me)})});PT.err=''}
  catch(e){PT.err=e.offline?'Keine Verbindung':String(e.message||e)}
  ptSave();
}
async function ptPoll(){
  if(!PT.code||!syncOn()||PT.busy)return;
  if(document.visibilityState!=='visible')return;
  PT.busy=true;
  try{
    const j=await fsReq('/partner/'+PT.code+'/m');PT.err='';
    const now={};((j&&j.documents)||[]).forEach(d=>{const m=ptParse(d);if(m.id!==SY.auth.uid)now[m.id]=m});
    Object.keys(now).forEach(id=>{
      const m=now[id],o=PT.others[id];
      if(!o){if(PT.seen.init)toast(m.n+' ist dabei')}
      else{
        if(m.cheer>o.cheer)ptCheered(m.n);
        const nf=m.feed.filter(x=>!o.feed.includes(x));nf.forEach(x=>{if(/Rekord/.test(x))toast('🏆 '+m.n+': '+x)});
        if(nf.some(x=>x[0]==='✓')){PT.fresh[id]=Date.now();buzz(8)}
        if(m.fin&&!o.fin)toast(m.n+' hat das Training beendet');
      }
    });
    PT.others=now;PT.seen.init=true;
  }catch(e){PT.err=e.offline?'Keine Verbindung':String(e.message||e)}
  PT.busy=false;ptPaint();
}
function ptCheered(n){
  buzz([30,50,30]);if(!RM()){const r=document.getElementById('pstrip');const b=r?r.getBoundingClientRect():{left:innerWidth/2,top:120,width:0,height:0};fxBurst(b.left+b.width/2,b.top+b.height/2,24,'fire')}
  toast('🔥 '+n+' feuert dich an!');
}
function ptStart(){clearInterval(PT.timer);if(!PT.code)return;PT.timer=setInterval(ptPoll,3000);ptPoll()}
function ptStop(keep){clearInterval(PT.timer);PT.timer=0;if(!keep&&PT.code&&syncOn()){const c=PT.code;fsReq('/partner/'+c+'/m/'+SY.auth.uid,{method:'DELETE'}).catch(()=>{})}PT.code='';PT.me=null;PT.others={};PT.seen={};ptSave()}
async function ptJoin(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!ptOkCode(code)){toast('Der Code hat 8 Zeichen, zum Beispiel K7M2Q9XA');return false}
  PT.code=code;PT.me=Object.assign(ptMeBase(),ptStats());PT.others={};PT.seen={};ptSave();
  await ptWrite();if(PT.err&&/Berechtigung|Firebase/.test(PT.err)){const e=PT.err;ptStop(true);toast(e);return false}
  ptStart();return true;
}
function ptStats(){
  const A=state.active;if(!A)return{};const st=activeStats();let ex='',last='';
  A.exercises.forEach(e=>{e.sets.forEach(s=>{if(s.done){ex=exById(e.exId).name;last=(isBW(e.exId)?'+':'')+fmt(num(s.kg),2)+' kg × '+Math.round(num(s.reps))}})});
  return{sets:st.sets,vol:Math.round(st.vol),ex:ex,last:last,tpl:tplStr(A.exercises),top:ptTop()};
}
function partnerPush(pr){
  if(!PT.code||!PT.me)return;Object.assign(PT.me,ptStats());
  if(PT.me.last)PT.me.feed.push('✓ '+PT.me.ex+' '+PT.me.last+' #'+PT.me.sets);
  if(pr){PT.me.prs++;PT.me.feed.push('Rekord '+pr.name+' '+fmt(pr.kg,2)+' × '+pr.reps)}
  ptWrite().then(ptPaint);
}
function partnerFinish(w){
  if(!PT.code||!PT.me)return;Object.assign(PT.me,{sets:wkSets(w),vol:Math.round(wkVol(w)),fin:true});PT.me.feed.push('Training beendet');
  const cmp={me:{sets:PT.me.sets,vol:PT.me.vol,prs:PT.me.prs,top:PT.me.top},others:Object.values(PT.others)};
  cmp.code=PT.code;w.ptCmp=cmp;save();if(ui.sheet&&ui.sheet.type==='summary'&&ui.sheet.w===w){ui.sheet.ptCmp=cmp;renderSheets()}setTimeout(()=>ptCmpRefresh(w),60000)
  const c=PT.code;ptWrite().then(()=>{if(PT.code===c)ptStop(true)});
}
function ptCheer(){if(!PT.me)return;PT.me.cheer++;buzz(20);ptWrite();const b=document.querySelector('[data-act="pt-cheer"]');if(b){const r=b.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,14,'fire')}}
function partnerStrip(){
  if(!PT.code)return'';
  const os=Object.values(PT.others);
  const sl=m=>{const L=m.feed.filter(x=>x[0]==='✓').slice(-3).reverse();return L.length?'<ul class="pt-sets">'+L.map((x,i)=>'<li'+(i===0&&Date.now()-(PT.fresh[m.id]||0)<5000?' class="new"':'')+'>'+esc(x.slice(2).replace(/ #\d+$/,''))+'</li>').join('')+'</ul>':''};
  const me=PT.me||{},duel=os.length?(()=>{const o=os[0],a=+me.vol||0,b=+o.vol||0,p=a+b>0?a/(a+b)*100:50;return'<div class="pt-duel"><div class="pt-db"><i style="width:'+p+'%"></i></div><div class="pt-dl"><span>Du '+fmt(a/1000,2)+' t · '+(me.sets||0)+' Sätze</span><span>'+esc(o.n)+' '+fmt(b/1000,2)+' t · '+(o.sets||0)+' Sätze</span></div></div>'})():'';
  const body=os.length?os.map(m=>{const age=(Date.now()-m.ts)/1000;
    return'<div class="pt-m"><div class="pt-av">'+esc(m.n.slice(0,1).toUpperCase())+'</div><div class="grow"><b>'+esc(m.n)+(m.fin?' · fertig':age>120?' · inaktiv':'')+'</b><small>'+(m.ex?esc(m.ex)+(m.last?' · '+esc(m.last):''):'wärmt sich auf')+'</small>'+(m.tpl?'<button class="link" data-act="pt-tpl" data-id="'+esc(m.id)+'">Übungen von '+esc(m.n)+' übernehmen</button>':'')+sl(m)+'<small>'+m.sets+' Sätze · '+fmt(m.vol/1000,1)+' t'+(m.prs?' · 🏆 '+m.prs:'')+'</small></div></div>'}).join('')+duel
    :'<p class="small muted" style="margin:0">Warte auf deinen Partner. Code: <b class="pt-code">'+PT.code+'</b></p>';
  return'<div class="card pstrip" id="pstrip"><div class="pt-h"><span>👥 Trainingspartner</span>'+(PT.err?'<small class="warn">'+esc(PT.err)+'</small>':'<i class="pt-live" aria-hidden="true"></i>')+'</div>'+body+
    '<div class="row"><button class="btn sm grow" data-act="pt-cheer"'+(os.length?'':' disabled')+'>🔥 Anfeuern</button><button class="btn sm ghost" data-act="pt-open">Code</button></div></div>';
}
function ptPaint(){const el=document.getElementById('pstrip');if(el)el.outerHTML=partnerStrip();if(ui.sheet&&ui.sheet.type==='partner')renderSheets()}
function partnerSheet(d){
  let h=hdr('Trainingspartner');
  if(!syncOn())return h+'<p class="small" style="margin:0">Für das gemeinsame Training brauchen beide ein Konto unter „Handy und Tablet“ (Synchronisierung). Danach seht ihr eure Sätze live.</p><button class="btn primary" data-act="sync-open">Konto einrichten</button>';
  const fl=FRL().length&&state.active?'<div class="label">Freund einladen</div><div class="card frl">'+FRL().map(f=>'<div class="frow"><span class="pt-av">'+esc(String(f.n).slice(0,1).toUpperCase())+'</span><span class="grow"><b>'+esc((FR.pub[f.u]||f).n)+'</b></span><button class="btn sm primary" data-act="fr-inv" data-u="'+esc(f.u)+'">Einladen</button></div>').join('')+'</div>':'';
  h+=fl;
  if(PT.code)return h+'<p class="small muted" style="margin:0">Oder gib diesen Code deinem Partner. Er tippt ihn bei sich unter Trainingspartner ein.</p><div class="pt-big">'+PT.code+'</div>'+
    '<div class="row"><button class="btn grow" data-act="pt-copy">Code kopieren</button><button class="btn danger grow" data-act="pt-leave">Verlassen</button></div>'+
    '<p class="small muted" style="margin:0">Geteilt werden nur Name, aktuelle Übung, letzter Satz, Sätze, Volumen und Rekorde dieses Trainings. Wer den Code kennt, kann mitlesen.</p>';
  return h+'<p class="small" style="margin:0">Trainiert gleichzeitig, jeder auf seinem Handy. Ihr seht live die Sätze des anderen, Rekorde und könnt euch anfeuern.</p>'+
    '<button class="btn primary" data-act="pt-new">Neue Sitzung starten</button><div class="label">Oder Code eingeben</div>'+
    '<div class="row"><input class="in l grow" id="ptcode" data-d="code" value="'+esc(d.code||'')+'" placeholder="z. B. K7M2Q9XA" maxlength="9" autocapitalize="characters" autocomplete="off"><button class="btn" data-act="pt-join">Beitreten</button></div>'+
    (SET().name?'':'<p class="small muted" style="margin:0">Tipp: Deinen Namen legst du in den Einstellungen fest, sonst heißt du „Ich“.</p>');
}
async function ptAct(act,el){
  switch(act){
    case'pt-open':ui.sheet={type:'partner',draft:{code:''}};renderSheets();return true;
    case'pt-new':{if(!state.active){toast('Starte zuerst ein Training');return true}const ok=await ptJoin(ptNewCode());if(ok){renderSheets();render()}return true}
    case'pt-join':{if(!state.active){toast('Starte zuerst ein Training');return true}const i=document.getElementById('ptcode');const ok=await ptJoin(i?i.value:'');if(ok){ui.sheet=null;render();toast('Verbunden. Warte auf deinen Partner')}return true}
    case'pt-copy':copyText(PT.code).then(ok=>toast(ok?'Code kopiert':'Kopieren nicht möglich'));return true;
    case'pt-leave':ptStop();ui.sheet=null;render();toast('Sitzung verlassen');return true;
    case'pt-cheer':ptCheer();return true;
  }
  return false;
}

/* ---------- Freunde über das Konto (live) ----------
   pub/{uid}         öffentliches Profil: Name, Freundescode, Level, Streak, Woche, Bestwerte
   codes/{code}      Freundescode -> uid
   inv/{an}/f/{von}  Freundschaftsanfrage (k='f') oder Einladung zum Training (k='t') */
const FR={pub:{},busy:false,err:'',inv:[],last:'',timer:0,pubT:0};
const FRL=()=>(state.fl=state.fl||[]);
function fv(f,k){const x=(f||{})[k]||{};return x.stringValue!=null?x.stringValue:x.integerValue!=null?+x.integerValue:x.doubleValue!=null?+x.doubleValue:x.booleanValue!=null?x.booleanValue:null}
function fF(o){const r={};Object.keys(o).forEach(k=>{const v=o[k];r[k]=typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):{stringValue:String(v)}});return r}
function myPub(){
  const x=xpInfo(),wk=weekStart(today()),ws=state.workouts.filter(w=>w.day>=wk);
  const pr=strengthMs().filter(s=>s.best>0).map(s=>s.id+':'+r1(s.best)).join(';');
  return{n:String(SET().name||'Ohne Namen').slice(0,24),code:SY.fcode||'',lv:x.lv,xp:Math.round(x.total),ps:x.prestige|0,st:x.dstreak.cur,sb:x.dstreak.best,wk:ws.length,wv:Math.round(ws.reduce((a,w)=>a+wkVol(w),0)),wg:state.weeklyGoal||3,pr:pr.slice(0,600),ts:Date.now(),av:(()=>{const a=SET().avatar||'';return a.length<=30000?a:''})(),lh:(()=>{const rk=rankPub(),vt=vitPub();return((rk?rk+';':'')+(vt?vt+';':'')+liftHist()).slice(0,1500)})(),cs:(cosEq('frame')+'|'+cosEq('banner')+'|'+String(myTitle()).replace(/\|/g,' ').slice(0,40)+'|'+cosEq('name')+'|'+cosEq('aura')).slice(0,80),lt:(()=>{const w=state.workouts.filter(x=>!x.demo).slice(-1)[0];return w?(w.day+'|'+String(w.name||'Training').replace(/\|/g,' ').slice(0,40)+'|'+Math.round(wkVol(w))).slice(0,80):''})(),tp:tpPub()};
}
/* Ränge pro Übung für Freunde: "rk:0.2,1.3" (Index in STD . Rang), vorn in pub.lh */
function rankPub(){const r=stdRows();return r.length?'rk:'+r.map(x=>STD.findIndex(s=>s[0]===x.name)+'.'+x.lv).join(','):''}
function rankParse(lh){const seg=String(lh||'').split(';').find(x=>x.slice(0,3)==='rk:');const o={};if(seg)seg.slice(3).split(',').forEach(p=>{const q=p.split('.'),i=+q[0],l=+q[1];if(STD[i]&&l>=0&&l<STDR.length)o[STD[i][0]]=l});return o}
function rankCmp(f){
  const A=rankParse(rankPub()),B=rankParse(f.lh),L=STD.map(s=>s[0]).filter(n=>A[n]!=null||B[n]!=null);if(!L.length)return'';
  const bd=l=>l==null?'<span class="muted small">–</span>':stdBadge({lv:l}),w=(a,b)=>a!=null&&(b==null||a>b);
  let me=0,fr=0;L.forEach(n=>{if(w(A[n],B[n]))me++;else if(w(B[n],A[n]))fr++});
  return'<section><div class="sec-h"><h3>Ränge pro Übung</h3><small>'+me+' : '+fr+'</small></div><div class="card tblwrap"><table class="cmp"><thead><tr><th></th><th class="n">Du</th><th class="n">'+esc(f.n)+'</th></tr></thead><tbody>'+
    L.map(n=>'<tr><td>'+esc(n)+'</td><td class="n'+(w(A[n],B[n])?' win':'')+'">'+bd(A[n])+'</td><td class="n'+(w(B[n],A[n])?' win':'')+'">'+bd(B[n])+'</td></tr>').join('')+
    '</tbody></table></div><p class="small muted" style="margin:0">Gewertet im Verhältnis zum Körpergewicht, darum fair auch bei unterschiedlichem Gewicht.</p></section>';
}
function parsePub(u,doc){const f=(doc&&doc.fields)||{};const pr={};String(fv(f,'pr')||'').split(';').forEach(x=>{const i=x.indexOf(':');if(i>0)pr[x.slice(0,i)]=+x.slice(i+1)});
  return{u:u,n:fv(f,'n')||'?',code:fv(f,'code')||'',lv:fv(f,'lv')||1,xp:fv(f,'xp')||0,ps:fv(f,'ps')||0,st:fv(f,'st')||0,sb:fv(f,'sb')||0,wk:fv(f,'wk')||0,wv:fv(f,'wv')||0,wg:fv(f,'wg')||3,pr:pr,ts:fv(f,'ts')||0,lt:fv(f,'lt')||'',av:fv(f,'av')||'',cs:fv(f,'cs')||'',lh:fv(f,'lh')||'',tp:fv(f,'tp')||''}}
/* 2.21 Trainingspläne für Freunde: planShort je Vorlage, getrennt durch ^ (Feld tp, höchstens 1500 Zeichen) */
function tpPub(){if(SET().tpPub===false)return'';let s='';state.templates.filter(t=>!t.demo&&t.exercises&&t.exercises.length).slice(0,8).forEach(t=>{const p=planShort(t).replace(/\^/g,' ');if(s.length+p.length+1<=1500)s+=(s?'^':'')+p});return s}
function tpParse(s){return String(s||'').split('^').filter(Boolean).map(x=>planFromShort('plan='+x)).filter(Boolean)}
/* eigenen Freundescode einmalig anlegen */
async function frEnsureCode(){
  if(!syncOn())return'';if(SY.fcode)return SY.fcode;
  const me=await fsReq('/pub/'+SY.auth.uid).catch(()=>null);const c0=me&&fv(me.fields,'code');
  if(c0){SY.fcode=c0;syncSave();return c0}
  for(let i=0;i<5;i++){
    const c=ptNewCode();
    try{await fsReq('/codes?documentId='+c,{method:'POST',body:JSON.stringify({fields:fF({u:SY.auth.uid})})});SY.fcode=c;syncSave();await frPublish(true);return c}
    catch(e){if(!/ALREADY_EXISTS|exist/i.test(String(e.message)))throw e}
  }
  throw new Error('Kein freier Code gefunden. Versuch es nochmal.');
}
async function frPublish(force){
  if(!syncOn()||!SY.fcode)return;
  const p=myPub(),k=JSON.stringify(Object.assign({},p,{ts:0}));if(!force&&k===FR.last)return;
  try{await fsReq('/pub/'+SY.auth.uid,{method:'PATCH',body:JSON.stringify({fields:fF(p)})});FR.last=k}
  catch(e){/* Regeln ohne Feld tp (noch nicht eingespielt): ohne Pläne veröffentlichen */if(p.tp!=null){const q=Object.assign({},p);delete q.tp;try{await fsReq('/pub/'+SY.auth.uid,{method:'PATCH',body:JSON.stringify({fields:fF(q)})});FR.last=k}catch(e2){}}}
}
function frPublishSoon(){if(!syncOn()||!SY.fcode)return;clearTimeout(FR.pubT);FR.pubT=setTimeout(()=>frPublish(),8000)}
async function frLoad(){
  if(!syncOn()||FR.busy)return;FR.busy=true;
  try{
    const L=FRL();FR.err='';
    await Promise.all(L.map(f=>fsReq('/pub/'+f.u).then(d=>{if(d)FR.pub[f.u]=parsePub(f.u,d)}).catch(()=>{})));
    const j=await fsReq('/inv/'+SY.auth.uid+'/f').catch(()=>null);
    const now=Date.now(),list=((j&&j.documents)||[]).map(d=>({from:d.name.split('/').pop(),k:fv(d.fields,'k'),n:fv(d.fields,'n')||'?',code:fv(d.fields,'code')||'',tpl:fv(d.fields,'tpl')||'',tn:fv(d.fields,'tn')||'',ts:fv(d.fields,'ts')||0}));
    for(const i of list){
      if(i.k==='f'){/* Anfrage: Freund automatisch zurück hinzufügen */
        if(!L.some(f=>f.u===i.from)){L.push({id:i.from,u:i.from,n:i.n});save();toast(i.n+' ist jetzt dein Freund');fsReq('/pub/'+i.from).then(d=>{if(d){FR.pub[i.from]=parsePub(i.from,d);frPaint()}}).catch(()=>{})}
        fsReq('/inv/'+SY.auth.uid+'/f/'+i.from,{method:'DELETE'}).catch(()=>{});
      }
    }
    const fresh=list.filter(i=>i.k==='t'&&now-i.ts<3*3600e3);
    fresh.filter(i=>!FR.inv.some(o=>o.from===i.from&&o.ts===i.ts)).forEach(i=>{toast('👥 '+i.n+' lädt dich zum Training ein');buzz([30,60,30])});
    FR.inv=fresh;
    list.filter(i=>i.k==='t'&&now-i.ts>=3*3600e3).forEach(i=>fsReq('/inv/'+SY.auth.uid+'/f/'+i.from,{method:'DELETE'}).catch(()=>{}));
  }catch(e){FR.err=e.offline?'Keine Verbindung':String(e.message||e)}
  FR.busy=false;frPaint();
}
function frPaint(){if(['home','profile'].includes(ui.tab)&&!ui.sheet)render();else if(ui.sheet&&['friends','friend','ptinv'].includes(ui.sheet.type))renderSheets()}
function frStart(){clearInterval(FR.timer);if(!syncOn())return;frEnsureCode().then(()=>frPublish()).catch(()=>{});frLoad();FR.timer=setInterval(()=>{if(document.visibilityState==='visible')frLoad()},30000)}
async function frAdd(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!ptOkCode(code))throw new Error('Der Freundescode hat 8 Zeichen.');
  if(code===SY.fcode)throw new Error('Das ist dein eigener Code.');
  const d=await fsReq('/codes/'+code);const u=d&&fv(d.fields,'u');if(!u)throw new Error('Zu diesem Code gibt es kein Konto.');
  if(FRL().some(f=>f.u===u))throw new Error('Ist schon in deiner Liste.');
  const p=await fsReq('/pub/'+u);const P=parsePub(u,p);FR.pub[u]=P;
  FRL().push({id:u,u:u,n:P.n});save();
  await fsReq('/inv/'+u+'/f/'+SY.auth.uid,{method:'PATCH',body:JSON.stringify({fields:fF({k:'f',n:myPub().n,code:'',tpl:'',tn:'',ts:Date.now()})})}).catch(()=>{});
  return P;
}
/* Vorlage als Text: "Bankdrücken*4*8|Kniebeugen*3*10" */
function tplStr(exs){return exs.map(e=>String(exById(e.exId).name).replace(/[|*]/g,' ').slice(0,40)+'*'+(e.sets.length||e.sets||3)+'*'+(+e.tr||+e.reps||8)).join('|').slice(0,1500)}
function tplParse(s){return String(s||'').split('|').filter(Boolean).map(x=>{const p=x.split('*');return{name:p[0],sets:Math.max(1,Math.min(10,+p[1]||3)),reps:+p[2]||8}})}
function exByName(n){const t=n.trim().toLowerCase();let e=state.exercises.find(x=>x.name.toLowerCase()===t);if(!e){e={id:'c'+uid(),name:n.trim(),muscle:'Ganzkörper',eq:guessEq(n),sec:[]};state.exercises.push(e)}return e}
function startFromStr(name,s){
  const items=tplParse(s);if(!items.length){startWorkout(null);return}
  startWorkout({id:null,name:name||'Gemeinsames Training',exercises:items.map(i=>({exId:exByName(i.name).id,sets:i.sets,reps:i.reps}))});
}
async function frInvite(u){
  const A=state.active;if(!A){toast('Starte zuerst ein Training');return}
  if(!PT.code){const ok=await ptJoin(ptNewCode());if(!ok)return}
  await fsReq('/inv/'+u+'/f/'+SY.auth.uid,{method:'PATCH',body:JSON.stringify({fields:fF({k:'t',n:myPub().n,code:PT.code,tpl:tplStr(A.exercises),tn:String(A.name).slice(0,40),ts:Date.now()})})});
  toast('Einladung gesendet');
}
async function frAccept(i){
  if(state.active&&!confirm('Dein laufendes Training wird mit '+i.n+' verbunden. Weiter?'))return;
  if(!state.active)startFromStr(i.tn,i.tpl);
  const ok=await ptJoin(i.code);
  fsReq('/inv/'+SY.auth.uid+'/f/'+i.from,{method:'DELETE'}).catch(()=>{});
  FR.inv=FR.inv.filter(x=>x!==i);
  if(ok){location.hash='#train';render();toast('Verbunden mit '+i.n)}
}
function invCards(){
  return FR.inv.map((i,k)=>'<div class="card invc"><span class="pt-av">'+esc(i.n.slice(0,1).toUpperCase())+'</span><div class="grow"><b>'+esc(i.n)+' lädt dich ein</b><small>'+esc(i.tn||'Training')+' · '+tplParse(i.tpl).length+' Übungen</small></div>'+
    '<button class="btn primary sm" data-act="fr-accept" data-i="'+k+'">Mitmachen</button><button class="x" data-act="fr-decline" data-i="'+k+'" aria-label="Ablehnen">×</button></div>').join('');
}
const RKV=[['wv','Volumen'],['wk','Trainings'],['st','Streak'],['xp','Level']];
const FRAMES_OK=new Set(COS.frame.map(x=>x[0])),BANS_OK=new Set(COS.banner.map(x=>x[0])),NC_OK=new Set(COS.name.map(x=>x[0])),AU_OK=new Set(COS.aura.map(x=>x[0]));
function frCs(r){const x=String(r.cs||'').split('|');return{f:FRAMES_OK.has(x[0])?x[0]:'none',b:BANS_OK.has(x[1])?x[1]:'none',t:x[2]||'',n:NC_OK.has(x[3])?x[3]:'none',a:AU_OK.has(x[4])?x[4]:'none'}}
function frAv(r,big){const c=frCs(r),a=r.av&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(r.av)?r.av:'';
  return'<span class="avw au-'+(big?c.a:'none')+'"><span class="av'+(big?' big':'')+' lfr f-'+c.f+'">'+(a?'<img src="'+a+'" alt="">':'<b>'+esc(String(r.n||'?').slice(0,1).toUpperCase())+'</b>')+'</span></span>'}
function frRank(){
  const L=FRL(),me=myPub(),k=ui.rkv||'wv',wkNow=weekStart(today());
  const rows=[Object.assign({me:true},me)].concat(L.map(f=>Object.assign({n:f.n},FR.pub[f.u]||{u:f.u,n:f.n,lv:'–',st:0,wk:0,wv:0,wg:3,xp:0})));
  rows.forEach(r=>{r.stale=!r.me&&r.ts&&weekStart(ymd(new Date(r.ts)))!==wkNow});
  const val=r=>k==='wv'?(r.stale?0:r.wv||0):k==='wk'?(r.stale?0:(r.wk||0)*1e9+(r.wv||0)):k==='st'?(r.st||0):(r.xp||0);
  rows.sort((a,b)=>val(b)-val(a));return{rows:rows,k:k};
}
function frRows(){
  const R=frRank(),k=R.k;
  return R.rows.map((r,i)=>{const age=r.ts?(Date.now()-r.ts):0,on=!r.me&&age&&age<15*6e4,wk=r.stale?0:r.wk,wv=r.stale?0:r.wv||0;
    const big=k==='wv'?fmt(wv/1000,1)+' t':k==='wk'?wk+'/'+r.wg:k==='st'?r.st+' 🔥':'Lv '+r.lv,sm=k==='xp'?fmt(r.xp||0)+' Punkte':k==='st'?'Rekord '+(r.sb||0):'diese Woche';
    return'<button class="frow'+(r.me?' me':'')+'"'+(r.me?'':' data-act="fr-open" data-u="'+esc(r.u)+'"')+'><span class="rk-n">'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</span>'+frAv(r)+'<span class="grow"><b>'+esc(r.me?'Du':r.n)+(on?' <i class="on-dot"></i>':'')+'</b><small>Lv '+(r.lv||'–')+' · 🔥 '+(r.st||0)+(!r.me&&age>3*864e5?' · vor '+Math.round(age/864e5)+' T.':'')+'</small></span><span class="rk-v"><b>'+big+'</b><small>'+sm+'</small></span></button>';
  }).join('');
}
function frDuel(){
  const R=frRank(),i=R.rows.findIndex(r=>r.me);if(i<1||R.k==='xp')return'';const a=R.rows[i-1],me=R.rows[i];
  const d=R.k==='wv'?fmt(((a.wv||0)-(me.wv||0))/1000,1)+' t':R.k==='wk'?((a.wk||0)-(me.wk||0))+' Training'+((a.wk||0)-(me.wk||0)===1?'':'s'):((a.st||0)-(me.st||0))+' Tage';
  const tip=R.k==='st'?'Bleib dran, jeden Tag zählt':R.k==='wk'?'Ein Training mehr und du ziehst gleich':'Ein Beintag holt das rein';
  return'<div class="hero2 duel"><span class="duel-i">⚔️</span><div class="grow"><b>'+esc(a.n)+' ist '+d+' vor dir</b><small>'+tip+'</small></div><button class="btn primary sm" data-act="fr-open" data-u="'+esc(a.u)+'">Duell</button></div>';
}
function frFeed(){
  const t=today(),y=addDays(t,-2),items=[];
  FRL().forEach(f=>{const P=FR.pub[f.u];if(!P||!P.lt)return;const x=String(P.lt).split('|');if(x[0]>=y)items.push({d:x[0],n:P.n||f.n,w:x[1]||'Training',v:+x[2]||0})});
  if(!items.length)return'';
  items.sort((a,b)=>a.d<b.d?1:-1);
  const when=d=>d===t?'heute':d===addDays(t,-1)?'gestern':'vorgestern';
  return'<div class="card frfeed2">'+items.slice(0,3).map(i=>'<div class="ff-r"><span class="ff-i">💪</span><div class="grow"><b>'+esc(i.n)+'</b><small>'+esc(i.w)+(i.v?' · '+fmt(i.v/1000,1)+' t':'')+' · '+when(i.d)+'</small></div></div>').join('')+'</div>';
}
const FR_URL='https://toniammersee.github.io/Gym/#friend=';
const frFromQr=t=>{const m=/#friend=([A-HJ-NP-Z2-9]{8})/.exec(String(t||''));return m?m[1]:''};
function friendsSheet(d){
  let h=hdr('Freunde');
  if(!syncOn())return h+'<p class="small" style="margin:0">Für Freunde brauchst du ein Konto (Synchronisierung). Dein Freund braucht auch eins.</p><button class="btn primary" data-act="sync-open">Konto einrichten</button>';
  return h+'<div class="swrow"><div><b>Du erscheinst als</b><small class="muted" style="display:block">'+esc(SET().name||'noch kein Name')+'</small></div><button class="btn sm" data-act="prof-edit">Ändern</button></div>'+
    '<div class="field"><span>Dein Freundescode</span>'+(SY.fcode?'<div class="qrbox frqr">'+QR.svg(FR_URL+SY.fcode,'qr')+'<small class="muted">Im Gym einfach scannen lassen</small></div>':'')+'<div class="pt-big">'+(SY.fcode||'…')+'</div><div class="row"><button class="btn grow" data-act="fr-copy"'+(SY.fcode?'':' disabled')+'>Code kopieren</button><button class="btn grow" data-act="fr-scan">📷 Code scannen</button></div><video id="qrvid" class="qrvid" playsinline muted hidden></video></div>'+
    '<label class="field"><span>Code von einem Freund</span><div class="row" style="flex-wrap:nowrap"><input class="in l grow" data-d="code" value="'+esc(d.code||'')+'" placeholder="z. B. K7M2Q9XA" maxlength="9" autocapitalize="characters" autocomplete="off"><button class="btn primary" data-act="fr-add">Hinzufügen</button></div></label>'+
    (FR.err?'<p class="small warn" style="margin:0">'+esc(FR.err)+'</p>':'')+
    '<div class="swrow"><div><b>Meine Pläne zeigen</b><small class="muted" style="display:block">Freunde sehen deine Trainingsvorlagen und können sie übernehmen</small></div><button class="switch" role="switch" data-act="flag" data-k="tpPub" aria-checked="'+(SET().tpPub!==false)+'" aria-label="Meine Pläne zeigen"></button></div>'+
    '<p class="small muted" style="margin:0">Dein Freund sieht dich danach automatisch auch. Geteilt werden nur Name, Level, Punkte, Streak, Trainings und Volumen dieser Woche, deine Bestwerte bei den großen Übungen und, wenn eingeschaltet, deine Trainingspläne.</p>';
}
function cmpRow(l,a,b,u,dec){const d=(+a||0)-(+b||0);return'<tr><td>'+l+'</td><td class="n'+(d>0?' win':'')+'">'+fmt(a||0,dec||0)+(u||'')+'</td><td class="n'+(d<0?' win':'')+'">'+fmt(b||0,dec||0)+(u||'')+'</td></tr>'}
function friendSheet(d){
  const f=FR.pub[d.u]||{n:(FRL().find(x=>x.u===d.u)||{}).n||'?',pr:{}},me=parsePub('',{fields:fF(myPub())});
  const fc=frCs(f);
  let h=hdr(esc(f.n))+'<div class="phead ban-'+fc.b+'">'+frAv(f,true)+'<div class="ph-txt"><b class="nc-'+fc.n+'">'+esc(f.n)+'</b>'+(fc.t?'<span class="ph-title">'+esc(fc.t)+'</span>':'')+'<small>Level '+(f.lv||'–')+'</small></div></div>';
  h+='<div class="card tblwrap"><table class="cmp"><thead><tr><th></th><th class="n">Du</th><th class="n">'+esc(f.n)+'</th></tr></thead><tbody>'+
    cmpRow('Level',me.lv,f.lv)+cmpRow('Punkte',me.xp,f.xp)+cmpRow('Streak',me.st,f.st,' 🔥')+cmpRow('Längste Streak',me.sb,f.sb)+cmpRow('Trainings diese Woche',me.wk,f.wk)+cmpRow('Volumen diese Woche',me.wv/1000,f.wv/1000,' t',1)+
    STRMS.filter(m=>me.pr[m[0]]||(f.pr||{})[m[0]]).map(m=>cmpRow(m[2],me.pr[m[0]],(f.pr||{})[m[0]],m[3]==='kg'?' kg':' Wdh.',1)).join('')+
    '</tbody></table></div><p class="small muted" style="margin:0">Grün ist jeweils vorne. Bestwerte: schwerstes Gewicht bzw. meiste Wiederholungen.</p>'+
    vitFriend(f.lh)+rankCmp(f)+frPlans(f,d.u)+
    '<button class="btn primary block" data-act="fr-train" data-u="'+esc(d.u)+'">👥 Zusammen trainieren</button>'+
    '<button class="btn danger block" data-act="fr-del" data-u="'+esc(d.u)+'" data-confirm="1">Aus Freunden entfernen</button>';
  {const A=parseHist(liftHist()),B=parseHist(f.lh),ids=STRMS.filter(m=>(A[m[0]]||[]).length||(B[m[0]]||[]).length);
    if(ids.length){const k=ids.some(m=>m[0]===ui.h2h)?ui.h2h:ids[0][0],M=STRMS.find(m=>m[0]===k);
      h+='<section><div class="label">Kopf an Kopf</div><div class="chips wrap">'+ids.map(m=>'<button class="chip sm" data-act="fr-h2h" data-v="'+m[0]+'" aria-pressed="'+(m[0]===k)+'">'+m[2]+'</button>').join('')+'</div>'+
        '<div class="card">'+h2hChart(A[k]||[],B[k]||[],f.n)+'<small class="muted">Bester Satz pro Monat ('+(M[3]==='kg'?'Gewicht in kg':'Wiederholungen')+'), letzte 12 Monate.</small></div></section>'}}
  return h;
}
function frPlans(f,u){
  const L=tpParse(f.tp);if(!L.length)return'';
  return'<section><div class="label">Pläne von '+esc(f.n)+'</div><div class="card lst">'+L.map((o,i)=>'<div class="lrow"><span class="grow"><b data-notr>'+esc(o.n)+'</b><small>'+o.e.length+' Übungen · '+esc(o.e.slice(0,3).map(r=>r[0]).join(', '))+(o.e.length>3?' …':'')+'</small></span><button class="btn sm" data-act="fr-plan" data-u="'+esc(u)+'" data-i="'+i+'">Ansehen</button></div>').join('')+'</div></section>';
}
function ptInvSheet(d){
  const f=FR.pub[d.u]||{n:'?'};
  return hdr('Mit '+esc(f.n)+' trainieren')+'<p class="small" style="margin:0">Welches Training macht ihr? '+esc(f.n)+' bekommt eine Einladung mit deiner Vorlage.</p>'+
    state.templates.map(t=>'<button class="btn block" data-act="fr-go" data-u="'+esc(d.u)+'" data-id="'+esc(t.id)+'">'+esc(t.name)+'</button>').join('')+
    '<button class="btn block ghost" data-act="fr-go" data-u="'+esc(d.u)+'" data-id="">Leeres Training</button>';
}
async function frAct(act,el){
  switch(act){
    case'friends-open':ui.sheet={type:'friends',draft:{name:SET().name||'',code:''}};renderSheets();if(syncOn()&&!SY.fcode)frEnsureCode().then(()=>renderSheets()).catch(e=>{FR.err=String(e.message||e);renderSheets()});return true;
    case'fr-name':{const v=(ui.sheet.draft.name||'').trim().slice(0,24);state.settings.name=v;save();frPublish(true);toast('Name gespeichert');renderSheets();return true}
    case'fr-scan':qrScan();return true;
    case'fr-copy':copyText(SY.fcode).then(ok=>toast(ok?'Code kopiert':'Kopieren nicht möglich'));return true;
    case'fr-add':{try{const P=await frAdd(ui.sheet.draft.code);ui.sheet.draft.code='';toast(P.n+' hinzugefügt');FR.err=''}catch(e){FR.err=String(e.message||e)}renderSheets();render();return true}
    case'fr-rk':ui.rkv=el.dataset.v;render();break;
    case'fr-plan':{const f=FR.pub[el.dataset.u],o=f&&tpParse(f.tp)[+el.dataset.i];if(o){ui.sheet={type:'tplimp',draft:{code:'',prev:o}};renderSheets()}return true}
    case'fr-h2h':ui.h2h=el.dataset.v;renderSheets();break;
    case'fr-open':ui.sheet={type:'friend',draft:{u:el.dataset.u}};renderSheets();fsReq('/pub/'+el.dataset.u).then(d=>{if(d){FR.pub[el.dataset.u]=parsePub(el.dataset.u,d);renderSheets()}}).catch(()=>{});return true;
    case'fr-del':{state.fl=FRL().filter(f=>f.u!==el.dataset.u);save();ui.sheet=null;renderSheets();render();return true}
    case'fr-train':{if(state.active){ui.sheet=null;renderSheets();try{await frInvite(el.dataset.u)}catch(e){toast(String(e.message||e))}render();return true}
      ui.sheet={type:'ptinv',draft:{u:el.dataset.u}};renderSheets();return true}
    case'fr-go':{const t=state.templates.find(x=>x.id===el.dataset.id);ui.sheet=null;renderSheets();location.hash='#train';startWorkout(t||null);try{await frInvite(el.dataset.u)}catch(e){toast(String(e.message||e))}render();return true}
    case'fr-accept':{const i=FR.inv[+el.dataset.i];if(i)await frAccept(i);return true}
    case'fr-decline':{const i=FR.inv[+el.dataset.i];if(i){FR.inv=FR.inv.filter(x=>x!==i);fsReq('/inv/'+SY.auth.uid+'/f/'+i.from,{method:'DELETE'}).catch(()=>{});render()}return true}
    case'pt-tpl':{/* Übungen des Partners übernehmen */
      const m=PT.others[el.dataset.id];if(!m||!state.active)return true;let n=0;
      tplParse(m.tpl).forEach(i=>{const e=exByName(i.name);if(!state.active.exercises.some(x=>x.exId===e.id)){const sets=[];for(let k=0;k<i.sets;k++)sets.push(newSetFor(e.id));state.active.exercises.push({exId:e.id,sets:sets,rest:state.exRest[e.id]||state.rest,tr:i.reps});n++}});
      save();render();toast(n?n+' Übungen übernommen':'Alle Übungen hast du schon');return true}
  }
  return false;
}
/* Vergleich nach dem gemeinsamen Training; lädt den Stand der Partner nach, solange sie noch trainieren */
async function ptCmpRefresh(w){
  const c=w&&w.ptCmp;if(!c||!c.code||!syncOn()||!c.others.some(o=>!o.fin))return;
  try{const j=await fsReq('/partner/'+c.code+'/m');const now=((j&&j.documents)||[]).map(ptParse).filter(m=>m.id!==SY.auth.uid);
    if(now.length){c.others=now;save();if(ui.sheet&&ui.sheet.type==='summary'&&ui.sheet.w===w)renderSheets()}}catch(e){}
  if(c.others.some(o=>!o.fin)&&Date.now()-w.end<3*3600e3&&ui.sheet&&ui.sheet.w===w)setTimeout(()=>ptCmpRefresh(w),60000);
}
function ptTop(){const A=state.active;if(!A)return'';return A.exercises.map(e=>{let b=null;e.sets.forEach(s=>{if(s.done&&s.t!=='w'){const v=e1(num(s.kg),Math.round(num(s.reps)));if(!b||v>b.v)b={v:v,kg:num(s.kg),r:Math.round(num(s.reps))}}});return b?String(exById(e.exId).name).replace(/[|:]/g,' ').slice(0,30)+':'+fmt(b.kg,2)+'x'+b.r+':'+r1(b.v):''}).filter(Boolean).join('|').slice(0,600)}
function ptCmpHtml(c){
  if(!c||!c.others.length)return'';
  return c.others.map(o=>{
    const mt={},ot={};String(c.me.top||'').split('|').forEach(x=>{const p=x.split(':');if(p[0])mt[p[0]]=p});String(o.top||'').split('|').forEach(x=>{const p=x.split(':');if(p[0])ot[p[0]]=p});
    const same=Object.keys(mt).filter(k=>ot[k]);
    return'<section><div class="label">Vergleich mit '+esc(o.n)+(o.fin?'':' (trainiert noch)')+'</div><div class="card tblwrap"><table class="cmp"><thead><tr><th></th><th class="n">Du</th><th class="n">'+esc(o.n)+'</th></tr></thead><tbody>'+
      cmpRow('Sätze',c.me.sets,o.sets)+cmpRow('Volumen',c.me.vol,o.vol,' kg')+cmpRow('Rekorde',c.me.prs,o.prs)+
      same.map(k=>{const a=+mt[k][2],b=+ot[k][2];return'<tr><td>'+esc(k)+'</td><td class="n'+(a>b?' win':'')+'">'+esc(mt[k][1].replace('x',' × '))+'</td><td class="n'+(b>a?' win':'')+'">'+esc(ot[k][1].replace('x',' × '))+'</td></tr>'}).join('')+
      '</tbody></table></div></section>';
  }).join('');
}

/* ---------- Einrichtung beim ersten Start und fertige Pläne ---------- */
const PLANS=[
  {id:'gk',name:'Ganzkörper',days:'3× pro Woche',who:'Einsteiger, wenig Zeit',t:[
    ['Ganzkörper A',[['Kniebeugen',3,8],['Bankdrücken',3,8],['Langhantelrudern',3,8],['Seitheben',2,12],['Plank',2,1]]],
    ['Ganzkörper B',[['Rumänisches Kreuzheben',3,8],['Schulterdrücken',3,8],['Latziehen',3,10],['Ausfallschritte',2,10],['Langhantelcurls',2,12]]]]},
  {id:'ok',name:'Oberkörper / Unterkörper',days:'4× pro Woche',who:'Fortgeschrittene Einsteiger',t:[
    ['Oberkörper A',[['Bankdrücken',4,6],['Langhantelrudern',4,8],['Schulterdrücken',3,8],['Latziehen',3,10],['Trizepsdrücken Kabel',2,12],['Langhantelcurls',2,12]]],
    ['Unterkörper A',[['Kniebeugen',4,6],['Rumänisches Kreuzheben',3,8],['Beinpresse',3,10],['Beinbeuger liegend',3,12],['Wadenheben stehend',3,12]]],
    ['Oberkörper B',[['Schrägbankdrücken Kurzhantel',3,10],['Klimmzüge',3,8],['Rudern am Kabel',3,10],['Seitheben',3,15],['Dips',2,10],['Hammercurls',2,12]]],
    ['Unterkörper B',[['Kreuzheben',3,5],['Ausfallschritte',3,10],['Beinstrecker',3,12],['Hip Thrust',3,10],['Plank',3,1]]]]},
  {id:'ppl',name:'Push / Pull / Beine',days:'3–6× pro Woche',who:'Fortgeschrittene, viel Volumen',t:[
    ['Push',[['Bankdrücken',4,8],['Schulterdrücken',3,8],['Schrägbankdrücken Kurzhantel',3,10],['Seitheben',3,12],['Trizepsdrücken Kabel',3,12]]],
    ['Pull',[['Langhantelrudern',4,8],['Latziehen',3,10],['Rudern am Kabel',3,10],['Face Pulls',3,15],['Langhantelcurls',3,10]]],
    ['Beine',[['Kniebeugen',4,6],['Rumänisches Kreuzheben',3,8],['Beinpresse',3,10],['Beinbeuger liegend',3,12],['Wadenheben stehend',4,12]]]]}
];
const planFor=days=>days<=3?'gk':days===4?'ok':'ppl';
function installPlan(id){
  const P=PLANS.find(p=>p.id===id);if(!P)return 0;let n=0;
  P.t.forEach(([name,list])=>{
    const t={id:'t_'+uid(),name:name,exercises:list.map(l=>({exId:exByName(l[0]).id,sets:l[1],reps:l[2]}))};
    const old=state.templates.findIndex(x=>x.name===name);if(old>=0)state.templates[old]=Object.assign(t,{id:state.templates[old].id});else{state.templates.push(t);n++}
  });
  save();return P.t.length;
}
const needOnb=()=>!(state.settings&&state.settings.onb)&&!state.workouts.some(w=>!w.demo)&&!state.meals.some(m=>!m.demo);
/* Einrichtung: der Hamster fragt, eine Frage pro Schritt */
const ONB=['goal','body','plan','done'];
const ONB_G=[['ab','Abnehmen','Fett verlieren, Kraft halten','🔥'],['halten','Fit bleiben','Gewicht halten, stärker werden','⚖️'],['auf','Muskeln aufbauen','Mehr Masse und Kraft','💪']];
const ONB_X=[['new','Neu dabei','Ich fange gerade an','🌱'],['some','Etwas Erfahrung','Ich trainiere seit ein paar Monaten','🏋️'],['pro','Erfahren','Ich trainiere seit Jahren','🏆']];
function ageFrom(b){if(!b||!/^\d{4}-\d\d-\d\d$/.test(b))return 0;const n=new Date(),d=parseDay(b);let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a>0&&a<120?a:0}
/* Kalorien: Mifflin-St Jeor, wenn Größe und Alter da sind, sonst über das Gewicht */
function goalCalc(o){
  const kg=num(o.kg),h=num(o.h),age=num(o.age),days=+o.days||3,g=o.goal||'halten';
  if(!(kg>=30))return null;
  let kcal;
  if(h>100&&age>=12){const bmr=10*kg+6.25*h-5*age+(o.sex==='w'?-161:o.sex==='m'?5:-78);const act=days<=2?1.375:days<=3?1.45:days<=4?1.55:days<=5?1.65:1.72;kcal=bmr*act+(g==='ab'?-450:g==='auf'?300:0)}
  else kcal=kg*{ab:28,halten:32,auf:35}[g];
  kcal=Math.round(kcal/50)*50;
  const p=Math.round(kg*(g==='ab'?2.2:2)),fa=Math.round(kg*(g==='auf'?1:0.9)),c=Math.max(50,Math.round((kcal-4*p-9*fa)/4));
  return{kcal:kcal,p:p,f:fa,c:c,water:Math.round(kg*35/250)*250};
}
function onbCalc(d){return goalCalc({kg:d.kg,h:d.h,age:ageFrom(d.bday),sex:d.sex,goal:d.goal,days:d.days})}
function onbQ(d){
  const nm=(d.name||'').trim();
  return{goal:'Hi! 👋 Ich bin dein Trainings-Hamster. Drei kurze Fragen, dann geht’s los. Was willst du erreichen?',
    body:(nm?'Freut mich, '+nm+'! ':'')+'Ein bisschen über dich. Damit rechne ich Kalorien und Protein. Alles freiwillig.',
    plan:'Ich hab dir einen Plan rausgesucht. Passt der?',
    done:'Fertig! Das sind deine Startwerte:'}[d.step];
}
function onbSheet(d){
  const i=ONB.indexOf(d.step),st=d.step,days=+d.days||3;
  const mood=st==='done'?'cheer':'happy';
  const ho={fur:d.fur||'gold',out:'',glow:false,chub:0};
  let b='<div class="onbw"><div class="onbtop">'+(i>0?'<button class="link" data-act="onb-back">‹ Zurück</button>':'<span></span>')+
    '<div class="onbdots">'+ONB.map((x,k)=>'<i class="'+(k<i?'d':k===i?'c':'')+'"></i>').join('')+'</div>'+
    '<button class="link" data-act="onb-skip">Überspringen</button></div>'+
    '<div class="onbh"><span class="onbham">'+hamSvg(0,mood,'big',ho)+'</span><div class="hamb onbq">'+esc(onbQ(d))+'</div></div><div class="onbbody">';
  const opt=(k,v,t,sm,ic)=>'<button class="onbo'+(d[k]===v?' on':'')+'" data-act="onb-set" data-k="'+k+'" data-v="'+v+'">'+(ic?'<span class="onbi">'+ic+'</span>':'')+'<span class="grow"><b>'+t+'</b>'+(sm?'<small>'+sm+'</small>':'')+'</span></button>';
  let next='Weiter',can=true,skip=false;
  if(st==='goal'){b+='<div class="onbg">'+ONB_G.map(g=>opt('goal',g[0],g[1],g[2],g[3])).join('')+'</div>'+
      '<div class="label">Erfahrung</div><div class="chips wrap">'+ONB_X.map(g=>'<button class="chip" data-act="onb-set" data-k="exp" data-v="'+g[0]+'" aria-pressed="'+(d.exp===g[0])+'">'+g[3]+' '+g[1]+'</button>').join('')+'</div>'+
      '<div class="label">Trainings pro Woche</div><div class="seg onbseg" role="group">'+[2,3,4,5,6].map(n=>'<button data-act="onb-set" data-k="days" data-v="'+n+'" aria-pressed="'+(days===n)+'">'+n+'×</button>').join('')+'</div>';can=!!d.goal}
  else if(st==='body'){const ch=(k,v,t)=>'<button class="chip" data-act="onb-set" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(d[k]===v)+'">'+t+'</button>';
    b+='<input class="in l onbin" data-d="name" value="'+esc(d.name||'')+'" maxlength="24" placeholder="Dein Name" autocomplete="given-name">'+
      '<div class="chips wrap">'+ch('sex','m','👨 Mann')+ch('sex','w','👩 Frau')+ch('sex','x','🙂 Keine Angabe')+'</div>'+
      '<label class="field"><span>Geburtstag</span><input class="in l" type="date" data-d="bday" value="'+esc(d.bday||'')+'" max="'+today()+'" min="1920-01-01"></label>'+
      '<div class="onb2"><label class="field"><span>Größe</span><span class="unitin"><input class="in l" data-d="h" inputmode="numeric" value="'+esc(d.h||'')+'" placeholder="180"><i>cm</i></span></label><label class="field"><span>Gewicht</span><span class="unitin"><input class="in l" data-d="kg" inputmode="decimal" value="'+esc(d.kg||'')+'" placeholder="75"><i>kg</i></span></label></div>'}
  else if(st==='plan'){const def=d.exp==='new'?'gk':planFor(days),pid=d.plan||def;
    b+='<div class="onbg">'+PLANS.map(p=>'<button class="onbo'+(pid===p.id?' on':'')+'" data-act="onb-set" data-k="plan" data-v="'+p.id+'"><span class="grow"><b>'+p.name+(p.id===def?' <span class="pill good">Empfohlen</span>':'')+'</b><small>'+p.days+' · '+p.who+'</small></span></button>').join('')+
      opt('plan','own','✎ Eigenen Plan erstellen','Du wählst deine Übungen selbst')+opt('plan','none','Später','Erst mal ohne Plan starten')+'</div>'}
  else if(st==='done'){const r=onbCalc(d);next='Los geht’s!';
    b+=r?'<div class="onbres"><div><b>'+fmt(r.kcal)+'</b><small>kcal</small></div><div><b>'+r.p+' g</b><small>Protein</small></div><div><b>'+fmt(r.water/1000,1)+' l</b><small>Wasser</small></div><div><b>'+days+'×</b><small>pro Woche</small></div></div><p class="small muted onbn">'+(num(d.h)>100&&ageFrom(d.bday)?'Berechnet aus Größe, Gewicht, Alter und Trainingstagen.':'Grob geschätzt aus deinem Gewicht. Mit Größe und Geburtstag wird es genauer.')+' Alles lässt sich unter Einstellungen → Über dich ändern.</p>':
      '<p class="small muted onbn">Ohne Gewicht nehme ich erst mal Standardwerte. Du kannst sie unter Einstellungen → Über dich anpassen.</p>'}
  b+='</div><div class="onbf">'+(skip?'<button class="btn ghost" data-act="onb-next" data-skip="1">Überspringen</button>':'')+'<button class="btn primary grow" data-act="onb-next"'+(can?'':' disabled')+'>'+next+'</button></div></div>';
  return b;
}
function onbFinish(d){
  const days=+d.days||3,kg=num(d.kg),S=state.settings;
  S.onb=1;if(d.name)S.name=String(d.name).trim().slice(0,24);
  if(d.sex)S.sex=d.sex;if(d.bday&&ageFrom(d.bday))S.bday=d.bday;if(num(d.h)>100&&num(d.h)<250)S.height=String(Math.round(num(d.h)));
  if(d.exp)S.exp=d.exp;if(d.hname)S.hamName=String(d.hname).trim().slice(0,16);S.hamFur=d.fur||'gold';
  state.weeklyGoal=Math.min(7,days);state.goal=d.goal||'halten';
  if(kg>=30&&kg<=400){const r=onbCalc(d);Object.assign(state.goals,{kcal:r.kcal,p:r.p,c:r.c,f:r.f,water:r.water});state.bw=(state.bw||[]).filter(x=>x.day!==today());state.bw.push({day:today(),kg:r1(kg)})}
  const pid=d.plan||(d.exp==='new'?'gk':planFor(days));
  ['workouts','meals','recovery','measures'].forEach(k=>state[k]=state[k].filter(x=>!x.demo));
  if(pid==='own'){
    if(state.templates.every(t=>/^t_(push|pull|beine)$/.test(t.id)))state.templates=[];
    save();ui.sheet=null;location.hash='#train';render();openTpl(null);toast('Leg deinen ersten Trainingstag an. Weitere über „+ Neue Vorlage“.');return;
  }
  if(pid!=='none'){if(state.templates.every(t=>/^t_(push|pull|beine)$/.test(t.id)))state.templates=[];installPlan(pid)}
  save();ui.sheet=null;renderSheets();location.hash='#home';render();toast(hamName()+' freut sich auf euer erstes Training! 🐹');
}
function onbAct(act,el){
  const d=ui.sheet&&ui.sheet.draft,S=state.settings;
  switch(act){
    case'onb-open':ui.sheet={type:'onb',draft:{step:'goal',name:S.name||'',sex:S.sex||'',bday:S.bday||'',h:S.height||'',kg:allKg().length?String(bwKg(today())):'',goal:state.goal||'',exp:S.exp||'',days:String(state.weeklyGoal||3),plan:'',hname:S.hamName||'',fur:S.hamFur||'gold'}};renderSheets();return true;
    case'onb-set':d[el.dataset.k]=el.dataset.v;renderSheets();return true;
    case'onb-fur':d.fur=el.dataset.v;renderSheets();return true;
    case'onb-back':{const i=ONB.indexOf(d.step);if(i>0)d.step=ONB[i-1];renderSheets();return true}
    case'onb-next':{if(!d)return true;const i=ONB.indexOf(d.step);
      if(el&&el.dataset&&el.dataset.skip){if(d.step==='body'){d.h='';d.kg='';d.bday=''}}
      if(d.step==='done'){onbFinish(d);return true}
      d.step=ONB[i+1];renderSheets();setTimeout(()=>{const f=document.querySelector('.onbin,.onbbody input');if(f&&f.type!=='date')f.focus()},80);return true}
    case'onb-skip':state.settings.onb=1;save();ui.sheet=null;renderSheets();return true;
    case'plans-open':ui.sheet={type:'plans'};renderSheets();return true;
    case'plan-install':{const n=installPlan(el.dataset.v);ui.sheet=null;renderSheets();render();toast(n+' Vorlagen hinzugefügt');return true}
  }
  return false;
}
function plansSheet(){
  return hdr('Fertige Pläne')+'<p class="small muted" style="margin:0">Fügt die Vorlagen zu deinen hinzu. Gleichnamige Vorlagen werden ersetzt.</p>'+
    PLANS.map(p=>'<div class="card stack"><div><b>'+p.name+'</b><small class="muted" style="display:block">'+p.days+' · '+p.who+'</small></div>'+
      p.t.map(t=>'<small><b>'+esc(t[0])+':</b> '+t[1].map(x=>esc(x[0])).join(', ')+'</small>').join('')+
      '<button class="btn primary" data-act="plan-install" data-v="'+p.id+'">Übernehmen</button></div>').join('')+
    '<div class="card stack"><div><b>✎ Eigener Plan</b><small class="muted" style="display:block">Stell deine Trainingstage selbst zusammen.</small></div><button class="btn" data-act="new-tpl">Neue Vorlage anlegen</button></div>';
}

/* ---------- 2.13 KI-Coach-Chat: Fragen an den Hamster, beantwortet von Gemini über den Worker ----------
   Verlauf nur lokal (localStorage upc.chat, nicht synchronisiert). Kontext: kompakte Zusammenfassung der letzten 8 Wochen. */
const CHAT_LS='upc.chat';
function chatLoad(){try{const a=JSON.parse(localStorage.getItem(CHAT_LS)||'[]');return Array.isArray(a)?a.filter(m=>m&&(m.r==='u'||m.r==='a')&&typeof m.t==='string').slice(-30):[]}catch(e){return[]}}
function chatSave(a){try{localStorage.setItem(CHAT_LS,JSON.stringify(a.slice(-30)))}catch(e){}}
function aiCtx(){
  const S=SET(),t=today(),G=state.goals||{},L=[];
  const gl=(ONB_G.find(g=>g[0]===state.goal)||[])[1];
  L.push('Heute: '+t+' ('+WDF[parseDay(t).getDay()]+')');
  L.push('Profil: '+[S.sex==='m'?'Mann':S.sex==='w'?'Frau':'',myAge()?myAge()+' Jahre':'',num(S.height)?S.height+' cm':'',allKg().length?'aktuell '+fmt(bwKg(t),1)+' kg':'',gl?'Ziel: '+gl:'','Wochenziel '+(state.weeklyGoal||3)+' Trainings'].filter(Boolean).join(', '));
  L.push('Tagesziele: '+fmt(G.kcal||0)+' kcal, '+fmt(pGoal())+' g Protein, '+fmt(G.c||0)+' g Kohlenhydrate, '+fmt(G.f||0)+' g Fett, '+fmt(G.water||0)+' ml Wasser, '+fmt(stepGoal())+' Schritte');
  const bw=(state.bw||[]).filter(x=>!x.demo&&x.day>=addDays(t,-56)).sort((a,b)=>a.day<b.day?-1:1);
  if(bw.length)L.push('Körpergewicht (8 Wochen): '+bw.filter((x,i)=>i%Math.max(1,Math.ceil(bw.length/10))===0||i===bw.length-1).map(x=>x.day.slice(5)+' '+fmt(x.kg,1)).join(', '));
  const ws=state.workouts.filter(w=>dOk(w)&&w.day>=addDays(t,-56)).sort((a,b)=>a.day<b.day?-1:1);
  L.push('Trainings in 8 Wochen: '+ws.length+'. Streak: '+dailyStreak().cur+' Tage. Level '+xpInfo().lv+'.');
  ws.slice(-24).forEach(w=>{
    const ex=w.exercises.map(e=>{const x=exById(e.exId);if(!x)return'';const s=work(e.sets).filter(z=>z.done!==false&&(+z.reps||0)>0);if(!s.length)return'';
      return x.name+' '+s.map(z=>isTimed(e.exId)?z.reps+'s':(isBW(e.exId)?(+z.kg?'+'+fmt(z.kg,1):'KG'):fmt(z.kg,1))+'×'+z.reps).join(', ')}).filter(Boolean).join('; ');
    L.push('- '+w.day+' '+(w.name||'Training')+': '+(ex||'ohne Sätze'));
  });
  const st=stuckList();if(st.length)L.push('Seit 3 Wochen ohne Fortschritt: '+st.map(x=>(exById(x.id)||{}).name).filter(Boolean).join(', '));
  (state.targets||[]).filter(x=>exById(x.exId)).forEach(x=>{const g=goalInfo(x);L.push('Ziel: '+exById(x.exId).name+' '+fmt(x.kg)+' kg'+(x.by?' bis '+x.by:'')+(g.done?' (erreicht)':' ('+Math.round(g.pct)+' %)'))});
  const days=[];for(let i=13;i>=0;i--){const d=addDays(t,-i),T=totals(dayMeals(d).filter(m=>!m.demo));if(T.kcal>0)days.push(d.slice(5)+' '+fmt(Math.round(T.kcal))+' kcal/'+fmt(Math.round(T.p))+' g P')}
  if(days.length)L.push('Essen (14 Tage, nur Tage mit Einträgen): '+days.join(', '));
  const tm=dayMeals(t).filter(m=>!m.demo);if(tm.length)L.push('Heute gegessen: '+tm.slice(-12).map(m=>m.name+' '+fmt(Math.round(m.kcal))+' kcal').join(', '));
  const sl=[];for(let i=13;i>=0;i--){const d=addDays(t,-i),r=state.recovery.find(x=>x.day===d&&!x.demo),h=(state.hcData&&state.hcData.sleep||{})[d],v=num(r&&r.sleep)||num(h);if(v)sl.push(d.slice(5)+' '+fmt(v,1)+' h')}
  if(sl.length)L.push('Schlaf (14 Tage): '+sl.join(', '));
  const stp=[];for(let i=6;i>=0;i--){const d=addDays(t,-i),v=stepsOn(d);if(v)stp.push(d.slice(5)+' '+fmt(v))}
  if(stp.length)L.push('Schritte (7 Tage): '+stp.join(', '));
  if(state.supps.length)L.push('Supplements: '+state.supps.map(x=>x.name).join(', '));
  return L.join('\n').slice(0,14000);
}
function chatSugs(){
  const o=['Wie war meine Woche?','Was soll ich heute noch essen?','Was trainiere ich heute?'],st=stuckList()[0],c=coachGoal();
  if(st&&exById(st.id))o.splice(1,0,'Warum stagniert mein '+exById(st.id).name+'?');
  else if(c)o.splice(1,0,'Wie schaffe ich '+fmt(c.kg)+' kg '+exById(c.exId).name+'?');
  return o;
}
function chatTxt(t){return esc(t).split('\n').map(l=>/^\s*[-•*] /.test(l)?'<li>'+l.replace(/^\s*[-•*] /,'')+'</li>':l).join('\n').replace(/(<li>.*?<\/li>\n?)+/gs,m=>'<ul>'+m.replace(/\n/g,'')+'</ul>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function chatSheet(d){
  const M=chatLoad(),nm=hamName();
  let h=hdr('Frag <span data-notr>'+esc(nm)+'</span>')+'<div class="aichat" id="aichat">';
  if(!M.length)h+='<div class="aim a"><span class="aim-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><div class="hamb">Frag mich alles zu Training, Essen und Erholung. Ich kenne deine Daten der letzten 8 Wochen und sag dir ehrlich, was ich sehe.</div></div>';
  M.forEach(m=>{h+=m.r==='u'?'<div class="aim u"><div class="aim-b" data-notr>'+esc(m.t)+'</div></div>':'<div class="aim a"><span class="aim-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><div class="hamb" data-notr>'+chatTxt(m.t)+'</div></div>'});
  if(d.busy)h+='<div class="aim a"><span class="aim-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><div class="hamb aityp"><i></i><i></i><i></i></div></div>';
  if(d.err)h+='<p class="small aierr">'+esc(d.err)+'</p>';
  h+='</div>';
  if(!M.length&&!d.busy)h+='<div class="chips wrap">'+chatSugs().map(q=>'<button class="chip" data-act="aic-sug" data-q="'+esc(q)+'">'+esc(q)+'</button>').join('')+'</div>';
  h+='<div class="aiin"><textarea class="in" id="aiq" rows="1" maxlength="1500" placeholder="Deine Frage …" aria-label="Deine Frage"'+(d.busy?' disabled':'')+'>'+esc(d.q||'')+'</textarea><button class="btn primary" data-act="aic-send"'+(d.busy?' disabled':'')+' aria-label="Senden">➤</button></div>'+
    '<p class="small muted" style="margin:0">'+(ui.aiLeft!=null?'Noch '+ui.aiLeft+' Fragen heute. ':'')+'Antworten können falsch sein. Für die Antwort gehen deine Trainings-, Essens- und Schlafdaten an Google Gemini.'+(M.length?' <button class="link small" data-act="aic-clear">Verlauf löschen</button>':'')+'</p>';
  return h;
}
async function chatSend(q){
  const d=ui.sheet&&ui.sheet.type==='aichat'&&ui.sheet.draft;q=String(q||'').trim().slice(0,1500);if(!d||!q||d.busy)return;
  const M=chatLoad();M.push({r:'u',t:q});chatSave(M);d.q='';d.err='';d.busy=true;renderSheets();chatScroll();
  try{const o=await aiCall('chat',{messages:M.slice(-12),ctx:aiCtx(),ham:hamName()});const A=chatLoad();A.push({r:'a',t:String(o.text||'').slice(0,4000)});chatSave(A)}
  catch(e){d.err=aiErrTxt(e);const A=chatLoad();if(A.length&&A[A.length-1].r==='u'&&A[A.length-1].t===q){A.pop();chatSave(A);d.q=q}}
  d.busy=false;if(ui.sheet&&ui.sheet.draft===d){renderSheets();chatScroll()}
}
function chatScroll(){setTimeout(()=>{const s=document.querySelector('#sheet .sheet')||document.getElementById('sheet'),c=document.getElementById('aichat');if(c&&c.lastElementChild)c.lastElementChild.scrollIntoView({block:'end',behavior:RM()?'auto':'smooth'})},40)}
/* 2.16 KI-Einzelantworten über den Coach-Chat (zählen wie eine Frage): Satz nach dem Training, Ziel-Check, Vergleich mit dir früher */
const AIX={};
async function aiOne(key,prompt,after){
  const o=AIX[key]=AIX[key]||{};if(o.busy)return null;o.busy=true;o.err='';if(after)after();
  try{const r=await aiCall('chat',{messages:[{r:'u',t:prompt}],ctx:aiCtx(),ham:hamName()});o.text=String(r.text||'').trim().slice(0,1500)}
  catch(e){o.err=aiErrTxt(e);o.text=''}
  o.busy=false;if(after)after();return o.text||null;
}
function aiBox(key,label,act,attr){
  const o=AIX[key]||{},h=hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts());
  if(o.busy)return'<div class="aim a aibox"><span class="aim-h">'+h+'</span><div class="hamb aityp"><i></i><i></i><i></i></div></div>';
  if(o.text)return'<div class="aim a aibox"><span class="aim-h">'+h+'</span><div class="hamb" data-notr>'+chatTxt(o.text)+'</div></div>';
  return(o.err?'<p class="small aierr" style="margin:0">'+esc(o.err)+'</p>':'')+'<button class="btn block aibtn" data-act="'+act+'"'+(attr||'')+'>'+label+'</button>';
}
const aiRe=()=>{if(ui.sheet)renderSheets();else render()};
function goalAiPrompt(d){
  const ex=exById(d.exId)||{},s=sessionsFor(d.exId),cur=s.length?Math.max(...s.map(x=>x.e1)):0;
  return'Ist mein Kraftziel realistisch? '+(ex.name||'Übung')+': '+fmt(num(d.kg))+' kg geschätztes 1RM'+(d.by?' bis '+d.by:' (ohne Datum)')+'. Mein bisher bestes geschätztes 1RM: '+fmt(cur,1)+' kg. Antworte ehrlich in 2 bis 4 Sätzen: realistisch, ambitioniert oder unrealistisch, ein realistischeres Datum oder Gewicht, falls nötig, und ein konkreter Tipp.';
}
function bodyAiPrompt(d){
  const P=bodyGoalPlan(num(d.kg),num(d.bf));
  return'Ist mein Zielkörper realistisch? Jetzt '+fmt(P.kg,1)+' kg'+(P.bf!=null?' bei '+fmt(P.bf,1)+' % Körperfett':'')+', Ziel '+fmt(num(d.kg),1)+' kg'+(num(d.bf)?' bei '+fmt(num(d.bf),1)+' %':'')+'. Die App plant: '+P.ph.map(p=>p.k==='bulk'?'Aufbau '+p.w+' Wochen':p.k==='cut'?'Diät '+p.w+' Wochen':'halten').join(', ')+'. Antworte ehrlich in 2 bis 4 Sätzen: Passt der Plan, was würdest du anders machen, und ein konkreter Tipp für Training und Ernährung.';
}
function wsumStart(w){
  if(!w||w.ai||!SY.auth||!syncCfg()||SET().aiSum===false)return;
  const p='Fasse mein gerade beendetes Training vom '+w.day+' („'+(w.name||'Training')+'“) in genau einem ehrlichen Satz zusammen, höchstens 30 Wörter. Nenne eine konkrete Stärke und, wenn es eine gibt, eine Schwachstelle im Vergleich zu meinen letzten Trainings. Keine Aufzählung, keine Begrüßung.';
  aiOne('w'+w.id,p,()=>{if(ui.sheet&&ui.sheet.type==='summary'&&ui.sheet.w===w)renderSheets()}).then(t=>{if(t){w.ai=t.slice(0,400);save();if(ui.sheet&&ui.sheet.type==='summary'&&ui.sheet.w===w)renderSheets()}});
}
function wsumHtml(w){
  const o=AIX['w'+w.id]||{};
  if(w.ai)return'<div class="card aisum"><small>🤖 KI-Fazit</small><p data-notr>'+esc(w.ai)+'</p></div>';
  if(o.busy)return'<div class="card aisum"><small>🤖 KI-Fazit</small><div class="hamb aityp"><i></i><i></i><i></i></div></div>';
  if(o.err)return'<div class="card aisum"><small>🤖 KI-Fazit</small><p class="small aierr" style="margin:0">'+esc(o.err)+'</p></div>';
  return'';
}
function aiXAct(act,el){
  const d=ui.sheet&&ui.sheet.draft;
  if(act==='goal-ai'){if(aiNeedLogin())return true;if(!d||!(num(d.kg)>0)){toast('Trag ein Zielgewicht ein');return true}aiOne('goal',goalAiPrompt(d),aiRe);return true}
  if(act==='bg-ai'){if(aiNeedLogin())return true;if(!d||!(num(d.kg)>30)){toast('Trag ein Wunschgewicht ein');return true}aiOne('body',bodyAiPrompt(d),aiRe);return true}
  if(act==='mvm-ai'){if(aiNeedLogin())return true;const m=el.dataset.v;aiOne('mvm'+m,'Vergleiche mich ehrlich mit mir vor '+m+' Monaten. '+(ui.mvmTxt||'')+' Antworte in 3 bis 5 Sätzen: Was ist klar besser geworden, was nicht, woran liegt es vermutlich und was soll ich in den nächsten 4 Wochen konkret ändern?',aiRe);return true}
  return false;
}
function chatAct(act,el){
  if(act==='ai-chat'){if(aiNeedLogin())return true;ui.sheet={type:'aichat',draft:{q:''}};renderSheets();chatScroll();return true}
  const d=ui.sheet&&ui.sheet.type==='aichat'&&ui.sheet.draft;if(!d)return false;
  if(act==='aic-sug'){chatSend(el.dataset.q);return true}
  if(act==='aic-send'){const i=document.getElementById('aiq');chatSend(i?i.value:d.q);return true}
  if(act==='aic-clear'){chatSave([]);d.err='';renderSheets();return true}
  return false;
}

/* 2.17 Vitrine für Freunde: "vt:" + Teile (Symbol~Titel~Zeile~Farbe) mit ^ getrennt */
const vtClean=x=>String(x||'').replace(/[;,~^:]/g,' ').slice(0,28);
function vitPub(){try{const V=vitItems();return V.length?'vt:'+V.map(v=>[v.ic,v.t,v.s,v.c].map(vtClean).join('~')).join('^'):''}catch(e){return''}}
function vitFriend(lh){const seg=String(lh||'').split(';').find(x=>x.slice(0,3)==='vt:');if(!seg)return'';
  const V=seg.slice(3).split('^').slice(0,3).map(x=>x.split('~')).filter(x=>x.length>=3);if(!V.length)return'';
  return'<div class="label">Vitrine</div><div class="vit">'+V.map(v=>{const c=/^#[0-9a-fA-F]{6}$/.test(v[3]||'')?v[3]:'#9aa3ad';return'<div class="vit-i" style="--vc:'+c+'"><span>'+esc(v[0])+'</span><b>'+esc(v[1])+'</b><small>'+esc(v[2])+'</small></div>'}).join('')+'</div>';}
