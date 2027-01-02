/* Upcurve: Streak, Tagesziele, Ansicht Heute, Hamster-Begleiter, Hamster-Welt.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Ansichten ---------- */
/* ---------- Upcurve: Tages-Streak, Tages-Quests, Kraft-Meilensteine, Prestige ---------- */
const GYM_SINCE='2026-12-28';/* Ab dieser Woche reine Gym-App (alte Quests bleiben für die Punkte gleich) */
let DXC=null;
function dayIdx(){
  if(DXC)return DXC;
  const prot={},meals={},wd={},bw={},sl={};
  state.meals.forEach(m=>{prot[m.day]=(prot[m.day]||0)+(m.p||0);meals[m.day]=(meals[m.day]||0)+1});
  state.workouts.forEach(w=>{wd[w.day]=(wd[w.day]||0)+1});
  allKg().forEach(x=>{bw[x.day]=1});
  state.recovery.forEach(r=>{if(r.sleep>0)sl[r.day]=r.sleep});
  DXC={prot:prot,meals:meals,wd:wd,bw:bw,sl:sl};Promise.resolve().then(()=>{DXC=null});
  return DXC;
}
function pGoal(){return(state.goals&&state.goals.p)||0}
const STEP_SINCE='2026-12-27';/* Ab hier braucht ein Ruhetag Protein- UND Schrittziel; davor reicht Protein */
const stepGoal=()=>num(state.settings.stepGoal)||8000;
const stepsOn=d=>(state.steps||{})[d]||0;
function dayOk(d,I){I=I||dayIdx();return!!I.wd[d]||(pGoal()>0&&(I.prot[d]||0)>=pGoal()&&(d<STEP_SINCE||stepsOn(d)>=stepGoal()))}
/* Streak: ein Tag zählt mit Training oder (Ruhetag) erreichtem Protein- und Schrittziel.
   Jede Woche mit erfülltem Wochenziel bringt einen Streak-Schutz (max. 2). Pausenzeiten unterbrechen nicht. */
let STC=null;
function dailyStreak(){return memo('dailyStreak',dataSig()+'|'+today(),dailyStreak0)}
function dailyStreak0(){
  if(STC)return STC;
  const I=dayIdx(),t=today(),g=state.weeklyGoal||3,days=Object.keys(I.wd).concat(Object.keys(I.prot)).filter(d=>dayOk(d,I)).sort();
  const res={cur:0,best:0,fr:0,todayOk:dayOk(t,I),st:{},n:0};
  if(!days.length){STC=res;Promise.resolve().then(()=>{STC=null});return res}
  let d=days[0];if(d<addDays(t,-1100))d=addDays(t,-1100);
  let cur=0,fr=0,wkN=0;
  for(;d<=t;d=addDays(d,1)){
    if(dayOk(d,I)){cur++;res.n++;res.st[d]='ok'}
    else if(d===t){res.st[d]='open'}
    else if(pausedOn(d)){res.st[d]='pause'}
    else if(cur>0&&fr>0){fr--;res.st[d]='frz'}
    else{cur=0;res.st[d]='miss'}
    res.best=Math.max(res.best,cur);
    if(I.wd[d])wkN+=I.wd[d];
    if(parseDay(d).getDay()===0){if(wkN>=g)fr=Math.min(2,fr+1);wkN=0}
  }
  res.cur=cur;res.fr=fr;STC=res;Promise.resolve().then(()=>{STC=null});
  return res;
}
const STREAK_MS=[[3,20],[7,50],[14,80],[30,150],[60,250],[100,400],[200,700],[365,1000]];
function streakXp(){const s=dailyStreak();let ms=0;STREAK_MS.forEach(m=>{if(s.best>=m[0])ms+=m[1]});return{total:s.n*5+ms,days:s.n,ms:ms}}

/* Tagesziele: fester Satz, XP gibt es fürs Erreichen (kein Zufall, keine Quests) */
function dayQuests(d,I){
  I=I||dayIdx();const tr=!!(state.plan&&state.templates.find(x=>x.id===state.plan[parseDay(d).getDay()]))||!!I.wd[d];
  const out=[];
  if(tr)out.push({id:'train',t:'Training',xp:20,cur:Math.min(1,I.wd[d]||0),max:1,go:'#train'});
  {const sg=stepGoal(),auto=hcOn()&&state.settings.hc&&(HC.granted||{}).steps!==false;
   out.push({id:'steps',t:'Schritte',xp:10,cur:stepsOn(d),max:sg,act:GN()?(auto?'hc-sync':'steps-link'):'steps-open',btn:GN()?(auto?'↻':'Verbinden'):'Eintragen',auto:GN()&&auto})}
  if(pGoal()>0)out.push({id:'prot',t:'Protein',xp:15,cur:Math.min(pGoal(),Math.round(I.prot[d]||0)),max:pGoal(),u:'g',go:'#food'});
  const g=(state.goals&&state.goals.water)||3000;out.push({id:'water',t:'Wasser',xp:10,cur:Math.min(g,(state.water||{})[d]||0),max:g,u:'ml',act:'life-water'});
  if(state.supps.length){const l=(state.suppLog||{})[d]||[];out.push({id:'supp',t:'Supplements',xp:10,cur:state.supps.filter(s=>l.includes(s.id)).length,max:state.supps.length,go:'#food'})}
  out.forEach(q=>{q.done=q.cur>=q.max});
  return out;
}
function dayQuestXp(){
  const I=dayIdx(),t=today();let total=0,done=0,todayX=0;
  for(let d=GYM_SINCE;d<=t;d=addDays(d,1)){
    const qs=dayQuests(d,I);let x=0;qs.forEach(q=>{if(q.done){x+=q.xp;done++}});
    total+=x;if(d===t)todayX=x;
  }
  /* Wochenziel erreicht: 60 Punkte pro Woche (ersetzt die Wochen-Quests) */
  let wk=weekStart(GYM_SINCE),wkX=0;const now=weekStart(t),g=state.weeklyGoal||3;
  for(;wk<=now;wk=addDays(wk,7)){const n=state.workouts.filter(w=>!w.demo&&w.day>=wk&&w.day<=addDays(wk,6)).length;if(n>=g){total+=60;wkX+=60;if(wk===now)todayX+=0}}
  return{total:total,done:done,today:todayX,wk:wkX};
}

/* Kraft-Meilensteine pro Übung (bestes echtes Gewicht bzw. Wiederholungen) */
const STRMS=[
  ['bench',/^bankdrücken$/i,'Bankdrücken','kg',[40,60,80,100,120,140]],
  ['squat',/^kniebeugen$/i,'Kniebeugen','kg',[60,80,100,120,140,160,180]],
  ['dead',/^kreuzheben$/i,'Kreuzheben','kg',[60,100,120,140,160,180,200,220]],
  ['ohp',/^schulterdrücken$/i,'Schulterdrücken','kg',[30,40,50,60,70,80]],
  ['row',/^langhantelrudern$/i,'Langhantelrudern','kg',[40,60,80,100,120]],
  ['pull',/^klimmzüge$/i,'Klimmzüge','reps',[1,5,10,15,20]],
  ['dips',/^dips$/i,'Dips','reps',[5,10,15,20,30]]
];
function strengthMs(){return memo('strengthMs',dataSig(),strengthMs0)}
function strengthMs0(){
  const out=[];
  STRMS.forEach(m=>{
    const ex=state.exercises.find(e=>m[1].test(e.name.trim()));if(!ex)return;
    let best=0;
    state.workouts.forEach(w=>w.exercises.forEach(e=>{if(e.exId!==ex.id)return;work(e.sets).forEach(s=>{
      const v=m[3]==='kg'?((s.reps||0)>=1?s.kg:0):(s.l!=null?Math.min(s.l,s.r):s.reps)||0;if(v>best)best=v})}));
    const next=m[4].find(v=>best<v);
    out.push({id:m[0],name:m[2],u:m[3],best:best,levels:m[4],hit:m[4].filter(v=>best>=v),next:next});
  });
  return out;
}
/* Monatsbestwerte der großen Übungen (12 Monate) für den Vergleich mit Freunden: "bench:2601=80,2602=82;squat:…" */
function liftHist(){
  const from=addDays(today(),-365).slice(0,7),out=[];
  STRMS.forEach(m=>{const ex=state.exercises.find(e=>m[1].test(e.name.trim()));if(!ex)return;const mon={};
    state.workouts.forEach(w=>{if(w.demo||w.day.slice(0,7)<from)return;w.exercises.forEach(e=>{if(e.exId!==ex.id)return;work(e.sets).forEach(x=>{
      const v=m[3]==='kg'?((x.reps||0)>=1?x.kg:0):(x.l!=null?Math.min(x.l,x.r):x.reps)||0,k=w.day.slice(2,4)+w.day.slice(5,7);if(v>(mon[k]||0))mon[k]=r1(v)})})});
    const ks=Object.keys(mon).sort();if(ks.length)out.push(m[0]+':'+ks.map(k=>k+'='+mon[k]).join(','))});
  return out.join(';').slice(0,1500);
}
function parseHist(sx){const o={};String(sx||'').split(';').forEach(p=>{const i=p.indexOf(':');if(i<1)return;o[p.slice(0,i)]=p.slice(i+1).split(',').map(x=>{const q=x.split('=');return{m:q[0],v:+q[1]}}).filter(x=>/^\d{4}$/.test(x.m)&&x.v>0)});return o}
function h2hChart(a,b,nb){
  const ms=[...new Set(a.map(x=>x.m).concat(b.map(x=>x.m)))].sort();if(ms.length<1)return'';
  const all=a.concat(b).map(x=>x.v),lo=Math.min(...all)*0.95,hi=Math.max(...all)*1.02,W=320,H=150,P=28,rg=hi-lo||1;
  const X=m=>P+(ms.length<2?(W-P-8)/2:ms.indexOf(m)/(ms.length-1)*(W-P-8)),Y=v=>H-18-(v-lo)/rg*(H-30);
  const line=(arr,c)=>arr.length?'<polyline points="'+arr.map(x=>X(x.m).toFixed(1)+','+Y(x.v).toFixed(1)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linejoin="round"/>'+arr.map(x=>'<circle cx="'+X(x.m).toFixed(1)+'" cy="'+Y(x.v).toFixed(1)+'" r="3" fill="'+c+'"/>').join(''):'';
  const lab=m=>MON[+m.slice(2)-1];
  return'<svg viewBox="0 0 '+W+' '+H+'" class="h2h" role="img" aria-label="Verlauf im Vergleich">'+
    '<text x="2" y="'+(Y(hi)+4)+'" class="ax">'+fmt(hi,0)+'</text><text x="2" y="'+(Y(lo)+4)+'" class="ax">'+fmt(lo,0)+'</text>'+
    ms.map((m,i)=>(ms.length<=6||i%2===0)?'<text x="'+X(m).toFixed(1)+'" y="'+(H-3)+'" class="ax" text-anchor="middle">'+lab(m)+'</text>':'').join('')+
    line(b,'#9C98B3')+line(a,'var(--accent)')+'</svg><div class="h2h-leg"><span><i style="background:var(--accent)"></i>Du</span><span><i style="background:#9C98B3"></i>'+esc(nb)+'</span></div>';
}
/* Erfolge mit Seltenheit: Bronze, Silber, Gold, Platin */
const TIERS=[['Bronze',20,'#C9824A'],['Silber',50,'#C8D0DB'],['Gold',100,'#F2C94C'],['Platin',200,'#8FE3FF']];
const ACH=[
  ['tr','Trainings','🏋️',()=>state.workouts.filter(w=>!w.demo).length,[10,50,150,400],''],
  ['ton','Tonnen bewegt','⚖️',()=>Math.floor(state.workouts.filter(w=>!w.demo).reduce((a,w)=>a+wkVol(w),0)/1000),[25,250,1000,5000],' t'],
  ['days','Tage-Streak','🔥',()=>dailyStreak().best,[7,30,100,365],' Tage'],
  ['pr','Rekorde','🏆',()=>prCount(),[5,25,75,200],''],
  ['wk','Wochenziel in Folge','📅',()=>streaks().best,[4,12,26,52],' Wochen'],
  ['prot','Proteinziel-Tage','🥩',()=>{const I=dayIdx(),g=pGoal();return g>0?Object.keys(I.prot).filter(d=>I.prot[d]>=g).length:0},[10,50,150,365],' Tage'],
  ['str','Kraft-Meilensteine','💪',()=>strengthXp().n,[3,10,20,35],''],
  ['gold','Goldhamster gefunden','✨',()=>(state.hamGold||[]).length,[1,3,6,10],'']
];
let ACC=null;
function achInfo(){return memo('achInfo',dataSig()+'|'+today()+'|'+(state.hamGold||[]).length,achInfo0)}
function achInfo0(){
  if(ACC)return ACC;let xp=0,plat=0;const ids=[];
  const list=ACH.map(a=>{const cur=a[3](),t=a[4].filter(v=>cur>=v).length;for(let i=0;i<t;i++){xp+=TIERS[i][1];ids.push(a[0]+':'+i)}if(t===4)plat++;return{id:a[0],name:a[1],ic:a[2],cur:cur,tier:t,next:a[4][t],steps:a[4],u:a[5]}});
  ACC={list:list,xp:xp,plat:plat,ids:ids};Promise.resolve().then(()=>{ACC=null});return ACC;
}
/* Tagesbonus beim ersten Öffnen am Tag */
const dayBonus=d=>{const h=hashStr('db'+d)%20;return 5+(h===0?45:h<3?20:h<8?10:0)};
function dailyOpen(){
  if(!state)return;const t=today();state.opened=state.opened||[];if(state.opened.includes(t))return;
  state.opened.push(t);if(state.opened.length>800)state.opened=state.opened.slice(-800);save();
  const b=dayBonus(t);setTimeout(()=>{lvFlash((b>=25?'🎉 ':'🎁 ')+'+'+b);if(b>=25&&typeof fxRain==='function'&&!RM())fxRain(40)},900);
}
function strengthXp(){let n=0;const ids=[];strengthMs().forEach(s=>s.hit.forEach(v=>{n++;ids.push(s.id+':'+v)}));return{total:n*40,n:n,ids:ids}}

/* Prestige ab Level 50 */
const PRESTIGE_LV=50;
function PRS(){return Object.assign({n:0,base:0},state.prestige||{})}

/* 2.12: Der Hamster fragt nach der Einrichtung selbst nach seinem Namen (settings.hamNamed, wenn „Hamsti“ bleiben soll) */
function hamNameCard(){
  const S=SET();if(!hamOn()||!S.onb||(S.hamName||'').trim()||S.hamNamed)return'';
  return'<section class="card coach"><div class="coach-h"><span class="coach-ham">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><div class="grow"><small>Kurze Frage</small><b>Wie soll ich heißen?</b></div></div>'+
    '<div class="row" style="flex-wrap:nowrap"><input class="in l grow" id="hamnm" maxlength="16" placeholder="Hamsti" aria-label="Name für den Hamster"><button class="btn primary" data-act="ham-name">Passt</button></div>'+
    '<button class="link small" data-act="ham-name" data-v="keep" style="align-self:flex-start">Hamsti ist gut</button></section>';
}
/* ---------- Hamster-Begleiter (2.7) ---------- */
const HAM_ST=[[1,'Flauschig'],[10,'Hantel-Neuling'],[20,'Stirnband-Profi'],[35,'Kraftpaket'],[50,'Bodybuilder'],[65,'Titan'],[80,'Legende']];
function hamStage(lv){let s=0;HAM_ST.forEach((x,i)=>{if(lv>=x[0])s=i});return s}
function hamName(){return(SET().hamName||'').trim()||'Hamsti'}
function hamOn(){return SET().ham!==false}
/* Fellfarben: B Fell, C Bauch, D Schatten, P Pfoten */
const HAM_FUR=[['gold','Goldbraun',['#e9a86b','#fbe6cc','#c9844a','#f3c9a0']],['grau','Grau',['#a9a4a0','#ece8e3','#7d7772','#e9c9b8']],['weiss','Weiß',['#f1ece4','#ffffff','#c9c0b4','#f6cfc4']],['schoko','Schoko',['#8a5a3c','#e7c9a8','#5e3a24','#d9a98a']],['golden','Goldglanz',['#f5c542','#fff1b8','#c9961c','#ffd98a']]];
/* Outfits im Spind (Kategorie ham) */
const HAM_OUT=[['none','Ohne',{}],['bow','Schleife',{workouts:5}],['cap','Cap',{lv:5}],['sun','Sonnenbrille',{days:14}],['party','Partyhut',{workouts:25}],['cape','Superhelden-Cape',{pr:20}],['crown','Krone',{lv:40}],['santa','Weihnachtsmütze',{month:12}],['witch','Hexenhut',{month:10}],['goldfur','Goldfell',{gold:1}],
  ['headband','Stirnband',{workouts:15}],['belt','Gewichthebergürtel',{tons:50}],['ninja','Ninja',{pr:30}],['viking','Wikingerhelm',{days:60}],['astro','Astronautenhelm',{lv:50}]];
/* Geburtstag und Alter */
function myAge(){const b=SET().bday;if(b&&/^\d{4}-\d\d-\d\d$/.test(b)){const n=new Date(),d=parseDay(b);let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a>0&&a<120?a:0}return num(SET().age)||0}
function isBday(){const b=SET().bday;return!!b&&b.slice(5)===today().slice(5)}
/* Feiertage: Hut und Spruch für den Tag */
function hamHoliday(){
  const md=today().slice(5);
  if(isBday())return{hat:'party',line:'Alles Gute zum Geburtstag'+(SET().name?', '+SET().name:'')+'! 🎂 Heute gibt’s Kuchen. Morgen Kniebeugen.'};
  if(md==='12-24'||md==='12-25'||md==='12-26')return{hat:'santa',line:'Frohe Weihnachten! 🎄 Plätzchen zählen heute als Kohlenhydrat-Ladung.'};
  if(md==='12-31')return{hat:'party',line:'Letzter Tag im Jahr! 🎆 Was war dein bester Satz dieses Jahr?'};
  if(md==='01-01')return{hat:'party',line:'Frohes neues Jahr! 🎉 Neues Jahr, neue Rekorde.'};
  if(md==='10-31')return{hat:'witch',line:'Buh! 🎃 Das Gruseligste heute ist dein Beintag.'};
  return null;
}
/* Goldhamster: an etwa jedem hundertsten Tag taucht er auf */
const hamGoldDay=d=>hashStr('gh'+d)%100===0;
function hamGoldNow(){return hamGoldDay(today())&&!(state.hamGold||[]).includes(today())}
function hamLook(){
  const s=dailyStreak(),last=state.workouts.filter(w=>!w.demo).reduce((a,w)=>w.day>a?w.day:a,'');
  const gap=last?Math.round((parseDay(today())-parseDay(last))/864e5):0;
  /* 2.16 satt und rund beim Proteinziel, abends mit leerem Schälchen, wenn noch viel fehlt */
  const pg=pGoal(),pr=pg>0?(dayIdx().prot[today()]||0):0,hh=new Date().getHours();
  return{glow:s.cur>=7,chub:gap>=7&&state.workouts.some(w=>!w.demo),fed:pg>0&&pr>=pg,hungry:pg>0&&hh>=17&&pr<pg*0.6};
}
function hamOpts(){
  const V=COSV(),hol=hamHoliday(),gold=hamGoldNow();
  let out=cosEq('ham');if(out==='none')out='';
  let fur=SET().hamFur||'gold';if(out==='goldfur'){fur='golden';out=''}
  if(gold)fur='golden';
  return Object.assign({fur:fur,out:hol?hol.hat:out,gold:gold},hamLook());
}
function hamMood(){
  if(ui.hamMood&&ui.hamMood.until>Date.now())return ui.hamMood.m;
  {const pz=pauseNow();if(pz&&pz.kind==='Krank')return'sick'}
  const t=today(),h=new Date().getHours(),s=dailyStreak();
  const ws=state.workouts.filter(w=>!w.demo),last=ws.reduce((a,w)=>w.day>a?w.day:a,'');
  const lw=ws.reduce((a,w)=>(w.end||0)>a?(w.end||0):a,0);
  if(lw&&Date.now()-lw<2*36e5)return'tired';
  const gap=last?Math.round((parseDay(t)-parseDay(last))/864e5):99;
  if(gap>=4&&!s.todayOk&&ws.length)return'sad';
  if(h>=23||h<5)return'sleep';
  if(h>=22||h<6)return'sleepy';
  return'happy';
}
function hamSvg(st,mood,cls,o){
  o=o||hamOpts();
  const F=(HAM_FUR.find(f=>f[0]===o.fur)||HAM_FUR[0])[2],B=F[0],C=F[1],D=F[2],P=F[3],K='#2b1d14';
  const chub=o.chub?7:0;
  const still=['sad','tired','love','sick','sleep','thumb','facepalm'].includes(mood);
  let s='<svg class="ham '+(cls||'')+(o.glow||o.fur==='golden'||st>=6?' hglow':'')+'" viewBox="0 0 120 120" aria-hidden="true"><g class="hb">';
  if(st>=6)s+='<ellipse cx="60" cy="70" rx="57" ry="50" fill="#ffd34d" opacity=".12"/><ellipse cx="60" cy="70" rx="49" ry="43" fill="#ffd34d" opacity=".1"/>';
  /* Futterschälchen: leer, wenn er hungrig ist, voll, wenn das Proteinziel geschafft ist */
  if(o.fed||o.hungry)s+='<path d="M3 103 h26 q-2 10 -13 10 q-11 0 -13 -10z" fill="#5b8def"/><path d="M3 103 h26" stroke="#3f6fd0" stroke-width="2" stroke-linecap="round"/>'+(o.fed?'<ellipse cx="11" cy="101" rx="3" ry="2" fill="#d9a25f"/><ellipse cx="17" cy="100" rx="3" ry="2" fill="#c4874a"/><ellipse cx="22" cy="101.5" rx="3" ry="2" fill="#d9a25f"/>':'');
  if(o.out==='cape')s+='<path d="M34 50 Q60 44 86 50 L98 108 Q60 116 22 108 Z" fill="#d8344a"/><path d="M34 50 Q60 44 86 50" stroke="#a0202f" stroke-width="3" fill="none"/>';
  s+='<ellipse cx="60" cy="113" rx="'+(30+st*2+chub)+'" ry="4.5" fill="#000" opacity=".22"/>';
  s+='<ellipse cx="46" cy="107" rx="9" ry="5" fill="'+P+'"/><ellipse cx="74" cy="107" rx="9" ry="5" fill="'+P+'"/>';
  const bw=30+st*2.2+chub;
  s+='<ellipse cx="60" cy="'+(81+chub/3)+'" rx="'+bw+'" ry="'+(28+chub/2)+'" fill="'+B+'"/>';
  if(st>=3&&!chub)s+='<ellipse cx="60" cy="74" rx="'+(bw+3)+'" ry="17" fill="'+B+'"/>';
  const fb=o.fed&&!chub?5:0;
  s+='<ellipse cx="60" cy="'+(87+chub/3)+'" rx="'+(18+st+chub*1.4+fb)+'" ry="'+(18+chub/2+fb*0.7)+'" fill="'+C+'"/>';
  if(st>=5&&!chub)s+='<path d="M30 62 Q60 50 90 62 L84 70 Q60 62 36 70 Z" fill="'+B+'"/><path d="M40 66 q20 -7 40 0" stroke="'+D+'" stroke-width="1.4" fill="none" opacity=".5"/>';
  if(st>=4&&!chub)s+='<path d="M55 86 h4 M61 86 h4 M55 92 h4 M61 92 h4 M56 98 h3 M61 98 h3" stroke="'+D+'" stroke-width="1.6" stroke-linecap="round"/>';
  /* Arme */
  const up=mood==='cheer',flex=(st>=2&&!still)||up,armsUp=[];
  if(flex){
    const t=4+Math.max(st,1)*1.3,sx=60-bw+6;
    const arm=m=>'<g'+(m?' transform="translate(120,0) scale(-1,1)"':'')+'><path d="M'+sx+' 78 Q'+(sx-14)+' 80 '+(sx-17)+' 70" stroke="'+B+'" stroke-width="'+(t*2)+'" stroke-linecap="round" fill="none"/><circle cx="'+(sx-9)+'" cy="'+(73-st*0.3)+'" r="'+(t*0.95+1)+'" fill="'+B+'"/><path d="M'+(sx-17)+' 70 L'+(sx-17)+' 56" stroke="'+B+'" stroke-width="'+(t*1.6)+'" stroke-linecap="round"/><circle cx="'+(sx-17)+'" cy="53" r="'+(4.5+st*0.6)+'" fill="'+P+'"/><path d="M'+(sx-10)+' 72 q3 -3 6 0" stroke="'+D+'" stroke-width="1.2" fill="none" opacity=".6"/>'+(st>=5?'<path d="M'+(sx-12)+' 76 q-2 -4 1 -8 M'+(sx-18)+' 66 q2 -4 0 -8" stroke="'+D+'" stroke-width="1.1" fill="none" opacity=".55"/>':'')+'</g>';
    armsUp.push(arm(false),arm(true));
  }else if(st>=1&&!still){
    s+='<ellipse cx="44" cy="78" rx="5.5" ry="4.5" fill="'+P+'"/>';
    s+='<g class="hdb"><ellipse cx="'+(60+bw-4)+'" cy="84" rx="6.5" ry="9" fill="'+B+'"/><rect x="'+(60+bw-15)+'" y="93" width="24" height="3.4" rx="1.7" fill="#7b8794"/><rect x="'+(60+bw-18)+'" y="87.5" width="6" height="14" rx="2" fill="#4a5563"/><rect x="'+(60+bw+6)+'" y="87.5" width="6" height="14" rx="2" fill="#4a5563"/><circle cx="'+(60+bw-3)+'" cy="94.5" r="4.2" fill="'+P+'"/></g>';
  }else s+='<ellipse cx="49" cy="77" rx="5.5" ry="4.5" fill="'+P+'"/><ellipse cx="71" cy="77" rx="5.5" ry="4.5" fill="'+P+'"/>';
  s+=armsUp.join('');
  if(mood==='sick')s+='<path d="M14 92 Q60 70 106 92 L108 113 Q60 120 12 113 Z" fill="#7aa7e8"/><path d="M14 92 Q60 70 106 92" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/><path d="M30 100 l8 8 M50 96 l8 8 M70 96 l8 8 M90 100 l6 6" stroke="#5a86c8" stroke-width="2.4" stroke-linecap="round"/>';
  if(mood==='sleep')s+='<path d="M14 90 Q60 72 106 90 L108 113 Q60 120 12 113 Z" fill="#6c7bd8"/><path d="M14 90 Q60 72 106 90" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/><circle cx="40" cy="102" r="2.4" fill="#fff" opacity=".6"/><circle cx="62" cy="98" r="2.4" fill="#fff" opacity=".6"/><circle cx="84" cy="103" r="2.4" fill="#fff" opacity=".6"/>';
  /* Kopf */
  s+='<circle cx="35" cy="24" r="10" fill="'+B+'"/><circle cx="35" cy="24" r="5.8" fill="#f4a6a6"/><circle cx="85" cy="24" r="10" fill="'+B+'"/><circle cx="85" cy="24" r="5.8" fill="#f4a6a6"/>';
  s+='<ellipse cx="60" cy="47" rx="'+(33+chub/2)+'" ry="28" fill="'+B+'"/><ellipse cx="60" cy="57" rx="'+(23+chub/2)+'" ry="16" fill="'+C+'"/>';
  s+='<path d="M54 22 q6 -6 12 0" stroke="'+D+'" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>';
  if(st>=2&&mood!=='sleep'&&!['cap','santa','witch','headband','ninja','viking','astro'].includes(o.out))s+='<path d="M28 35 q32 -12 64 0" stroke="#ef4f5f" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M91 35 l9 -4 l-2 8 z M91 35 l8 6 l-8 1 z" fill="#ef4f5f"/><path d="M48 30.5 h24" stroke="#fff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/>';
  /* Gesicht */
  const eyes='<g class="heye"><circle cx="47" cy="46" r="6" fill="'+K+'"/><circle cx="73" cy="46" r="6" fill="'+K+'"/><circle cx="49.2" cy="43.6" r="2.2" fill="#fff"/><circle cx="75.2" cy="43.6" r="2.2" fill="#fff"/><circle cx="45" cy="48.5" r="1" fill="#fff"/><circle cx="71" cy="48.5" r="1" fill="#fff"/></g>';
  if(mood==='sleepy'||mood==='sleep')s+='<path d="M41 47 q6 4 12 0 M67 47 q6 4 12 0" stroke="'+K+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  else if(mood==='tired')s+='<path d="M41 46 h12 M67 46 h12" stroke="'+K+'" stroke-width="2.6" stroke-linecap="round"/><path d="M42 49 q5 3 10 0 M68 49 q5 3 10 0" stroke="'+K+'" stroke-width="1.4" fill="none" opacity=".5"/><path d="M88 30 q3 6 0 9 q-3 -3 0 -9z" fill="#7cc3ff" class="hsw"/><path d="M30 36 q2.5 5 0 7 q-2.5 -2 0 -7z" fill="#7cc3ff" class="hsw hsw2"/>';
  else if(mood==='sick')s+='<path d="M41 47 q6 3.5 12 0 M67 47 q6 3.5 12 0" stroke="'+K+'" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M42 44 h10 M68 44 h10" stroke="'+K+'" stroke-width="1.2" opacity=".35"/>';
  else if(mood==='cheer'||mood==='love'||mood==='thumb')s+='<path d="M41 48 q6 -7 12 0 M67 48 q6 -7 12 0" stroke="'+K+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  else{
    s+=eyes;
    if(mood==='sad')s+='<path d="M39 37 l11 3 M81 37 l-11 3" stroke="'+K+'" stroke-width="2" stroke-linecap="round"/><path d="M80 52 q2.5 5 0 7 q-2.5 -2 0 -7z" fill="#7cc3ff"/>';
    if(mood==='angry')s+='<path d="M39 35 l12 6 M81 35 l-12 6" stroke="'+K+'" stroke-width="2.6" stroke-linecap="round"/><path d="M92 20 l4 -4 M95 24 l5 -1 M90 16 l0 -5" stroke="#ef4f5f" stroke-width="2.2" stroke-linecap="round"/>';
  }
  if(o.out==='sun')s+='<path d="M36 42 h48" stroke="#111" stroke-width="2.4"/><rect x="37" y="40" width="19" height="12" rx="5" fill="#111"/><rect x="64" y="40" width="19" height="12" rx="5" fill="#111"/><path d="M41 43 l5 0" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/><path d="M68 43 l5 0" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>';
  const ck=mood==='angry'?'#ef4f5f':'#f59a9a';
  s+='<ellipse cx="37" cy="58" rx="'+(6.5+chub/3)+'" ry="'+(3.8+chub/4)+'" fill="'+ck+'" opacity="'+(mood==='angry'||mood==='love'?.85:.6)+'"/><ellipse cx="83" cy="58" rx="'+(6.5+chub/3)+'" ry="'+(3.8+chub/4)+'" fill="'+ck+'" opacity="'+(mood==='angry'||mood==='love'?.85:.6)+'"/>';
  s+='<ellipse cx="60" cy="53.5" rx="'+(mood==='sick'?4.2:3.2)+'" ry="'+(mood==='sick'?3.2:2.3)+'" fill="'+(mood==='sick'?'#e2445a':'#e57b8a')+'"/>';
  if(mood==='sick')s+='<path d="M61 61 l17 -6" stroke="#e9eef3" stroke-width="3.4" stroke-linecap="round"/><circle cx="79.5" cy="54.5" r="2.8" fill="#ef4f5f"/><ellipse cx="60" cy="61" rx="3" ry="2.2" fill="'+K+'"/><rect x="45" y="19" width="30" height="10" rx="5" fill="#9fd3ff" opacity=".95"/><path d="M50 24 h20" stroke="#fff" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>';
  if(mood==='sad')s+='<path d="M54 62 q6 -4.5 12 0" stroke="'+K+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  else if(mood==='sleep')s+='<ellipse cx="60" cy="60.5" rx="2.4" ry="2.4" fill="'+K+'"/><text x="90" y="24" font-size="14" font-weight="800" fill="var(--accent)" class="hz">Z</text><text x="102" y="12" font-size="10" font-weight="800" fill="var(--accent)" class="hz hz2">z</text>';
  else if(mood==='facepalm')s+='<path d="M54 62 h12" stroke="'+K+'" stroke-width="2" stroke-linecap="round"/>';
  else if(mood==='sleepy')s+='<ellipse cx="60" cy="60" rx="2.6" ry="2" fill="'+K+'"/><text x="92" y="20" font-size="11" font-weight="800" fill="var(--accent)" class="hz">z</text><text x="100" y="11" font-size="8" font-weight="800" fill="var(--accent)" class="hz hz2">z</text>';
  else if(mood==='tired')s+='<ellipse cx="60" cy="61" rx="3.4" ry="2.8" fill="'+K+'"/>';
  else if(mood==='angry')s+='<path d="M54 62 h12" stroke="'+K+'" stroke-width="2" stroke-linecap="round"/>';
  else if(mood==='cheer'||mood==='thumb')s+='<path d="M52 57.5 q8 10 16 0 z" fill="'+K+'"/><path d="M55 61 q5 3 10 0" fill="#e57b8a"/>';
  else s+='<rect x="57.6" y="58.2" width="4.8" height="4.2" rx="1" fill="#fff"/><path d="M53.5 57 q3.25 3.6 6.5 0 q3.25 3.6 6.5 0" stroke="'+K+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  if(mood==='love')s+='<g class="hht"><path d="M92 22 c0 -4 6 -4 6 0 c0 -4 6 -4 6 0 c0 4 -6 7 -6 9 c0 -2 -6 -5 -6 -9z" fill="#ff6b8b"/><path d="M14 30 c0 -3 4.5 -3 4.5 0 c0 -3 4.5 -3 4.5 0 c0 3 -4.5 5 -4.5 7 c0 -2 -4.5 -4 -4.5 -7z" fill="#ff6b8b"/></g>';
  if(st>=3&&!chub)s+='<path d="M46 79 q7 4.5 14 0 M60 79 q7 4.5 14 0" stroke="'+D+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  if(st>=4)s+='<path d="M41 71 q19 14 38 0" stroke="#f5c542" stroke-width="2.8" stroke-dasharray="3 1.6" fill="none"/><circle cx="60" cy="79" r="4.6" fill="#f5c542" stroke="#c9961c" stroke-width="1"/><text x="60" y="81.4" text-anchor="middle" font-size="6" font-weight="800" fill="#7a5a08">$</text>';
  /* Hüte und Schleife */
  if(o.out==='bow')s+='<g transform="translate(84,14) rotate(18)"><path d="M0 0 l-11 -7 v14z M0 0 l11 -7 v14z" fill="#ff6b9a"/><circle r="3.4" fill="#e04a7c"/></g>';
  if(o.out==='cap')s+='<path d="M29 32 Q31 8 60 8 Q89 8 91 32 Z" fill="#3f7ee8"/><path d="M60 8 v24" stroke="#2c5fb8" stroke-width="1.5"/><circle cx="60" cy="9" r="2.6" fill="#2c5fb8"/><path d="M86 30 Q104 28 110 34 Q96 38 84 35 Z" fill="#2c5fb8"/>';
  if(o.out==='party')s+='<path d="M48 23 L60 -6 L72 23 Z" fill="#b07cff"/><path d="M52 14 l4 0 M60 5 l3 0 M63 17 l4 0" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="-6" r="4" fill="#ffe27a"/><path d="M47 23 h26" stroke="#ff6b9a" stroke-width="3.4" stroke-linecap="round"/>';
  if(o.out==='santa')s+='<path d="M30 30 Q40 2 70 4 Q92 6 100 26 L92 26 Q84 14 72 14 Q50 14 30 30Z" fill="#d8344a"/><path d="M27 31 Q60 15 92 28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="99" cy="28" r="5.5" fill="#fff"/>';
  if(o.out==='witch')s+='<path d="M22 30 Q60 18 98 30 Q60 36 22 30Z" fill="#2a2140"/><path d="M42 27 L58 -6 L66 -2 L78 27 Z" fill="#2a2140"/><path d="M44 24 Q60 20 77 24" stroke="#ff9a3c" stroke-width="3.2" fill="none"/>';
  if(o.out==='headband'||o.out==='ninja'){const c=o.out==='ninja'?'#1d1d28':'#ff4d6d';s+='<path d="M27 33 Q60 20 93 33" stroke="'+c+'" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92 33 q12 2 16 12 M92 33 q10 -4 18 2" stroke="'+c+'" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+(o.out==='ninja'?'<circle cx="60" cy="28" r="3.2" fill="#c9c9d6"/>':'<path d="M44 27 h4 M72 27 h4" stroke="#fff" stroke-width="2"/>')}
  if(o.out==='belt')s+='<rect x="'+(60-bw+6)+'" y="83" width="'+(2*bw-12)+'" height="10" rx="3" fill="#6b3a1f"/><rect x="53" y="81" width="14" height="14" rx="2" fill="#f5c542" stroke="#9c7412" stroke-width="1.6"/><rect x="57" y="85" width="6" height="6" fill="#6b3a1f"/>';
  if(o.out==='viking')s+='<path d="M30 30 Q30 6 60 6 Q90 6 90 30 Z" fill="#8a929c"/><path d="M30 30 h60" stroke="#5d646d" stroke-width="5"/><path d="M60 6 v24" stroke="#5d646d" stroke-width="3"/><path d="M31 24 Q16 18 14 2 Q24 12 34 14 Z M89 24 Q104 18 106 2 Q96 12 86 14 Z" fill="#f3ead8" stroke="#c9b98f" stroke-width="1.4"/>';
  if(o.out==='astro')s+='<circle cx="60" cy="42" r="42" fill="#bfe6ff" fill-opacity=".18" stroke="#e8eef6" stroke-width="4"/><path d="M34 22 Q42 12 54 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>';
  if(o.out==='crown')s+='<path d="M40 22 L42 4 L51 14 L60 1 L69 14 L78 4 L80 22 Z" fill="#f5c542" stroke="#c9961c" stroke-width="1.4"/><circle cx="60" cy="15" r="2.6" fill="#ef4f5f"/><circle cx="48" cy="18" r="1.8" fill="#5ea8ff"/><circle cx="72" cy="18" r="1.8" fill="#5ea8ff"/>';
  if(mood==='sleep'&&!['cap','santa','witch','party','crown','viking','astro'].includes(o.out))s+='<path d="M32 30 Q46 2 80 8 Q98 14 104 34 Q96 24 84 22 Q58 18 32 30Z" fill="#6c7bd8"/><path d="M30 31 Q60 17 88 24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="104" cy="35" r="5" fill="#fff"/>';
  if(mood==='thumb')s+='<path d="M'+(60+bw-6)+' 82 Q'+(60+bw+8)+' 76 '+(60+bw+9)+' 60" stroke="'+B+'" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="'+(60+bw+9)+'" cy="57" r="7.5" fill="'+P+'"/><rect x="'+(60+bw+6.5)+'" y="42" width="6" height="13" rx="3" fill="'+P+'"/><path d="M'+(60+bw+4)+' 56 h9 M'+(60+bw+4)+' 60 h9" stroke="'+D+'" stroke-width="1" opacity=".5"/>';
  if(mood==='facepalm')s+='<path d="M'+(60-bw+8)+' 84 Q'+(60-bw-2)+' 66 46 52" stroke="'+B+'" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="56" cy="44" rx="17" ry="9.5" fill="'+P+'" transform="rotate(-8 56 44)"/><path d="M47 39 v9 M54 37 v10 M61 37 v10 M68 39 v8" stroke="'+D+'" stroke-width="1.1" opacity=".45" stroke-linecap="round"/><path d="M88 30 q3 6 0 9 q-3 -3 0 -9z" fill="#7cc3ff"/>';
  if(st>=4||o.glow||o.fur==='golden')s+='<path d="M98 30 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2z" fill="#ffe27a" class="hsp"/>'+(o.glow||o.fur==='golden'?'<path d="M14 60 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5z" fill="#ffe27a" class="hsp hsp2"/>':'');
  return s+'</g></svg>';
}
function hamLines(){
  const m0=hamMood();if(m0==='angry'||m0==='love'||m0==='sick'||hamGoldNow())return hamLines0();
  const p=hamPri(),r=hamLines0().filter(x=>!p.includes(x)&&!(/^Heute steht /.test(x)&&p.some(y=>/-Tag!/.test(y))));return p.concat(r);
}
function hamLines0(){
  const t=today(),I=dayIdx(),s=dailyStreak(),mood=hamMood(),h=new Date().getHours(),nm=SET().name,out=[];
  if(mood==='angry')return['Hey! Ich bin doch kein Knopf! 😤'];
  if(mood==='love')return['Hrrr … 🥰 Weiter so, genau da.'];
  if(mood==='sleep')return['Zzz … 😴','Psst … er schläft. Und du solltest das auch. 🌙','Schlaf ist der beste Muskelaufbau. Gute Nacht! 💤'];
  if(mood==='sick')return['Gute Besserung! 🤒 Ich pass auf die Streak auf.','Viel schlafen, viel trinken. Training kann warten.','Wenn es dir besser geht, starten wir leicht. Mit etwa 70 % der Gewichte.'];
  if(hamGoldNow())return['✨ Psst … ich bin heute golden. Tipp mich an!'];
  const hol=hamHoliday();if(hol)out.push(hol.line);
  if(mood==='sad')return out.concat(['Ich hab dich vermisst! Wie wär’s mit einem kurzen Training heute?','Meine Hanteln setzen schon Staub an … 🥺','Komm, nur 20 Minuten. Ich zähl für dich mit!']);
  if(mood==='tired')out.push('Puh, das war hart. Jetzt Protein! 🥛','Ich bin platt. Du hoffentlich auch. 😮‍💨');
  if(mood==='sleepy')out.push('Gähn … Schlaf ist Muskelaufbau. Ab ins Bett! 😴','Ich träum schon von neuen Rekorden …');
  const L=hamLook();if(L.chub)out.push('Ich werd langsam pummelig … wir sollten mal wieder trainieren. 🍩');
  if(L.glow)out.push('Schau mal, wie mein Fell glänzt! Das macht deine Streak. ✨');
  if(L.fed)out.push('Pappsatt! 🥜 Proteinziel geschafft, ich bin kugelrund.');
  if(L.hungry)out.push('Mein Schälchen ist leer … 🥣 Noch '+fmt(Math.max(0,pGoal()-(I.prot[t]||0)))+' g Protein heute.');
  const tp=plannedTpl(t);if(tp&&!I.wd[t])out.push('Heute steht '+tp.name+' an. Ich mach mich schon warm! 💪');
  const miss=Math.max(0,pGoal()-(I.prot[t]||0));if(pGoal()>0&&miss>0&&h>=11)out.push('Noch '+fmt(miss)+' g Protein heute. Skyr oder Quark? 🥛');
  const w=(state.water[t]||0),wg=state.goals.water||3000;if(w<wg&&h>=10&&h<22)out.push('Trink mal was 💧 Noch '+fmt((wg-w)/1000,1)+' l bis zum Ziel.');
  if(s.todayOk)out.push('Tag gesichert! '+s.cur+' '+(s.cur===1?'Tag':'Tage')+' Streak 🔥','Stark heute'+(nm?', '+nm:'')+'! Ich bin stolz auf dich.');
  else if(s.cur>0)out.push('Unsere Streak steht bei '+s.cur+' '+(s.cur===1?'Tag':'Tagen')+'. Halten wir sie! 🔥');
  {const g=coachGoal();if(g){const c=coachInfo(g);if(c.cur)out.push('Noch '+fmt(c.left,1)+' kg bis '+fmt(g.kg)+' kg '+c.ex.name+'. Wir kriegen das! 🎯')}}
  const x=xpInfo(),st=hamStage(x.lv),nx=HAM_ST[st+1];
  if(nx)out.push('Ab Level '+nx[0]+' werde ich zum '+nx[1]+'. Noch '+(nx[0]-x.lv)+' Level!');
  if(!out.length)out.push('Hey'+(nm?' '+nm:'')+'! Schön, dass du da bist.','Pump-Tag? Ich bin dabei! 💪','Jeder Satz zählt. Auch der letzte. 😤');
  return out;
}
function hamFurChips(cur,act){
  const ok=(state.hamGold||[]).length>0||VIP;
  return'<div class="hamfur">'+HAM_FUR.filter(f=>f[0]!=='golden'||ok).map(f=>'<button class="hamfc" data-act="'+act+'" data-v="'+f[0]+'" aria-pressed="'+(cur===f[0])+'"><span style="background:'+f[2][0]+';box-shadow:inset 0 -6px 0 '+f[2][1]+'"></span><small>'+f[1]+'</small></button>').join('')+'</div>';
}
function hamSheet(d){
  const x=xpInfo(),st=hamStage(x.lv),o=Object.assign(hamOpts(),{fur:d.fur||'gold'});
  return hdr('Dein Hamster')+
    '<div class="hamsh">'+hamSvg(st,'happy','big',o)+'</div>'+
    '<label class="field"><span>Name</span><input class="in l" data-d="name" maxlength="16" value="'+esc(d.name)+'" placeholder="Hamsti"></label>'+
    '<div class="field"><span>Fellfarbe</span>'+hamFurChips(d.fur||'gold','ham-fur')+'</div>'+
    '<div class="label">Er wächst mit deinem Level</div><div class="hamst">'+HAM_ST.map((h,i)=>'<div class="'+(i<=st?'on':'')+(i===st?' cur':'')+'">'+hamSvg(i,'happy','',Object.assign({},o,{glow:false,chub:0}))+'<b>'+h[1]+'</b><small>'+(i<=st?(i===st?'jetzt':'geschafft'):'ab Level '+h[0])+'</small></div>').join('')+'</div>'+
    '<p class="small muted" style="margin:0">Seine Laune hängt an dir: Trainierst du länger nicht, wird er traurig. Nachts ist er müde. Outfits findest du im Spind. Und er hat ein paar Geheimnisse …</p>'+
    '<button class="btn primary" data-act="ham-save">Speichern</button>';
}
/* kleiner Hamster am Rand: guckt raus, wo er nicht stört */
let hamT=0,hamScrollT=0;
function hamKey(st,mood){const o=hamOpts();return st+'|'+mood+'|'+o.fur+'|'+o.out+'|'+o.glow+'|'+o.chub+'|'+o.fed+'|'+o.hungry}
function hamPeekPaint(){
  let el=document.getElementById('hampeek');
  /* nie zwei Hamster gleichzeitig: steht schon einer auf der Seite (Essen, Erholung, Training), bleibt der kleine am Rand weg */
  const tr=document.getElementById('hamtr'),other=document.querySelector('#main svg.ham')||(tr&&!tr.hidden&&tr.offsetParent);
  const show=state&&hamOn()&&ui.tab!=='home'&&!ui.sheet&&!ui.picker&&!document.body.classList.contains('has-dock')&&!other&&!document.getElementById('rkup')&&!document.getElementById('lvup');
  if(!show){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('button');el.id='hampeek';el.dataset.act='ham-peek';el.dataset.ham='1';document.body.appendChild(el)}
  const st=hamStage(xpInfo().lv),mood=hamMood(),k=hamKey(st,mood);
  if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=hamSvg(st,mood,'')+'<span class="hpb"></span>'}
  const nv=document.querySelector('nav');if(nv)el.style.bottom=Math.max(0,nv.offsetHeight-30)+'px';
  el.setAttribute('aria-label',LANG==='en'?hamName()+' says something':hamName()+' sagt etwas');el.hidden=false;
  /* ab und zu springt er beim Tab-Wechsel groß raus und sagt etwas */
  if(el.dataset.tab!==ui.tab){el.dataset.tab=ui.tab;if(Math.random()<.2&&!RM()&&Date.now()-hamBigAt>180000){hamBigAt=Date.now();clearTimeout(hamBigT);hamBigT=setTimeout(()=>{if(el.hidden)return;el.classList.add('big');hamPeekSay();setTimeout(()=>el.classList.remove('big'),4200)},700)}}
}
let hamBigT=0,hamBigAt=0;
function hamPeekSay(txt){
  const el=document.getElementById('hampeek');if(!el||el.hidden)return;const L=hamLines();ui.hamI=(ui.hamI||0)+1;
  const t=txt||L[ui.hamI%L.length];el.querySelector('.hpb').textContent=t;el.classList.add('out');buzz(10);
  clearTimeout(hamT);hamT=setTimeout(()=>el.classList.remove('out','big'),clamp(2500+String(t).length*45,3000,6500));
}
window.addEventListener('scroll',()=>{const el=document.getElementById('hampeek');if(!el||el.hidden)return;el.classList.add('hide');el.classList.remove('out','big');clearTimeout(hamScrollT);hamScrollT=setTimeout(()=>el.classList.remove('hide'),900)},{passive:true});
/* Laune kurz überschreiben (sauer, verliebt, jubelt) und alle sichtbaren Hamster neu zeichnen */
function hamFeel(m,ms,line){
  ui.hamMood={m:m,until:Date.now()+ms};
  const st=hamStage(xpInfo().lv);
  document.querySelectorAll('.hamc-h,#hampeek,#hamtr .hamtr-h').forEach(h=>{const old=h.querySelector('svg.ham');if(old)old.outerHTML=hamSvg(st,m,old.classList.contains('big')?'big':'')});
  const c=document.querySelector('.hamc .hamb');if(c&&line)c.textContent=line;
  if(line){const p=document.getElementById('hampeek');if(p&&!p.hidden)hamPeekSay(line);hamTrSay(line)}
  clearTimeout(hamFeel.t);hamFeel.t=setTimeout(()=>{ui.hamMood=null;hamRefresh()},ms);
}
function hamRefresh(){
  const st=hamStage(xpInfo().lv),mood=hamMood();
  document.querySelectorAll('.hamc-h,#hampeek,#hamtr .hamtr-h').forEach(h=>{const old=h.querySelector('svg.ham');if(old)old.outerHTML=hamSvg(st,mood,old.classList.contains('big')?'big':'')});
  const p=document.getElementById('hampeek');if(p)p.dataset.k=hamKey(st,mood);
}
function hamAnim(cls,ms){
  if(RM())return;
  document.querySelectorAll('.hamc-h svg.ham,#hampeek svg.ham,#hamtr svg.ham').forEach(h=>{h.classList.remove(cls);void h.getBoundingClientRect();h.classList.add(cls);setTimeout(()=>h.classList.remove(cls),ms||900)});
}
/* Geheimnis 1: zu oft antippen macht ihn sauer */
function hamTap(){
  const n=Date.now();ui.hamTaps=(ui.hamTaps||[]).filter(t=>n-t<3000);ui.hamTaps.push(n);
  if(ui.hamTaps.length>=8&&!(ui.hamMood&&ui.hamMood.m==='angry')){ui.hamTaps=[];hamFeel('angry',6000,'Hey! Ich bin doch kein Knopf! 😤');hamAnim('roll',2200);buzz([30,40,30]);return true}
  return false;
}
/* Geheimnis 2: lange drücken = streicheln */
let hamPress=0,hamPressed=false;
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-ham]');if(!h||!state)return;hamPressed=false;clearTimeout(hamPress);
  hamPress=setTimeout(()=>{hamPressed=true;hamFeel('love',5000,'Hrrr … 🥰 Weiter so, genau da.');hamAnim('pet',1600);buzz([12,60,12,60,12])},600)},{passive:true});
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(hamPress),{passive:true}));
/* Geheimnis 3: Handy schütteln */
let hamShakeT=0;
window.addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity||e.acceleration;if(!a||!state||!hamOn())return;
  const m=Math.sqrt((a.x||0)**2+(a.y||0)**2+(a.z||0)**2);
  if(m>28&&Date.now()-hamShakeT>4000&&document.querySelector('.hamc-h svg.ham,#hampeek:not([hidden]) svg.ham,#hamtr svg.ham')){hamShakeT=Date.now();hamFeel(hamMood()==='angry'?'angry':'sad',3000,'Uiii! Nicht schütteln! 😵‍💫');hamAnim('tumble',1500);buzz(40)}},{passive:true});
/* Geheimnis 4: Goldhamster fangen */
function hamGoldCatch(){
  if(!hamGoldNow())return false;
  state.hamGold=(state.hamGold||[]).concat([today()]);save();
  if(typeof fxRain==='function'&&!RM())fxRain(60,'gold');buzz([20,40,20,40,60]);
  toast('✨ Goldhamster gefunden! Neue Fellfarbe und Outfit „Goldfell“ frei');
  hamFeel('cheer',4000,'Du hast mich gefunden! ✨ Ab jetzt gibt’s Goldglanz für mich.');return true;
}
/* Training: kleiner Hamster über der Leiste, macht passiv mit */
function hamTrPaint(){
  let el=document.getElementById('hamtr');
  const dock=document.querySelector('.dock');
  const show=state&&hamOn()&&state.active&&ui.tab==='train'&&dock&&!ui.sheet;
  if(!show){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='hamtr';el.innerHTML='<button class="hamtr-h" data-act="ham-tr" data-ham="1"></button><span class="hamtrb"></span>';document.body.appendChild(el)}
  const st=hamStage(xpInfo().lv),mood=ui.hamMood&&ui.hamMood.until>Date.now()?ui.hamMood.m:'happy',k=hamKey(st,mood);
  const b=el.querySelector('.hamtr-h');if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=hamSvg(st,mood,'')+'<span class="hrep" aria-hidden="true"><svg viewBox="0 0 40 14"><rect x="6" y="5.5" width="28" height="3" rx="1.5" fill="#9aa6b4"/><rect x="1" y="1" width="7" height="12" rx="2" fill="#4a5563"/><rect x="32" y="1" width="7" height="12" rx="2" fill="#4a5563"/></svg></span>'}
  b.setAttribute('aria-label',LANG==='en'?'Tap '+hamName():hamName()+' antippen');
  const rb=document.getElementById('restbar');
  let top=dock.offsetTop;if(rb&&!rb.hidden&&rb.offsetHeight)top=Math.min(top,rb.offsetTop);
  el.style.bottom=Math.max(0,innerHeight-top-8)+'px';el.hidden=false;
}
let hamTrT=0;
function hamTrSay(txt,cls,ms){
  const el=document.getElementById('hamtr');if(!el||el.hidden)return;
  if(cls)hamAnim(cls,cls==='cheer'?1400:800);
  if(!txt)return;el.querySelector('.hamtrb').textContent=txt;el.classList.add('say');
  clearTimeout(hamTrT);hamTrT=setTimeout(()=>el.classList.remove('say'),ms||3400);
}
function hamTrSet(ei,si,pr){
  if(!hamOn())return;
  if(pr){hamFeel('thumb',2600,'NEUER REKORD! 👍 Ich wusste es!');hamTrSay(null,'cheer');return}
  {const s=state.active&&state.active.exercises[ei]&&state.active.exercises[ei].sets[si];hamReps(s?Math.round(num(s.reps)):0)}
  const e=state.active&&state.active.exercises[ei];const left=e?e.sets.filter(s=>!s.done).length:0;
  if(e&&left===1){hamTrSay('Letzter Satz! Alles raus! 🔥','lift');return}
  /* 2.12: keine allgemeinen Sprüche mehr nach jedem Satz, nur eine kleine Bewegung */
  hamTrSay(null,'lift');
}
/* 2.16 hebt seine Mini-Hantel so oft, wie du Wiederholungen gemacht hast */
function hamReps(n){
  const r=document.querySelector('#hamtr .hrep');if(!r||RM()||!(n>0))return;n=Math.min(n,15);
  r.style.animation='none';void r.offsetWidth;r.style.animation='hrepUp .42s ease-in-out '+n;
  clearTimeout(hamReps.t);hamReps.t=setTimeout(()=>{r.style.animation=''},n*420+60);
}
/* Hamster an weiteren Stellen: kleine Zeile mit Sprechblase, bei besonderen Momenten groß */
function hamSay(mood,line,big){
  if(!hamOn()||!line)return'';
  return'<div class="hamc hamin'+(big?' big':'')+'"><span class="hamc-h">'+hamSvg(hamStage(xpInfo().lv),mood,big?'big':'')+'</span><div class="hamc-b"><div class="hamb">'+esc(line)+'</div></div></div>';
}
function hamRec(r,sc){
  if(!r)return hamSay('sleepy','Wie hast du geschlafen? Trag es unten ein, dann sag ich dir, wie hart du heute ran kannst. 💤');
  const sl=num(r.sleep);
  if(sl&&sl<6)return hamSay('tired','Nur '+fmt(sl,1)+' h Schlaf … Heute lieber etwas leichter und früher ins Bett. 😴',true);
  if(sc>=80)return hamSay('cheer','Voll erholt! Heute sind Rekorde drin. 🔥',true);
  if(sc<50)return hamSay('tired','Dein Körper braucht Pause. Spazieren gehen zählt auch. 🚶');
  return hamSay('happy','Solide erholt. Normal trainieren passt.');
}
function hamSum(w,prs,skip){
  if(!hamOn())return'';
  const t=wkVol(w)/1000,n=prs.length,st=hamStage(xpInfo().lv);
  const v=hamVerdict(w,prs),line=v.length?v.join(' '):(n?n+' '+(n===1?'Rekord':'Rekorde')+', ':'')+fmt(t,1)+' t bewegt. '+(wkSets(w)>=20?'Ich bin komplett platt! 😮‍💨':n?'Was für ein Tag! 🏆':'Gute Arbeit. Ich leg mich jetzt hin. 😴');
  const fp=!n&&skip>=3;
  return'<div class="hamc hamsum"><span class="hamc-h">'+hamSvg(st,n?'thumb':fp?'facepalm':'tired','big')+'</span><div class="hamc-b"><div class="hamb">'+(fp?'<span>'+skip+' Sätze ausgelassen? 🤦 Nächstes Mal ziehen wir alle durch.</span> ':'')+'<span>'+esc(line)+'</span>'+'</div></div></div>';
}
function hamAct(act,el){
  if(act==='ham-yax'){state.settings.yaSeen=today();save();render();return true}
  if((act==='ham-poke'||act==='ham-peek')&&!hamPressed&&hamMood()==='sleep'&&!hamGoldNow()){hamFeel('sleepy',3500,'Hm? … *gähn* … Es ist spät. Ab ins Bett! 😴');buzz(10);return true}
  if(act==='ham-poke'){if(hamPressed){hamPressed=false;return true}if(hamGoldCatch()||hamTap())return true;
    ui.hamI=(ui.hamI||0)+1;const c=document.querySelector('.hamc');if(c){const L=hamLines();c.querySelector('.hamb').textContent=L[ui.hamI%L.length];hamAnim('hop',600)}buzz(10);return true}
  if(act==='ham-peek'){if(hamPressed){hamPressed=false;return true}if(hamGoldCatch()||hamTap())return true;hamPeekSay();return true}
  if(act==='ham-tr'){if(hamPressed){hamPressed=false;return true}if(hamTap())return true;const a=state.active,done=a?a.exercises.reduce((s,e)=>s+e.sets.filter(x=>x.done).length,0):0;
    hamTrSay(done?done+' '+(done===1?'Satz':'Sätze')+' geschafft. Weiter! 💪':'Los geht’s! Ich bin bereit. 💪','hop');return true}
  if(act==='ham-name'){const S=state.settings,i=document.getElementById('hamnm'),v=(i&&i.value||'').trim().slice(0,16);
    if(el.dataset.v!=='keep'&&v)S.hamName=v;S.hamNamed=1;save();render();hamFeel('cheer',2400,(v&&el.dataset.v!=='keep'?v:'Hamsti')+'! Gefällt mir. 🥰');return true}
  if(act==='ham-open'){ui.sheet={type:'hamsh',draft:{name:SET().hamName||'',fur:SET().hamFur||'gold'}};renderSheets();return true}
  if(act==='ham-fur'){ui.sheet.draft.fur=el.dataset.v;renderSheets();return true}
  if(act==='ham-save'){const d=ui.sheet.draft;state.settings.hamName=(d.name||'').trim().slice(0,16);state.settings.hamFur=d.fur||'gold';save();ui.sheet=null;renderSheets();render();toast(hamName()+' freut sich 🐹');return true}
  return false;
}
/* 2.17: Heute neu: Kopf, Wochenleiste, Heute-dran-Karte, Hamster, Ringe, Schnellknöpfe, eine Vorrang-Karte */
const tplIco=n=>{n=(n||'').toLowerCase();return/push|brust|drück/.test(n)?'💪':/pull|rücken|zug/.test(n)?'🧗':/bein|leg|unter/.test(n)?'🦵':/ober|upper/.test(n)?'💪':/cardio|lauf/.test(n)?'🏃':'🏋️'};
function tplMin(t){const ws=state.workouts.filter(w=>w.templateId===t.id&&w.end&&!w.demo).slice(-3);
  return ws.length?Math.round(ws.reduce((a,w)=>a+(w.end-w.start),0)/ws.length/6e4/5)*5:Math.max(20,t.exercises.length*10)}
function tplHint(t){const e=t.exercises[0];if(!e)return'';const s=suggest({exId:e.exId,tr:e.reps},{start:Date.now()});
  return s?tl(exById(e.exId).name).split(' ')[0]+': '+(s.kind==='up'?'Ziel ':'')+fmt(s.kg,2)+' × '+e.reps:''}
function hiState(){
  const t=today(),I=dayIdx(),s=dailyStreak(),h=new Date().getHours(),done=state.workouts.filter(w=>w.day===t&&!w.demo);
  const plan=plannedTpl(t),hasPlan=Object.values(state.plan||{}).some(Boolean),miss=Math.max(0,pGoal()-(I.prot[t]||0)),sm=Math.max(0,stepGoal()-stepsOn(t));
  const k=state.active?'active':done.length?'done':(!s.todayOk&&s.cur>0&&h>=19)?'risk':(!plan&&hasPlan)?'rest':'train';
  return{t,I,s,h,done,plan,miss,sm,k};
}
function hiHead(X){
  const nm=SET().name,left=()=>{const m=Math.max(0,Math.round((new Date(new Date().setHours(24,0,0,0))-Date.now())/6e4));return Math.floor(m/60)+' h '+(m%60)+' min'};
  const g=X.k==='done'?'Starke Leistung! 🏆':X.k==='risk'?'Noch '+left()+' ⏳':X.k==='rest'?'Ruhetag 🛋️':X.h<11?'Guten Morgen 👋':X.h<14?'Mahlzeit! 🍽️':X.h<18?(nm?'Hallo <span data-notr>'+esc(nm)+'</span> 👋':'Hallo 👋'):'Guten Abend 🌙';
  const d=parseDay(X.t),sub=WDF[d.getDay()]+', '+d.getDate()+(LANG==='en'?' ':'. ')+MONF[d.getMonth()]+
    (X.k==='done'?' · '+esc(X.done.map(w=>w.name).join(', '))+' erledigt':X.k==='rest'?' · Muskeln wachsen heute':X.k==='train'&&X.plan?' · Trainingstag':'');
  return'<header class="hi-h"><div class="grow"><h2>'+g+'</h2><p>'+sub+'</p></div><a class="hi-st'+(X.s.todayOk?' ok':'')+'" href="#profile" aria-label="Streak '+X.s.cur+' Tage">🔥 '+X.s.cur+'</a></header>';
}
function weekStrip(X){
  const wk=weekStart(X.t);
  return'<div class="wks" aria-label="Diese Woche">'+[0,1,2,3,4,5,6].map(i=>{const d=addDays(wk,i),st=d>X.t?'fut':X.I.wd[d]?'tr':(X.s.st[d]==='ok'?'ok':X.s.st[d]==='frz'?'frz':'');
    return'<span class="wkd '+st+(d===X.t?' now':'')+'"><i>'+(st==='tr'||st==='ok'?'✓':st==='frz'?'❄':'')+'</i><small>'+WD[parseDay(d).getDay()]+'</small></span>'}).join('')+'</div>';
}
function hiCard(X){
  if(X.k==='active'){const A=state.active,n=A.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0);
    return'<a class="hero2 hic" href="#train"><span class="hic-i">'+tplIco(A.name)+'</span><div class="grow"><b>'+esc(A.name)+' läuft</b><small>'+n+' Sätze erledigt · seit '+Math.round((Date.now()-A.start)/6e4)+' min</small></div><span class="btn primary">Weiter</span></a>'}
  if(X.k==='done'){const w=X.done[X.done.length-1],pr=prsFor(w.exercises,state.workouts.filter(x=>x.start<w.start)).length,min=w.end?Math.round((w.end-w.start)/6e4):0;
    return'<button class="hero2 hic done" data-act="wk-info" data-id="'+esc(w.id)+'"><span class="hic-i">✓</span><div class="grow"><b>'+esc(w.name)+' erledigt</b><small>'+(min?min+' min · ':'')+fmt(wkVol(w)/1000,1)+' t'+(pr?' · 🏆 '+pr+' '+(pr===1?'Rekord':'Rekorde'):'')+'</small></div><i class="chev" aria-hidden="true">›</i></button>'}
  if(X.k==='risk'||X.k==='rest'){const need=[];
    if(X.miss>0)need.push('<div class="hneed"><span>🥩 Noch '+fmt(X.miss)+' g Protein</span><button class="btn sm primary" data-act="food-add">Eintragen</button></div>');
    if(X.sm>0)need.push('<div class="hneed"><span>🚶 Noch '+fmt(X.sm)+' Schritte</span>'+(GN()&&hcOn()?'<button class="btn sm" data-act="hc-sync">↻</button>':'<button class="btn sm" data-act="steps-open">Eintragen</button>')+'</div>');
    const n=nextTemplate();
    return'<div class="hero2 hic '+X.k+'"><div class="hic-t"><b>'+(X.k==='risk'?'🔥 Deine '+X.s.cur+'er-Streak wackelt':'😌 Heute zählt Erholung')+'</b><small>'+(need.length?(X.k==='risk'?'Für heute fehlt noch:':'Für die Streak: Proteinziel und '+fmt(stepGoal())+' Schritte'):'Tag gesichert ✓')+'</small></div>'+need.join('')+
      (n?'<button class="link small" data-act="start-tpl" data-id="'+esc(n.t.id)+'">Oder trainieren: '+esc(n.t.name)+' ›</button>':'')+'</div>'}
  const n=nextTemplate();
  if(!n)return'<button class="hero2 hic" data-act="start-free"><span class="hic-i">🏋️</span><div class="grow"><b>Leeres Training</b><small>Noch keine Vorlage. Einfach loslegen.</small></div><span class="btn primary">Start</span></button>';
  const h=tplHint(n.t);
  return'<div class="hero2 hic"><span class="hic-i">'+tplIco(n.t.name)+'</span><div class="grow"><b>'+esc(n.t.name)+(X.plan?' ist heute dran':'')+'</b><small>'+(X.plan?'':esc(n.why)+' · ')+n.t.exercises.length+' Übungen · ca. '+tplMin(n.t)+' min'+(h?' · '+esc(h):'')+'</small></div><button class="btn primary" data-act="start-tpl" data-id="'+esc(n.t.id)+'">Start</button></div>';
}
function hiHam(){
  if(!hamOn())return'';const L=hamLines();if(ui.hamI==null)ui.hamI=0;
  return'<div class="hiham"><button class="hiham-h" data-act="ham-poke" data-ham="1" data-notr aria-label="'+esc(hamName())+'">'+hamSvg(hamStage(xpInfo().lv),hamMood(),'',hamOpts())+'</button><p class="hiham-b">'+esc(L[ui.hamI%L.length])+'</p></div>';
}
function dRing(o){/* zwei Ringe: außen Kalorien, innen Protein */
  const C=(r,p,cl)=>{const c=2*Math.PI*r;return'<circle cx="60" cy="60" r="'+r+'" class="rbg"/><circle cx="60" cy="60" r="'+r+'" class="'+cl+'" stroke-dasharray="'+(clamp(p,0,1)*c).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 60 60)"/>'};
  return'<svg class="dring" viewBox="0 0 120 120" aria-hidden="true">'+C(52,o.k,'rk')+C(38,o.p,'rp')+'</svg>';
}
function hiRings(X){
  const T=totals(dayMeals(X.t)),G=state.goals,wg=G.water||3000,ml=(state.water||{})[X.t]||0,sp=stepsOn(X.t),sg=stepGoal(),left=Math.round((G.kcal||0)-T.kcal);
  const row=(c,l,v,g,u)=>'<div class="rrow"><i style="background:'+c+'"></i><span>'+l+'</span><b>'+v+'</b><small>/ '+g+(u?' '+u:'')+'</small></div>';
  return'<a class="hero2 hirg" href="#food"><div class="hirg-r">'+dRing({k:G.kcal?T.kcal/G.kcal:0,p:G.p?T.p/G.p:0})+'<div class="hirg-c"><b>'+fmt(Math.abs(left))+'</b><small>'+(left>=0?'kcal übrig':'kcal drüber')+'</small></div></div>'+
    '<div class="grow">'+row('var(--accent)','Kalorien',fmt(T.kcal),fmt(G.kcal))+row('var(--good)','Protein',fmt(T.p)+' g',fmt(G.p))+row('#5aa9f0','Wasser',fmt(ml/1000,1),fmt(wg/1000,1),'l')+row('#f2c94c','Schritte',fmt(sp),sg>=1000?fmt(sg/1000)+'k':fmt(sg))+'</div></a>';
}
function hiQuick(X){
  const t=X.t,l=(state.suppLog||{})[t]||[],sn=state.supps.filter(x=>l.includes(x.id)).length,ev=X.h>=19||X.h<4;
  const q=(act,ico,b,s,extra,on)=>'<button class="qk'+(on?' on':'')+'" data-act="'+act+'"'+(extra||'')+'><span>'+ico+'</span><b>'+b+'</b><small>'+s+'</small></button>';
  const r=recToday(),kg=r&&num(r.kg);
  return'<div class="qks">'+q('food-add','🍽️','Essen','+ eintragen')+q('home-water','💧','+250 ml','Wasser',' data-n="250"')+
    (state.supps.length?q('supp-open','💊',sn+' / '+state.supps.length,'Supps','',sn>=state.supps.length):q('goals-open','🎯','Ziele','anpassen'))+
    (ev?q('sleep-open','😴',fmt(sleepGoal())+' h','Schlafziel'):q('rec-checkin','⚖️',kg?fmt(kg,1):'–','Gewicht'))+'</div>';
}
function suppDaySheet(){const t=today(),l=(state.suppLog||{})[t]||[];
  return'<div class="sheet-h"><h3>Supplements heute</h3><button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div><div class="col">'+state.supps.map(x=>{const on=l.includes(x.id);return'<button class="srow2'+(on?' on':'')+'" data-act="supp" data-day="'+t+'" data-id="'+esc(x.id)+'" aria-pressed="'+on+'"><span class="ck">'+(on?'✓':'')+'</span><b class="grow">'+esc(x.name)+'</b><small>'+esc(x.dose||'')+'</small></button>'}).join('')+'<button class="link small" data-act="supps-open">Supplements verwalten ›</button></div>'}
function vHome(){
  const X=hiState();
  return hiHead(X)+weekStrip(X)+hiCard(X)+hiHam()+hiRings(X)+hiQuick(X)+(comebackCard()||wkTalkCard()||wrapCard()||hamNameCard()||coachCard())+yearAgoCard()+invCards()+iosHint();
}
function trainSeg(){return'<div class="seg" role="group" aria-label="Bereich">'+[['start','Training'],['verlauf','Verlauf'],['fort','Fortschritt']].map(t=>'<button data-act="train-tab" data-v="'+t[0]+'" aria-pressed="'+((ui.trainTab||'start')===t[0])+'">'+t[1]+'</button>').join('')+'</div>'}
const noH2=h=>h.replace(/^<h2>[^<]*<\/h2>/,'');
function vTrain(){
  if(state.active)return vActive();
  const v=ui.trainTab||'start';
  let body;
  if(v==='verlauf')body=noH2(vLog());
  else if(v==='fort'){if(ui.progTab==='level')ui.progTab='kraft';body=noH2(vProgress()).replace(/<button data-act="prog-tab" data-v="level"[^>]*>[^<]*<\/button>/,'')}
  else body=noH2(vTrainMain());
  return'<div class="h2row"><h2>Training</h2><button class="ib" data-act="tr-menu" aria-label="Training-Menü">⋯</button></div>'+trainSeg()+body;
}
function prestigeCard(){
  const x=xpInfo(),P=PRS();
  if(x.lv<PRESTIGE_LV&&!P.n)return'';
  return'<section><div class="card prest"><div class="grow"><b>Prestige '+(P.n?'★'.repeat(Math.min(P.n,5))+(P.n>5?' ×'+P.n:''):'')+'</b><small>'+(x.lv>=PRESTIGE_LV?'Du kannst wieder bei Level 1 starten und bekommst einen Prestige-Stern. Abzeichen, Spind und Rekorde bleiben.':'Ab Level '+PRESTIGE_LV+' kannst du erneut aufsteigen.')+'</small></div>'+
    (x.lv>=PRESTIGE_LV?'<button class="btn primary sm" data-act="prestige" data-confirm="1">Prestige</button>':'')+'</div></section>';
}
function avatarHtml(cls,fr,au){
  const a=SET().avatar,n=SET().name||'Du';fr=fr||cosEq('frame');au=au||cosEq('aura');
  return'<span class="avw au-'+au+'"><span class="av '+(cls||'')+' lfr f-'+fr+'">'+(a?'<img src="'+esc(a)+'" alt="">':'<b>'+esc(n.slice(0,1).toUpperCase())+'</b>')+'</span></span>';
}
/* Profilkopf; o überschreibt Teile für die Vorschau im Spind */
function headHtml(o){
  o=o||{};const x=xpInfo(),st=SET(),ban=o.banner||cosEq('banner'),nm=o.name||cosEq('name');
  return'<div class="phead'+(o.mini?' mini':'')+' ban-'+ban+'">'+(o.mini?avatarHtml('big',o.frame,o.aura):'<button class="av-btn" data-act="prof-edit" aria-label="Profil bearbeiten">'+avatarHtml('big',o.frame,o.aura)+'</button>')+
    '<div class="ph-txt"><b class="nc-'+nm+'">'+esc(st.name||'Dein Name')+'</b><span class="ph-title">'+esc(myTitle())+' · <span style="color:'+x.rank.c+'">'+x.rank.name+'</span></span>'+
    (o.mini?'':'<div class="ph-lv"><span class="ph-lvn">Lv '+x.lv+(x.prestige?' ★'+x.prestige:'')+'</span><span class="track"><i style="width:'+x.pct+'%"></i></span><small>'+fmt(x.hi-x.total)+' bis '+(x.lv+1)+'</small></div>')+'</div>'+
    (o.mini?'':'<button class="ph-cos" data-act="prof-edit" aria-label="Profil bearbeiten">✎</button>')+'</div>';
}
/* Ein Datei-Feld, das nicht neu gezeichnet wird: Android schickt das Bild sonst an ein Feld, das es nach dem Zurückkehren nicht mehr gibt */
function filePick(kind){
  let i=document.getElementById('gpick');
  if(!i){i=document.createElement('input');i.type='file';i.id='gpick';i.accept='image/*';i.style.cssText='position:fixed;left:-9999px;width:1px;height:1px;opacity:0';document.body.appendChild(i)}
  i.dataset.k=kind;i.value='';i.click();
}
async function imgDecode(file){
  try{return await createImageBitmap(file)}catch(e){}
  const url=URL.createObjectURL(file);
  try{return await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url})}finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}
}
const APP_VER='2.22.1';
const NEWS=[['2.22.1',[['🃏','Mehrere Rang-Karten hintereinander: „Nächste Karte“ erscheint wieder']]],
  ['2.22.0',[['🏅','Ränge für 44 Übungen statt 12, auch Kurzhanteln, Maschinen und Kabel'],['↕️','Übungen in Vorlagen am ⠿ ziehen und umsortieren']]],
  ['2.21.0',[['🐹','Sticker-Kalender, PR-Party, Vor einem Jahr'],['🍲','Rezepte teilen, Werte pro 100 g, Pläne von Freunden übernehmen']]],
  ['2.20.0',[['✨','Rezepte mit KI erstellen und Zutaten mit KI suchen'],['🍲','Rezepte und Vorlagen sind jetzt eins']]],
  ['2.19.0',[['🍲','Rezepte: ganzen Topf einmal anlegen, dann Portionen eintragen oder den Teller abwiegen']]],
  ['2.18.0',[['⚡','Schneller: Start und Abhaken von Sätzen deutlich flotter, auch mit viel Verlauf'],['💾','Deine Daten liegen jetzt doppelt sicher im Speicher des Geräts, auch wenn der normale Speicher voll ist'],['🔔','iPhone: Benachrichtigungen für Pause, Trainingstag, Supplements und Hamster (Upcurve zum Home-Bildschirm hinzufügen, Konto nötig)'],['💬','Feedback senden: unter Einstellungen → Hilfe, gern mit Screenshot'],['📷','Mahlzeit-Fotos brauchen viel weniger Platz']]],
  ['2.17.0',[['✨','Alles neu gestaltet: Heute, Essen, Training, Erholung und Profil in einem frischen Look'],['🏋️','Training: eine große Karte für die aktuelle Übung, erledigte Übungen klappen zu, Satz hinzufügen und entfernen, Verlauf als Kalender'],['🗣️','Essen einfach beschreiben: „2 Eier, Toast mit Butter“ und die KI rechnet alles aus'],['😴','Erholung: Check-in in einer Karte mit Schlaf, Gewicht, Energie und Laune, danach dein Körper auf einen Blick'],['🎖️','Ränge pro Übung bei den Erfolgen, mit Rang-Karte und „Als Ziel setzen“. Deine Vitrine zeigt Freunden, worauf du stolz bist'],['⚙️','Einstellungen in 4 Gruppen mit Suche, Ziele mit +/− und Hamster-Empfehlung'],['🎒','Spind mit Bereichen und Punkt für neue Teile. Das Hamster-Zimmer ist weg, Fell und Outfits findest du im Spind']]],
  ['2.16.1',[['🕒','Trainingszeit nachträglich ändern: in der Zusammenfassung auf „Minuten“ tippen oder im Verlauf auf „Zeit“'],['⏰','Training vergessen zu beenden? Die App merkt es am letzten Satz und setzt das Ende mit einem Tipp richtig']]],
  ['2.16.0',[['✨','Dein Jahresrückblick als Story zum Durchtippen, mit deinem Trainingstyp'],['🐹','Dein Hamster wird satt und rund, wenn du dein Proteinziel schaffst, und schaut abends in ein leeres Schälchen, wenn noch viel fehlt'],['🛞','Sein Laufrad dreht sich so schnell, wie du heute Schritte machst'],['🏋️','Im Training hebt er seine Mini-Hantel so oft, wie du Wiederholungen machst. Bei Rekorden gibt’s Daumen hoch, beim Schwänzen einen Facepalm'],['😴','Nachts schläft er mit Mütze und Decke, und ab Level 65 und 80 bekommt er zwei neue Stufen'],['📈','Projektion: Wohin dein Gewicht beim aktuellen Tempo geht, mit ehrlicher Einschätzung'],['🎯','Zielkörper: Wunschgewicht und Körperfett ergeben einen Plan mit Aufbau- und Diätphasen'],['🤖','KI-Fazit nach jedem Training, KI-Check für Ziele und ehrlicher Vergleich mit dir vor ein paar Monaten'],['👥','Gemeinsames Training zeigt die Sätze deines Partners live und ein Duell um das Volumen'],['📷','Freunde per QR-Code im Gym hinzufügen']]],
  ['2.15.1',[['🐹','Hamster-Sprechblasen repariert: Sie bleiben normal groß, verdecken keine Knöpfe mehr und verschwinden beim Scrollen. Und es ist immer nur ein Hamster zu sehen']]],
  ['2.15.0',[['🃏','Steigst du in einer Übung im Rang auf, deckst du nach dem Training eine Rang-Karte auf'],['👥','Im Profil von Freunden siehst du jetzt eure Ränge pro Übung im Vergleich'],
  ['⚡','Die KI antwortet jetzt meist in 1 bis 3 Sekunden statt nach einer Ewigkeit'],['⬇️','Updates kommen in der Android-App jetzt auch ohne neue APK'],['✋','Übungen verschieben erst nach kurzem Gedrückthalten, kein versehentliches Ziehen mehr'],
  ['🎨','Über 30 neue Spind-Teile: Rahmen, Banner, Namensfarben, Auren, Effekte, Hamster-Outfits und 3 neue Sets'],['🐹','Dein Hamster taucht öfter auf, beim Essen, in der Erholung und manchmal ganz groß'],['🎯','Auf Heute stehen die Tagesziele jetzt ganz oben']]],
  ['2.14.0',[['✍️','Sätze schneller eintragen: Die Vorschläge stehen grau im Feld. Einfach drüber tippen oder mit ✓ übernehmen, nichts mehr löschen'],['⏎','OK auf der Tastatur springt von kg zu Wdh und hakt den Satz ab'],['⠿','Übungen im Training verschieben: am ⠿ gedrückt halten und ziehen'],['⋯','Das Übungsmenü ist neu: letztes Mal und Bestwert, schnelle Aktionen, Schalter für Einseitig und Zeitübung'],['🤸','58 neue Übungen, auch Calisthenics. Die Suche findet Deutsch und Englisch, egal welche Sprache eingestellt ist'],['🍔','Fast 100 neue Lebensmittel mit viel Fast Food. Findet die Suche nichts, schätzt die KI die Nährwerte'],['🥇','Ränge pro Übung von Bronze bis Diamant mit realistischen Grenzen, direkt im Übungsmenü und unter Fortschritt'],['🎖️','Level-Ränge und Titel passen jetzt zusammen. Im Profil siehst du die ganze Leiter'],['🧥','Spind übersichtlicher: Bereiche auf einen Blick, deine Teile zuerst, dann was als Nächstes kommt']]],
  ['2.13.0',[['💬','Frag deinen Hamster: Er kennt deine Trainings, dein Essen und deinen Schlaf der letzten 8 Wochen und antwortet ehrlich (über „Frag mich“ auf Heute)'],['📷','Nährwerttabelle abfotografieren: Beim Selbst-Eintragen werden die Werte je 100 g automatisch übernommen'],['🍽️','Die Foto-Erkennung von Mahlzeiten funktioniert wieder'],['🔒','Die KI läuft über einen eigenen, abgesicherten Server: nur mit Anmeldung, 40 Anfragen pro Tag']]],
  ['2.12.0',[['🧹','Heute ist aufgeräumt: Hamster, eine wichtige Karte, dein nächstes Training mit Streak und alle Tagesziele in einer Karte'],['🏠','Die Hamster-Welt: Zimmer, Sammelkarten und Aussehen an einem Ort. Möbel kaufst du jetzt direkt mit Punkten, dein Level bleibt'],['✨','Punkte leuchten kurz an der Level-Leiste auf statt großer Meldungen. Im Training gibt es nur noch einen Hinweis pro Übung'],['⚡','Einrichtung in drei Schritten, seltene Einstellungen unter „Erweitert“']]],
  ['2.11.0',[['🐹','Dein Hamster meldet sich jetzt von selbst: Trainingstag, was abends noch fehlt, Streak in Gefahr und ein Mini-Training nach einer Pause'],['💬','Im Training sagt er vor jedem Satz, was letztes Mal ging und ab wie vielen Wiederholungen es ein Rekord ist'],['📋','Ehrliches Urteil nach dem Training, Wochenbesprechung am Sonntag und Hinweis, wenn eine Übung feststeckt'],['🕸️','Ohne Training verstaubt sein Zimmer, und er erinnert dich, was du vor einem Jahr geschafft hast']]],
  ['2.10.0',[['🎯','Ziel-Coach: setz dir ein Ziel wie 100 kg Bankdrücken. Dein Hamster sagt ehrlich, ob das Datum passt, und gibt dir für jedes Training eine Vorgabe'],['🔊','Dezente Sounds beim Abhaken, bei Rekorden und am Trainingsende. Einstellbar unter App: Leise, Normal oder Aus'],['📥','Import aus Strong, Hevy und Liftoff (CSV oder Text), mit Umrechnung von Pfund in kg']]],
  ['2.9.0',[['🏠','Dein Hamster hat ein Zuhause: Möbel mit Körnern kaufen und bis zu 3 Übungs-Sammelkarten an die Wand hängen. Freunde sehen sein Zimmer'],['🃏','Sammelkarten für jede Übung: Bronze, Silber, Gold und Holo, je nachdem wie viel du bewegst'],['📱','Neues Widget in drei Größen mit Hamster (braucht die neue APK)'],['🎒','Der Spind ist jetzt eine eigene Seite: eine Vorschau oben, nur die Auswahl scrollt'],['🍽️','Mahlzeiten selbst festlegen: 2 bis 6 am Tag, mit Namen, Uhrzeit und Protein-Ziel'],['🪞','Du gegen dich: Kraft, Volumen, Protein und Gewicht verglichen mit vor 3, 6 oder 12 Monaten'],['🤒','Krank-Modus: Streak pausiert, der Hamster liegt im Bett, danach starten die ersten 2 Trainings mit ca. 70 %'],['🔳','Pläne per QR-Code teilen und einscannen']]],['2.8.0',[['🐹','Der Hamster richtet die App mit dir ein: Name, Alter, Größe, Gewicht, Ziel und Erfahrung, dazu passende Kalorien, Protein und ein Plan'],['🙂','Neue Einstellungsseite „Über dich“ mit Empfehlung für deine Ziele'],['🏋️','Hamster im Training: hebt mit, feuert dich beim letzten Satz an, jubelt bei Rekorden und meldet sich am Ende der Pause'],['🎩','Hamster-Outfits und Fellfarben im Spind, Mützen an Feiertagen und zum Geburtstag'],['✨','Ein paar Geheimnisse … tippe, halte, schüttle. Und halte Ausschau nach dem Goldhamster']]],
  ['2.7.0',[['🍎','Essen hinzufügen neu: 260 Lebensmittel auf Deutsch mit Symbolen und Kategorien, Portionen, Suche versteht auch Tippfehler'],['📷','Foto-Erkennung: Essen fotografieren, Bestandteile und Mengen werden geschätzt (mit Konto)'],['☕','Koffein neu: eigene Produkte wie Pre-Workout, Kurve über den Tag, Warnung für den Schlaf'],['🧩','Extras als Kacheln, ausblendbar'],['📏','Körperfett nach Navy-Methode mit Verlauf'],['🐹','Dein Hamster: wächst mit deinem Level']]],
  ['2.6.0',[['🖼️','Profilbild zuschneiden: verschieben, zoomen, drehen'],['✎','Profil direkt am Kopf bearbeiten (Bild, Name, Titel)'],['👤','Profil aufgeräumt mit Reitern Übersicht, Erfolge, Spind'],['🎒','Spind neu: Vorschau, Seltenheit, Aura, Namensfarbe, Sets, Saison-Teile und eigene Effekte für Rekord und Level-Aufstieg'],['💊','Kreatin und Supplements direkt auf Heute abhaken'],['⚙️','Einstellungen in 5 klaren Gruppen']]],
  ['2.5.0',[['😴','Erholung neu mit Erholungswert und Körper'],['👣','Schritte automatisch über Health Connect'],['🔥','Ruhetag-Streak mit Protein- und Schrittziel'],['🔑','Mit Google anmelden'],['📸','Vorher/Nachher-Vergleich']]]];
/* Profilbild: Auswahl -> Zuschneiden (verschieben, zoomen, drehen) -> 144 px JPEG. Die Quelle (max. 640 px) bleibt lokal für „Ausschnitt ändern“ */
const AVSRC='upc.avsrc',CV=260;
async function avatarPick(file){
  if(!file)return;
  try{const bmp=await imgDecode(file),M=640,k=Math.min(1,M/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const url=c.toDataURL('image/jpeg',0.85);try{localStorage.setItem(AVSRC,url)}catch(e){}
    cropOpen(url,c.width,c.height);
  }catch(e){toast('Das Bild konnte nicht geladen werden')}
}
function cropOpen(url,w,h){ui.crop={url:url,w:w,h:h,rot:0,z:1,x:0,y:0};ui.sheet={type:'avcrop'};renderSheets()}
function cropRe(){
  const url=localStorage.getItem(AVSRC);if(!url){filePick('av');return}
  const im=new Image();im.onload=()=>cropOpen(url,im.naturalWidth,im.naturalHeight);im.onerror=()=>filePick('av');im.src=url;
}
function cropDims(c){const r=c.rot%180!==0,W=r?c.h:c.w,H=r?c.w:c.h,s=CV/Math.min(W,H)*c.z;return{W:W,H:H,s:s}}
function cropClamp(c){const d=cropDims(c),mx=Math.max(0,(d.W*d.s-CV)/2),my=Math.max(0,(d.H*d.s-CV)/2);c.x=clamp(c.x,-mx,mx);c.y=clamp(c.y,-my,my)}
function cropPaint(){
  const c=ui.crop,im=document.getElementById('cropimg');if(!c||!im)return;cropClamp(c);const d=cropDims(c);
  im.style.width=c.w*d.s+'px';im.style.height=c.h*d.s+'px';im.style.transform='translate(-50%,-50%) translate('+c.x+'px,'+c.y+'px) rotate('+c.rot+'deg)';
  const r=document.getElementById('cropz');if(r&&+r.value!==c.z)r.value=c.z;
}
function cropSheet(){
  const c=ui.crop;if(!c)return hdr('Profilbild');
  return hdr('Ausschnitt wählen')+'<div class="cropv" id="cropv"><img id="cropimg" src="'+c.url+'" alt="" draggable="false"><div class="cropmask" aria-hidden="true"></div></div>'+
    '<p class="small muted" style="margin:0;text-align:center">Mit einem Finger verschieben, mit zwei Fingern zoomen.</p>'+
    '<div class="row" style="align-items:center;flex-wrap:nowrap"><span aria-hidden="true">−</span><input type="range" id="cropz" min="1" max="4" step="0.01" value="'+c.z+'" class="grow" aria-label="Zoom"><span aria-hidden="true">+</span><button class="btn sm" data-act="crop-rot" aria-label="Drehen">⟳ 90°</button></div>'+
    '<div class="row"><button class="btn grow" data-act="pick" data-k="av">Anderes Bild</button><button class="btn primary grow" data-act="crop-ok">Übernehmen</button></div>';
}
function cropBind(){
  const v=document.getElementById('cropv');if(!v||v._b)return;v._b=1;cropPaint();
  const P=new Map();let st=null;
  const snap=()=>{const a=[...P.values()],c=ui.crop;st={x:c.x,y:c.y,z:c.z,cx:a.reduce((s,p)=>s+p.x,0)/a.length,cy:a.reduce((s,p)=>s+p.y,0)/a.length,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}};
  v.addEventListener('pointerdown',e=>{v.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});snap();e.preventDefault()});
  v.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!st)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...P.values()],c=ui.crop;
    const cx=a.reduce((s,p)=>s+p.x,0)/a.length,cy=a.reduce((s,p)=>s+p.y,0)/a.length;
    if(a.length>1&&st.d){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),nz=clamp(st.z*d/st.d,1,4),f=nz/st.z;c.z=nz;c.x=st.x*f+(cx-st.cx);c.y=st.y*f+(cy-st.cy)}
    else{c.x=st.x+cx-st.cx;c.y=st.y+cy-st.cy}
    cropPaint()});
  const up=e=>{P.delete(e.pointerId);if(P.size)snap();else st=null};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{e.preventDefault();const c=ui.crop,nz=clamp(c.z*(e.deltaY<0?1.1:1/1.1),1,4),f=nz/c.z;c.z=nz;c.x*=f;c.y*=f;cropPaint()},{passive:false});
}
function cropSave(){
  const c=ui.crop;if(!c)return;const im=document.getElementById('cropimg');
  const go=img=>{cropClamp(c);const d=cropDims(c),S=144,k=S/CV,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');
    g.fillStyle='#111';g.fillRect(0,0,S,S);g.translate(S/2+c.x*k,S/2+c.y*k);g.rotate(c.rot*Math.PI/180);g.scale(d.s*k,d.s*k);g.drawImage(img,-c.w/2,-c.h/2,c.w,c.h);
    let u=cv.toDataURL('image/jpeg',0.75);if(u.length>30000)u=cv.toDataURL('image/jpeg',0.5);
    state.settings.avatar=u;ui.crop=null;ui.sheet=ui.cropBack?{type:'profedit',draft:{name:SET().name||''}}:null;ui.cropBack=false;save();frPublishSoon&&frPublishSoon();render();renderSheets();toast('Profilbild gespeichert')};
  if(im&&im.complete&&im.naturalWidth)go(im);else{const n=new Image();n.onload=()=>go(n);n.src=c.url}
}
function backupLine(){
  if(syncOn()){const err=sy.err,l=SY.last;
    return'<button class="bkl'+(err?' bad':'')+'" data-act="sync-open"><span aria-hidden="true">'+(err?'⚠':'☁')+'</span><span class="grow">'+(err?'Sicherung fehlgeschlagen, tippen zum Prüfen':'Automatisch gesichert'+(l?' · '+relTime(l):''))+'</span><span aria-hidden="true">›</span></button>'}
  return'<button class="bkl warn" data-act="sync-open"><span aria-hidden="true">⚠</span><span class="grow">Nur auf diesem Handy gespeichert. Konto einrichten für automatische Sicherung</span><span aria-hidden="true">›</span></button>';
}
/* 2.17 Profil: großer Kopf, Level, 3 Zahlen, Vitrine, ruhige Liste; Unterseiten Erfolge (Abzeichen/Ränge), Freunde, Ziele */
const RKC=['#C9824A','#AEB8C6','#E8B931','#3FD0C9','#7DB7FF'];
const rkGroup=r=>{const m=exMus(r.id).p;return/Brust|Schultern|Trizeps/.test(m)?'push':/Rücken|Bizeps|Unterarme/.test(m)?'pull':/Quadrizeps|Beinbeuger|Gesäß|Waden/.test(m)?'beine':''};
function vitItems(){
  const R=stdRows().sort((a,b)=>b.lv-a.lv||b.pct-a.pct),A=achInfo().list.filter(a=>a.tier).sort((a,b)=>b.tier-a.tier);
  let ids=(SET().vit||[]).slice(0,3);if(!ids.length)ids=R.slice(0,2).map(r=>'r:'+r.id).concat(A.slice(0,1).map(a=>'a:'+a.id));
  return ids.map(id=>{const k=id.slice(2);if(id[0]==='r'){const r=R.find(x=>x.id===k);return r&&{id:id,ic:['🥉','🥈','🥇','💠','💎'][r.lv],t:r.name,s:STDR[r.lv][0]+' · '+fmt(r.e,1)+' kg',c:RKC[r.lv]}}
    const x=A.find(y=>y.id===k);return x&&{id:id,ic:x.ic,t:x.name,s:TIERS[x.tier-1][0]+' · '+RAR[x.tier-1][0].toLowerCase(),c:TIERS[x.tier-1][2]}}).filter(Boolean);
}
function vitHtml(){const V=vitItems();return V.length?'<div class="vit">'+V.map(v=>'<div class="vit-i" style="--vc:'+v.c+'"><span>'+v.ic+'</span><b>'+esc(v.t)+'</b><small>'+esc(v.s)+'</small></div>').join('')+'</div>':'<p class="small muted">Sammle Ränge und Erfolge, dann stehen sie hier.</p>'}
function pBack(t){return'<div class="h2row pback"><button class="ib" data-act="prof-tab" data-v="over" aria-label="Zurück">‹</button><h2 class="grow">'+t+'</h2></div>'}
function vProfile(){
  const t=ui.profTab||'over';
  if(t==='ach')return pBack('Erfolge')+'<div class="seg" role="tablist">'+[['badges','🏆 Abzeichen'],['ranks','🎖️ Ränge']].map(m=>'<button role="tab" data-act="ach-tab" data-v="'+m[0]+'" aria-pressed="'+((ui.achTab||'badges')===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+(ui.achTab==='ranks'?ranksPage():badgesPage());
  if(t==='friends')return pBack('Freunde')+friendsPage();
  if(t==='goals')return pBack('Ziele')+goalsSection()+levelDetails()+prestigeCard();
  const x=xpInfo(),st=SET(),ban=cosEq('banner'),nm=cosEq('name'),ds=dailyStreak(),A=achInfo(),R=stdRows();
  const vol=state.workouts.filter(w=>!w.demo).reduce((a,w)=>a+wkVol(w),0),first=state.workouts.filter(w=>!w.demo)[0];
  const since=first?parseDay(first.day).toLocaleDateString(LOC,{month:'long',year:'numeric'}):'';
  const tg=state.targets&&state.targets[0],tgs=tg?exById(tg.exId).name.split(' ')[0]+' '+fmt(tg.kg,1)+' kg':'Ziel setzen';
  const fl=FRL(),on=fl.filter(f=>{const P=FR.pub[f.u];return P&&P.ts&&Date.now()-P.ts<15*6e4}).length;
  const row=(ic,l,v,act,x2)=>'<button class="pl-row" data-act="'+act+'"'+(x2||'')+'><span class="pl-ic">'+ic+'</span><b class="grow">'+l+'</b><small>'+v+'</small><i aria-hidden="true">›</i></button>';
  return'<div class="pwrap"><div class="pbig ban-'+ban+'"><div class="pb-top"><button class="pb-b" data-act="prof-peek">👁 Wie Freunde dich sehen</button><button class="pb-b ic" data-act="settings-open" aria-label="Einstellungen">⚙️</button></div>'+
    '<button class="pb-av" data-act="prof-edit" aria-label="Profilbild ändern">'+avatarHtml('big')+'<span class="pb-lv">Lv '+x.lv+'</span></button></div>'+
    '<div class="pb-n"><div class="grow"><b class="nc-'+nm+'">'+esc(st.name||'Dein Name')+'</b><span class="pb-t">'+esc(myTitle())+' · <span style="color:'+x.rank.c+'">'+x.rank.name+'</span></span><small>'+(since?'Dabei seit '+since+' · ':'')+'🔥 '+ds.cur+' '+(ds.cur===1?'Tag':'Tage')+' Streak</small></div><button class="btn sm" data-act="prof-edit">✎ Bearbeiten</button></div>'+
    '<a class="pb-lvl hero2" href="#profile" data-act="prof-tab" data-v="goals"><div><b>Level '+x.lv+'</b> <small>· '+fmt(x.total)+' Punkte</small><small class="r">'+fmt(x.hi-x.total)+' bis Lv '+(x.lv+1)+'</small></div><span class="track"><i style="width:'+x.pct+'%"></i></span></a>'+
    '<div class="stat3"><div><b>'+fmt(state.workouts.filter(w=>!w.demo).length)+'</b><small>Trainings</small></div><div><b>'+fmt(vol/1000,vol<1e4?1:0)+' t</b><small>bewegt</small></div><div><b>'+fmt(prCount())+'</b><small>Rekorde</small></div></div></div>'+
    (syncOn()&&!sy.err?'':backupLine())+
    '<div class="sec-h"><h3>Vitrine</h3><button class="link" data-act="vit-edit">Ändern</button></div>'+vitHtml()+
    '<div class="label">Mehr</div><div class="card plist2">'+
      row('👥','Freunde',fl.length?(on?on+' online':fl.length+' Freunde'):'Hinzufügen','prof-tab',' data-v="friends"')+
      row('🏆','Erfolge',A.ids.length+' / '+ACH.length*4+(R.length?' · '+R.length+' Ränge':''),'prof-tab',' data-v="ach"')+
      row('🎯','Ziele',esc(tgs),'prof-tab',' data-v="goals"')+
      row('🎒','Spind',COS_COUNT(),'spind-open','')+
    '</div>'+invCards();
}
function COS_COUNT(){try{const A=cosAll();return A.filter(x=>x.ok).length+' / '+A.length+' Teile'}catch(e){return''}}
function badgesPage(){
  const A=achInfo(),n=A.ids.length,nx=A.list.filter(a=>a.next).map(a=>{const prev=a.tier?a.steps[a.tier-1]:0;return{a:a,p:clamp((a.cur-prev)/(a.next-prev),0,1)}}).sort((x,y)=>y.p-x.p)[0];
  return'<div class="hero2 bdg-h"><span class="bdg-t">🏆</span><div class="grow"><b>'+n+' / '+ACH.length*4+'</b><small>+'+fmt(A.xp)+' Punkte aus Erfolgen</small></div>'+(nx?'<div class="r"><small>Als Nächstes</small><b>'+nx.a.ic+' '+fmt(nx.a.next)+(nx.a.u||'')+' · '+Math.round(nx.p*100)+' %</b></div>':'')+'</div>'+
    '<div class="bdg-g">'+A.list.map(a=>{const T=a.tier?TIERS[a.tier-1]:null,prev=a.tier?a.steps[a.tier-1]:0,pct=a.next?clamp((a.cur-prev)/(a.next-prev)*100,0,100):100;
      return'<button class="bdg'+(T?'':' off')+'" data-act="ach-info" data-id="'+a.id+'" style="'+(T?'--tc:'+T[2]:'')+'"><i class="bdg-d" style="background:'+(T?RAR[a.tier-1][1]:'#555')+'"></i><span>'+a.ic+'</span><b>'+a.name+'</b><small>'+(T?T[0]+' · '+RAR[a.tier-1][0]:fmt(a.cur)+' / '+fmt(a.next)+(a.u||''))+'</small>'+(a.next?'<em><u style="width:'+pct+'%"></u></em>':'')+'</button>'}).join('')+'</div>'+
    '<p class="small muted" style="text-align:center">Tippen zeigt, wie du ihn bekommst. Bronze 20, Silber 50, Gold 100, Platin 200 Punkte.</p>';
}
function ranksPage(){
  const R=stdRows(),f=ui.rkF||'all',cnt=[0,0,0,0,0];R.forEach(r=>cnt[r.lv]++);
  const L=R.filter(r=>f==='all'||rkGroup(r)===f).sort((a,b)=>b.lv-a.lv||b.pct-a.pct);
  return'<div class="rk-c">'+STDR.map((x,i)=>'<div><b style="color:'+RKC[i]+'">'+cnt[i]+'</b><small>'+x[0]+'</small></div>').join('')+'</div>'+
    '<div class="seg sm" role="group">'+[['all','Alle'],['push','Push'],['pull','Pull'],['beine','Beine']].map(m=>'<button data-act="rk-f" data-v="'+m[0]+'" aria-pressed="'+(f===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+
    (L.length?'<div class="card rkl">'+L.map(r=>'<button class="rkr" data-act="rk-open" data-id="'+esc(r.id)+'"><span class="rk-m" style="--rc:'+RKC[r.lv]+'">'+STDR[r.lv][0][0]+'</span><span class="grow"><b>'+esc(r.name)+'</b><small><em style="color:'+RKC[r.lv]+'">'+STDR[r.lv][0]+'</em> · '+(r.next?'noch '+fmt(Math.max(0,r.need),1)+' kg bis '+r.next:fmt(r.ratio,2)+'× KG')+'</small><i><u style="width:'+r.pct+'%;background:'+RKC[r.lv]+'"></u></i></span><span class="rk-kg"><b>'+fmt(r.e,1)+' kg</b><small>e1RM</small></span></button>').join('')+'</div>':'<p class="empty">Trainier eine der Rang-Übungen (unten), dann bekommst du hier deinen Rang.</p>')+rkOpen(R);
}
/* 2.22 Rang-Übungen, die du noch nicht trainiert hast */
function rkOpen(R){const have=new Set(R.map(r=>r.name)),L=STD.map(s=>s[0]).filter(n=>!have.has(n));if(!L.length)return'';
  return'<details class="card rkmore"><summary><b>Noch ohne Rang</b> · '+L.length+' Übungen</summary><p class="small muted">Trainier eine davon und du bekommst sofort deinen Rang. Gewertet wird dein geschätztes 1RM im Verhältnis zum Körpergewicht, bei Kurzhanteln das Gewicht einer Hantel.</p><div class="rkmore-l">'+L.map(n=>'<span data-notr>'+esc(n)+'</span>').join('')+'</div></details>'}
function rankSheet(d){
  const r=stdRows().find(x=>x.id===d.id);if(!r)return hdr('Rang');
  const bw=bwKg(today()),ss=sessionsFor(r.id),hist=r.th.map((th,i)=>{const kg=th*bw,hit=ss.find(s=>s.e1>=kg);return{i:i+1,kg:kg,d:hit&&hit.w.day}});
  const base=[{i:0,kg:r.th[0]*.6*bw,d:ss[0]&&ss[0].w.day}].concat(hist);
  let wks='';if(r.next){const rec=ss.filter(s=>s.t>Date.now()-120*864e5);if(rec.length>=2){const gain=(rec[rec.length-1].e1-rec[0].e1)/Math.max(1,(rec[rec.length-1].t-rec[0].t)/6048e5);if(gain>0.05)wks='ca. '+Math.max(1,Math.round(r.need/gain))+' Wo.'}}
  const pct=Math.max(0,r.need),nkg=r.e+pct;
  return hdr(esc(r.name))+'<div class="rkcard" style="--rc:'+RKC[r.lv]+'"><small>DEIN RANG</small><span class="rkmed">'+['🥉','🥈','🥇','💠','💎'][r.lv]+'</span><b>'+STDR[r.lv][0]+'</b><p>'+STDR[r.lv][1]+' · '+(r.lv+1)+' von 5 Rängen</p><div class="rkbars">'+RKC.map((c,i)=>'<i style="background:'+(i<=r.lv?c:'rgba(255,255,255,.12)')+'"></i>').join('')+'</div></div>'+
    (r.next?'<div class="hero2 rk-nx"><span>'+['🥉','🥈','🥇','💠','💎'][r.lv+1]+'</span><div class="grow"><b>'+r.next+' ab '+fmt(nkg,1)+' kg</b><small>geschätztes 1RM · jetzt '+fmt(r.e,1)+' kg</small></div>'+(wks?'<div class="r"><b>'+wks+'</b><small>bei deinem Tempo</small></div>':'')+'</div>':'<p class="small muted">Höchster Rang erreicht. Stark!</p>')+
    '<div class="card rkh">'+base.map((h,i)=>'<div class="rkh-r'+(i===r.lv?' cur':'')+(h.d||i===0?'':' off')+'"><span>'+['🥉','🥈','🥇','💠','💎'][i]+'</span><div class="grow"><b>'+STDR[i][0]+'</b><small>'+(i===0?'Einstieg':h.d?'erreicht '+parseDay(h.d).toLocaleDateString(LOC,{month:'long',year:'numeric'}):'noch offen')+'</small></div><b>'+fmt(i===0?0:r.th[i-1]*bw,0)+' kg</b></div>').join('')+'</div>'+
    '<div class="row"><button class="btn grow" data-act="vit-add" data-v="r:'+esc(r.id)+'">Vitrine</button>'+(r.next?'<button class="btn primary grow" data-act="rk-goal" data-id="'+esc(r.id)+'" data-kg="'+Math.ceil(nkg/2.5)*2.5+'">🎯 Als Ziel setzen</button>':'')+'</div>';
}
function vitSheet(){
  const cur=SET().vit||vitItems().map(v=>v.id),R=stdRows().sort((a,b)=>b.lv-a.lv),A=achInfo().list.filter(a=>a.tier);
  const it=(id,ic,l,sub)=>'<button class="vit-p" data-act="vit-tog" data-v="'+id+'" aria-pressed="'+cur.includes(id)+'"><span>'+ic+'</span><span class="grow"><b>'+esc(l)+'</b><small>'+sub+'</small></span><i>'+(cur.includes(id)?'✓':'')+'</i></button>';
  return hdr('Vitrine')+'<p class="small muted" style="margin:0">Wähle bis zu 3 Sachen, auf die du stolz bist.</p>'+
    (R.length?'<div class="label">Ränge</div><div class="card plist2">'+R.map(r=>it('r:'+r.id,['🥉','🥈','🥇','💠','💎'][r.lv],r.name,STDR[r.lv][0]+' · '+fmt(r.e,1)+' kg')).join('')+'</div>':'')+
    (A.length?'<div class="label">Erfolge</div><div class="card plist2">'+A.map(a=>it('a:'+a.id,a.ic,a.name,TIERS[a.tier-1][0])).join('')+'</div>':'');
}
function achInfoSheet(d){
  const a=achInfo().list.find(x=>x.id===d.id);if(!a)return hdr('Erfolg');
  return hdr(a.ic+' '+a.name)+'<div class="card">'+a.steps.map((v,i)=>'<div class="rkh-r'+(i<a.tier?'':' off')+(i===a.tier?' cur':'')+'"><span style="color:'+TIERS[i][2]+'">●</span><div class="grow"><b>'+TIERS[i][0]+'</b><small>'+RAR[i][0]+' · +'+TIERS[i][1]+' Punkte</small></div><b>'+fmt(v)+(a.u||'')+'</b></div>').join('')+'</div>'+
    '<p class="small muted" style="margin:0">Stand: '+fmt(a.cur)+(a.u||'')+'.'+(a.next?' Noch '+fmt(a.next-a.cur)+(a.u||'')+' bis '+TIERS[a.tier][0]+'.':' Alles geschafft.')+'</p>'+
    (a.tier?'<button class="btn block" data-act="vit-add" data-v="a:'+a.id+'">In die Vitrine</button>':'');
}
function peekSheet(){
  return hdr('So sehen dich Freunde')+headHtml({mini:true})+'<div class="vit">'+vitItems().map(v=>'<div class="vit-i" style="--vc:'+v.c+'"><span>'+v.ic+'</span><b>'+esc(v.t)+'</b><small>'+esc(v.s)+'</small></div>').join('')+'</div>'+
    '<p class="small muted" style="margin:0">Freunde sehen Name, Bild, Rahmen, Banner, Titel, Level, Streak, Trainings und Volumen dieser Woche, deine Ränge und Bestwerte. Nie deine E-Mail, dein Essen oder dein Gewicht.</p>';
}
function friendsPage(){
  if(!syncOn())return'<div class="card stack"><p class="small" style="margin:0">Mit einem Konto siehst du Level, Streak und Trainings deiner Freunde live und könnt zusammen trainieren.</p><button class="btn primary" data-act="sync-open">Konto einrichten</button></div>';
  const k=ui.rkv||'wv',L=FRL();let h=invCards();
  if(L.length){h+='<div class="seg sm" role="group" aria-label="Rangliste nach">'+RKV.map(v=>'<button data-act="fr-rk" data-v="'+v[0]+'" aria-pressed="'+(k===v[0])+'">'+v[1]+'</button>').join('')+'</div><div class="card frl">'+frRows()+'</div>';
    const du=frDuel();if(du)h+=du}
  else h+='<div class="hero2 stack"><b>Noch keine Freunde</b><small class="muted">Schick deinen Code oder lass ihn im Gym scannen. Dann seht ihr euch gegenseitig live.</small></div>';
  const fd=SET().feed===false?'':frFeed();if(fd)h+='<div class="label">Neu bei Freunden</div>'+fd;
  return h+'<div class="row"><button class="btn grow" data-act="friends-open">+ Hinzufügen</button><button class="btn primary grow" data-act="pt-open">💪 Zusammen trainieren</button></div>';
}
function levelDetails(){
  const x=xpInfo();
  return'<section><div class="sec-h"><h3>Level</h3><small>'+fmt(x.total)+' Punkte</small></div><div class="stats"><div class="stat"><b>'+fmt(x.week)+'</b><span>Punkte diese Woche</span></div><div class="stat"><b>'+x.dstreak.best+'</b><span>Längste Streak</span></div><div class="stat"><b>'+state.workouts.length+'</b><span>Trainings</span></div></div>'+rankCard()+xpBreakdown()+
    '<button class="btn block" data-act="week-share">📤 Meine Woche teilen</button></section>';
}

/* 2.17 Training: eine große Heute-dran-Karte, Wochenleiste, ruhige Plan-Liste; alles Weitere im ⋯-Menü */
function trHero(){
  const t0=today(),dn=state.workouts.filter(w=>w.day===t0&&!w.demo),n=nextTemplate();
  if(dn.length){const w=dn[dn.length-1],pr=prsFor(w.exercises,state.workouts.filter(x=>x!==w&&x.day<=w.day&&(x.end||0)<=(w.end||Infinity)));
    return'<div class="hero2 trh done"><div class="trh-t"><small>HEUTE ERLEDIGT</small><small>'+wkMin(w)+' min</small></div><h3>✅ '+esc(w.name)+'</h3>'+
      '<p class="trh-s">'+wkSets(w)+' Sätze · '+fmt(wkVol(w)/1000,1)+' t'+(pr.length?' · 🏆 '+pr.length+' '+(pr.length===1?'Rekord':'Rekorde'):'')+'</p>'+
      '<div class="row"><button class="btn grow" data-act="wk-info" data-id="'+esc(w.id)+'">Auswertung</button>'+(n?'<button class="btn ghost" data-act="start-tpl" data-id="'+esc(n.t.id)+'">Noch eins</button>':'')+'</div></div>'}
  if(!n)return'<div class="hero2 trh"><div class="trh-t"><small>LOS GEHT’S</small></div><h3>🏋️ Freies Training</h3><p class="trh-s">Noch kein Plan. Starte leer oder leg einen Plan an.</p><button class="btn primary wide" data-act="start-free">▶ Training starten</button><button class="btn ghost wide" data-act="new-tpl">+ Plan anlegen</button></div>';
  const t=n.t,names=t.exercises.map(e=>tl(exById(e.exId).name)),hint=tplHint(t);
  return'<div class="hero2 trh"><div class="trh-t"><small>'+(plannedTpl(t0)===t?'HEUTE DRAN':'ALS NÄCHSTES')+'</small><small>ca. '+tplMin(t)+' min</small></div><h3>'+tplIco(t.name)+' '+esc(t.name)+'</h3>'+
    '<div class="trh-ch">'+names.slice(0,4).map(x=>'<span data-notr>'+esc(x)+'</span>').join('')+(names.length>4?'<span>+'+(names.length-4)+'</span>':'')+'</div>'+
    (hint&&hamOn()?'<div class="ftip"><span class="ftip-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><span>'+esc(hint)+'</span></div>':'')+
    '<button class="btn primary wide" data-act="start-tpl" data-id="'+esc(t.id)+'">▶ Training starten</button></div>';
}
function trWeek(){
  const t0=today(),wk=weekStart(t0),g=state.weeklyGoal||3,ds=[],st=dailyStreak();let n=0;
  for(let i=0;i<7;i++){const d=addDays(wk,i),tr=state.workouts.some(w=>w.day===d&&!w.demo);if(tr)n++;ds.push([d,tr])}
  return'<div class="card trw"><div class="trw-h"><b>Diese Woche</b><span>'+n+' von '+g+(st.cur?' · 🔥 '+st.cur:'')+'</span></div><div class="trw-d">'+
    ds.map(x=>'<div class="'+(x[1]?'ok':x[0]===t0?'now':x[0]>t0?'fut':'')+'"><small>'+WD[parseDay(x[0]).getDay()]+'</small><i aria-hidden="true">'+(x[1]?'✓':x[0]===t0?'•':'')+'</i></div>').join('')+'</div></div>';
}
function trPlans(){
  const t0=today(),n=nextTemplate(),nt=n&&n.t;
  if(!state.templates.length)return'';
  return'<div class="sec-h"><h3>Deine Pläne</h3><button class="link" data-act="new-tpl">+ Neu</button></div><div class="card plist">'+state.templates.map(t=>{
    const last=[...state.workouts].reverse().find(w=>w.templateId===t.id&&!w.demo),dd=last?Math.round((parseDay(t0)-parseDay(last.day))/864e5):-1;
    return'<div class="pl-r"><button class="pl-m" data-act="edit-tpl" data-id="'+esc(t.id)+'"><span class="fdi">'+tplIco(t.name)+'</span><span class="grow"><b>'+esc(t.name)+'</b><small>'+t.exercises.length+' Übungen</small></span><em'+(t===nt?' class="on"':'')+'>'+(t===nt?'heute dran':dd<0?'noch nie':dd===0?'heute':dd===1?'gestern':'vor '+dd+' Tagen')+'</em></button><button class="pl-go'+(t===nt?' on':'')+'" data-act="start-tpl" data-id="'+esc(t.id)+'" aria-label="'+esc(t.name)+' starten">▶</button></div>'}).join('')+'</div>';
}
function vTrainMain(){
  if(state.active)return vActive();
  return trHero()+(pauseNow()?'':deloadCard())+pauseCard()+backupNudge()+trWeek()+trPlans();
}
function trMenuSheet(){
  const T=(ic,l,sub,act,x)=>'<button class="tmt" data-act="'+act+'" data-close="1"'+(x||'')+'><span aria-hidden="true">'+ic+'</span><b>'+l+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>';
  return hdr('Training')+'<div class="label">Pläne</div><div class="tmg">'+T('➕','Neu','','new-tpl')+T('📷','Einlesen','Foto','tplimp-open')+T('🔳','QR','von Freunden','qr-scan')+T('🗓️','Wochenplan','','plan-open')+'</div>'+
    '<div class="label">Mehr</div><div class="tmg">'+T('⚪','Leeres Training','','start-free')+T('📚','Übungen','','exlist-open')+T('🧮','Rechner','','calc-open')+T('👥','Mit Freund','','pt-open')+'</div>'+
    '<button class="link tm-imp" data-act="imp-open">📥 Aus Strong, Hevy oder Liftoff importieren ›</button>';
}
function wkCard(w,open){
  const o=open||ui.open[w.id];
  let h='<article class="card wk"><button class="wk-head" data-act="toggle-wk" data-id="'+esc(w.id)+'" aria-expanded="'+(!!o)+'"><div><b>'+esc(w.name)+'</b><span>'+dayLabel(w.day)+' · '+wkMin(w)+' min</span></div><div class="r"><b>'+fmt(wkVol(w))+' kg</b><span>'+wkSets(w)+' Sätze</span></div></button>';
  if(o){
    h+='<div class="wk-body">'+(w.note?'<div class="small muted note">'+esc(w.note)+'</div>':'')+w.exercises.map((e,i)=>'<div class="wk-ex"><b>'+esc(exById(e.exId).name)+'</b>'+(ssInfo(w,i)?' <span class="pill ss">Superset '+ssInfo(w,i)+'</span>':'')+'<div>'+e.sets.map(s=>(isBW(e.exId)?'+':'')+fmt(s.kg,2)+' × '+repTxt(s)).join(' · ')+'</div>'+(e.note?'<div class="note">'+esc(e.note)+'</div>':'')+'</div>').join('')+
      '<div class="row"><button class="btn sm grow" data-act="wk-info" data-id="'+esc(w.id)+'">Auswertung und Muskeln</button><button class="btn sm" data-act="wt-open" data-id="'+esc(w.id)+'">🕒 Zeit</button><button class="btn danger sm" data-act="del-wk" data-id="'+esc(w.id)+'" data-confirm="1">Löschen</button></div></div>';
  }
  return h+'</article>';
}
/* 2.17: nur die aktuelle Übung offen; fertige klappen grün zu, die nächste geht von selbst auf; Rest als Liste zum Verschieben */
function exCur(A){
  const p=ui.exPin&&A.exercises.indexOf(ui.exPin);if(p!=null&&p>=0)return p;
  return A.exercises.findIndex(e=>e.sets.some(s=>!s.done));
}
function exOpenSet(A,c){if(c<0)return[];const e=A.exercises[c];if(!e.ss)return[c];const out=[];A.exercises.forEach((x,k)=>{if(x.ss===e.ss)out.push(k)});return out.length>1?out:[c]}
function exDoneRow(a,e,i){
  const ex=exById(e.exId),w=e.sets.filter(s=>s.done&&s.t!=='w'),TM=isTimed(e.exId);let b=null;
  w.forEach(s=>{if(!b||e1(num(s.kg),num(s.reps))>e1(num(b.kg),num(b.reps)))b=s});
  const pr=!TM&&prsFor([e],state.workouts).length;
  return'<button class="exdone" data-act="ex-open" data-i="'+i+'"><i aria-hidden="true">✓</i><span class="grow"><b data-notr>'+esc(ex.name)+' fertig</b><small>'+w.length+' '+(w.length===1?'Satz':'Sätze')+(b?' · '+(TM?b.reps+' s':fmt(b.kg,2)+' × '+b.reps):'')+(pr?' · 🏆 neuer Rekord':'')+'</small></span></button>';
}
function exQRow(a,e,i,n){
  const ex=exById(e.exId),l=e.sets[0]||{},TM=isTimed(e.exId),BW=isBW(e.exId);
  return'<section class="card ex exq" data-ex="'+i+'"><button class="exq-m" data-act="ex-open" data-i="'+i+'"><b data-notr>'+esc(ex.name)+'</b><small>'+e.sets.length+' Sätze'+(TM?'':num(l.kg)>0?' · '+fmt(l.kg,2)+' kg':BW?' · Körpergewicht':'')+(e.ss?' · '+ssPill(a,i).replace(/<[^>]+>/g,''):'')+'</small></button>'+(n>1?'<button class="ib exdrag" aria-label="'+esc(ex.name)+' verschieben: gedrückt halten und ziehen">⠿</button>':'')+'</section>';
}
function exOpenCard(a,e,i,n,pos){
  const ex=exById(e.exId),prev=lastSets(e.exId,a.start),uni=!!ex.uni,R=exRatio(ex);
  const kgv=v=>v===''||v==null?'':String(R===1?v:r2(num(v)/R));
  const TM=isTimed(e.exId),sr=!TM&&stdOf(e.exId),pl=prev&&prev.length?prev[prev.length-1]:null,lastTxt=pl?(TM?pl.reps+' s':fmt(R===1?pl.kg:pl.kg/R,2)+' × '+(pl.l!=null?pl.l:pl.reps)):'';
  let h='<section class="card ex exo hero2" data-ex="'+i+'"><div class="ex-h"><div class="ex-t">'+(pos?'<small class="exo-k">'+pos+'</small>':'')+'<b data-notr>'+esc(ex.name)+'</b><span>'+(sr?'<em style="color:'+STDR[sr.lv][2]+'">'+STDR[sr.lv][0]+'</em> · ':'')+(lastTxt?'letztes Mal '+esc(lastTxt):esc(ex.muscle))+(TM?' · ⏱ Zeit':'')+(uni?' · einseitig':'')+(R!==1?' · '+ratioTxt(R):'')+ssPill(a,i)+'</span></div>'+
    '<button class="ib exm" data-act="exm-open" data-i="'+i+'" aria-label="Mehr zu '+esc(ex.name)+'">⋯</button></div>'+
    (coachStrip(a,e,i)||sugHtml(a,e,i))+'<div class="setgrid"><span>Satz</span><span>'+(isBW(e.exId)?'+kg':R!==1?'Stapel':'kg')+'</span><span>'+(TM?'Sek':'Wdh')+'</span><span></span></div>';
  const cur=e.sets.findIndex(x=>!x.done);
    let wi=0;e.sets.forEach((s,j)=>{if(s.t!=='w')wi++;
      const p=prev?(prev[j]||prev[prev.length-1]):null;
      const au=f=>!s.done&&!(s.ty&&s.ty[f])&&s[f]!==''&&s[f]!=null,aK=au('kg'),aR=au('reps');
      h+='<div class="setrow'+(s.done?' done':'')+(j===cur?' cur':'')+'" data-set="'+j+'"><button class="sn'+(s.t?' '+s.t:'')+'" data-act="set-type" aria-label="Satztyp ändern, aktuell '+STYPES.find(x=>x[0]===(s.t||''))[1]+'">'+(s.t==='w'?'W':s.t==='d'?'D':s.t==='f'?'F':wi)+'</button>'+
        '<input class="in'+(aK?' au':'')+'" inputmode="decimal" enterkeyhint="next" data-f="kg"'+(aK?' data-au="'+esc(s.kg)+'"':'')+' aria-label="Gewicht, Satz '+(j+1)+'" value="'+(aK?'':esc(kgv(s.kg)))+'" placeholder="'+(aK?esc(kgv(s.kg)):p?esc(kgv(p.kg)):'kg')+'">'+
        (TM?'<span class="tmw"><input class="in'+(aR?' au':'')+'" inputmode="numeric" enterkeyhint="done" data-f="reps"'+(aR?' data-au="'+esc(s.reps)+'"':'')+' aria-label="Sekunden, Satz '+(j+1)+'" value="'+(aR?'':esc(s.reps))+'" placeholder="'+(aR?esc(s.reps):p?esc(p.reps):'Sek')+'"><button class="tmb'+(ui.sw&&ui.sw.ei===i&&ui.sw.si===j?' on':'')+'" data-act="sw-toggle" data-si="'+j+'" data-i="'+i+'" aria-label="Stoppuhr">'+(ui.sw&&ui.sw.ei===i&&ui.sw.si===j?'■':'▶')+'</button></span>':
        '<input class="in'+(aR?' au':'')+'" inputmode="numeric" enterkeyhint="done" data-f="reps"'+(aR?' data-au="'+esc(s.reps)+'"':'')+' aria-label="Wiederholungen'+(uni?' pro Seite':'')+', Satz '+(j+1)+'" value="'+(aR?'':esc(s.reps))+'" placeholder="'+(aR?esc(s.reps):p?esc(p.l!=null?p.l:p.reps):'Wdh')+'">')+
        '<button class="chk" data-act="toggle-set" aria-pressed="'+(!!s.done)+'" aria-label="Satz '+(j+1)+' abhaken">'+CHECK+'</button></div>';
    });
  const canRm=e.sets.length>1&&!e.sets[e.sets.length-1].done;
  h+='<div class="ex-f"><button class="btn sm grow" data-act="exm-set" data-v="-1" data-i="'+i+'"'+(canRm?'':' disabled')+'>− Satz</button><button class="btn sm grow" data-act="add-set" data-i="'+i+'">+ Satz</button></div>'+
    (e.note?'<p class="ex-note">📝 '+esc(e.note)+'</p>':'')+'</section>';
  return h;
}
function vActive(){
  const a=state.active,st=activeStats(),n=a.exercises.length,c=exCur(a),open=exOpenSet(a,c);
  const tot=a.exercises.reduce((x,e)=>x+e.sets.length,0),dn=a.exercises.reduce((x,e)=>x+e.sets.filter(s=>s.done).length,0);
  let h='<div class="atop"><div class="grow"><input class="name" id="aname" data-a="name" value="'+esc(a.name)+'" aria-label="Name des Trainings"><small><b id="elapsed">'+mmss((Date.now()-a.start)/1000)+'</b> · <span id="lvol">'+fmt(st.vol/1000,1)+' t</span> · <span id="lsets">'+st.sets+'</span> Sätze</small></div>'+
    '<div class="atop-p" role="progressbar" aria-valuenow="'+dn+'" aria-valuemax="'+tot+'" aria-label="Fortschritt"><i style="width:'+(tot?Math.round(dn/tot*100):0)+'%"></i></div>'+
    '<button class="btn good sm" data-act="finish">Fertig</button></div>'+(musicBtn()?'<div class="row" style="justify-content:flex-end">'+musicBtn()+'</div>':'');
  h+=partnerStrip();
  if(a.comeback)h+='<div class="card cbk"><b>💚 Wiedereinstieg</b><span class="small muted">Nach der Krankheit sind die Gewichte auf ca. 70 % gesetzt. Hör auf deinen Körper und lass 2–3 Wiederholungen im Tank.</span></div>';
  const q=[];
  a.exercises.forEach((e,i)=>{
    if(open.indexOf(i)>=0)h+=exOpenCard(a,e,i,n,open[0]===i&&c>0&&a.exercises.slice(0,c).some(x=>x.sets.some(s=>s.done))?'Als Nächstes · '+(c+1)+'/'+n:'');
    else if(e.sets.length&&e.sets.every(s=>s.done))h+=exDoneRow(a,e,i);
    else q.push(i);
  });
  if(c<0&&n)h+='<div class="hero2 alldone"><b>💪 Alle Übungen geschafft</b><small>Tippe auf „Fertig“, um das Training zu speichern.</small><button class="btn primary wide" data-act="finish">Training beenden</button></div>';
  h+='<div class="sec-h"><h3>'+(q.length?'Als Nächstes':'')+'</h3><button class="link" data-act="add-ex">+ Übung</button></div>';
  if(q.length)h+='<div class="exqs">'+q.map(i=>exQRow(a,a.exercises[i],i,q.length)).join('')+'</div>';
  const cdo=(state.cardio||[]).filter(x=>x.ts&&x.ts>=a.start);
  h+='<div class="card stack acardio"><div class="sec-h" style="margin:0"><b>🏃 Cardio</b><button class="link" data-act="cardio-open">+ Hinzufügen</button></div>'+(cdo.length?cdo.map(x=>'<div class="meal"><div class="grow"><b>'+esc(x.type)+'</b><small>'+x.min+' min'+(x.km?' · '+fmt(x.km,1)+' km':'')+'</small></div><button class="x" data-act="cardio-del" data-id="'+esc(x.id)+'" aria-label="Cardio löschen">×</button></div>').join(''):'')+'</div>';
  h+='<input class="in l note" data-a="wnote" placeholder="Notiz zum Training (optional)" value="'+esc(a.note||'')+'" aria-label="Notiz zum Training">'+
    '<div class="row"><button class="btn sm grow" data-act="calc-open">🧮 Rechner</button><button class="btn sm grow" data-act="pt-open">👥 Mit Freund</button></div>'+
    '<button class="btn danger block" data-act="cancel-workout" data-confirm="1">Training verwerfen</button>';
  return h;
}
function heatmap(){
  const t=today(),end=addDays(weekStart(t),6),start=addDays(weekStart(t),-7*52),vol={};
  state.workouts.forEach(w=>{if(w.day>=start)vol[w.day]=(vol[w.day]||0)+wkVol(w)+1});
  const vs=Object.values(vol).sort((a,b)=>a-b),q=f=>vs.length?vs[Math.floor((vs.length-1)*f)]:0,q1=q(.33),q2=q(.66);
  let cols='',n=0;
  for(let w=start;w<=end;w=addDays(w,7)){let c='';for(let i=0;i<7;i++){const d=addDays(w,i),v=vol[d]||0,l=d>t?'x':!v?0:v<=q1?1:v<=q2?2:3;if(v)n++;
    c+='<i class="hm'+l+'" title="'+dayLabel(d)+(v?': '+fmt(v-1)+' kg':'')+'"></i>'}cols+='<span>'+c+'</span>'}
  return'<section><div class="sec-h"><h3>Dein Trainingsjahr</h3><small>'+n+' Trainingstage</small></div><div class="card hmwrap"><div class="hm" id="hmgrid">'+cols+'</div><div class="hm-leg"><small>wenig</small><i class="hm1"></i><i class="hm2"></i><i class="hm3"></i><small>viel Volumen</small></div></div></section>';
}
/* 2.21 Sticker-Kalender: Muskelgruppe mit den meisten Sätzen an dem Tag */
const STICK=[['🦵','Beine',['Quadrizeps','Beinbeuger','Gesäß','Waden']],['💪','Push',['Brust','Schultern','Trizeps']],['🦍','Pull',['Rücken','Bizeps','Unterarme']],['🔥','Bauch',['Bauch']]];
function dayStk(ws){const n={},cardio=ws.some(w=>w.exercises.some(e=>isTimed(e.exId)));
  ws.forEach(w=>w.exercises.forEach(e=>{if(isTimed(e.exId))return;const m=exById(e.exId).muscle,g=STICK.find(s=>s[2].includes(m));if(g)n[g[1]]=(n[g[1]]||0)+e.sets.length}));
  const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(!top)return cardio?['🏃','Cardio']:['⭐','Ganzkörper'];
  const all=Object.values(n).reduce((a,b)=>a+b,0);if(Object.keys(n).length>=3&&top[1]<all*.45)return['⭐','Ganzkörper'];
  const g=STICK.find(s=>s[1]===top[0]);return[g[0],g[1]]}
/* 2.21 Vor einem Jahr: Training von vor 365 Tagen (±3) und der gleiche Lift heute */
function yearAgo(){const t=today();if(SET().yaSeen===t)return null;
  const a=addDays(t,-368),b=addDays(t,-362),old=state.workouts.filter(w=>!w.demo&&w.day>=a&&w.day<=b);if(!old.length)return null;
  const w=old.sort((x,y)=>wkVol(y)-wkVol(x))[0];let best=null;
  w.exercises.forEach(e=>{if(isTimed(e.exId))return;const r=bestRaw(e.exId,e.sets,w.day);if(!r)return;const v=e1(effKg(e.exId,r.kg,w.day),r.reps);if(!best||v>best.v)best={id:e.exId,kg:r.kg,reps:r.reps,v:v}});
  let now=null;if(best){const from=addDays(t,-60);state.workouts.filter(x=>!x.demo&&x.day>=from).forEach(x=>{const e=x.exercises.find(y=>y.exId===best.id);if(!e)return;const r=bestRaw(e.exId,e.sets,x.day);if(!r)return;const v=e1(effKg(e.exId,r.kg,x.day),r.reps);if(!now||v>now.v)now={kg:r.kg,reps:r.reps,v:v}})}
  return{w:w,best:best,now:now}}
function yearAgoCard(){const Y=yearAgo();if(!Y)return'';const b=Y.best,n=Y.now,nm=b?tl(exById(b.id).name):'';
  let big,sub;
  if(b&&n){const pct=Math.round((n.v/b.v-1)*100);big=nm+': '+fmt(b.kg,2)+' × '+b.reps+' → '+fmt(n.kg,2)+' × '+n.reps;sub=pct>0?'Du bist heute rund '+pct+' % stärker als vor einem Jahr. 💪':pct<0?'Noch '+Math.abs(pct)+' % unter damals. Das holst du dir zurück.':'Genau so stark wie damals. Zeit für den nächsten Schritt.'}
  else if(b){big=esc(Y.w.name)+': '+nm+' '+fmt(b.kg,2)+' × '+b.reps;sub='Das hast du vor einem Jahr geschafft. Wie sieht es heute aus?'}
  else{big=esc(Y.w.name)+' · '+fmt(wkVol(Y.w)/1000,1)+' t';sub='Dein Training vor einem Jahr.'}
  return'<div class="card yac"><span class="yac-i" aria-hidden="true">📅</span><div class="grow"><small>Heute vor einem Jahr · '+dayLabel(Y.w.day)+'</small><b data-notr>'+esc(big)+'</b><small>'+sub+'</small></div><button class="x" data-act="ham-yax" aria-label="Ausblenden">×</button></div>'}
/* 2.17 Verlauf: Monatskalender (je dunkler, desto mehr Tonnen) und die letzten Trainings mit Rekorden */
function logCal(){
  if(!ui.calMonth)ui.calMonth=today().slice(0,7);
  const ym=ui.calMonth.split('-').map(Number),y=ym[0],m=ym[1],first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7,t0=today();
  const mw=state.workouts.filter(w=>w.day.startsWith(ui.calMonth)),vol={};mw.forEach(w=>{vol[w.day]=(vol[w.day]||0)+wkVol(w)+1});
  const mx=Math.max(1,...Object.values(vol));let c='';
  for(let i=0;i<lead;i++)c+='<span></span>';
  for(let d=1;d<=days;d++){const day=ui.calMonth+'-'+pad(d),v=vol[day]||0,sk=v?dayStk(mw.filter(w=>w.day===day)):null;
    c+='<button class="lc'+(v?' on stk':'')+(day===t0?' now':'')+(ui.calSel===day?' sel':'')+'"'+(v?' style="--v:'+(0.35+0.65*v/mx).toFixed(2)+';--rot:'+((d*37%15)-7)+'deg"':'')+' data-act="cal-day" data-day="'+day+'" aria-label="'+dayLabel(day)+(v?', Training '+sk[1]:'')+'">'+(v?'<span class="stk-e" aria-hidden="true">'+sk[0]+'</span><span class="stk-d">'+d+'</span>':d)+'</button>'}
  return'<div class="hero2 lcal"><div class="lcal-h"><button class="ib" data-act="cal-prev" aria-label="Voriger Monat">‹</button><b>'+MONF[m-1]+(y!==+t0.slice(0,4)?' '+y:'')+'</b><small>'+mw.length+' Trainings · '+fmt(mw.reduce((a,w)=>a+wkVol(w),0)/1000,1)+' t</small><button class="ib" data-act="cal-next" aria-label="Nächster Monat">›</button></div>'+
    '<div class="lcal-w">'+['M','D','M','D','F','S','S'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="lcal-g">'+c+'</div></div>';
}
function logCard(w){
  if(ui.open[w.id])return wkCard(w,true);
  const pr=w.imp||w.demo?[]:prsFor(w.exercises,state.workouts.filter(x=>x.day<w.day));
  return'<button class="card lgc" data-act="toggle-wk" data-id="'+esc(w.id)+'"><div class="lgc-h"><b>'+tplIco(w.name)+' '+esc(w.name)+'</b><small>'+dayLabel(w.day)+'</small></div><small>'+wkMin(w)+' min · '+fmt(wkVol(w)/1000,1)+' t · '+wkSets(w)+' Sätze</small>'+
    (pr.length?'<div class="lgc-b">'+pr.slice(0,2).map(p=>'<span>🏆 '+esc(tl(p.name).split(' ')[0])+' '+(p.bw?'+':'')+fmt(p.kg,2)+' × '+p.reps+'</span>').join('')+(pr.length>2?'<span>+'+(pr.length-2)+'</span>':'')+'</div>':'')+'</button>';
}
function vLog(){
  const ws=[...state.workouts].reverse();
  if(ui.logView==='cmp')return'<div class="sec-h"><h3>Vergleichen</h3><button class="link" data-act="log-seg" data-v="list">‹ Zurück</button></div>'+vCompare(ws);
  if(!ws.length)return'<p class="empty">Noch keine Trainings gespeichert. Starte ein Training im Tab „Training“, dann erscheint es hier.</p>';
  let h=logCal();
  const sel=ui.calSel&&ui.calSel.startsWith(ui.calMonth)?ui.calSel:null;
  if(sel){const d=ws.filter(w=>w.day===sel);h+='<div class="sec-h"><h3>'+dayLabel(sel)+'</h3><button class="link" data-act="cal-day" data-day="">Schließen</button></div>'+(d.length?d.map(w=>wkCard(w,true)).join(''):'<p class="empty">Kein Training an diesem Tag.</p>')}
  const L=ui.logAll?ws:ws.slice(0,8);
  h+='<div class="sec-h"><h3>Letzte Trainings</h3><span class="row" style="gap:14px">'+(ws.length>1?'<button class="link" data-act="log-seg" data-v="cmp">Vergleichen</button>':'')+'</span></div>'+L.map(logCard).join('')+
    (ws.length>L.length?'<button class="btn block ghost" data-act="log-all">Alle '+ws.length+' Trainings zeigen</button>':'');
  return h+heatmap();
}
function vCompare(ws){
  if(ws.length<2)return'<p class="empty">Zum Vergleichen braucht es mindestens zwei Trainings.</p>';
  if(!ws.find(w=>w.id===ui.cmpA)){ui.cmpA=ws[0].id;const prevSame=ws.slice(1).find(w=>w.name===ws[0].name)||ws[1];ui.cmpB=prevSame.id}
  if(!ws.find(w=>w.id===ui.cmpB)||ui.cmpB===ui.cmpA)ui.cmpB=(ws.find(w=>w.id!==ui.cmpA)||ws[1]).id;
  const A=ws.find(w=>w.id===ui.cmpA),B=ws.find(w=>w.id===ui.cmpB);
  const opt=sel=>ws.map(w=>'<option value="'+esc(w.id)+'"'+(w.id===sel?' selected':'')+'>'+esc(dayLabel(w.day)+' · '+w.name)+'</option>').join('');
  let h='<div class="g2"><label class="field"><span>Training A</span><select class="sel" id="cmpA" data-act-change="cmpA">'+opt(A.id)+'</select></label><label class="field"><span>Training B</span><select class="sel" id="cmpB" data-act-change="cmpB">'+opt(B.id)+'</select></label></div>';
  const inten=w=>{const reps=w.exercises.reduce((a,e)=>a+e.sets.reduce((x,s)=>x+s.reps,0),0);return reps?wkVol(w)/reps:0};
  const rows=[['Volumen',wkVol(A),wkVol(B),' kg',0,false],['Sätze',wkSets(A),wkSets(B),'',0,false],['Dauer',wkMin(A),wkMin(B),' min',0,true],['Ø Gewicht pro Wdh.',inten(A),inten(B),' kg',1,false]];
  h+='<section><h3>Gesamt</h3><div class="card tblwrap"><table><thead><tr><th></th><th class="n">A</th><th class="n">B</th><th class="n">Änderung</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+fmt(r[1],r[4])+r[3]+'</td><td class="n">'+fmt(r[2],r[4])+r[3]+'</td><td class="n">'+delta(r[1],r[2],'',r[4],r[5])+'</td></tr>').join('')+'</tbody></table></div></section>';
  const ids=[];A.exercises.concat(B.exercises).forEach(e=>{if(ids.indexOf(e.exId)<0)ids.push(e.exId)});
  h+='<section><h3>Übungen</h3><div class="card tblwrap"><table><thead><tr><th>Übung</th><th class="n">A</th><th class="n">B</th><th class="n">Δ 1RM</th></tr></thead><tbody>';
  ids.forEach(id=>{
    const ea=A.exercises.find(e=>e.exId===id),eb=B.exercises.find(e=>e.exId===id);
    const ba=ea&&bestRaw(id,ea.sets,A.day),bb=eb&&bestRaw(id,eb.sets,B.day),pf=isBW(id)?'+':'';
    const cell=(e,b,dy)=>e?pf+fmt(b.kg,2)+' × '+b.reps+'<small>'+e.sets.length+' Sätze · '+fmt(setVol(effSets(id,e.sets,dy)))+' kg</small>':'<span class="flat">–</span>';
    h+='<tr><td>'+esc(exById(id).name)+'</td><td class="n">'+cell(ea,ba,A.day)+'</td><td class="n">'+cell(eb,bb,B.day)+'</td><td class="n">'+(ea&&eb?delta(e1(effKg(id,ba.kg,A.day),ba.reps),e1(effKg(id,bb.kg,B.day),bb.reps),' kg',1):'<span class="flat">–</span>')+'</td></tr>';
  });
  return h+'</tbody></table></div><p class="small muted" style="margin:0">Δ 1RM vergleicht den geschätzten Maximalwert des besten Satzes (Epley), A gegenüber B.</p></section>';
}
function vProgress(){
  let h='<h2>Fortschritt</h2><div class="seg" role="group" aria-label="Bereich">'+[['kraft','Kraft'],['level','Level'],['koerper','Körper'],['muskeln','Muskeln']].map(t=>'<button data-act="prog-tab" data-v="'+t[0]+'" aria-pressed="'+(ui.progTab===t[0])+'">'+t[1]+'</button>').join('')+'</div>';
  if(ui.progTab==='level')return h+levelSection()+questSection()+goalsSection()+duelSection()+rankSection()+streakSection();
  if(ui.progTab==='koerper')return h+bodyWeightSection()+bodyGoalSection()+bfSection()+activitySection()+measuresSection()+photosSection();
  return h+kraftSection();
}
function levelSection0(){
  const x=xpInfo();
  return'<section><div class="card lvl big"><div class="lv-badge"><small>Level</small><b>'+x.lv+'</b></div><div class="lv-body"><div class="lv-top"><b>'+esc(myTitle())+'</b><span>'+fmt(x.total)+' Punkte</span></div><div class="track"><i style="width:'+x.pct+'%"></i></div><small>'+fmt(x.hi-x.total)+' Punkte bis Level '+(x.lv+1)+'</small></div></div>'+
    '<div class="stats"><div class="stat"><b>'+fmt(x.week)+'</b><span>Punkte diese Woche</span></div><div class="stat"><b>'+x.streak+'</b><span>Wochen Serie</span></div><div class="stat"><b>'+state.workouts.length+'</b><span>Trainings</span></div></div>'+rankCard()+xpBreakdown()+'</section>';
}
function levelSection(){return levelSection0()+'<button class="btn block" data-act="week-share">📤 Meine Woche teilen</button>'}
/* 2.16 Projektion: wohin führt der Trend der letzten 8 Wochen? */
function bwTrend(){
  const a=allKg();if(a.length<3)return null;const last=a[a.length-1];
  const rec=a.filter(x=>x.day>=addDays(last.day,-56)).map(x=>({t:parseDay(x.day).getTime(),v:x.kg}));
  if(rec.length<3||rec[rec.length-1].t-rec[0].t<6*864e5)return null;
  const sl=slopePerDay(rec);return sl==null?null:{sl:sl,kg:last.kg};
}
function bwProjHtml(){
  const T=bwTrend();if(!T)return'';
  const wk=T.sl*7,pct=wk/T.kg*100,at=n=>T.kg+T.sl*n,mo=n=>new Date(Date.now()+n*864e5).toLocaleDateString(LOC,{month:'long'});
  const g=state.goal;let v='';
  if(Math.abs(pct)<0.1)v=g==='auf'?'Dein Gewicht steht. Für Muskelaufbau fehlen Kalorien: etwa 200 bis 300 kcal mehr am Tag.':g==='ab'?'Dein Gewicht steht. Zum Abnehmen fehlt ein Defizit: etwa 300 bis 500 kcal weniger am Tag.':'Stabil. Passt zum Ziel „Fit bleiben“.';
  else if(g==='auf')v=pct<0?'Du nimmst ab, obwohl du aufbauen willst. Iss mehr.':pct>0.6?'Das ist schneller als nötig, ein Teil wird Fett. Ideal sind 0,25 bis 0,5 % pro Woche.':pct>=0.2?'Gutes Aufbautempo.':'Etwas langsam. 100 bis 200 kcal mehr am Tag würden helfen.';
  else if(g==='ab')v=pct>0?'Du nimmst zu, obwohl du abnehmen willst. Zeit für ein kleines Defizit.':pct<-1.1?'Sehr schnell. Achte auf genug Protein, sonst geht Muskel mit.':pct<=-0.4?'Gutes Diättempo.':'Etwas langsam. Ein paar Schritte oder 150 kcal weniger am Tag helfen.';
  else v=Math.abs(pct)>0.3?'Für „Fit bleiben“ bewegt sich dein Gewicht recht deutlich.':'Fast stabil, passt.';
  return'<div class="card bwproj"><div class="label">Projektion aus den letzten 8 Wochen</div><div class="stats"><div class="stat"><b>'+(wk>0?'+':wk<0?'−':'±')+fmt(Math.abs(wk),2)+'</b><span>kg pro Woche</span></div><div class="stat"><b>'+fmt(at(28),1)+'</b><span>kg in 4 Wochen</span></div><div class="stat"><b>'+fmt(at(91),1)+'</b><span>kg im '+mo(91)+'</span></div></div><p class="small" style="margin:0">'+v+'</p></div>';
}
/* 2.16 Zielkörper: Wunschgewicht und Körperfett ergeben einen Zeitplan in Phasen */
function bodyGoalPlan(tkg,tbf){
  const kg=bwKg(today()),L=bfLog(),bf=L.length?L[L.length-1].v:null,man=SET().sex!=='w',out={kg:kg,bf:bf,ph:[],warn:''};
  if(!(tkg>30)||!allKg().length)return null;
  if(tbf>0&&tbf<(man?6:14))out.warn='So wenig Körperfett ist kaum dauerhaft zu halten. Realistischer sind '+(man?'10 bis 15':'18 bis 24')+' %.';
  if(bf==null||!(tbf>0)){
    const d=tkg-kg;if(Math.abs(d)<0.5){out.ph.push({k:'hold',w:0});return out}
    out.ph.push(d<0?{k:'cut',w:Math.ceil(-d/(kg*0.006)),kg:d}:{k:'bulk',w:Math.ceil(d/(kg*0.0035)),kg:d});return out;
  }
  const lean0=kg*(1-bf/100),fat0=kg-lean0,tLean=tkg*(1-tbf/100),tFat=tkg-tLean,lg=tLean-lean0;
  const bulkW=lg>0.5?Math.ceil(lg/0.7*4.35):0,fatAfter=fat0+(lg>0.5?lg:0),cutKg=Math.max(0,fatAfter-tFat),cutW=cutKg>0.5?Math.ceil(cutKg/(kg*0.0065)):0;
  const cutFirst=bf>(man?18:28);
  const B={k:'bulk',w:bulkW,kg:lg>0.5?lg*2:0},C={k:'cut',w:cutW,kg:-cutKg};
  (cutFirst?[C,B]:[B,C]).forEach(p=>{if(p.w>0)out.ph.push(p)});
  if(!out.ph.length)out.ph.push({k:'hold',w:0});
  out.lean=lg;return out;
}
function bodyGoalSection(){
  const tkg=num(state.settings.bwGoal),tbf=num(state.settings.bfGoal);
  let h='<section><div class="sec-h"><h3>Zielkörper</h3><button class="link" data-act="bg-open">'+(tkg?'Ändern':'Festlegen')+'</button></div>';
  if(!tkg)return h+'<p class="empty">Leg Wunschgewicht und Körperfett fest. Ich rechne dir aus, welche Phasen (Aufbau, Diät) du brauchst und wie lange das ehrlich dauert.</p></section>';
  const P=bodyGoalPlan(tkg,tbf);if(!P)return h+'<p class="empty">Trag zuerst dein aktuelles Gewicht ein.</p></section>';
  return h+'<div class="card stack">'+bodyGoalHtml(P,tkg,tbf)+'</div></section>';
}
function bodyGoalHtml(P,tkg,tbf){
  const tot=P.ph.reduce((a,p)=>a+p.w,0),nm={bulk:['💪','Aufbau','+'],cut:['🔥','Diät','−'],hold:['⚖️','Halten','']};
  let h='<div class="bgr"><div><small>jetzt</small><b>'+fmt(P.kg,1)+' kg'+(P.bf!=null?' · '+fmt(P.bf,1)+' %':'')+'</b></div><span>→</span><div><small>Ziel</small><b>'+fmt(tkg,1)+' kg'+(tbf?' · '+fmt(tbf,1)+' %':'')+'</b></div></div>';
  h+=P.ph.map(p=>'<div class="bgp"><span>'+nm[p.k][0]+'</span><div class="grow"><b>'+nm[p.k][1]+'</b><small>'+(p.k==='hold'?'Du bist schon da. Halten und stärker werden.':'etwa '+p.w+' Wochen'+(p.kg?', '+nm[p.k][2]+fmt(Math.abs(p.kg),1)+' kg':''))+'</small></div></div>').join('');
  if(tot>0)h+='<p class="small" style="margin:0">Realistisch erreichbar etwa <b>'+new Date(Date.now()+tot*7*864e5).toLocaleDateString(LOC,{month:'long',year:'numeric'})+'</b> ('+(tot>=9?fmt(tot/4.35,0)+' Monate':tot+' Wochen')+').</p>';
  if(P.bf==null&&tbf)h+='<p class="small muted" style="margin:0">Für einen Plan mit Körperfett schätze zuerst deinen Körperfettanteil (unten).</p>';
  if(P.warn)h+='<p class="small warn" style="margin:0">'+esc(P.warn)+'</p>';
  return h+'<p class="small muted" style="margin:0">Grobe Rechnung: Muskelaufbau etwa 0,7 kg im Monat, Diät etwa 0,65 % des Gewichts pro Woche.</p>';
}
function bodyGoalSheet(d){
  const tkg=num(d.kg),tbf=num(d.bf),P=tkg>30?bodyGoalPlan(tkg,tbf):null;
  return hdr('Zielkörper')+'<div class="row"><label class="field grow"><span>Wunschgewicht (kg)</span><input class="in l" inputmode="decimal" data-d="kg" data-bg="1" value="'+esc(d.kg||'')+'" placeholder="z. B. 80"></label><label class="field grow"><span>Körperfett (%)</span><input class="in l" inputmode="decimal" data-d="bf" data-bg="1" value="'+esc(d.bf||'')+'" placeholder="z. B. 12"></label></div>'+
    '<div id="bgprev" class="card stack">'+(P?bodyGoalHtml(P,tkg,tbf):'<p class="small muted" style="margin:0">Trag ein Wunschgewicht ein.</p>')+'</div>'+
    aiBox('body','🤖 KI-Check: Ist das realistisch?','bg-ai')+
    '<div class="row"><button class="btn primary grow" data-act="bg-save">Speichern</button>'+(state.settings.bwGoal?'<button class="btn danger" data-act="bg-del">Entfernen</button>':'')+'</div>';
}
function bodyWeightSection(){
  const a=allKg(),bw=a.map(r=>({t:parseDay(r.day).getTime(),v:r.kg}));
  let h='<section><div class="sec-h"><h3>Körpergewicht</h3><button class="link" data-act="bw-open">+ Gewicht</button></div>';
  if(!a.length)return h+'<p class="empty">Trag dein Gewicht hier oder im Tab „Erholung“ ein, dann siehst du Verlauf, Trend und Ziel.</p></section>';
  const last=a[a.length-1],t7=a.filter(x=>x.day>=addDays(last.day,-6)),avg7=t7.reduce((x,y)=>x+y.kg,0)/t7.length;
  const old=a.filter(x=>x.day<=addDays(last.day,-30)).pop(),d30=old?last.kg-old.kg:null,goal=num(state.settings.bwGoal);
  h+=(bw.length>=2?'<div class="card">'+lineChart(bw,{label:'Körpergewicht'})+'</div>':'')+
    '<div class="stats"><div class="stat"><b>'+fmt(last.kg,1)+'</b><span>kg zuletzt, '+dayLabel(last.day)+'</span></div><div class="stat"><b>'+fmt(avg7,1)+'</b><span>kg Schnitt 7 Tage</span></div>'+
    (d30!=null?'<div class="stat"><b>'+(d30>0?'+':d30<0?'−':'±')+fmt(Math.abs(d30),1)+'</b><span>kg in 30 Tagen</span></div>':'<div class="stat"><b>'+a.length+'</b><span>Einträge</span></div>')+'</div>';
  if(goal>0){
    const diff=last.kg-goal;let fc='';
    if(Math.abs(diff)>=0.3){
      const rec=a.filter(x=>x.day>=addDays(last.day,-56)).map(x=>({t:parseDay(x.day).getTime(),v:x.kg})),sl=slopePerDay(rec.length>=3?rec:bw.slice(-6));
      if(sl==null)fc=' Für eine Prognose brauche ich mindestens drei Einträge über eine Woche.';
      else if((diff>0&&sl>=-0.005)||(diff<0&&sl<=0.005))fc=' Der aktuelle Trend geht noch nicht in Richtung Ziel.';
      else{const days=Math.round(Math.abs(diff)/Math.abs(sl));fc=days>900?' Beim aktuellen Tempo dauert es mehr als zwei Jahre.':' Prognose: etwa '+new Date(Date.now()+days*864e5).toLocaleDateString(LOC,{day:'numeric',month:'short',year:'numeric'})+' bei '+(sl>0?'+':'−')+fmt(Math.abs(sl)*7,2)+' kg pro Woche.'}
    }
    h+=bwProjHtml(true)+'<p class="small muted" style="margin:0">Zielgewicht '+fmt(goal,1)+' kg: '+(Math.abs(diff)<0.3?'erreicht.':'noch '+fmt(Math.abs(diff),1)+' kg '+(diff>0?'abnehmen':'zunehmen')+'.')+fc+'</p>';
  }
  else h+=bwProjHtml(false);
  return h+'</section>';
}
/* 2.9 Ich gegen mich: heute verglichen mit vor 3, 6 oder 12 Monaten */
const dOk=w=>!w.demo||/demo=1/.test(location.search);
function meThen(end){
  const from=addDays(end,-27),ws=state.workouts.filter(w=>w.day>=from&&w.day<=end&&dOk(w));
  const prot={},pd=[];state.meals.forEach(m=>{if(m.day>addDays(end,-14)&&m.day<=end)prot[m.day]=(prot[m.day]||0)+(m.p||0)});Object.keys(prot).forEach(d=>pd.push(prot[d]));
  const kg=allKg().filter(x=>x.day<=end&&x.day>=addDays(end,-30)).pop();
  return{n:ws.length/4,vol:ws.reduce((a,w)=>a+wkVol(w),0)/4,p:pd.length?pd.reduce((a,b)=>a+b,0)/pd.length:0,kg:kg?kg.kg:0};
}
function bestUntil(id,end){let b=0;state.workouts.forEach(w=>{if(w.day>end||!dOk(w))return;w.exercises.forEach(e=>{if(e.exId!==id||isTimed(id))return;effSets(id,e.sets,w.day).forEach(x=>{if(x.done!==false){const v=e1(+x.kg||0,+x.reps||0);if(v>b)b=v}})})});return b}
function meVsMe(){
  const ws=state.workouts.filter(dOk);if(!ws.length)return'';
  const t=today(),first=ws.reduce((a,w)=>w.day<a?w.day:a,t),m=+(ui.meM||[12,6,3].find(k=>first<=addDays(t,-Math.round(k*30.4)))||3),then=addDays(t,-Math.round(m*30.4));
  let h='<section><div class="sec-h"><h3>Du gegen dich</h3><div class="seg sm" role="group" aria-label="Zeitraum">'+[3,6,12].map(k=>'<button data-act="me-m" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+k+' M</button>').join('')+'</div></div>';
  if(first>then)return h+'<div class="card"><p class="small muted" style="margin:0">Du trainierst seit '+dayLabel(first)+'. In '+Math.max(1,Math.ceil((parseDay(first)-parseDay(then))/864e5))+' Tagen kannst du dich hier mit deinem Ich von vor '+m+' Monaten vergleichen.</p></div></section>';
  const A=meThen(then),B=meThen(t);
  const counts=exCounts(),ids=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).filter(id=>!isTimed(id)).slice(0,4);
  const row=(lab,a,b,unit,dec,good)=>{if(!(a>0)&&!(b>0))return'';const d=b-a,pct=a>0?d/a*100:0,up=good==null?0:(d>0)===good&&Math.abs(d)>0.0001?1:Math.abs(d)<0.0001?0:-1;
    return'<div class="mvm"><span class="grow">'+lab+'</span><span class="mvm-a">'+(a>0?fmt(a,dec):'–')+'</span><span class="mvm-ar">→</span><b>'+(b>0?fmt(b,dec):'–')+' <small>'+unit+'</small></b><span class="mvm-d '+(up>0?'good':up<0?'bad':'')+'">'+(a>0&&b>0?(d>0?'+':d<0?'−':'±')+(Math.abs(pct)>=1?Math.round(Math.abs(pct))+' %':fmt(Math.abs(d),dec)):'')+'</span></div>'};
  let rows=ids.map(id=>row(esc(exById(id).name),bestUntil(id,then),bestUntil(id,t),'kg 1RM',0,true)).join('');
  rows+=row('Trainings pro Woche',A.n,B.n,'',1,true)+row('Volumen pro Woche',A.vol/1000,B.vol/1000,'t',1,true)+row('Ø Protein am Tag',A.p,B.p,'g',0,true)+row('Körpergewicht',A.kg,B.kg,'kg',1,null);
  const better=ids.filter(id=>bestUntil(id,t)>bestUntil(id,then)*1.02).length;
  const verdict=better>=Math.max(1,Math.ceil(ids.length/2))?'Klar stärker als dein Ich von vor '+m+' Monaten. 💪':better?'Bei manchen Übungen stärker. Bleib bei den anderen dran.':'Kaum Steigerung. Zeit für einen neuen Reiz: mehr Wiederholungen, mehr Sätze oder eine Ersatzübung.';
  ui.mvmTxt='Vergleich heute mit vor '+m+' Monaten (vorher → heute): '+ids.map(id=>exById(id).name+' 1RM '+fmt(bestUntil(id,then),0)+' → '+fmt(bestUntil(id,t),0)+' kg').join(', ')+'; Trainings pro Woche '+fmt(A.n,1)+' → '+fmt(B.n,1)+'; Volumen pro Woche '+fmt(A.vol/1000,1)+' → '+fmt(B.vol/1000,1)+' t; Protein am Tag '+fmt(A.p,0)+' → '+fmt(B.p,0)+' g; Körpergewicht '+fmt(A.kg,1)+' → '+fmt(B.kg,1)+' kg.';
  return h+'<div class="card stack mvmc"><div class="mvm mvm-h"><span class="grow"></span><span class="mvm-a">vor '+m+' M</span><span class="mvm-ar"></span><b>heute</b><span class="mvm-d"></span></div>'+rows+'<p class="small" style="margin:4px 0 0">'+verdict+'</p></div>'+aiBox('mvm'+m,'🤖 Ehrliche Einschätzung von '+esc(hamName()),'mvm-ai',' data-v="'+m+'"')+'</section>';
}
function kraftSection(){
  if(!state.workouts.length)return'<p class="empty">Sobald du Trainings gespeichert hast, siehst du hier Kraftentwicklung, Rekorde und Volumen.</p>';
  let h='';const rep='<div class="label">Berichte</div><div class="tmg">'+[['📅','Woche','report-open',' data-p="week"'],['🗓️','Monat','report-open',' data-p="month"'],['🎆','Jahr','year-open',''],['📚','Übungen','lib-open','']].map(x=>'<button class="tmt" data-act="'+x[2]+'"'+x[3]+'><span aria-hidden="true">'+x[0]+'</span><b>'+x[1]+'</b></button>').join('')+'</div>';
  const counts=exCounts(),ids=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]);
  if(!ids.includes(ui.progEx))ui.progEx=ids[0];
  const ses=sessionsFor(ui.progEx),key=ui.progMetric;
  const lab={e1:'Geschätztes 1RM',top:'Top-Gewicht',vol:'Volumen'}[key];
  const pts=ses.map(s=>({t:s.t,v:s[key]}));
  const first=ses[0],last=ses[ses.length-1],bestE=Math.max(...ses.map(s=>s.e1)),bestTop=Math.max(...ses.map(s=>s.top));
  const sr=stdOf(ui.progEx),e90=ses.filter(x=>x.t<Date.now()-90*864e5),base90=e90.length?e90[e90.length-1]:first,dE=last.e1-base90.e1;
  const goal=key==='e1'&&sr&&sr.next?{v:last.e1+Math.max(0,sr.need),l:sr.next+' '+fmt(last.e1+Math.max(0,sr.need),0)}:null;
  h+='<section class="hero2 kx"><div class="kx-h"><label class="kx-sel"><select id="progEx" data-act-change="progEx" aria-label="Übung">'+ids.map(id=>'<option value="'+esc(id)+'"'+(id===ui.progEx?' selected':'')+'>'+esc(exById(id).name)+'</option>').join('')+'</select><i aria-hidden="true">▾</i></label>'+(sr?stdBadge(sr):'')+'</div>'+
    '<div class="kx-v"><b>'+fmt(key==='e1'?bestE:key==='top'?bestTop:last.vol,key==='vol'?0:1)+' kg</b><small>'+(key==='e1'?'geschätztes 1RM':key==='top'?'Top-Gewicht':'Volumen zuletzt')+'</small></div>'+
    (key==='e1'&&ses.length>1?'<div class="kx-d '+(dE>=0?'up':'down')+'">'+(dE>=0?'+':'−')+fmt(Math.abs(dE),1)+' kg '+(e90.length?'in 3 Monaten':'seit Beginn')+'</div>':'')+
    lineChart(pts,{fmtV:v=>fmt(v,key==='vol'?0:1),label:lab+' von '+exById(ui.progEx).name,goal:goal})+
    '<div class="seg sm" role="group" aria-label="Kennzahl">'+[['e1','1RM'],['top','Top-Gewicht'],['vol','Volumen']].map(m=>'<button data-act="prog-metric" data-v="'+m[0]+'" aria-pressed="'+(key===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+
    (sr?stdLine(sr):'')+'</section>';
  let mus='';
  const wk0=weekStart(today()),weeks=[];
  for(let i=7;i>=0;i--){const s=addDays(wk0,-7*i),e=addDays(s,6);const ws=state.workouts.filter(w=>w.day>=s&&w.day<=e);weeks.push({label:shortDay(s),v:Math.round(ws.reduce((a,w)=>a+wkVol(w),0)/100)/10,n:ws.length,dim:i===0})}
  mus+='<section><div class="sec-h"><h3>Wochenvolumen</h3><small>Tonnen, Wochenstart Montag</small></div><div class="card">'+barChart(weeks,{fmtV:v=>fmt(v,1),label:'Volumen pro Woche'})+'<div class="small muted" style="margin-top:6px">Ø '+fmt(weeks.slice(0,7).reduce((a,w)=>a+w.n,0)/7,1)+' Trainings pro Woche (letzte 7 Wochen)</div></div></section>';
  const recs=ids.slice(0,6).map(id=>{const ss=sessionsFor(id);const b=ss.reduce((m,s)=>s.e1>m.e1?s:m,ss[0]);return{id:id,b:b}});
  h+='<section><div class="sec-h"><h3>Rekorde</h3><button class="link" data-act="rec-open">Alle Bestwerte</button></div><div class="card">'+recs.map(r=>'<div class="meal"><div><b>'+esc(exById(r.id).name)+'</b><small>'+dayLabel(r.b.w.day)+'</small></div><div class="r"><b>'+(isBW(r.id)?'+':'')+fmt(r.b.best.kg,2)+' × '+repTxt(r.b.best)+'</b><small>≈ '+fmt(r.b.e1,1)+' kg 1RM</small></div></div>').join('')+'</div></section>';
  const mc=loadSince(addDays(today(),-29)),mk=Object.keys(mc).filter(k=>mc[k]>0).sort((a,b)=>mc[b]-mc[a]),mm=Math.max(1,...mk.map(k=>mc[k]));
  mus+='<section><div class="sec-h"><h3>Sätze pro Muskelgruppe</h3><small>30 Tage</small></div><div class="card" style="display:flex;flex-direction:column;gap:10px">'+(mk.length?mk.map(k=>'<div class="hbar"><span>'+esc(k)+'</span><div class="tr"><div class="fi" style="width:'+(mc[k]/mm*100)+'%"></div></div><b>'+fmtSets(mc[k])+'</b></div>').join('')+'<p class="small muted" style="margin:2px 0 0">Hauptmuskeln zählen voll, Nebenmuskeln zur Hälfte.</p>':'<p class="empty">Keine Trainings in den letzten 30 Tagen.</p>')+'</div></section>';
  if(ui.progTab==='muskeln')return mus+standardsSection();
  return h+meVsMe()+nutriSection()+rep;
}
function readiness(r){
  if(r.sc!=null)return r.sc;
  const sc=clamp(num(r.sleep)/8,0,1)*35+((r.quality||3)-1)/4*15+(5-(r.sore||2))/4*25+((r.energy||3)-1)/4*25;
  return Math.round(sc);
}
const sleepGoal=()=>num(SET().sleepGoal)||8;
/* Erholungswert: Schlaf 40, Energie 20, Stimmung 15, Muskeln 25, Ruhepuls über Normal zieht ab */
function recScore(r){
  if(!r)return null;
  const mr=muscleRecovery().filter(x=>x.pct!=null&&x.hrs<96),mus=mr.length?mr.reduce((a,x)=>a+x.pct,0)/mr.length:100;
  let sc=clamp(num(r.sleep)/sleepGoal(),0,1)*40+((r.energy||3)-1)/4*20+((r.mood||r.quality||3)-1)/4*15+mus/100*25;
  const hr=num(r.hr);if(hr){const l=state.recovery.filter(x=>x.day<r.day&&num(x.hr)>0).slice(-14);if(l.length>=3){const base=l.reduce((a,x)=>a+num(x.hr),0)/l.length;sc-=clamp(hr-base-2,0,10)*1.5}}
  return Math.round(clamp(sc,0,100));
}
function recToday(){return state.recovery.find(r=>r.day===today())}
function recSet(f,v){
  const t=today();let r=recToday();
  if(!r){const hd=state.hcData||{},last=[...state.recovery].reverse().find(x=>num(x.sleep)>0);r={day:t,sleep:(hd.sleep&&hd.sleep[t])||(last?num(last.sleep):7.5)};state.recovery.push(r);state.recovery.sort((a,b)=>a.day<b.day?-1:1)}
  delete r.demo;r[f]=v;r.sc=recScore(r);save();render();
}
const relTime=ts=>{const m=Math.round((Date.now()-ts)/6e4);return m<1?'gerade eben':m<60?'vor '+m+' Min.':m<60*24?'vor '+Math.round(m/60)+' Std.':'am '+shortDay(new Date(ts).toISOString().slice(0,10))};
function muscleRecovery(){
  const now=Date.now(),res={};
  state.workouts.forEach(w=>{const l=loadOf(w);Object.keys(l).forEach(m=>{if(l[m]>=1.5&&(!res[m]||w.end>res[m].end))res[m]={end:w.end,sets:l[m]}})});
  return MUSCLES.map(m=>{
    const r=res[m];if(!r)return{m:m,pct:null};
    const hrs=(now-r.end)/36e5,sv=r.sets,need=sv<3?24+sv*8:48+Math.min(48,Math.max(0,sv-6)*6);
    return{m:m,hrs:hrs,need:need,left:Math.max(0,need-hrs),pct:clamp(hrs/need*100,0,100),sets:sv};
  }).sort((a,b)=>(a.pct==null?101:a.pct)-(b.pct==null?101:b.pct));
}
