/* Upcurve: Helfer, Stammdaten, Zustand und Speicher, Daten-Abfragen, Charts, Icons.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
let LANG='de',LOC='de-DE';
/* 2.18 Fehlermeldungen: technische Fehler aus unseren Dateien gehen an den Worker (/report), höchstens 5 pro Sitzung.
   Keine Trainingsdaten, nur Meldung, Stack, Version, Gerätetyp, Ansicht und eine zufällige Geräte-ID. */
const RP_URL='https://upcurve-ai.toni-ammersee.workers.dev';
const RP={n:0,seen:{}};
function devId(){let d='';try{d=localStorage.getItem('upc.did');if(!d){d=crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('upc.did',d)}}catch(e){}return d||'x'}
function platName(){const c=window.Capacitor;if(c&&c.isNativePlatform&&c.isNativePlatform())return'android';const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);let sa=false;try{sa=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone}catch(e){}return(ios?'ios':'web')+(sa?'-app':'')}
function reportErr(m,s){
  try{
    m=String(m||'').slice(0,400);s=String(s||'').slice(0,2000);
    if(navigator.webdriver&&!window.RP_TEST)return;
    if(!m||/^Script error\.?$|ResizeObserver loop|Load failed|Failed to fetch|NetworkError|AbortError|aborted|Network request failed/i.test(m))return;
    if(!/\/js\/[a-z]+\.js|ota\/|lang-en\.js/.test(s))return;
    const k=m+'|'+(s.split('\n')[1]||'');if(RP.seen[k]||RP.n>=5)return;RP.seen[k]=1;RP.n++;
    const route=(location.hash||'').slice(1,24)+(typeof ui!=='undefined'&&ui&&ui.sheet?' / '+ui.sheet.type:'');
    rpSend(JSON.stringify({m:m,s:s,v:typeof APP_VER!=='undefined'?APP_VER:'',p:platName(),route:route,dev:devId()}));
  }catch(e){}
}
async function rpSend(body){
  let h={'Content-Type':'text/plain'};
  try{if(typeof SY!=='undefined'&&SY.auth&&typeof fbToken==='function'){const t=await Promise.race([fbToken(),new Promise((_,no)=>setTimeout(no,3000))]);if(t)h={'Content-Type':'application/json',Authorization:'Bearer '+t}}}catch(e){}
  try{await fetch(RP_URL+'/report',{method:'POST',headers:h,body:body,keepalive:true})}catch(e){}
}
addEventListener('error',e=>{if(e&&e.error&&e.error.stack)reportErr(e.error.message||e.message,e.error.stack);else if(e&&e.message)reportErr(e.message,(e.filename||'')+':'+(e.lineno||0))});
addEventListener('unhandledrejection',e=>{const r=e&&e.reason;if(r&&r.stack)reportErr(r.message||String(r),r.stack)});
/* ---------- Helfer ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>{d=d instanceof Date?d:new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const parseDay=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const addDays=(s,n)=>{const d=parseDay(s);d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date());
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:0};
const fmt=(n,d=0)=>Number(n).toLocaleString(LOC,{maximumFractionDigits:d,minimumFractionDigits:0});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const dayLabel=s=>{const d=parseDay(s);return WD[d.getDay()]+', '+d.getDate()+(LANG==='en'?' ':'. ')+MON[d.getMonth()]};
const shortDay=s=>{const d=parseDay(s);return d.getDate()+'.'+(d.getMonth()+1)+'.'};
const weekStart=s=>{const d=parseDay(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const e1=(kg,r)=>r<=0?0:(r===1?kg:kg*(1+r/30));
const mmss=sec=>{sec=Math.max(0,Math.round(sec));return Math.floor(sec/60)+':'+pad(sec%60)};
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- Stammdaten ---------- */
const MUSCLES=['Brust','Rücken','Schultern','Bizeps','Trizeps','Unterarme','Quadrizeps','Beinbeuger','Gesäß','Waden','Bauch'];
const LIB=[
['Bankdrücken','Brust'],['Schrägbankdrücken Kurzhantel','Brust'],['Fliegende Kabelzug','Brust'],['Dips','Brust'],
['Kreuzheben','Rücken'],['Klimmzüge','Rücken'],['Langhantelrudern','Rücken'],['Latziehen','Rücken'],['Rudern am Kabel','Rücken'],
['Schulterdrücken','Schultern'],['Seitheben','Schultern'],['Face Pulls','Schultern'],
['Langhantelcurls','Bizeps'],['Hammercurls','Bizeps'],
['Trizepsdrücken Kabel','Trizeps'],['French Press','Trizeps'],
['Kniebeugen','Quadrizeps'],['Beinpresse','Quadrizeps'],['Ausfallschritte','Quadrizeps'],['Beinstrecker','Quadrizeps'],
['Rumänisches Kreuzheben','Beinbeuger'],['Beinbeuger liegend','Beinbeuger'],
['Hip Thrust','Gesäß'],['Wadenheben stehend','Waden'],['Plank','Bauch'],['Hängendes Beinheben','Bauch'],
['Bankdrücken Kurzhantel','Brust'],['Schrägbankdrücken Langhantel','Brust'],['Brustpresse Maschine','Brust'],['Butterfly Maschine','Brust'],['Fliegende Kurzhantel','Brust'],['Liegestütze','Brust'],['Cable Crossover','Brust'],['Negativbankdrücken','Brust'],
['Rudern Kurzhantel einarmig','Rücken'],['T-Bar-Rudern','Rücken'],['Rudern Maschine','Rücken'],['Latziehen enger Griff','Rücken'],['Klimmzüge Untergriff','Rücken'],['Kabel-Pullover','Rücken'],['Hyperextensions','Rücken'],['Shrugs','Rücken'],['Sumo-Kreuzheben','Rücken'],['Rack Pulls','Rücken'],
['Schulterdrücken Kurzhantel','Schultern'],['Arnold Press','Schultern'],['Frontheben','Schultern'],['Seitheben Kabel','Schultern'],['Seitheben Maschine','Schultern'],['Reverse Butterfly','Schultern'],['Aufrechtes Rudern','Schultern'],['Military Press','Schultern'],
['Kurzhantelcurls','Bizeps'],['Scott Curls','Bizeps'],['Konzentrationscurls','Bizeps'],['Kabelcurls','Bizeps'],['Schrägbankcurls','Bizeps'],
['Trizepsdrücken Seil','Trizeps'],['Überkopf-Trizepsstrecken','Trizeps'],['Enges Bankdrücken','Trizeps'],['Skullcrusher Kurzhantel','Trizeps'],['Kickbacks','Trizeps'],['Dips an der Bank','Trizeps'],
['Handgelenkcurls','Unterarme'],['Farmer\'s Walk','Unterarme'],['Reverse Curls','Unterarme'],
['Frontkniebeugen','Quadrizeps'],['Hackenschmidt','Quadrizeps'],['Bulgarian Split Squats','Quadrizeps'],['Goblet Squats','Quadrizeps'],['Beinpresse einbeinig','Quadrizeps'],['Step-ups','Quadrizeps'],['Kniebeugen Multipresse','Quadrizeps'],
['Beinbeuger sitzend','Beinbeuger'],['Good Mornings','Beinbeuger'],['Nordic Curls','Beinbeuger'],['Rumänisches Kreuzheben Kurzhantel','Beinbeuger'],
['Glute Bridge','Gesäß'],['Kabel-Kickbacks Gesäß','Gesäß'],['Abduktoren Maschine','Gesäß'],['Hip Thrust Maschine','Gesäß'],['Ausfallschritte rückwärts','Gesäß'],
['Wadenheben sitzend','Waden'],['Wadenpresse','Waden'],
['Crunches','Bauch'],['Cable Crunch','Bauch'],['Russian Twists','Bauch'],['Ab Wheel','Bauch'],['Beinheben liegend','Bauch'],['Seitlicher Unterarmstütz','Bauch'],
['Bankdrücken Smithmaschine','Brust'],['Schrägbankdrücken Smithmaschine','Brust'],['Kniebeugen Smithmaschine','Quadrizeps'],['Schulterdrücken Smithmaschine','Schultern'],['Rudern Smithmaschine','Rücken'],['Ausfallschritte Smithmaschine','Quadrizeps'],['Hip Thrust Smithmaschine','Gesäß'],['Wadenheben Smithmaschine','Waden'],
['Seitheben einarmig Kabel','Schultern'],['Kabelrudern einarmig','Rücken'],['Latziehen einarmig','Rücken'],['Trizepsdrücken einarmig','Trizeps'],['Schulterdrücken Kurzhantel einarmig','Schultern'],['Einbeiniges Kreuzheben Kurzhantel','Beinbeuger'],['Beinbeuger einbeinig','Beinbeuger'],['Beinstrecker einbeinig','Quadrizeps'],
['Muscle-ups','Rücken'],['Negative Klimmzüge','Rücken'],['Australian Pull-ups','Rücken'],['Ringrudern','Rücken'],['Front Lever halten','Rücken'],['Back Lever halten','Rücken'],['Dead Hang','Unterarme'],['Diamant-Liegestütze','Trizeps'],['Archer-Liegestütze','Brust'],['Pike-Liegestütze','Schultern'],['Handstand-Liegestütze','Schultern'],['Handstand halten','Schultern'],['Planche halten','Schultern'],['Einarmige Liegestütze','Brust'],['Ringdips','Brust'],['Liegestütze erhöht','Brust'],['Pistol Squats','Quadrizeps'],['Sissy Squats','Quadrizeps'],['Sprungkniebeugen','Quadrizeps'],['Kniebeugen ohne Gewicht','Quadrizeps'],['Wandsitzen','Quadrizeps'],['L-Sit','Bauch'],['Hollow Body Hold','Bauch'],['Dragon Flag','Bauch'],['Toes to Bar','Bauch'],['Mountain Climbers','Bauch'],['Burpees','Quadrizeps'],['Superman','Rücken'],['Einbeinige Glute Bridge','Gesäß'],['Wadenheben einbeinig','Waden'],['Pendlay-Rudern','Rücken'],['Brustgestütztes Rudern','Rücken'],['Kreuzheben Trap-Bar','Rücken'],['Überzüge Kabel stehend','Rücken'],['Meadows-Rudern','Rücken'],['Fliegende Kabel Schrägbank','Brust'],['Schrägbankdrücken Maschine','Brust'],['Landmine Press','Schultern'],['Reverse Flys Kurzhantel','Schultern'],['Schulterdrücken Maschine','Schultern'],['Bayesian Curls','Bizeps'],['Spider Curls','Bizeps'],['Zottman Curls','Unterarme'],['SZ-Curls','Bizeps'],['Bizepscurls Maschine','Bizeps'],['Trizepsdrücken Überkopf Kabel','Trizeps'],['JM Press','Trizeps'],['Dips Maschine','Trizeps'],['Pendelkniebeuge','Quadrizeps'],['Adduktoren Maschine','Gesäß'],['Kabel-Abduktion','Gesäß'],['Kettlebell Swings','Gesäß'],['Woodchopper Kabel','Bauch'],['Pallof Press','Bauch'],['Bauchmaschine','Bauch'],['Klimmzüge mit Gewicht','Rücken'],['Dips mit Gewicht','Brust'],['Klimmzug-Maschine','Rücken']];
const LS='satzbuch.v1';
const CORE_KEYS=['meta','exercises','templates','goals','active','rest','plan','water','supps','suppLog','foods','measures','exRest','remind','settings','targets','weeklyGoal','friends','mealTpls','bw','cardio','steps','fast','caff','alc','prep','sore','duels','pauses','events','tasks','screen','fl','opened','hamGold','goal'];
const EQS=['Langhantel','Kurzhantel','Maschine','Smithmaschine','Kabel','Körpergewicht','Sonstiges'];
const ACCENTS=[['lav','Lavendel','#B7A1F7'],['blue','Blau','#5E8FF0'],['green','Grün','#3DB884'],['orange','Orange','#F08A4B'],['rose','Rosé','#EC6FA2'],['mint','Mint','#3FD0C9',3],['gold','Gold','#E0B341',6],['red','Rot','#E5566B',10],['ice','Eis','#62B6E8',15],['lime','Limette','#9BD34A',18],['violet','Violett','#9B6BFF',22],['copper','Kupfer','#D07A4A',30]];
const MONF=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WDF=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const MEAS=[['chest','Brust'],['waist','Taille'],['hip','Hüfte'],['neck','Hals'],['shoulder','Schultern'],['arm','Oberarm'],['thigh','Oberschenkel'],['calf','Wade']];
const RSTEPS=[15,30,45,60,75,90,105,120,150,180,210,240,300,360,420,480,600];
const RQUICK=[15,30,60,90,120,180];
const restLabel=v=>v<60?v+' s':Math.floor(v/60)+':'+pad(v%60)+' min';
const chipLabel=v=>v%60===0?(v/60)+' min':v+' s';
const SOUNDS=[['klingel','Klingel'],['piep','Piepton'],['gong','Gong'],['aus','Aus']];
const PUSH=['Brust','Schultern','Trizeps'],PULL=['Rücken','Bizeps'],LEGS=['Quadrizeps','Beinbeuger','Gesäß','Waden'];
/* Titel nach Level, grob an Trainingszeit angelehnt (3 Trainings/Woche): Lv 3 ≈ 3 Wochen, 6 ≈ 2 Monate, 10 ≈ 4 Monate, 15 ≈ 9 Monate, 20 ≈ 1,5 Jahre, 30 ≈ 3,5 Jahre */
const LEVELS=[[1,'Neuling'],[3,'Einsteiger'],[6,'Regelmäßig'],[10,'Fortgeschritten'],[15,'Erfahren'],[20,'Veteran'],[25,'Athlet'],[30,'Elite'],[40,'Titan'],[50,'Halbgott'],[60,'Mythos'],[70,'Koloss'],[80,'Unsterblich'],[90,'Olympier'],[100,'Upcurve-Ikone']];
const FOODS=[['Haferflocken',372,13.5,58,7],['Skyr',63,11,4,0.2],['Magerquark',67,12,4,0.3],['Hüttenkäse',98,11,3.4,4.3],['Hähnchenbrust',110,23,0,1.5],['Ei',143,12.6,0.7,9.5],['Thunfisch (Dose, im Saft)',116,26,0,1],['Lachs',208,20,0,13],['Reis, gekocht',130,2.7,28,0.3],['Nudeln, gekocht',158,5.8,31,0.9],['Kartoffeln',77,2,17,0.1],['Vollkornbrot',220,8,40,2],['Banane',89,1.1,23,0.3],['Apfel',52,0.3,14,0.2],['Brokkoli',34,2.8,7,0.4],['Mandeln',579,21,22,50],['Erdnussbutter',600,25,12,50],['Olivenöl',884,0,0,100],['Whey Protein',380,80,6,6]];
const DEFAULT_PLAN={1:'t_push',3:'t_pull',5:'t_beine'};
function ensureLib(s){let ch=false;LIB.forEach((x,i)=>{if(!s.exercises.some(e=>e.id==='e'+i)){s.exercises.push({id:'e'+i,name:x[0],muscle:x[1],eq:guessEq(x[0])});ch=true}});
  s.foods.forEach(f=>{const m=MICROF[f.name];if(m&&f.fi==null&&f.su==null&&f.sa==null){f.fi=m[0];f.su=m[1];f.sa=m[2];ch=true}});
  s.exercises.forEach(e=>{
    if(!e.eq){e.eq=guessEq(e.name);ch=true}
    if(e.eq==='Maschine'&&/multipresse|smith/i.test(e.name)){e.eq='Smithmaschine';ch=true}
    if(!Array.isArray(e.sec)){e.sec=guessSec(e.name,e.muscle);ch=true}
    if(e.uni===undefined&&guessUni(e.name)){e.uni=true;ch=true}
  });
  if(!Array.isArray(s.friends)){s.friends=[];ch=true}
  return ch}
function guessEq(n){
  const t=n.toLowerCase(),has=a=>a.some(x=>t.includes(x));
  if(has(['klimmzug-maschine','dips maschine']))return'Maschine';
  if(has(['klimmzüge','dips','liegestütze','plank','muscle-up','australian','ringrudern','lever','dead hang','handstand','planche','pistol','sissy','sprungkniebeugen','ohne gewicht','wandsitzen','l-sit','hollow','dragon flag','toes to bar','mountain','burpees','superman','hängendes','hyperextensions','nordic','glute bridge','crunches','russian','beinheben liegend','unterarmstütz','ab wheel','step-ups','bulgarian']))return'Körpergewicht';
  if(has(['landmine','trap-bar','rack pulls','sz-curls','pendlay','jm press']))return'Langhantel';
  if(has(['kabel','latziehen','face pulls','trizepsdrücken','cable','pullover']))return'Kabel';
  if(has(['smith','multipresse']))return'Smithmaschine';
  if(has(['bayesian','pallof','woodchopper']))return'Kabel';
  if(has(['maschine','pendelkniebeuge','beinpresse','beinstrecker','beinbeuger','hackenschmidt','wadenpresse','wadenheben','butterfly']))return'Maschine';
  if(has(['kurzhantel','kettlebell','spider curls','zottman','meadows','brustgestütztes','hammercurls','seitheben','frontheben','shrugs','goblet','konzentrationscurls','kickbacks','arnold','handgelenkcurls','farmer','ausfallschritte','schrägbankcurls']))return'Kurzhantel';
  return'Langhantel';
}
function guessTimed(n){const t=n.toLowerCase();return['plank','halten','l-sit','unterarmstütz','dead hang','hängen','farmer','wall sit','wandsitzen','l-sit','hollow','seitstütz'].some(k=>t.includes(k))}
const isTimed=id=>{const x=exById(id);return!!(x&&(x.timed!=null?x.timed:guessTimed(x.name||'')))};
function guessUni(n){const t=n.toLowerCase();return['einarmig','einbeinig','pistol','archer','bulgarian','ausfallschritte','step-ups','konzentrationscurls','kickbacks','seitlicher unterarmstütz'].some(x=>t.includes(x))}
function guessSec(n,m){
  const t=(n||'').toLowerCase(),has=a=>a.some(x=>t.includes(x));let r=[];
  if(m==='Brust')r=has(['fliegende','butterfly','crossover'])?['Schultern']:['Trizeps','Schultern'];
  else if(m==='Rücken'){
    if(has(['kreuzheben','rack pulls']))r=['Gesäß','Beinbeuger','Unterarme'];
    else if(has(['hyperextensions']))r=['Gesäß','Beinbeuger'];
    else if(has(['shrugs']))r=['Schultern','Unterarme'];
    else if(has(['pullover']))r=['Brust','Trizeps'];
    else if(has(['klimmzüge','latziehen']))r=['Bizeps','Unterarme'];
    else r=['Bizeps','Schultern','Unterarme'];
  }
  else if(m==='Schultern')r=has(['face pulls','reverse'])?['Rücken']:has(['seitheben','frontheben'])?[]:has(['aufrechtes'])?['Trizeps','Rücken']:['Trizeps'];
  else if(m==='Bizeps')r=['Unterarme'];
  else if(m==='Trizeps')r=has(['enges bankdrücken','dips'])?['Brust','Schultern']:[];
  else if(m==='Quadrizeps')r=has(['beinstrecker'])?[]:['Gesäß','Beinbeuger'];
  else if(m==='Beinbeuger')r=has(['beinbeuger'])?['Waden']:has(['nordic'])?['Gesäß']:['Gesäß','Rücken'];
  else if(m==='Gesäß')r=has(['hip thrust','glute bridge'])?['Beinbeuger','Quadrizeps']:has(['ausfallschritte'])?['Quadrizeps','Beinbeuger']:has(['kickbacks'])?['Beinbeuger']:[];
  else if(m==='Bauch')r=has(['plank','ab wheel','unterarmstütz'])?['Schultern']:has(['hängendes'])?['Unterarme']:[];
  return r.filter(x=>x!==m);
}
function defaultState(){
  const exercises=LIB.map((x,i)=>{const e={id:'e'+i,name:x[0],muscle:x[1],eq:guessEq(x[0]),sec:guessSec(x[0],x[1])};if(guessUni(x[0]))e.uni=true;return e});
  const id=n=>exercises.find(e=>e.name===n).id;
  const T=(n,list)=>({id:'t_'+n.toLowerCase(),name:n,exercises:list.map(l=>({exId:id(l[0]),sets:l[1],reps:l[2]}))});
  return{
    meta:{seeded:false,updated:0},
    exercises,
    templates:[
      T('Push',[['Bankdrücken',4,8],['Schulterdrücken',3,8],['Schrägbankdrücken Kurzhantel',3,10],['Seitheben',3,12],['Trizepsdrücken Kabel',3,12]]),
      T('Pull',[['Langhantelrudern',4,8],['Latziehen',3,10],['Rudern am Kabel',3,10],['Face Pulls',3,15],['Langhantelcurls',3,10]]),
      T('Beine',[['Kniebeugen',4,6],['Rumänisches Kreuzheben',3,8],['Beinpresse',3,10],['Beinbeuger liegend',3,12],['Wadenheben stehend',4,12]])],
    goals:{kcal:2600,p:160,c:300,f:75,water:3000},
    active:null,rest:90,exRest:{},
    plan:Object.assign({},DEFAULT_PLAN),remind:{on:false,hour:18,minute:0,extra:{}},
    water:{},supps:[{id:'s1',name:'Kreatin',dose:'5 g'},{id:'s2',name:'Vitamin D',dose:'1000 IE'},{id:'s3',name:'Omega-3',dose:'1 Kapsel'}],suppLog:{},
    foods:FOODS.map((x,i)=>({id:'f'+i,name:x[0],kcal:x[1],p:x[2],c:x[3],f:x[4]})),
    measures:[],settings:{accent:'lav',mode:'dark',darkMig:1,sound:'klingel',vib:true,notify:true,remember:true,name:''},opened:[],fl:[],friends:[],targets:[],weeklyGoal:3,
    workouts:[],recovery:[],meals:[],mealTpls:[],bw:[],cardio:[],steps:{},fast:{start:0,goal:16,log:[]},caff:[],alc:[],prep:[],sore:{},duels:[],pauses:[],events:[],tasks:[],screen:[]
  };
}
function seedDemo(s){
  const r=rng(42);
  const base={'Bankdrücken':70,'Schulterdrücken':40,'Schrägbankdrücken Kurzhantel':26,'Seitheben':10,'Trizepsdrücken Kabel':30,'Langhantelrudern':60,'Latziehen':55,'Rudern am Kabel':50,'Face Pulls':25,'Langhantelcurls':30,'Kniebeugen':80,'Rumänisches Kreuzheben':90,'Beinpresse':160,'Beinbeuger liegend':40,'Wadenheben stehend':70};
  const plan={1:'t_push',3:'t_pull',5:'t_beine'};
  const now=new Date();
  for(let off=56;off>=1;off--){
    const d=new Date(now);d.setDate(d.getDate()-off);
    const t=s.templates.find(x=>x.id===plan[d.getDay()]);
    if(!t||r()<0.1)continue;
    const w=Math.floor((56-off)/7);
    d.setHours(17,30+Math.floor(r()*30),0,0);
    const start=d.getTime();
    const ex=t.exercises.map(te=>{
      const name=s.exercises.find(e=>e.id===te.exId).name;
      const b=base[name]||20, step=b>=40?2.5:(b>=20?1:.5);
      const kg=Math.round((b+w*b*0.012)/step)*step;
      const sets=[];
      for(let i=0;i<te.sets;i++){sets.push({kg:kg,reps:Math.max(4,te.reps-(i>1&&r()<.5?1:0)-(i>2&&r()<.4?1:0)),demo:1})}
      return{exId:te.exId,sets:sets.map(x=>({kg:x.kg,reps:x.reps}))};
    });
    s.workouts.push({id:uid(),day:ymd(d),start:start,end:start+(52+Math.floor(r()*22))*60000,name:t.name,templateId:t.id,exercises:ex,demo:1});
  }
  for(let off=13;off>=1;off--){
    s.recovery.push({day:addDays(today(),-off),sleep:Math.round((6+r()*2.5)*2)/2,quality:2+Math.floor(r()*4),sore:1+Math.floor(r()*4),energy:2+Math.floor(r()*4),hr:52+Math.floor(r()*8),kg:Math.round((82.4-(13-off)*0.04+r()*.4)*10)/10,demo:1});
  }
  const M=[['Frühstück','Haferflocken mit Skyr & Beeren',520,38,68,10],['Mittagessen','Hähnchen, Reis, Brokkoli',680,52,82,12],['Snack','Proteinshake + Banane',310,30,38,4],['Abendessen','Lachs, Kartoffeln, Salat',720,45,58,32]];
  for(let off=6;off>=0;off--){
    M.forEach((m,i)=>{if(off===0&&i>1)return;const j=.92+r()*.16;
      s.meals.push({id:uid(),day:addDays(today(),-off),type:m[0],name:m[1],kcal:Math.round(m[2]*j),p:Math.round(m[3]*j),c:Math.round(m[4]*j),f:Math.round(m[5]*j),demo:1})});
  }
  [28,21,14,7,1].forEach((off,i)=>{s.measures.push({id:uid(),day:addDays(today(),-off),chest:Math.round((101.5+i*.3)*10)/10,waist:Math.round((84.5-i*.5)*10)/10,arm:Math.round((36.5+i*.2)*10)/10,thigh:Math.round((58+i*.2)*10)/10,demo:1})});
  s.meta.seeded=true;
  s.workouts.sort((a,b)=>a.start-b.start);
}

/* ---------- Zustand & Speicher ---------- */
let state=null, dbc=null, lastDocs={}, flushing=false, again=false, saveTimer=null, syncMode='local';
const ui={tab:'home',trainTab:'start',logView:'list',open:{},cmpA:null,cmpB:null,progEx:null,progMetric:'e1',recDraft:null,foodDay:today(),sheet:null,picker:null,rest:null,loading:true,calMonth:null,calDay:today(),measKey:'waist',importData:null,progTab:'kraft',figMode:'rec',rankView:'total',rpOpen:{},photos:[],photoSel:[],photosOk:undefined,lastAuto:0,autoErr:false,restored:false};

/* 2.18: Speicher. Der Zustand geht kurz nach jeder Änderung (nach dem nächsten Bild) in localStorage und in IndexedDB.
   localStorage wird zuerst geschrieben und ist damit immer die neueste Kopie, solange Platz ist (ca. 5 MB).
   Ist es voll, bleibt nur IndexedDB (ohne festes Limit); dann steht upc.store=idb und localStorage wird frei gemacht. */
const SDB='upcurve-data',STORE_MK='upc.store';let sdb=null,persistT=0,dirty=false,lsFull=false;
function sdbOpen(){return sdb?Promise.resolve(sdb):new Promise((res,rej)=>{try{const r=indexedDB.open(SDB,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{sdb=r.result;sdb.onclose=()=>{sdb=null};res(sdb)};r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))}catch(e){rej(e)}})}
function sdbGet(k){return sdbOpen().then(d=>new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}))}
function sdbPut(k,v){return sdbOpen().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=t.onabort=()=>rej(t.error)}))}
function persistNow(){
  if(!dirty||!state)return;dirty=false;clearTimeout(persistT);persistT=0;
  const str=JSON.stringify(state);
  if(!lsFull){try{localStorage.setItem(LS,str)}catch(e){lsFull=true}}
  if(!window.indexedDB)return;
  sdbPut('state',str).then(()=>{if(lsFull){try{localStorage.setItem(STORE_MK,'idb');localStorage.removeItem(LS)}catch(e){}}}).catch(()=>{});
}
function persistSoon(){dirty=true;if(persistT)return;persistT=setTimeout(persistNow,400);requestAnimationFrame(()=>setTimeout(persistNow,0))}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persistNow()});
window.addEventListener('pagehide',persistNow);
const updOf=t=>{const m=/"updated":(\d+)/.exec(String(t).slice(0,400));return m?+m[1]:0};
/* Lokale Kopie lesen: localStorage, außer es ist leer oder voll (dann IndexedDB) */
async function readStore(){
  let t=null;try{t=localStorage.getItem(LS)}catch(e){}
  const mk=(()=>{try{return localStorage.getItem(STORE_MK)}catch(e){return null}})();
  if(t&&mk!=='idb'){try{return JSON.parse(t)}catch(e){}}
  if(!window.indexedDB){try{return t?JSON.parse(t):null}catch(e){return null}}
  let d=null;
  for(let i=0;i<(mk==='idb'?3:1)&&d==null;i++){try{d=await withTimeout(sdbGet('state'),mk==='idb'?6000:2500)}catch(e){d=null}}
  const best=t&&(!d||updOf(t)>=updOf(d))?t:d;
  if(best===d&&mk==='idb')lsFull=true;
  if(!best&&mk==='idb')throw new Error('store');
  try{return best?JSON.parse(best):null}catch(e){return null}
}
function shard(s){
  const d={core:{}};CORE_KEYS.forEach(k=>{d.core[k]=s[k]});
  const put=(prefix,arr,keyOf)=>{arr.forEach(it=>{const k=prefix+'_'+keyOf(it);(d[k]=d[k]||{items:[]}).items.push(it)})};
  put('w',s.workouts,w=>w.day.slice(0,7));
  put('m',s.meals,m=>m.day.slice(0,7));
  put('r',s.recovery,r=>r.day.slice(0,4));
  return d;
}
function assemble(docs){
  const s=defaultState(),c=docs.core;
  if(c){CORE_KEYS.forEach(k=>{if(c[k]!==undefined)s[k]=c[k]})}
  Object.keys(docs).forEach(id=>{
    const items=docs[id]&&docs[id].items||[];
    if(id.startsWith('w_'))s.workouts.push(...items);
    else if(id.startsWith('m_'))s.meals.push(...items);
    else if(id.startsWith('r_'))s.recovery.push(...items);
  });
  s.workouts.sort((a,b)=>a.start-b.start);
  return s;
}
function setSync(m){
  syncMode=m;const el=$('#sync');if(!el)return;
  const t={cloud:'Gespeichert',local:'Nur lokal',pending:'Speichert…',error:'Speichern fehlgeschlagen',synced:'Synchronisiert',offline:'Offline'}[m]||'';
  if(m==='error'&&syncOn())el.querySelector('span').textContent='Sync-Fehler';
  el.className='sync '+({synced:'cloud',offline:'pending'}[m]||m);const tx=m==='error'&&syncOn()?'Sync-Fehler':t;el.querySelector('span').textContent=tx;el.title=tx;el.setAttribute('aria-label',tx);
}
function save(){
  state.meta.updated=Date.now();XPC=null;ACC=null;DXC=null;STC=null;if(typeof frPublishSoon==='function')frPublishSoon();if(typeof widgetSoon==='function')widgetSoon();celebrateSoon();
  persistSoon();
  scheduleAuto();
  if(!dbc){if(syncOn()){setSync('pending');scheduleSync()}else setSync('local');return}
  setSync('pending');clearTimeout(saveTimer);saveTimer=setTimeout(flush,1200);
}
/* 2.18: Zwischenspeicher für teure Auswertungen (Punkte, Rekorde, Serien).
   Schlüssel ist eine schnelle Prüfsumme über alle Daten, die sie brauchen; ändert sich etwas, wird neu gerechnet. */
const MEMO={};let SIGC=null;
function memo(k,key,fn){const m=MEMO[k];if(m&&m.key===key)return m.v;const v=fn();MEMO[k]={key:key,v:v};return v}
function sigNum(h,v){return(Math.imul(h,31)+(typeof v==='number'?Math.round(v*100):typeof v==='string'?strSig(v):v?1:0))|0}
function strSig(s){let h=7;for(let i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))|0;return h}
function dataSig(){
  if(SIGC)return SIGC;
  let w=state.workouts.length;
  for(const x of state.workouts){w=sigNum(w,x.start);w=sigNum(w,x.end||0);w=sigNum(w,x.day);for(const e of x.exercises){w=sigNum(w,e.exId);for(const t of e.sets){w=sigNum(w,+t.kg||0);w=sigNum(w,+t.reps||0);w=sigNum(w,+t.repsR||0);w=sigNum(w,!!t.done);w=sigNum(w,t.t||'')}}}
  let m=state.meals.length;for(const x of state.meals){m=sigNum(m,x.day);m=sigNum(m,+x.p||0);m=sigNum(m,+x.kcal||0)}
  let r=state.recovery.length;for(const x of state.recovery){r=sigNum(r,x.day);r=sigNum(r,+x.sleep||0);r=sigNum(r,+x.kg||0)}
  const small=JSON.stringify([state.goals,state.weeklyGoal,state.pauses,state.targets,state.exercises.length,state.water,(state.tasks||[]).length,state.bw.length,state.bw[state.bw.length-1],state.steps,state.settings&&state.settings.stepGoal]);
  SIGC=w+'.'+m+'.'+r+'.'+strSig(small);
  Promise.resolve().then(()=>{SIGC=null});
  return SIGC;
}
async function flush(){
  if(!dbc)return;
  if(flushing){again=true;return}
  flushing=true;
  try{
    const docs=shard(state);
    for(const id of Object.keys(docs)){
      const str=JSON.stringify(docs[id]);
      if(lastDocs[id]===str)continue;
      await dbc.doc(id).set(docs[id]);lastDocs[id]=str;
    }
    for(const id of Object.keys(lastDocs)){
      if(!docs[id]){await dbc.doc(id).delete();delete lastDocs[id]}
    }
    setSync('cloud');
  }catch(e){setSync('error')}
  flushing=false;
  if(again){again=false;flush()}
}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
async function loadAll(){
  let local=null;
  try{local=await readStore()}catch(e){
    /* Daten liegen in IndexedDB, die aber gerade nicht antwortet: nichts überschreiben, neu laden lassen */
    $('#main').innerHTML='<div class="card" style="margin-top:30px"><h3>Daten gerade nicht lesbar</h3><p class="muted">Der Speicher des Geräts antwortet nicht. Deine Daten sind nicht weg. Bitte die App komplett schließen und neu öffnen.</p><button class="btn pri" onclick="location.reload()">Neu laden</button></div>';
    throw e}
  let cloud=null;
  try{
    if(window.claude&&window.claude.use){
      const db=await withTimeout(window.claude.use('db'),10000);
      const user=await withTimeout(window.claude.use('user'),10000);
      const id=user&&await user.id();
      if(db&&id){
        const col=db.collection('data/users/'+id);
        const snap=await withTimeout(col.get(),10000);
        dbc=col;
        const docs={};snap.docs.forEach(d=>{docs[d.id]=d.data()});
        if(docs.core)cloud=assemble(docs);
      }
    }
  }catch(e){dbc=null}
  let pick=null,libChanged=false;
  if(cloud&&local)pick=(local.meta&&local.meta.updated||0)>(cloud.meta.updated||0)?local:cloud;
  else pick=cloud||local;
  if(pick){state=Object.assign(defaultState(),pick);if(pick===cloud&&dbc){const sh=shard(state);Object.keys(sh).forEach(k=>lastDocs[k]=JSON.stringify(sh[k]))}if(ensureLib(state))libChanged=true}
  else{
    const rec=await readAuto();
    if(rec){state=Object.assign(defaultState(),rec);ensureLib(state);ui.restored=true}
    else{state=defaultState();if(/[?&]demo=1/.test(location.search))seedDemo(state)}
  }
  /* 2.2.0: keine Beispieldaten mehr, dunkel als Standard (einmalig) */
  if(!/[?&]demo=1/.test(location.search)){const n0=state.workouts.length+state.meals.length+state.recovery.length+state.measures.length;
    state.workouts=state.workouts.filter(w=>!w.demo);state.meals=state.meals.filter(m=>!m.demo);state.recovery=state.recovery.filter(r=>!r.demo);state.measures=state.measures.filter(m=>!m.demo);
    if(n0!==state.workouts.length+state.meals.length+state.recovery.length+state.measures.length)libChanged=true}
  if(state.settings&&!state.settings.darkMig){if(!state.settings.mode||state.settings.mode==='system')state.settings.mode='dark';state.settings.darkMig=1;libChanged=true}
  if(dbc){if(pick!==cloud||!pick){flush()}setSync(pick===cloud?'cloud':'pending')}else setSync('local');
  if(!pick||pick===local||libChanged)save();
}

/* ---------- Daten-Abfragen ---------- */
const exById=id=>state.exercises.find(e=>e.id===id)||{id:id,name:'Unbekannte Übung',muscle:''};
function exMus(id){const e=exById(id);return{p:e.muscle||'',s:Array.isArray(e.sec)?e.sec.filter(x=>x!==e.muscle):[]}}
function loadOf(w){const m={};w.exercises.forEach(e=>{const x=exMus(e.exId),n=work(e.sets).length;if(x.p)m[x.p]=(m[x.p]||0)+n;x.s.forEach(k=>{m[k]=(m[k]||0)+n*0.5})});return m}
function primOf(w){const m={};w.exercises.forEach(e=>{const x=exMus(e.exId);if(x.p)m[x.p]=(m[x.p]||0)+work(e.sets).length});return m}
function loadSince(from,to){const m={};state.workouts.forEach(w=>{if(w.day<from||(to&&w.day>to))return;const l=loadOf(w);Object.keys(l).forEach(k=>{m[k]=(m[k]||0)+l[k]})});return m}
const setVol=s=>s.reduce((a,x)=>a+x.kg*(x.l!=null?x.l+x.r:x.reps),0);
const SET=()=>Object.assign({sound:'klingel',vib:true,notify:true,remember:true,name:''},(state&&state.settings)||{});
const repTxt=s=>s.l!=null?s.l+'/'+s.r:s.reps;
const isBW=id=>exById(id).eq==='Körpergewicht';
function allKg(){
  const m={};state.recovery.forEach(x=>{if(x.kg>0)m[x.day]=x.kg});(state.bw||[]).forEach(x=>{if(x.kg>0)m[x.day]=x.kg});
  return Object.keys(m).sort().map(d=>({day:d,kg:m[d]}));
}
function bwKg(day){
  let r=null;const a=allKg();a.forEach(x=>{if(x.day<=day&&(!r||x.day>r.day))r=x});
  if(!r)a.forEach(x=>{if(!r||x.day>r.day)r=x});
  return r?r.kg:80;
}
const effKg=(id,kg,day)=>isBW(id)?kg+bwKg(day):kg;
function work(sets){return sets.filter(x=>x.t!=='w')}
const effSets=(id,sets,day)=>{const s0=work(sets);return isBW(id)?s0.map(x=>Object.assign({},x,{kg:x.kg+bwKg(day)})):s0};
function bestRaw(id,sets,day){const bw=isBW(id)?bwKg(day):0;return sets.reduce((b,x)=>(!b||e1(x.kg+bw,x.reps)>e1(b.kg+bw,b.reps))?x:b,null)}
const wkVol=w=>w.exercises.reduce((a,e)=>a+(isTimed(e.exId)?0:setVol(effSets(e.exId,e.sets,w.day))),0);
const wkSets=w=>w.exercises.reduce((a,e)=>a+work(e.sets).length,0);
const wkMin=w=>Math.max(1,Math.round((w.end-w.start)/60000));
const bestSet=sets=>sets.reduce((b,x)=>(!b||e1(x.kg,x.reps)>e1(b.kg,b.reps))?x:b,null);
function lastSets(exId,beforeStart){
  for(let i=state.workouts.length-1;i>=0;i--){
    const w=state.workouts[i];if(beforeStart&&w.start>=beforeStart)continue;
    const e=w.exercises.find(x=>x.exId===exId);if(e){const ws=work(e.sets);if(ws.length)return ws}
  }
  return null;
}
function sessionsFor(exId){
  return state.workouts.map(w=>{const e=w.exercises.find(x=>x.exId===exId);if(!e)return null;
    const eff=effSets(exId,e.sets,w.day),b=bestSet(eff);return{w:w,t:w.start,top:Math.max(...eff.map(x=>x.kg)),e1:e1(b.kg,b.reps),vol:setVol(eff),best:bestRaw(exId,work(e.sets),w.day)}}).filter(Boolean);
}
function exCounts(){const m={};state.workouts.forEach(w=>w.exercises.forEach(e=>{m[e.exId]=(m[e.exId]||0)+1}));return m}
function activeStats(){
  const a=state.active,day=ymd(a.start);let sets=0,vol=0;
  a.exercises.forEach(e=>{const u=exById(e.exId).uni,tm=isTimed(e.exId);e.sets.forEach(s=>{if(s.done){sets++;if(tm)return;const r=u?num(s.reps)+(num(s.repsR)||num(s.reps)):num(s.reps);vol+=effKg(e.exId,num(s.kg),day)*r}})});
  return{sets:sets,vol:vol};
}

/* ---------- Charts (SVG, eine Skala) ---------- */
function niceRange(min,max){
  if(max<=min){max=min+1;min=Math.max(0,min-1)}
  const raw=(max-min)/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),n=raw/mag;
  const step=(n<=1?1:n<=2?2:n<=5?5:10)*mag;
  return{lo:Math.floor(min/step+1e-9)*step,hi:Math.ceil(max/step-1e-9)*step,step:step};
}
function lineChart(pts,o){
  o=o||{};const f=o.fmtV||(v=>fmt(v,1));
  if(pts.length<2)return'<p class="empty">Für einen Verlauf braucht es mindestens zwei Einträge.</p>';
  const W=340,H=o.h||180,L=40,R=14,T=14,B=26;
  const vs=pts.map(p=>p.v).concat(o.goal?[o.goal.v]:[]);let r=niceRange(Math.min(...vs),Math.max(...vs));
  const lo=r.lo,hi=r.hi,step=r.step,t0=pts[0].t,t1=pts[pts.length-1].t;
  const x=t=>L+(t1===t0?.5:(t-t0)/(t1-t0))*(W-L-R), y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
  let g='';const n=Math.round((hi-lo)/step);
  for(let i=0;i<=n;i++){const v=lo+i*step;g+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'"/><text class="ax" x="'+(L-6)+'" y="'+(y(v)+3.5).toFixed(1)+'" text-anchor="end">'+f(v)+'</text>'}
  const d=pts.map((p,i)=>(i?'L':'M')+x(p.t).toFixed(1)+' '+y(p.v).toFixed(1)).join(' ');
  const area=d+' L'+x(t1).toFixed(1)+' '+y(lo).toFixed(1)+' L'+x(t0).toFixed(1)+' '+y(lo).toFixed(1)+' Z';
  const dots=pts.length<=30?pts.map((p,i)=>'<circle class="dot'+(i===pts.length-1?' end':'')+'" cx="'+x(p.t).toFixed(1)+'" cy="'+y(p.v).toFixed(1)+'" r="'+(i===pts.length-1?3.5:2.5)+'"/>').join(''):'<circle class="dot end" cx="'+x(t1).toFixed(1)+'" cy="'+y(pts[pts.length-1].v).toFixed(1)+'" r="3.5"/>';
  const dl=t=>{const d=new Date(t);return d.getDate()+'.'+(d.getMonth()+1)+'.'};
  if(o.goal)g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(o.goal.v).toFixed(1)+'" y2="'+y(o.goal.v).toFixed(1)+'"/><text class="gl-t" x="'+(W-R)+'" y="'+(y(o.goal.v)-5).toFixed(1)+'" text-anchor="end">'+esc(o.goal.l)+'</text>';
  return'<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'Verlauf')+'">'+g+'<path class="ar" d="'+area+'"/><path class="ln" d="'+d+'"/>'+dots+
    '<text class="ax" x="'+L+'" y="'+(H-8)+'">'+dl(t0)+'</text><text class="ax" x="'+(W-R)+'" y="'+(H-8)+'" text-anchor="end">'+dl(t1)+'</text></svg>';
}
function barChart(items,o){
  o=o||{};const f=o.fmtV||(v=>fmt(v));
  const W=340,H=o.h||160,L=40,R=10,T=16,B=24;
  const vals=items.map(i=>i.v);let mx=Math.max(o.goal||0,...vals,1);
  const r=niceRange(0,mx*1.08),lo=0,hi=r.hi,step=r.step;
  const y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B), bw=(W-L-R)/items.length, w=bw*.6;
  let g='';const n=Math.round(hi/step);
  for(let i=0;i<=n;i++){const v=i*step;g+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'"/><text class="ax" x="'+(L-6)+'" y="'+(y(v)+3.5).toFixed(1)+'" text-anchor="end">'+f(v)+'</text>'}
  let b='',skip=items.length>8?2:1;
  items.forEach((it,i)=>{
    const x=L+i*bw+(bw-w)/2,h=Math.max(0,y(0)-y(it.v));
    b+='<rect class="bar'+(it.dim?' dim':'')+'" x="'+x.toFixed(1)+'" y="'+(y(it.v)).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="2"/>';
    if(i%skip===0)b+='<text class="ax" x="'+(x+w/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.label)+'</text>';
    if(items.length<=8&&it.v>0)b+='<text class="val" x="'+(x+w/2).toFixed(1)+'" y="'+(y(it.v)-4).toFixed(1)+'" text-anchor="middle">'+f(it.v)+'</text>';
  });
  const gl=o.goal?'<line class="goal" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(o.goal).toFixed(1)+'" y2="'+y(o.goal).toFixed(1)+'"/>':'';
  return'<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'Balkendiagramm')+'">'+g+b+gl+'</svg>';
}
function delta(a,b,unit,dec,invert){
  if(!b)return'<span class="flat">–</span>';
  const d=a-b,p=d/b*100;if(Math.abs(p)<0.05)return'<span class="flat">±0</span>';
  const good=invert?d<0:d>0;
  return'<span class="'+(good?'up':'down')+'">'+(d>0?'+':'−')+fmt(Math.abs(d),dec||0)+(unit||'')+' ('+(d>0?'+':'−')+fmt(Math.abs(p),1)+'%)</span>';
}

/* ---------- Icons ---------- */
const IC={
  home:'<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  life:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 15l2 2 4.5-4.5"/>',
  train:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  log:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  progress:'<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  recovery:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  food:'<path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M9 3v6M17 21V3c-2.5 1.5-3 4.5-3 8h3"/>'
};
const ico=(k)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';
const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',DN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const CHECK='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const TABS=[['food','Essen'],['train','Training'],['home','Heute'],['recovery','Erholung'],['profile','Profil']];
const TAB_ALIAS={life:['home'],log:['train','verlauf'],progress:['train','fort']};

