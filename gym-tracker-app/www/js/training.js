/* Upcurve: Körperfigur, Punkte und Level, Auswertung, Pausen, Training-Ansichten, Vorlagen.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Körperfigur ---------- */
const E=(cx,cy,rx,ry)=>'M'+(cx-rx)+' '+cy+'a'+rx+' '+ry+' 0 1 0 '+(2*rx)+' 0a'+rx+' '+ry+' 0 1 0 '+(-2*rx)+' 0Z';
const RR=(x,y,w,h,r)=>'M'+(x+r)+' '+y+'h'+(w-2*r)+'a'+r+' '+r+' 0 0 1 '+r+' '+r+'v'+(h-2*r)+'a'+r+' '+r+' 0 0 1 '+(-r)+' '+r+'h'+(-(w-2*r))+'a'+r+' '+r+' 0 0 1 '+(-r)+' '+(-r)+'v'+(-(h-2*r))+'a'+r+' '+r+' 0 0 1 '+r+' '+(-r)+'Z';
const DELT='M67 64C57 64 49 71 47 84C46 93 49 100 54 104C58 96 63 88 68 80C70 74 70 69 67 64Z';
const ARM='M53 107C47 115 44 127 45 139C46 145 50 149 54 147C58 139 61 127 61 115C60 109 57 105 53 107Z';
const FORE='M46 151C41 159 37 172 35 186C34 194 36 199 40 199C46 191 51 177 54 163C55 155 51 149 46 151Z';
const SIL='M100 56L90 56C84 60 74 61 66 63C54 64 46 72 45 86C44 96 44 104 45 110C43 118 42 132 43 144C40 156 35 170 33 186C32 194 32 200 33 204C29 210 30 222 37 222C43 222 44 212 42 204C46 196 52 180 56 164C58 156 60 150 60 146C62 134 63 120 63 110C66 112 68 118 70 128C72 146 74 160 75 176C75 186 72 196 70 204C64 222 62 246 63 266C64 284 68 300 74 308C70 322 66 340 68 360C70 376 74 388 76 394C70 400 72 410 86 410C94 410 96 402 92 394C92 380 94 350 92 326C94 318 96 310 96 304C99 284 100 250 100 226Z';
const HEAD=E(100,30,15,18),NECK='M91 44C93 50 93 54 90 58L110 58C107 54 107 50 109 44Z';
const BODY={
  front:{
    nb:[{d:SIL,m:1,c:'sil'},{d:HEAD,c:'sil'},{d:NECK},{d:'M90 57C84 60 76 62 69 64C76 66 84 66 92 64Z',m:1},{d:'M78 178C86 184 114 184 122 178L124 198C116 212 84 212 76 198Z'},{d:E(37,210,6,11),m:1},{d:E(86,312,9,7.5),m:1},{d:'M87 322C91 340 92 362 90 388L85 390C86 368 86 344 86 322Z',m:1},{d:'M74 394C70 402 74 409 86 409C93 409 95 402 91 394Z',m:1}],
    m:{
      Brust:[{d:'M98 66L98 102C90 108 78 108 71 101C66 95 66 84 70 76C76 68 88 64 98 66Z',m:1}],
      Schultern:[{d:DELT,m:1}],
      Bizeps:[{d:ARM,m:1}],
      Unterarme:[{d:FORE,m:1}],
      Bauch:[{d:RR(89,108,9,15,4),m:1},{d:RR(89,125,9,15,4),m:1},{d:RR(89,142,9,15,4),m:1},{d:'M89 159L98 159L98 184C94 184 90 180 89 174Z',m:1},{d:'M72 104C77 110 82 112 86 112L86 170C80 166 76 158 74 148C72 134 71 118 72 104Z',m:1}],
      Quadrizeps:[{d:'M76 204C68 218 64 240 64 262C64 280 68 293 74 299C76 284 78 262 80 240C81 226 80 212 76 204Z',m:1},{d:'M83 206C80 226 78 252 78 276C78 292 82 301 89 304C95 298 98 285 98 266C98 244 96 222 92 210C90 205 86 204 83 206Z',m:1}],
      Waden:[{d:'M76 322C70 336 68 356 70 376C72 386 76 391 82 391C84 376 84 354 84 336C83 328 80 322 76 322Z',m:1}]}},
  back:{
    nb:[{d:SIL,m:1,c:'sil'},{d:HEAD,c:'sil'},{d:NECK},{d:E(37,210,6,11),m:1},{d:E(86,310,9,6),m:1},{d:'M81 366L89 366L88 392L83 392Z',m:1},{d:'M76 394C74 402 78 408 86 408C92 408 94 402 91 394Z',m:1}],
    m:{
      Rücken:[{d:'M100 46C95 54 84 60 69 64C80 70 92 82 100 104Z',m:1},{d:'M98 106C91 99 81 92 71 92C68 108 70 124 76 136C82 146 90 150 98 152Z',m:1},{d:'M90 155L98 157L98 181L89 181C89 172 89 163 90 155Z',m:1}],
      Schultern:[{d:DELT,m:1}],
      Trizeps:[{d:ARM,m:1}],
      Unterarme:[{d:FORE,m:1}],
      Gesäß:[{d:'M98 185C88 181 77 185 75 198C74 212 81 222 98 222Z',m:1}],
      Beinbeuger:[{d:'M79 226C71 245 68 270 72 291C76 301 92 303 96 293C98 270 98 246 96 228C90 222 84 222 79 226Z',m:1}],
      Waden:[{d:'M77 318C69 330 67 347 70 361C73 369 81 369 85 360C87 345 86 329 83 318Z',m:1},{d:'M88 318C92 330 94 346 92 360C90 367 87 367 86 360C86 345 86 329 88 318Z',m:1}]}}
};
const shp=x=>{const c=x.c?' class="'+x.c+'"':'';return'<path d="'+x.d+'"'+c+'/>'+(x.m?'<path d="'+x.d+'"'+c+' transform="translate(200 0) scale(-1 1)"/>':'')};
function bodyFig(vals,label,only){
  const one=(side,cap)=>{
    const B=BODY[side];let g='<g class="nb">'+B.nb.map(shp).join('')+'</g>';
    Object.keys(B.m).forEach(m=>{const v=vals[m];g+='<g class="mu'+(ui.musSel===m&&label==='Erholungsstand'?' sel':'')+'" data-m="'+m+'"'+(v?' style="fill:'+v.c+';fill-opacity:'+v.o+'"':'')+'><title>'+m+'</title>'+B.m[m].map(shp).join('')+'</g>'});
    return'<figure class="fig"><svg viewBox="28 8 144 404" role="img" aria-label="'+esc(cap+(label?': '+label:''))+'">'+g+'</svg><figcaption>'+cap+'</figcaption></figure>';
  };
  if(only)return'<div class="figs one">'+one(only,only==='front'?'Vorne':'Hinten')+'</div>';
  return'<div class="figs">'+one('front','Vorne')+one('back','Hinten')+'</div>';
}
function figWorkout(w){
  const pm=primOf(w),lm=loadOf(w),v={};
  MUSCLES.forEach(m=>{if(pm[m]>0)v[m]={c:'var(--accent)',o:clamp(.55+.45*pm[m]/10,.55,1)};else if(lm[m]>0)v[m]={c:'var(--accent)',o:.28}});
  return v;
}
const recCol=p=>p>=100?'var(--good)':p>=50?'color-mix(in srgb,var(--good) '+Math.round((p-50)*2)+'%,var(--warn))':'color-mix(in srgb,var(--warn) '+Math.round(p*2)+'%,var(--bad))';
const fmtSets=n=>fmt(Math.round(n*2)/2,1);
const satzTxt=n=>{const v=Math.round(n*2)/2;return fmt(v,1)+(v===1?' Satz':' Sätze')};
function muscleChips(w){
  const pm=primOf(w),lm=loadOf(w),prim=MUSCLES.filter(m=>pm[m]>0).sort((a,b)=>pm[b]-pm[a]),sec=MUSCLES.filter(m=>!pm[m]&&lm[m]>0).sort((a,b)=>lm[b]-lm[a]);
  return'<div class="chips wrap">'+prim.map(m=>'<span class="pill ss">'+m+' · '+satzTxt(pm[m])+'</span>').join('')+sec.map(m=>'<span class="pill">'+m+' · nebenbei</span>').join('')+'</div>';
}

/* ---------- Punkte und Level ---------- */
function workoutPts(w,pr){return 50+Math.min(30,wkSets(w))*4+Math.min(100,Math.round(wkVol(w)/200))+pr*25}
function pointsTable(){return memo('pointsTable',dataSig(),pointsTable0)}
function pointsTable0(){
  const best={},out=[];
  state.workouts.forEach(w=>{
    let pr=0;
    w.exercises.forEach(e=>{const eff=effSets(e.exId,e.sets,w.day),b=bestSet(eff);if(!b)return;const v=e1(b.kg,b.reps);if(best[e.exId]!=null&&v>best[e.exId]+0.01)pr++;best[e.exId]=Math.max(best[e.exId]||0,v)});
    out.push({w:w,pr:pr,pts:workoutPts(w,pr)});
  });
  return out;
}
const LK=120;
function levelOf(xp){return Math.floor((1+Math.sqrt(1+4*Math.max(0,xp)/LK))/2)}
function levelTitle(lv){let t=LEVELS[0][1];LEVELS.forEach(x=>{if(lv>=x[0])t=x[1]});return t}
function myCode(){
  const x=xpInfo(),n=((SET().name)||'Ich').slice(0,20);
  return'GT1.'+btoa(unescape(encodeURIComponent(JSON.stringify({n:n,xp:x.total,lv:x.lv,st:x.streak,wk:x.week,d:today()}))));
}
function parseCode(c){
  try{
    c=String(c||'').trim();if(c.indexOf('GT1.')!==0)return null;
    const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
    if(!o||typeof o.n!=='string'||!isFinite(o.xp))return null;
    return{n:o.n.slice(0,20)||'Freund',xp:Math.round(o.xp),lv:Math.round(o.lv)||1,st:Math.round(o.st)||0,wk:Math.round(o.wk)||0,d:String(o.d||'')};
  }catch(e){return null}
}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  try{const C=CAP();if(C&&C.Share){await C.Share.share({text:t,dialogTitle:'Code teilen'});return true}}catch(e){}
  return false;
}
function nextTemplate(){
  const done=state.workouts.some(w=>w.day===today());
  const planned=state.templates.find(t=>t.id===state.plan[new Date().getDay()]);
  if(planned&&!done)return{t:planned,why:'Heute laut Wochenplan'};
  const o=state.templates.map(t=>{const l=[...state.workouts].reverse().find(w=>w.templateId===t.id);return{t:t,d:l?l.start:0}}).sort((a,b)=>a.d-b.d);
  return o.length?{t:o[0].t,why:done?'Heute schon trainiert. Als Nächstes:':'Am längsten nicht dran'}:null;
}
/* 2.12: Punkte leuchten kurz an der Level-Leiste auf statt großer Meldungen */
function lvFlash(txt){
  const el=document.getElementById('lvtop');if(!el||el.offsetParent===null)return;
  el.classList.remove('lvglow');void el.offsetWidth;el.classList.add('lvglow');
  let f=document.getElementById('lvfl');if(!f){f=document.createElement('span');f.id='lvfl';f.setAttribute('aria-live','polite');document.body.appendChild(f)}
  const r=el.getBoundingClientRect();f.style.top=Math.round(r.bottom+4)+'px';f.style.right=Math.max(8,Math.round(innerWidth-r.right))+'px';
  f.textContent=txt;f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  clearTimeout(lvFlash.t);lvFlash.t=setTimeout(()=>f.classList.remove('on'),2400);
}
let lvLast=null;
function lvTopPaint(){
  const el=document.getElementById('lvtop');if(!el||!state)return;const x=xpInfo();
  if(lvLast!=null&&x.total>lvLast&&x.total-lvLast<1000)setTimeout(()=>lvFlash('+'+fmt(x.total-lvLast)),0);lvLast=x.total;
  el.setAttribute('aria-label','Level '+x.lv+', '+fmt(x.hi-x.total)+' Punkte bis Level '+(x.lv+1));
  el.innerHTML='<b>'+x.lv+'</b><span class="lvt-b"><i style="width:'+x.pct+'%"></i></span><small>'+fmt(x.hi-x.total)+' bis Lv '+(x.lv+1)+'</small>';
}
function rankRows(){
  const x=xpInfo(),me=SET(),wkNow=weekStart(today());
  const rows=[{n:(me.name||'Du'),lv:x.lv,xp:x.total,wk:x.week,st:x.streak,me:true}];
  (state.friends||[]).forEach(f=>{const fresh=f.d&&weekStart(f.d)===wkNow;rows.push({n:f.n,lv:f.lv,xp:f.xp,wk:fresh?f.wk:0,st:f.st,d:f.d,stale:!fresh})});
  const key=ui.rankView==='week'?'wk':'xp';
  rows.sort((a,b)=>b[key]-a[key]);
  return rows.map((r,i)=>'<div class="meal rk'+(r.me?' me':'')+'"><span class="rkn">'+(i+1)+'</span><div class="grow"><b>'+esc(r.n)+(r.me&&r.n!=='Du'?' (du)':'')+'</b><small>Level '+r.lv+' · '+r.st+' Wochen Serie'+(r.d&&!r.me?' · Stand '+shortDay(r.d):'')+'</small></div><div class="r"><b>'+fmt(r[key])+'</b><small>Punkte</small></div></div>').join('');
}
function rankSection(){
  const x=xpInfo(),n=(state.friends||[]).length;
  return'<section><div class="sec-h"><h3>Rangliste</h3><button class="link" data-act="rank-open">Freunde und Code</button></div>'+
    '<div class="seg" role="group" aria-label="Zeitraum"><button data-act="rank-view" data-v="total" aria-pressed="'+(ui.rankView!=='week')+'">Gesamt</button><button data-act="rank-view" data-v="week" aria-pressed="'+(ui.rankView==='week')+'">Diese Woche</button></div>'+
    '<div class="card">'+rankRows()+'</div>'+
    (n?'':'<p class="small muted" style="margin:0">Tausche mit Freunden einen Code aus, dann erscheinen sie hier. Der Vergleich läuft ohne Konto direkt zwischen euren Handys.</p>')+
    '<p class="small muted" style="margin:0">Punkte gibt es fürs Erreichen: Training, Rekorde, Tagesziele, Wochenziel, Streak, Ränge, Saisonziele und Abzeichen. Details stehen oben unter „Woher kommen meine Punkte?“.</p></section>';
}

/* ---------- Auswertung nach dem Training ---------- */
function feedbackFor(w){
  const out=[],prior=state.workouts.filter(x=>x.start<w.start),isLast=state.workouts[state.workouts.length-1]===w;
  const add=(k,t)=>out.push({k:k,t:t});
  const prs=prsFor(w.exercises,prior);
  if(prs.length)add('good',prs.length+(prs.length>1?' neue Bestwerte':' neuer Bestwert')+': '+prs.slice(0,3).map(p=>p.name).join(', ')+'. Dein Fortschritt ist messbar.');
  const same=[...prior].reverse().find(x=>x.name===w.name);
  if(same){
    const a=wkVol(w),b=wkVol(same),pc=b?(a-b)/b*100:0;
    if(pc>=3)add('good','Volumen '+fmt(pc,0)+' % über dem letzten „'+w.name+'“. Das ist genau die Richtung, die Muskeln wachsen lässt.');
    else if(pc<=-10)add('tip','Volumen '+fmt(Math.abs(pc),0)+' % unter dem letzten „'+w.name+'“. Bei Müdigkeit ist das okay. Sonst peile nächstes Mal wieder die alten Sätze an.');
    else add('tip','Volumen etwa wie beim letzten „'+w.name+'“. Für Fortschritt steigere nächstes Mal bei einer Übung das Gewicht oder eine Wiederholung.');
  }
  const tpl=state.templates.find(t=>t.id===w.templateId);
  let up=0;
  w.exercises.forEach(e=>{
    if(up>=2||e.sets.length<2)return;
    const tr=(tpl&&tpl.exercises.find(x=>x.exId===e.exId)||{}).reps||10,W=Math.max(...e.sets.map(x=>x.kg));
    const work=e.sets.filter(x=>x.kg>=W*0.9);
    if(work.length>=2&&work.every(x=>x.reps>=tr)){up++;add('tip',exById(e.exId).name+': alle Sätze mit '+tr+' oder mehr Wdh. geschafft. Nächstes Mal '+fmt(W+(exById(e.exId).eq==='Kurzhantel'?2:2.5),2)+' kg probieren.')}
  });
  for(const e of w.exercises){
    if(e.sets.length>=3){const f=e.sets[0].reps,l=e.sets[e.sets.length-1].reps;if(f-l>=4){add('tip',exById(e.exId).name+': die Wiederholungen fallen von '+f+' auf '+l+' ab. Verlängere die Pause um 30 bis 60 Sekunden oder senke das Gewicht leicht.');break}}
  }
  for(const e of w.exercises){
    const ls=e.sets.filter(x=>x.l!=null);
    if(ls.length){const L=ls.reduce((a,x)=>a+x.l,0),R=ls.reduce((a,x)=>a+x.r,0);if(Math.abs(L-R)>=Math.max(3,Math.round(ls.length*1.5))){add('warn',exById(e.exId).name+': '+(L<R?'links':'rechts')+' schwächer ('+Math.min(L,R)+' zu '+Math.max(L,R)+' Wdh.). Beginne nächstes Mal mit der schwächeren Seite und gleiche die Wiederholungen der stärkeren an.');break}}
  }
  const pm=primOf(w),wkL=loadSince(addDays(w.day,-6),w.day);
  const low=Object.keys(pm).filter(m=>(wkL[m]||0)<8).sort((a,b)=>(wkL[a]||0)-(wkL[b]||0))[0];
  const hi=Object.keys(pm).filter(m=>(wkL[m]||0)>25).sort((a,b)=>wkL[b]-wkL[a])[0];
  if(hi)add('warn',hi+': '+satzTxt(wkL[hi])+' in 7 Tagen ist viel. Plane eine leichtere Woche, wenn die Leistung stockt.');
  else if(low)add('tip',low+': erst '+satzTxt(wkL[low])+' in 7 Tagen. Für Muskelaufbau gelten 10 bis 20 pro Woche. Du kannst noch '+Math.max(1,Math.round(10-wkL[low]))+' bis '+Math.max(2,Math.round(16-wkL[low]))+' ergänzen.');
  const push=PUSH.reduce((a,m)=>a+(wkL[m]||0),0),pull=PULL.reduce((a,m)=>a+(wkL[m]||0),0),legs=LEGS.reduce((a,m)=>a+(wkL[m]||0),0);
  if(push>pull*1.6&&push>=10)add('tip','Mehr Druck als Zug diese Woche ('+fmtSets(push)+' zu '+fmtSets(pull)+' Sätze). Rudern und Face Pulls schützen die Schultern.');
  else if(pull>push*1.6&&pull>=10)add('tip','Mehr Zug als Druck diese Woche ('+fmtSets(pull)+' zu '+fmtSets(push)+' Sätze). Ein Drück-Training gleicht das aus.');
  const l14=loadSince(addDays(w.day,-13),w.day);
  if(LEGS.reduce((a,m)=>a+(l14[m]||0),0)<4&&state.workouts.length>=4)add('tip','Beine seit 14 Tagen kaum trainiert. Kniebeugen oder Beinpresse beim nächsten Mal.');
  if(wkMin(w)>100)add('tip','Das Training dauerte '+wkMin(w)+' Minuten. Ab etwa 90 Minuten lässt die Qualität nach. Weniger Übungen oder kürzere Pausen helfen.');
  if(isLast&&w.day===today()){
    const T=totals(dayMeals(today())),G=state.goals;
    if(G.p&&T.p<G.p*0.8)add('tip','Protein heute: '+fmt(T.p)+' von '+fmt(G.p)+' g. Eine proteinreiche Mahlzeit in den nächsten Stunden schließt die Lücke.');
    else if(G.p&&T.p>0)add('good','Protein heute: '+fmt(T.p)+' von '+fmt(G.p)+' g. Gute Basis für die Erholung.');
    const rc=state.recovery.find(r=>r.day===today());
    if(rc&&rc.sleep<7)add('tip','Du hast heute nur '+fmt(rc.sleep,1)+' Stunden geschlafen. Heute Abend früher ins Bett, dann erholen sich die Muskeln besser.');
  }
  const order={good:0,warn:1,tip:2};
  return out.sort((a,b)=>order[a.k]-order[b.k]).slice(0,7);
}
function nextSessionHtml(w){
  const isLast=state.workouts[state.workouts.length-1]===w;if(!isLast)return'';
  const mr=muscleRecovery().filter(x=>x.pct!=null&&x.left>0&&primOf(w)[x.m]>0).sort((a,b)=>b.left-a.left);
  let h='';
  if(mr.length){
    const m=mr[0],at=new Date(Date.now()+m.left*36e5);
    h+='<p class="small" style="margin:0"><b>Regeneration:</b> '+mr.slice(0,4).map(x=>x.m+' in ca. '+Math.round(x.left)+' Std.').join(', ')+'. Dieselben Muskeln wieder trainieren frühestens am '+WD[at.getDay()]+' ab '+pad(at.getHours())+' Uhr.</p>';
  }
  for(let i=1;i<=7;i++){
    const d=addDays(w.day,i),t=state.templates.find(x=>x.id===state.plan[parseDay(d).getDay()]);
    if(t){h+='<p class="small" style="margin:0"><b>Als Nächstes:</b> '+WDF[parseDay(d).getDay()]+', '+esc(t.name)+' laut Wochenplan.</p>';break}
  }
  return h;
}
/* 2.17: Trainingszeit nachträglich ändern */
const hhmm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
function wkLastSet(a){let m=0;a.exercises.forEach(e=>e.sets.forEach(s=>{if(s.done&&s.at>m)m=s.at}));return m}
function lateEnd(a,end){const l=wkLastSet(a);return l&&end-l>=25*60000?Math.min(end,l+3*60000):0}
function wkLateHtml(s){
  const w=s.w;if(!s.late||w.end<=s.late)return'';
  return'<div class="card wklate"><b>⏰ Vergessen zu beenden?</b><span class="small muted">Dein letzter Satz war um '+hhmm(s.late-180000)+' Uhr, beendet hast du um '+hhmm(w.end)+' Uhr.</span><div class="row"><button class="btn primary sm grow" data-act="wt-late">Ende auf '+hhmm(s.late)+' Uhr setzen</button><button class="btn sm" data-act="wt-open" data-id="'+esc(w.id)+'">Selbst ändern</button></div></div>';
}
function wtCalc(d){
  const ok=x=>/^\d\d:\d\d$/.test(x||'');if(!d.day||!ok(d.st)||!ok(d.en))return null;
  const b=parseDay(d.day).getTime(),p=x=>{const q=x.split(':');return(+q[0]*60+ +q[1])*60000};
  const s=b+p(d.st);let e=b+p(d.en);if(e<=s)e+=864e5;return{s:s,e:e,min:Math.round((e-s)/60000)};
}
function wtInfo(r){
  if(!r)return'Trag Start und Ende ein.';
  return'Dauer '+r.min+' Minuten.'+(r.e>Date.now()+60000?' Das Ende liegt in der Zukunft.':r.min>300?' Das ist ungewöhnlich lang.':'');
}
function wkTimeSheet(d){
  return'<div class="sheet-h"><h3>Trainingszeit</h3><button class="x" data-act="wt-back" aria-label="Schließen">×</button></div>'+
    '<label class="field"><span>Tag</span><input class="in l" type="date" data-d="day" value="'+esc(d.day)+'" max="'+today()+'"></label>'+
    '<div class="g2"><label class="field"><span>Start</span><input class="in l" type="time" data-d="st" value="'+esc(d.st)+'"></label><label class="field"><span>Ende</span><input class="in l" type="time" data-d="en" value="'+esc(d.en)+'"></label></div>'+
    '<div class="chips wrap">'+[30,45,60,75,90,120].map(m=>'<button class="chip" data-act="wt-dur" data-v="'+m+'">'+m+' min</button>').join('')+'</div>'+
    '<p class="small muted" style="margin:0" id="wtinfo">'+wtInfo(wtCalc(d))+'</p>'+
    '<button class="btn primary" data-act="wt-save">Speichern</button>';
}
function summaryHtml(s){
  const w=s.w,x=xpInfo(),fb=feedbackFor(w),row=x.table.find(r=>r.w===w);
  let b='<div class="sheet-h"><h3>'+(s.fresh?'Training gespeichert':esc(w.name))+'</h3><button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div>'+
    '<div class="stats"><button class="stat stbtn" data-act="wt-open" data-id="'+esc(w.id)+'" aria-label="Trainingszeit ändern"><b>'+wkMin(w)+'</b><span>Minuten ✎</span></button><div class="stat"><b>'+wkSets(w)+'</b><span>Sätze</span></div><div class="stat"><b>'+fmt(wkVol(w))+'</b><span>kg Volumen</span></div></div>';
  b+=wkLateHtml(s);
  if(s.fresh&&row){
    const before=levelOf(x.total-row.pts-PRS().base);
    const up=x.lv>before,an=s.anim!==true;s.anim=true;
    b+='<div class="card pts'+(up?' lvup':'')+'"><div><b class="cnt"'+(an?' data-count="'+row.pts+'">+0':'>+'+row.pts)+'</b><small>'+(row.pr?row.pr+' Rekord'+(row.pr>1?'e':''):'Training abgeschlossen')+'</small></div><div class="r"><b>Level '+x.lv+'</b><small>'+(up?'Neues Level erreicht':fmt(x.hi-x.total)+' bis Level '+(x.lv+1))+'</small></div><div class="track xpbar"><i style="width:'+(an&&!up?(s.pct0||0):x.pct)+'%"'+(an&&!up?' data-grow="'+x.pct.toFixed(1)+'"':'')+'></i></div></div>';
    b+=hamSum(w,s.prs||[],s.skip||0)+wsumHtml(w);
    if(s.qd&&s.qd.length)b+='<div class="card qdone">'+s.qd.map((q,i)=>'<div class="quest done pop" style="animation-delay:'+(0.6+i*0.2)+'s"><span class="qchk">✓</span><div class="grow"><small>Ziel erreicht</small><b>'+esc(q.t)+'</b></div><span class="qxp">+'+q.xp+'</span></div>').join('')+'</div>';
  }
  if(!s.fresh&&w.ai)b+=wsumHtml(w);
  if(s.fresh){b+=(s.prs.length?'<div class="card" style="display:flex;flex-direction:column;gap:6px"><b>Neue Bestwerte</b>'+s.prs.map(p=>'<div class="pr"><span class="pill good">Rekord</span><span>'+esc(p.name)+': '+(p.bw?'+':'')+fmt(p.kg,2)+' × '+p.reps+' (≈ '+fmt(p.e,1)+' kg 1RM)</span></div>').join('')+'</div>':'')}
  b+='<section><h3>Trainierte Muskeln</h3><div class="card">'+bodyFig(figWorkout(w),'trainierte Muskeln')+muscleChips(w)+'<p class="small muted" style="margin:0">Kräftige Farbe: Hauptmuskel. Blasse Farbe: arbeitet nebenbei mit.</p></div></section>';
  const nx=nextSessionHtml(w);
  b+='<section><h3>Feedback</h3><div class="card fb">'+(fb.length?fb.map(f=>'<div class="fbi '+f.k+'"><span class="dot"></span><p>'+esc(f.t)+'</p></div>').join(''):'<p class="empty">Noch zu wenig Verlauf für eine Auswertung. Nach ein paar Trainings werden die Hinweise genauer.</p>')+(nx?'<div class="fbn">'+nx+'</div>':'')+'</div></section>';
  b+='<div class="row">'+(s.fresh&&!w.templateId?'<button class="btn grow" data-act="summary-tpl">Als Vorlage speichern</button>':'')+'<button class="btn grow" data-act="summary-img">Als Bild teilen</button><button class="btn primary grow" data-act="close-sheet">Fertig</button></div>';
  b+=ptCmpHtml(s.ptCmp||s.w.ptCmp);
  return b;
}

/* ---------- Pausen: Regler, Ton, Benachrichtigung ---------- */
function restPicker(cur,key){
  let idx=0,bd=1e9;RSTEPS.forEach((v,i)=>{const d=Math.abs(v-cur);if(d<bd){bd=d;idx=i}});
  return'<div class="rp" data-rp="'+esc(key)+'"><div class="rp-top"><b class="rp-val">'+restLabel(cur)+'</b></div>'+
    '<input type="range" class="rng" min="0" max="'+(RSTEPS.length-1)+'" step="1" value="'+idx+'" data-rps="'+esc(key)+'" aria-label="Pausenzeit">'+
    '<div class="rp-ends"><span>15 s</span><span>10 min</span></div>'+
    '<div class="chips rp-chips">'+RQUICK.map(v=>'<button class="chip" data-act="rp-set" data-k="'+esc(key)+'" data-v="'+v+'" aria-pressed="'+(v===cur)+'">'+chipLabel(v)+'</button>').join('')+'</div></div>';
}
function applyRest(key,v,persist){
  const A=state.active;
  if(key==='global'){state.rest=v}
  else if(key.indexOf('ex:')===0){
    const id=key.slice(3);
    if(A)A.exercises.forEach(e=>{if(e.exId===id)e.rest=v});
    if(SET().remember!==false)state.exRest[id]=v;
  }
  if(persist!==false)save();
  const box=document.querySelector('[data-rp="'+key+'"]');
  if(box){
    box.querySelector('.rp-val').textContent=restLabel(v);
    let idx=0,bd=1e9;RSTEPS.forEach((x,i)=>{const d=Math.abs(x-v);if(d<bd){bd=d;idx=i}});
    const r=box.querySelector('input[type=range]');if(r&&+r.value!==idx)r.value=idx;
    box.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(+c.dataset.v===v)));
  }
  document.querySelectorAll('[data-rpb="'+key+'"]').forEach(b=>{b.textContent=restLabel(v)});
}
let actx=null;
function unlockAudio(){try{if(!actx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)actx=new AC()}if(actx&&actx.state==='suspended')actx.resume()}catch(e){}}
function tone(f,t0,dur,vol,type){
  const o=actx.createOscillator(),g=actx.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(actx.destination);o.start(t0);o.stop(t0+dur+0.05);
}
function playSound(kind){
  if(!kind||kind==='aus')return;unlockAudio();if(!actx)return;
  const t=actx.currentTime+0.02;
  try{
    if(kind==='piep'){[0,.26,.52].forEach(d=>tone(880,t+d,.17,.22,'square'))}
    else if(kind==='gong'){tone(196,t,1.8,.6);tone(392,t,1.3,.25);tone(588,t,.9,.12)}
    else{tone(1319,t,.9,.5);tone(1760,t+.18,1.0,.4);tone(1319,t+.62,.9,.45);tone(1760,t+.8,1.1,.35)}
  }catch(e){}
}
/* 2.10 Soundeffekte: kurz, weich, leise. settings.sfx = 'aus' | 'leise' (Standard) | 'normal'. Nie öfter als alle 120 ms. */
let SFXT=0;
function sfx(k){
  const m=SET().sfx||'leise';if(m==='aus'||document.hidden)return;const now=Date.now();if(now-SFXT<120)return;SFXT=now;
  unlockAudio();if(!actx)return;const v=m==='normal'?1:0.45,t=actx.currentTime+0.01;
  const T=(f,d,dur,vol,type)=>tone(f,t+d,dur,Math.max(0.002,vol*v),type||'sine');
  const glide=(f1,f2,dur,vol)=>{try{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.002,vol*v),t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+0.05)}catch(e){}};
  try{
    if(k==='set'){T(660,0,.09,.07);T(990,.06,.12,.05)}                         /* Satz abgehakt: kleines Plopp */
    else if(k==='undo'){T(520,0,.08,.04)}
    else if(k==='pr'){[784,988,1175,1568].forEach((f,i)=>T(f,i*.07,.35,.07,'triangle'))} /* Rekord: Glitzer */
    else if(k==='done'){[523,659,784].forEach((f,i)=>T(f,i*.11,.32,.09,'triangle'));T(1047,.36,.6,.08,'triangle')} /* Training fertig */
    else if(k==='level'){[392,523,659,784,1047].forEach((f,i)=>T(f,i*.09,.4,.08,'triangle'));T(1319,.5,.8,.06)}
    else if(k==='squeak'){glide(1400,2100,.12,.05);setTimeout(()=>{if(actx)try{tone(1900,actx.currentTime,.07,.03*v)}catch(e){}},110)} /* Hamster */
    else if(k==='coin'){T(988,0,.08,.06,'square');T(1319,.07,.25,.05,'square')}  /* Kauf */
    else if(k==='goal'){[659,784,988].forEach((f,i)=>T(f,i*.12,.5,.08,'triangle'))} /* Meilenstein */
    else if(k==='drop'){glide(900,420,.14,.06)}                              /* Wasser */
    else if(k==='tick'){T(1200,0,.03,.025)}
  }catch(e){}
}
async function restNotify(end){
  restNative(end);
  const L=LN();if(!L)return;
  try{
    await L.cancel({notifications:[{id:200}]});
    if(end==null||SET().notify===false)return;
    if(restNotify.perm==null){const p=await L.requestPermissions();restNotify.perm=!!(p&&p.display==='granted')}
    if(!restNotify.perm)return;
    await L.schedule({notifications:[{id:200,title:tl('Pause vorbei'),body:tl('Weiter mit dem nächsten Satz.'),schedule:{at:new Date(end),allowWhileIdle:true}}]});
  }catch(e){}
}
function restDone(){
  playSound(SET().sound);
  try{if(SET().vib!==false&&navigator.vibrate)navigator.vibrate([250,120,250,120,400])}catch(e){}
}

/* 2.17 Erholung: Check-in-Karte (Schlaf, Waage, Energie, Stimmung), danach eine Karte mit Wert, 4 Zahlen und Körper */
const SIL2='M60 4c7 0 11.5 5.5 11.5 13.5S67 32 60 32s-11.5-6.5-11.5-14.5S53 4 60 4zM52 31h16l1 8c8 2 17 3 22 8 5 5 6 12 6 20l4 26c2 9 3 19 2 30l-1 8h-7l-2-10c-1-9-3-17-6-24l-2-10c-1 8-1 16 0 22 2 10 3 20 2 30l-3 28c-1 14-1 28-3 40l-2 20h-11l-1-20c-1-14-2-28-4-42l-2-16-2 16c-2 14-3 28-4 42l-1 20H42l-2-20c-2-12-2-26-3-40l-3-28c-1-10 0-20 2-30 1-6 1-14 0-22l-2 10c-3 7-5 15-6 24l-2 10h-7l-1-8c-1-11 0-21 2-30l4-26c0-8 1-15 6-20 5-5 14-6 22-8z';
const BF2={front:[['Schultern','M40 43c-8 1-13 7-13 17l1 6c4-5 9-9 16-12l3-9z'],['Brust','M58.5 46v24c-7 4-15 3-19-3-2-8 0-15 5-18 4-3 9-4 14-3z'],['Bizeps','M27 70c-3 7-4 15-3 22l2 3c3-5 5-12 5-20l-1-6z'],['Unterarme','M24 99c-3 8-4 17-3 24l2 2c3-6 5-14 5-22z'],['Bauch','M41 72c0 10 2 22 5 32l4 6c-1-14-1-28-1-40z'],['Quadrizeps','M43 118c-3 14-2 30 3 44 4 4 8 3 10-1 2-14 2-28 0-40-4-4-9-5-13-3z'],['Waden','M42 178c-2 12-1 24 2 32h6c2-10 2-22 0-32z']],
  back:[['Rücken','M60 34c-6 3-12 7-17 10l7 6 10 14z'],['Schultern','M41 44c-8 1-13 7-14 16l1 6c4-5 9-9 15-12l3-8z'],['Rücken','M58.5 62c-6-3-12-5-17-3-3 8-2 20 3 30 4 6 9 10 14 12z'],['Trizeps','M27 70c-3 7-4 15-3 22l2 3c3-5 5-12 5-20l-1-6z'],['Unterarme','M24 99c-3 8-4 17-3 24l2 2c3-6 5-14 5-22z'],['Gesäß','M58.5 106c-7-1-13 2-15 8-1 6 2 11 8 12 3 0 6-1 7-3z'],['Beinbeuger','M44 130c-2 12-1 24 2 34 4 3 8 2 10-1 1-12 1-24-1-33-3-2-8-2-11 0z'],['Waden','M42 176c-3 8-3 20 1 30 3 3 6 2 7-1 1-10 1-20-1-29z']]};
function body2(mr){
  const P={};mr.forEach(x=>{P[x.m]=x.pct});
  const k=m=>{const p=P[m];return p==null||p>=100?'g':p>=50?'y':'r'};
  const defs='<defs><linearGradient id="b2g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#86e8ad"/><stop offset="1" stop-color="#2e9b62"/></linearGradient><linearGradient id="b2y" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#e09a1a"/></linearGradient><linearGradient id="b2r" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ff9a86"/><stop offset="1" stop-color="#e0483a"/></linearGradient><filter id="b2f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  const mp=(m,d)=>{const c=k(m);return'<path d="'+d+'" fill="url(#b2'+c+')"'+(c==='g'?' opacity=".8"':' filter="url(#b2f)"')+'/>'};
  const one=(side,cap,first)=>{const L=BF2[side],groups={};L.forEach(x=>{(groups[x[0]]=groups[x[0]]||[]).push(x[1])});
    let g='';Object.keys(groups).forEach(m=>{const ps=groups[m].map(d=>mp(m,d)).join('');g+='<g class="mu'+(ui.musSel===m?' sel':'')+'" data-m="'+m+'"><title>'+tl(m)+'</title>'+ps+'<g transform="translate(120 0) scale(-1 1)">'+ps+'</g></g>'});
    if(side==='front'){let ab='';[74,85,96].forEach(y=>{ab+=mp('Bauch','M52.5 '+y+'h6.5v9h-6.5z')+mp('Bauch','M60.5 '+y+'h6.5v9h-6.5z')});g+='<g class="mu" data-m="Bauch">'+ab+'</g>'}
    return'<figure class="fig2"><svg viewBox="8 0 104 222" role="img" aria-label="'+cap+'">'+(first?defs:'')+'<g transform="translate(60 0) scale(.88 1) translate(-60 0)"><path class="sil2" d="'+SIL2+'"/>'+g+'</g></svg><figcaption>'+cap+'</figcaption></figure>'};
  return'<div class="figs2" id="recfig">'+one('front','Vorne',1)+one('back','Hinten')+'</div>';
}
const fmtHM=v=>{const m=Math.round(num(v)*60);return Math.floor(m/60)+':'+pad(m%60)};
function recWhen(h){const d=new Date(Date.now()+h*36e5),n=new Date();n.setHours(0,0,0,0);const dd=Math.floor((d-n)/864e5);return dd<=0?'heute':dd===1?'morgen':'bis '+WD[d.getDay()]}
function recCheckCard(r){
  const hd=state.hcData||{},t=today(),hcS=hd.sleep&&hd.sleep[t],sl=r&&num(r.sleep)>0?num(r.sleep):(hcS||7.5);
  const kgs=allKg().filter(x=>x.day<t),yk=kgs.length?kgs[kgs.length-1].kg:0,kg=r&&num(r.kg)>0?num(r.kg):(yk||bwKg(t)||0),T=bwTrend();
  const have=[r&&num(r.sleep)>0,r&&num(r.kg)>0,r&&r.energy,r&&r.mood];
  const emo=(f,list,lab,ic)=>'<div class="ci2-q">'+ic+' '+lab+'</div><div class="ci2-e" role="group" aria-label="'+lab+'">'+list.map((e,i)=>'<button data-act="ci-set" data-f="'+f+'" data-v="'+(i+1)+'" aria-pressed="'+(!!r&&r[f]===i+1)+'" aria-label="'+lab+' '+(i+1)+' von 5">'+e+'</button>').join('')+'</div>';
  const h=new Date().getHours();
  return'<section class="hero2 ci2"><b class="ci2-t">'+(h<11?'Guten Morgen! ☀️':h<17?'Hallo! 👋':'Guten Abend! 🌙')+'</b><p class="ci2-s">Vier kurze Fragen, dann weißt du, wie hart du heute trainieren kannst.</p>'+
    '<div class="ci2-p">'+have.map(x=>'<i'+(x?' class="on"':'')+'></i>').join('')+'</div>'+
    '<div class="ci2-q">😴 Wie lange hast du geschlafen?</div><div class="ci2-v"><button data-act="ci-sleep" data-v="-0.25" aria-label="Weniger Schlaf">−</button><b id="cisl">'+fmtHM(sl)+' h</b><button data-act="ci-sleep" data-v="0.25" aria-label="Mehr Schlaf">+</button></div>'+
    '<input class="ci2-r" type="range" min="3" max="12" step="0.25" value="'+sl+'" data-act-change="ci-sl" aria-label="Schlaf in Stunden">'+
    (hcS?'<small class="ci2-n good-t">✓ aus Health Connect</small>':'')+
    '<div class="ci2-q">⚖️ Was zeigt die Waage?</div><div class="ci2-v"><button data-act="ci-kg2" data-v="-0.1" aria-label="100 g weniger">−</button><b>'+(kg?fmt(kg,1)+' <small>kg</small>':'–')+'</b><button data-act="ci-kg2" data-v="0.1" aria-label="100 g mehr">+</button></div>'+
    (yk||T?'<small class="ci2-n">'+(yk?'zuletzt '+fmt(yk,1):'')+(yk&&T?' · ':'')+(T?(T.sl>=0?'+':'−')+fmt(Math.abs(T.sl*7),1)+' kg pro Woche':'')+'</small>':'')+
    (r&&num(r.kg)>0?'':'<small class="ci2-n">Nicht gewogen? Einfach so lassen.</small>')+
    emo('energy',['🪫','😮‍💨','😐','🙂','⚡'],'Wie viel Energie hast du?','⚡')+emo('mood',['😞','😕','😐','🙂','😄'],'Wie ist deine Stimmung?','😊')+
    '<button class="btn primary wide" data-act="ci-done">Fertig</button></section>';
}
function vRecovery(){
  const r=recToday(),done=r&&r.energy&&r.mood&&!ui.recEdit;
  const dl=new Date().toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'});
  let h='<div class="h2row"><div><h2 style="margin-bottom:0">Erholung</h2><small class="muted">'+dl+'</small></div>'+(done?'<button class="rc-pill" data-act="rec-edit">✓ Check-in · ändern</button>':'')+'</div>';
  if(!done)return h+recCheckCard(r)+hamRec(r,r?recScore(r):null)+'<section>'+pauseCard()+'</section>';
  const sc=r.sc!=null?r.sc:recScore(r),C=2*Math.PI*52,col=sc>=75?'var(--good)':sc>=50?'var(--warn)':'var(--bad)';
  const mr=muscleRecovery(),need=mr.filter(x=>x.pct!=null&&x.pct<100).slice(0,3);
  const prev=state.recovery.filter(x=>x.day<r.day).slice(-7),avg=f=>{const l=prev.filter(x=>num(x[f])>0);return l.length?l.reduce((a,x)=>a+num(x[f]),0)/l.length:null};
  const aS=avg('sleep'),aE=avg('energy'),aH=avg('hr'),kgs=allKg().filter(x=>x.day<r.day),yk=kgs.length?kgs[kgs.length-1].kg:0;
  const sg=(v,d)=>v==null?'':(v>=0?'+':'−')+d(Math.abs(v));
  const slp=num(r.sleep),good=slp>=sleepGoal()-0.25;
  const title=sc>=75?'Bereit für Rekorde':sc>=50?'Normal trainieren':'Heute locker';
  const sent=(good?'Guter Schlaf':slp<6?'Wenig Schlaf':'Etwas kurzer Schlaf')+(need.length?'. '+need.map(x=>tl(x.m)).join(' und ').replace(/ und (?=[^ ]+ und )/,', ')+(need.length===1?' braucht':' brauchen')+' noch':mr.some(x=>x.pct!=null)?', alle Muskeln erholt':'')+'.'+(sc<50?' Spaziergang oder Mobility, morgen bist du stärker.':'');
  const st=(ic,v,s)=>'<div class="rc-s"><span>'+ic+'</span><b>'+v+'</b><small>'+s+'</small></div>';
  h+='<section class="hero2 rc"><div class="rc-top"><svg class="rring" viewBox="0 0 120 120" role="img" aria-label="Erholungswert '+sc+'"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" style="stroke:'+col+'" stroke-dasharray="'+(sc/100*C).toFixed(1)+' '+C.toFixed(1)+'"/><text x="60" y="72" font-size="38" font-weight="800">'+sc+'</text></svg>'+
    '<div class="grow"><b class="rc-v" style="color:'+col+'">'+title+'</b><p>'+esc(sent)+'</p></div></div>'+
    '<div class="rc-st">'+st('😴',fmtHM(slp)+' h',aS!=null?sg(slp-aS,v=>fmtHM(v)):'Schlaf')+st('⚖️',num(r.kg)>0?fmt(r.kg,1)+' kg':'–',num(r.kg)>0&&yk?sg(num(r.kg)-yk,v=>fmt(v,1)):'Gewicht')+
      st('⚡',['','Leer','Müde','Okay','Gut','Voll'][r.energy||3],aE!=null?(Math.abs((r.energy||3)-aE)<0.6?'wie immer':(r.energy||3)>aE?'mehr als sonst':'weniger als sonst'):'Energie')+
      (num(r.hr)>0?st('❤️',fmt(r.hr),aH!=null?sg(num(r.hr)-aH,v=>fmt(v)):'Ruhepuls'):st('😊',['','Mies','Naja','Okay','Gut','Super'][r.mood||3],'Stimmung'))+'</div>'+
    '<div class="rc-mh"><b>Muskeln</b><span><i class="g"></i>fit <i class="y"></i>fast <i class="r"></i>braucht noch</span></div>'+body2(mr)+
    (need.length?'<div class="rc-need">'+need.map(x=>'<button class="rc-n" data-act="mus-sel" data-m="'+esc(x.m)+'"><b>'+tl(x.m)+'</b><small>'+Math.round(x.pct)+' % · '+recWhen(x.left)+'</small><i><u style="width:'+Math.round(x.pct)+'%;background:'+recCol(x.pct)+'"></u></i></button>').join('')+'</div>':'')+
    (ui.musSel?musDetail(mr):'')+'</section>';
  h+=hamRec(r,sc)+'<section>'+pauseCard()+'</section>';
  const rows=[...state.recovery].filter(x=>x.sc!=null||x.energy).sort((a,b)=>a.day<b.day?-1:1).slice(-30);
  if(rows.length>=3)h+='<section><h3>Erholungswert</h3><div class="card">'+lineChart(rows.map(x=>({t:parseDay(x.day).getTime(),v:readiness(x)})),{fmtV:v=>fmt(v),label:'Erholungswert'})+'</div></section>';
  return h;
}
function musDetail(mr){
  const m=ui.musSel,x=m&&mr.find(y=>y.m===m);
  if(!x)return'<p class="small muted" style="margin:0;text-align:center">Tippe einen Muskel an für Details.</p>';
  const w7=loadSince(addDays(today(),-6))[m]||0,last=[...state.workouts].reverse().find(w=>loadOf(w)[m]>0);
  const st=x.pct==null?'Noch nicht trainiert':x.pct>=100?'Bereit':'Bereit in ca. '+Math.max(1,Math.round(x.left))+' Std.';
  return'<div class="musd"><div class="sec-h" style="margin:0"><b>'+m+'</b><span class="pill '+(x.pct==null?'':x.pct>=100?'good':x.pct>=50?'warn':'bad')+'">'+st+'</span></div>'+
    (x.pct!=null?'<div class="track"><i style="width:'+Math.round(x.pct)+'%;background:'+recCol(x.pct)+'"></i></div>':'')+
    '<small class="muted">'+(last?'Zuletzt '+dayLabel(last.day)+' ('+esc(last.name)+', '+satzTxt(loadOf(last)[m])+')':'Kein Training in der Liste')+' · 7 Tage: '+satzTxt(w7)+'</small></div>';
}
function dayMeals(day){return state.meals.filter(m=>m.day===day)}
function totals(ms){return ms.reduce((a,m)=>({kcal:a.kcal+m.kcal,p:a.p+m.p,c:a.c+m.c,f:a.f+m.f}),{kcal:0,p:0,c:0,f:0})}
function ring(val,goal){
  const r=52,c=2*Math.PI*r,p=goal?val/goal:0,over=val>goal;
  return'<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="'+fmt(val)+' von '+fmt(goal)+' Kilokalorien"><circle class="bg" cx="60" cy="60" r="'+r+'"/><circle class="fg'+(over?' over':'')+'" cx="60" cy="60" r="'+r+'" stroke-dasharray="'+(Math.min(p,1)*c).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 60 60)"/>'+
    '<text x="60" y="62" font-size="30" font-weight="700">'+fmt(Math.abs(goal-val))+'</text><text x="60" y="80" font-size="12" style="fill:var(--muted)">'+(over?'kcal drüber':'kcal übrig')+'</text></svg>';
}

/* ---------- Essen: Tagebuch, Vorlagen ---------- */
/* 2.9 Mahlzeiten einstellbar: settings.meals=[{n,ic,t,p}] */
const MT_DEF=[{n:'Frühstück',ic:'🌅',t:'07:30'},{n:'Mittagessen',ic:'🍽️',t:'12:30'},{n:'Abendessen',ic:'🌙',t:'19:00'},{n:'Snack',ic:'🍎',t:''}];
const MT_ICONS=['🌅','☕','🍽️','🥪','🍎','🥤','💪','🏋️','🌙','🍲','🥗','🍳','🥣','🍌','🌯','🍝'];
const MT_PRESET={3:[{n:'Frühstück',ic:'🌅',t:'07:30'},{n:'Mittagessen',ic:'🍽️',t:'12:30'},{n:'Abendessen',ic:'🌙',t:'19:00'}],
  4:MT_DEF,
  5:[{n:'Frühstück',ic:'🌅',t:'07:30'},{n:'Mittagessen',ic:'🍽️',t:'12:30'},{n:'Pre-Workout',ic:'🥤',t:'16:00'},{n:'Post-Workout',ic:'💪',t:'18:00'},{n:'Abendessen',ic:'🌙',t:'20:00'}],
  6:[{n:'Frühstück',ic:'🌅',t:'07:00'},{n:'Snack',ic:'🍎',t:'10:00'},{n:'Mittagessen',ic:'🍽️',t:'12:30'},{n:'Snack 2',ic:'🥪',t:'15:30'},{n:'Abendessen',ic:'🌙',t:'18:30'},{n:'Spätmahlzeit',ic:'🥣',t:'21:30'}]};
function mealCfg(){const m=SET().meals;return Array.isArray(m)&&m.length>=1?m:MT_DEF}
function mealTypes(){return mealCfg().map(x=>x.n)}
function mtIco(tp){const m=mealCfg().find(x=>x.n===tp)||MT_DEF.find(x=>x.n===tp);return m?m.ic:'🍴'}
function mtGoal(tp){const m=mealCfg().find(x=>x.n===tp);return m&&+m.p>0?+m.p:0}
function dayTypes(ms){const t=mealTypes();ms.forEach(m=>{if(m.type&&!t.includes(m.type))t.push(m.type)});return t}
function guessType(){
  const L=mealCfg(),d=new Date(),now=d.getHours()*60+d.getMinutes();
  const tm=L.filter(x=>/^\d\d:\d\d$/.test(x.t||'')).map(x=>({n:x.n,m:+x.t.slice(0,2)*60+ +x.t.slice(3)})).sort((a,b)=>a.m-b.m);
  if(tm.length){let best=tm[0],bd=1e9;tm.forEach(x=>{let df=Math.abs(now-x.m);if(df<bd){bd=df;best=x}});return best.n}
  const h=d.getHours(),T=mealTypes(),f=n=>T.includes(n)?n:null;
  return(h<10?f('Frühstück'):h<15?f('Mittagessen'):h<18?f('Snack'):f('Abendessen'))||T[Math.min(T.length-1,Math.floor(h/24*T.length))];
}
function mealCfgSheet(d){
  const L=d.list,pg=state.goals.p||0;
  let h=hdr('Mahlzeiten')+'<p class="small muted" style="margin:0">So viele Mahlzeiten, wie du wirklich isst. Die Uhrzeit sorgt dafür, dass beim Eintragen gleich die richtige Mahlzeit ausgewählt ist.</p>'+
    '<div class="seg" role="group" aria-label="Anzahl">'+[3,4,5,6].map(n=>'<button data-act="mc-preset" data-v="'+n+'" aria-pressed="'+(L.length===n)+'">'+n+'×</button>').join('')+'</div>'+
    '<div class="stack mclist">'+L.map((m,i)=>'<div class="card mcrow">'+
      '<button class="mcic" data-act="mc-ic" data-i="'+i+'" aria-label="Symbol ändern">'+m.ic+'</button>'+
      '<div class="grow col"><input class="in" data-mc="'+i+':n" value="'+esc(m.n)+'" maxlength="22" placeholder="Name" aria-label="Name">'+
      '<div class="row mcsub"><label class="mcf"><span>Uhrzeit</span><input class="in" type="time" data-mc="'+i+':t" value="'+esc(m.t||'')+'"></label>'+
      '<label class="mcf"><span>Protein-Ziel</span><span class="unitin"><input class="in" inputmode="numeric" data-mc="'+i+':p" value="'+(+m.p>0?m.p:'')+'" placeholder="–"><i>g</i></span></label></div></div>'+
      '<div class="mcbt"><button class="btn sm" data-act="mc-up" data-i="'+i+'" aria-label="Nach oben"'+(i?'':' disabled')+'>↑</button><button class="btn sm" data-act="mc-del" data-i="'+i+'" aria-label="Löschen"'+(L.length>2?'':' disabled')+'>✕</button></div></div>').join('')+'</div>'+
    (L.length<6?'<button class="btn block ghost" data-act="mc-add">+ Mahlzeit</button>':'')+
    (pg?'<button class="btn block ghost" data-act="mc-split">Protein gleichmäßig verteilen ('+L.length+' × '+Math.round(pg/L.length)+' g)</button>':'')+
    '<button class="btn primary block" data-act="mc-save">Speichern</button>';
  return h;
}
function mcAct(act,el){
  const d=ui.sheet&&ui.sheet.draft;
  switch(act){
    case'mc-open':ui.sheet={type:'mealcfg',draft:{list:mealCfg().map(x=>Object.assign({o:x.n},x)),back:ui.sheet&&ui.sheet.type==='settings'}};renderSheets();return true;
    case'mc-preset':{const n=+el.dataset.v;d.list=MT_PRESET[n].map(x=>Object.assign({},x));renderSheets();return true}
    case'mc-ic':{const m=d.list[+el.dataset.i];m.ic=MT_ICONS[(MT_ICONS.indexOf(m.ic)+1)%MT_ICONS.length];renderSheets();return true}
    case'mc-up':{const i=+el.dataset.i;if(i>0){const x=d.list[i];d.list[i]=d.list[i-1];d.list[i-1]=x}renderSheets();return true}
    case'mc-del':{if(d.list.length>2)d.list.splice(+el.dataset.i,1);renderSheets();return true}
    case'mc-add':{if(d.list.length<6)d.list.push({n:'Mahlzeit '+(d.list.length+1),ic:'🍴',t:''});renderSheets();return true}
    case'mc-split':{const pg=state.goals.p||0;d.list.forEach(m=>m.p=Math.round(pg/d.list.length));renderSheets();return true}
    case'mc-save':{
      const ren=d.list.filter(m=>m.o&&String(m.n||'').trim()&&m.o!==String(m.n).trim()).map(m=>[m.o,String(m.n).trim().slice(0,22)]);
      const L=d.list.map(m=>({n:String(m.n||'').trim().slice(0,22),ic:m.ic||'🍴',t:/^\d\d:\d\d$/.test(m.t||'')?m.t:'',p:Math.max(0,Math.min(150,Math.round(num(m.p))||0))}));
      if(L.some(m=>!m.n)){toast('Jede Mahlzeit braucht einen Namen');return true}
      if(new Set(L.map(m=>m.n.toLowerCase())).size<L.length){toast('Zwei Mahlzeiten haben denselben Namen');return true}
      /* Umbenennen: gleiche Position, neuer Name → alte Einträge mitnehmen */
      ren.forEach(([a,b])=>{state.meals.forEach(x=>{if(x.type===a)x.type=b});state.mealTpls.forEach(x=>{if(x.type===a)x.type=b})});
      state.settings.meals=L;save();ui.sheet=d.back?{type:'settings'}:null;renderSheets();render();toast('Mahlzeiten gespeichert');return true}
  }
  return false;
}
function foodSeg(){const v=ui.foodTab==='extras'?'':ui.foodTab||'essen';return'<div class="seg" role="group" aria-label="Bereich">'+[['essen','Heute'],['woche','Woche'],['vorlagen','Rezepte']].map(t=>'<button data-act="food-tab" data-v="'+t[0]+'" aria-pressed="'+(v===t[0])+'">'+t[1]+'</button>').join('')+'</div>'}
const mMac=m=>'P '+fmt(m.p,1)+' · K '+fmt(m.c,1)+' · F '+fmt(m.f,1)+' g';
function mealRow(m){
  return'<div class="meal fm" data-mid="'+esc(m.id)+'"><button class="fm-main" data-act="fd-edit" data-id="'+esc(m.id)+'">'+(m.ph&&ui.mph[m.id]?'<img class="mph" src="'+ui.mph[m.id]+'" alt="">':'')+'<span class="grow"><b>'+esc(m.name)+(m.g?' <span class="muted">'+fmt(m.g,0)+' g</span>':'')+'</b><small>'+mMac(m)+'</small></span><span class="r"><b>'+fmt(m.kcal)+'</b><small>kcal</small></span></button><button class="x" data-act="food-del" data-id="'+esc(m.id)+'" aria-label="Eintrag löschen">×</button></div>';
}
function mealCard(tp,ms){
  const l=ms.filter(m=>m.type===tp),s=totals(l),y=dayMeals(addDays(ui.foodDay,-1)).filter(m=>m.type===tp),open=l.length&&ui.mOpen===tp;
  return'<section class="mcard'+(l.length?'':' empty')+(open?' open':'')+'"><div class="mc-h"><span class="mc-ic" aria-hidden="true">'+mtIco(tp)+'</span><button class="grow mc-t" data-act="mlt-tog" data-v="'+esc(tp)+'"'+(l.length?'':' disabled')+'><b>'+esc(tp)+'</b><small>'+(l.length?l.length+' '+(l.length===1?'Eintrag':'Einträge')+' · '+fmt(s.p,0)+(mtGoal(tp)?' / '+mtGoal(tp):'')+' g P':mtGoal(tp)?'Noch leer · Ziel '+mtGoal(tp)+' g Protein':'Noch leer')+'</small></button>'+
    (l.length?'<span class="mc-k"><b>'+fmt(s.kcal)+'</b><small>kcal</small></span>':'')+'<button class="mc-add" data-act="fd-add" data-type="'+tp+'" aria-label="Zu '+tp+' hinzufügen">+</button></div>'+
    (open?'<div class="mc-l">'+l.map(mealRow).join('')+'</div>':'')+
    (open||!l.length?'<div class="mc-f">'+(y.length&&!l.length?'<button class="chip sm" data-act="mly-day" data-type="'+tp+'">↺ Wie gestern</button>':'')+(state.mealTpls.length?'<button class="chip sm" data-act="fd-tplpick" data-type="'+tp+'">🍲 Rezept</button>':'')+(l.length?'<button class="chip sm" data-act="fd-tplfrom" data-type="'+tp+'">⭐ Als Vorlage</button>':'')+'</div>':'')+'</section>';
}
function vFood(){
  if(ui.foodTab==='extras')return foodExtras();
  if(ui.foodTab==='vorlagen')return foodTpls();
  if(ui.foodTab==='woche')return foodWeek();
  const day=ui.foodDay,ms=dayMeals(day),T=totals(ms),G=state.goals,isToday=day===today(),left=Math.round((G.kcal||0)-T.kcal);
  let h='<h2>Essen</h2>'+foodSeg()+'<div class="daynav"><button class="btn sm" data-act="food-prev" aria-label="Voriger Tag">‹</button><b>'+(isToday?'Heute':dayLabel(day))+'</b><button class="btn sm" data-act="food-next" aria-label="Nächster Tag"'+(isToday?' disabled':'')+'>›</button></div>';
  const mac=(n,v,g,col)=>'<div class="fmac"><div class="h"><span>'+n+'</span><span><b>'+fmt(v)+'</b> / '+fmt(g)+' g</span></div><div class="tr"><i style="width:'+clamp(g?v/g*100:0,0,100)+'%;background:'+col+'"></i></div></div>';
  const tip=isToday&&hamOn()?foodTip(T,G):'';
  h+='<div class="hero2 ftop"><div class="ftop-r"><div class="hirg-r sm">'+dRing({k:G.kcal?T.kcal/G.kcal:0,p:0})+'<div class="hirg-c"><b>'+fmt(Math.abs(left))+'</b><small>'+(left>=0?'kcal übrig':'kcal drüber')+'</small></div></div><div class="grow">'+
    mac('Protein',T.p,G.p,'var(--good)')+mac('Kohlenhydrate',T.c,G.c,'#5aa9f0')+mac('Fett',T.f,G.f,'var(--warn)')+'</div></div>'+
    (tip?'<div class="ftip"><span class="ftip-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span><span>'+esc(tip)+'</span></div>':'')+
    '<div class="ftop-a"><button class="chip sm" data-act="left-open">💡 Was passt noch?</button><button class="chip sm" data-act="goals-open">🎯 Ziele</button></div></div>';
  if(isToday)h+=fillSuggest(T,G);
  h+='<div class="sec-h"><h3>Mahlzeiten</h3><button class="link" data-act="mc-open">Anpassen</button></div><div class="mlist">'+dayTypes(ms).map(tp=>mealCard(tp,ms)).join('')+'</div>';
  h+=waterSection(day)+suppSection(day);
  h+='<div class="chips wrap fxch">'+XT.filter(x=>!(state.settings.xHide||[]).includes(x[0])).map(x=>'<button class="chip sm" data-act="xt-go" data-v="'+x[0]+'">'+x[1]+' '+x[2]+'</button>').join('')+'<button class="chip sm" data-act="foods-open">🥫 Lebensmittel</button></div>';
  return h;
}
function foodTip(T,G){
  const n=dayMeals(today()).length,pl=Math.round((G.p||0)-T.p),kl=Math.round((G.kcal||0)-T.kcal),h=new Date().getHours();
  if(!n)return h<11?'Frühstück! Eier oder Skyr bringen dich direkt Richtung Proteinziel.':'Noch nichts eingetragen heute.';
  if(G.kcal&&kl<-G.kcal*.1)return'Heute etwas drüber. Kein Drama, morgen einfach normal weiter.';
  if(G.p&&pl<=0&&kl<=150)return'Protein und Kalorien geschafft. Perfekter Tag! 🏆';
  if(G.p&&pl<=0)return'Proteinziel geschafft! Noch '+fmt(Math.max(0,kl))+' kcal frei.';
  if(G.p&&pl>0&&h>=18)return'Noch '+pl+' g Protein. Ein Shake oder Quark vor dem Schlafen reicht.';
  if(G.p&&pl>0)return'Noch '+pl+' g Protein und '+fmt(Math.max(0,kl))+' kcal heute.';
  return'';
}
/* 2.17: Woche: Kalorien-Balken mit Ziellinie, Protein-Haken, Bilanz, ehrliches Fazit, häufigste Lebensmittel */
function foodWeek(){
  const G=state.goals,t=today(),D=[];for(let i=6;i>=0;i--){const d=addDays(t,-i),ms=dayMeals(d),T=totals(ms);D.push({d,T,n:ms.length})}
  const L0=D.filter(x=>x.n),L=L0.filter(x=>x.d!==t).length?L0.filter(x=>x.d!==t):L0,avg=k=>L.length?L.reduce((a,x)=>a+x.T[k],0)/L.length:0,pOk=L.filter(x=>G.p&&x.T.p>=G.p*.95).length,kOk=L.filter(x=>G.kcal&&Math.abs(x.T.kcal-G.kcal)<=G.kcal*.1).length;
  const mx=Math.max(G.kcal||0,...D.map(x=>x.T.kcal))*1.1||1;
  let h='<h2>Essen</h2>'+foodSeg()+'<div class="hero2 fwk"><div class="sec-h" style="margin:0 0 8px"><h3>Letzte 7 Tage</h3><small>Ø '+fmt(avg('kcal'))+' kcal</small></div><div class="fwk-b">'+
    (G.kcal?'<i class="fwk-g" style="bottom:'+(G.kcal/mx*100)+'%"><span>'+fmt(G.kcal)+'</span></i>':'')+
    D.map(x=>{const over=G.kcal&&x.T.kcal>G.kcal*1.1,pk=G.p&&x.T.p>=G.p*.95;return'<div class="fwk-c'+(x.d===t?' now':'')+'"><div class="fwk-bar'+(over?' over':'')+'" style="height:'+(x.T.kcal/mx*100)+'%"></div><small>'+WD[parseDay(x.d).getDay()]+'</small><em class="'+(pk?'ok':'')+'">'+(x.n?(pk?'✓':'·'):'')+'</em></div>'}).join('')+
    '</div><div class="fwk-l"><span><i style="background:var(--accent)"></i>Kalorien</span><span class="ok">✓ Proteinziel</span></div></div>';
  h+='<div class="stat3"><div><b>'+fmt(avg('p'))+' g</b><small>Ø Protein</small></div><div><b>'+pOk+' / '+L.length+'</b><small>Protein-Tage</small></div><div><b>'+kOk+' / '+L.length+'</b><small>im Kalorienziel</small></div></div>';
  const v=!L.length?'Diese Woche noch nichts eingetragen. Fang heute an, dann kann ich dir was sagen.':pOk>=L.length-1&&kOk>=L.length-1?'Richtig starke Woche. Protein fast jeden Tag, Kalorien im Rahmen. Genau so weiter.':pOk<L.length/2?'Ehrlich: Protein passt nur an '+pOk+' von '+L.length+' Tagen. Plane pro Mahlzeit eine feste Proteinquelle ein, z. B. Skyr, Hähnchen oder einen Shake.':G.kcal&&avg('kcal')<G.kcal*.88?'Im Schnitt fehlen dir '+fmt(G.kcal-avg('kcal'))+' kcal pro Tag. Nimm energiedichte Sachen dazu: Nüsse, Öl, Erdnussbutter oder Kalorien zum Trinken.':G.kcal&&avg('kcal')>G.kcal*1.1?'Im Schnitt '+fmt(avg('kcal')-G.kcal)+' kcal über dem Ziel. Schau auf Snacks und Getränke, da steckt meist der Rest.':'Solide Woche. Protein an '+pOk+' Tagen geschafft, da geht noch ein Tag mehr.';
  h+=hamSay(pOk>=L.length-1&&L.length?'cheer':'happy',v);
  const cnt={};D.forEach(x=>dayMeals(x.d).forEach(m=>{const k=m.name;cnt[k]=cnt[k]||{n:0,kcal:0,p:0};cnt[k].n++;cnt[k].kcal+=m.kcal;cnt[k].p+=m.p}));
  const top=Object.entries(cnt).sort((a,b)=>b[1].n-a[1].n).slice(0,5);
  if(top.length)h+='<section><div class="sec-h"><h3>Am häufigsten</h3></div><div class="card lst">'+top.map(([n,c])=>'<div class="lrow"><b class="grow">'+esc(n)+'</b><small>'+c.n+'× · Ø '+fmt(c.kcal/c.n)+' kcal · '+fmt(c.p/c.n,0)+' g P</small></div>').join('')+'</div></section>';
  return h;
}
/* Rezepte (2.20: Vorlagen und Rezepte sind eins). t.portions (ab 2: ein Eintrag pro Portion), t.cw Gewicht fertig gekocht (g), t.steps Zubereitung */
const tplPor=t=>Math.max(1,Math.round(num(t&&t.portions))||1);
const isRecipe=t=>tplPor(t)>1;
function tplCard(t){
  const s=tplSum(t),por=tplPor(t),names=t.items.map(x=>x.name).slice(0,3).join(', ')+(t.items.length>3?' …':'');
  return'<div class="card tplc"><button class="tplc-main" data-act="fd-tpledit" data-id="'+esc(t.id)+'"><span class="grow"><b>'+esc(t.name)+'</b>'+(por>1?'<small>🍲 '+por+' Portionen'+(t.cw>0?' · je ca. '+fmt(t.cw/por)+' g · '+fmt(per100(t).kcal)+' kcal/100 g':'')+'</small>':'')+'<small>'+esc(names)+'</small><small>P '+fmt(s.p,0)+' · K '+fmt(s.c,0)+' · F '+fmt(s.f,0)+' g'+(por>1?' pro Portion':'')+'</small></span><span class="r"><b>'+fmt(s.kcal)+'</b><small>'+(por>1?'kcal/Portion':'kcal')+'</small></span></button>'+
    '<div class="row"><button class="btn sm primary grow" data-act="mtpl-use" data-id="'+esc(t.id)+'">Eintragen</button><button class="btn sm" data-act="fd-tpledit" data-id="'+esc(t.id)+'">Bearbeiten</button></div></div>';
}
function foodTpls(){
  let h='<h2>Essen</h2>'+foodSeg()+'<div class="row"><button class="btn primary grow" data-act="fd-tplnew">🍲 Neues Rezept</button><button class="btn grow" data-act="fd-recai">✨ Mit KI erstellen</button></div>';
  if(!state.mealTpls.length)return h+'<div class="card empty-c"><b>Noch keine Rezepte</b><p class="small muted" style="margin:4px 0 0">Leg Gerichte an, die du oft isst: vom Standard-Frühstück bis zum Chili für die ganze Woche. Oder sag der KI, was du kochen willst.</p><p class="small muted" style="margin:6px 0 0">Bei mehreren Portionen trägst du später 1 oder 1,5 Portionen ein oder wiegst deinen Teller ab.</p></div>';
  mealTypes().concat(['']).forEach(tp=>{
    const l=state.mealTpls.filter(t=>(t.type||'')===tp).sort((a,b)=>a.name.localeCompare(b.name));if(!l.length)return;
    h+='<section><div class="sec-h"><h3>'+(tp?mtIco(tp)+' '+tp:'🍲 Für jede Mahlzeit')+'</h3><small>'+l.length+'</small></div><div class="stack">'+l.map(tplCard).join('')+'</div></section>';
  });
  return h;
}
/* Zutat aus einem Grundwert pro 100 g */
function tplItem(base,name,g){
  const it={name:name,g:g,base:Object.assign({},base)};tplScale(it);return it;
}
function tplScale(it){
  if(!it.base||!(it.g>0))return;const k=it.g/100,b=it.base;
  it.kcal=Math.round(b.kcal*k);it.p=r1(b.p*k);it.c=r1(b.c*k);it.f=r1(b.f*k);
  ['fi','su','sa'].forEach(x=>{if(b[x]>0)it[x]=r1(b[x]*k);else delete it[x]});
}
function baseOf(m){if(!(m.g>0))return null;const k=100/m.g;return Object.assign({kcal:Math.round(m.kcal*k),p:r1(m.p*k),c:r1(m.c*k),f:r1(m.f*k)},mscale(m,k))}
function itemFromMeal(m){const b=baseOf(m);return b?tplItem(b,m.name,m.g):Object.assign({name:m.name,kcal:m.kcal,p:m.p,c:m.c,f:m.f},micro(m))}
function tplSumTxt(d){if(!d.items.length)return'';const n=clamp(Math.round(num(d.portions))||1,1,40);return tplSumHtml(d)+(n>1?' pro Portion · '+fmt(tplSum(d).kcal*n)+' kcal gesamt':'')}
function tplSumHtml(d){const s=tplSum(d);return'<b>'+fmt(s.kcal)+' kcal</b> · P '+fmt(s.p,0)+' · K '+fmt(s.c,0)+' · F '+fmt(s.f,0)+' g'}
/* KI: Antwort (Name, Gramm, Werte je 100 g) → Zutat; bekannte Lebensmittel aus der Datenbank */
function aiTplItem(x){
  const F=fFind(x.name),base=F?fBase(F):{kcal:Math.max(0,Math.round(num(x.kcal100))),p:r1(Math.max(0,num(x.protein100))),c:r1(Math.max(0,num(x.carbs100))),f:r1(Math.max(0,num(x.fat100)))};
  const it=tplItem(base,F?F.name:String(x.name).slice(0,60),Math.round(num(x.grams)));if(x.amount)it.amt=String(x.amount).slice(0,40);return it;
}
function recAiBox(d){
  const left=ui.aiLeft!=null?' · noch '+ui.aiLeft+' heute':'';
  return'<div class="card col recai"><b>✨ Rezept mit KI</b><small class="muted">Sag, was du kochen willst. Die KI schreibt Zutaten, Mengen, Nährwerte und Zubereitung.</small>'+
    '<textarea class="in" id="raiq" data-d="aiq" rows="2" maxlength="300" placeholder="z. B. Chili con Carne für 4, viel Protein" aria-label="Was willst du kochen?">'+esc(d.aiq||'')+'</textarea>'+
    (d.aiErr?'<small class="err">'+esc(d.aiErr)+'</small>':'')+
    '<button class="btn primary" data-act="fd-raigo"'+(d.aiL?' disabled':'')+'>'+(d.aiL?'Die KI kocht gerade …':d.items.length?'✨ Neu erstellen (ersetzt die Zutaten)':'✨ Rezept erstellen')+'</button><small class="muted" style="text-align:center">Zählt als 1 KI-Anfrage'+left+'</small></div>';
}
function tplEditHtml(d){
  const day=ui.foodDay,ms=dayMeals(day),types=mealTypes().filter(t=>ms.some(m=>m.type===t));
  const por=clamp(Math.round(num(d.portions))||1,1,40),aiOpen=d.aiOpen!=null?d.aiOpen:(!d.id&&!d.items.length);
  let h=hdr(d.id?'Rezept bearbeiten':'Neues Rezept')+
    (aiOpen?recAiBox(d):'<button class="btn sm ghost" data-act="fd-raiopen">✨ Mit KI erstellen</button>')+
    '<label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Chili con Carne"></label>'+
    '<div class="label">Gehört zu</div><div class="chips wrap">'+mealTypes().map(tp=>'<button class="chip" data-act="fd-ttype" data-v="'+tp+'" aria-pressed="'+(d.type===tp)+'">'+mtIco(tp)+' '+tp+'</button>').join('')+'<button class="chip" data-act="fd-ttype" data-v="" aria-pressed="'+(!d.type)+'">Jede Mahlzeit</button></div>'+
    '<div class="card recp"><div class="swrow"><div><b>Portionen</b><small class="muted" style="display:block">'+(por>1?'Zutaten für alle Portionen zusammen, eingetragen wird pro Portion':'Die Zutaten werden einzeln eingetragen')+'</small></div>'+
      '<div class="stepper"><button class="btn sm" data-act="fd-tpor" data-v="-1" aria-label="Weniger Portionen">−</button><b id="tpor">'+por+'</b><button class="btn sm" data-act="fd-tpor" data-v="1" aria-label="Mehr Portionen">+</button></div></div>'+
      (por>1?'<label class="field"><span>Gewicht fertig gekocht in g (optional)</span><input class="in l" inputmode="decimal" data-d="cw" value="'+esc(d.cw||'')+'" placeholder="z. B. 1800"></label><small class="muted">Dann kannst du später deinen Teller abwiegen statt Portionen zu schätzen.</small>':'')+'</div>'+
    '<div class="sec-h"><div class="label">Zutaten</div><small id="tplsum">'+tplSumTxt(d)+'</small></div>';
  h+=d.items.length?'<div class="card tpli">'+d.items.map((it,i)=>'<div class="meal"><div class="grow"><b>'+esc(it.name)+'</b><small id="ti'+i+'">'+(it.amt?esc(it.amt)+' · ':'')+fmt(it.kcal)+' kcal · '+mMac(it)+'</small></div>'+(it.base?'<label class="gin"><input class="in" inputmode="decimal" data-ti="'+i+'" value="'+esc(it.g)+'" aria-label="Menge in Gramm"><span>g</span></label>':'')+'<button class="x" data-act="fd-titem-del" data-i="'+i+'" aria-label="Zutat entfernen">×</button></div>').join('')+'</div>':'<p class="small muted" style="margin:0">Noch keine Zutaten. Füg sie unten hinzu.</p>';
  h+='<div class="g4 addz"><button class="btn sm'+(d.zai?' primary':'')+'" data-act="fd-zai">✨ KI</button><button class="btn sm" data-act="pick-food-open">Datenbank</button><button class="btn sm" data-act="scan-open">Barcode</button><button class="btn sm" data-act="online-open">Online</button></div>';
  if(d.zai)h+='<div class="card col zai"><label class="field"><span>Zutaten suchen mit KI</span><input class="in l" id="zaiq" data-d="zq" maxlength="300" value="'+esc(d.zq||'')+'" placeholder="z. B. 500 g Rinderhack, 2 Dosen Kidneybohnen"></label>'+(d.zErr?'<small class="err">'+esc(d.zErr)+'</small>':'')+
    '<button class="btn sm primary" data-act="fd-zaigo"'+(d.zL?' disabled':'')+'>'+(d.zL?'Sucht …':'✨ Hinzufügen')+'</button><small class="muted">Mehrere Zutaten mit Komma trennen. Zählt als 1 KI-Anfrage.</small></div>';
  if(d.man)h+='<div class="card col manz"><label class="field"><span>Zutat</span><input class="in l" data-d="mn" value="'+esc(d.mn||'')+'" placeholder="z. B. Banane"></label><div class="g4"><label class="field"><span>kcal</span><input class="in l" inputmode="decimal" data-d="mk" value="'+esc(d.mk||'')+'"></label><label class="field"><span>Protein</span><input class="in l" inputmode="decimal" data-d="mp" value="'+esc(d.mp||'')+'"></label><label class="field"><span>Kohlenh.</span><input class="in l" inputmode="decimal" data-d="mc" value="'+esc(d.mc||'')+'"></label><label class="field"><span>Fett</span><input class="in l" inputmode="decimal" data-d="mf" value="'+esc(d.mf||'')+'"></label></div><button class="btn sm primary" data-act="fd-tman-add">Zutat hinzufügen</button></div>';
  else h+='<button class="btn sm ghost" data-act="fd-tman">+ Zutat von Hand eingeben</button>';
  if(types.length)h+='<div class="label">Aus dem Tagebuch übernehmen ('+(day===today()?'heute':dayLabel(day))+')</div><div class="chips wrap">'+types.map(tp=>'<button class="chip" data-act="fd-timport" data-v="'+tp+'">+ '+mtIco(tp)+' '+tp+' ('+ms.filter(m=>m.type===tp).length+')</button>').join('')+'</div>';
  h+='<label class="field"><span>Zubereitung (optional, ein Schritt pro Zeile)</span><textarea class="in" data-d="steps" rows="'+Math.min(8,Math.max(3,String(d.steps||'').split('\n').length))+'" placeholder="Zwiebeln anbraten …">'+esc(d.steps||'')+'</textarea></label>';
  h+='<div class="row"><button class="btn primary grow" data-act="fd-tplsave">Rezept speichern</button>'+(d.id?'<button class="btn danger" data-act="fd-tpldel" data-confirm="1">Löschen</button>':'')+'</div>';
  return h;
}
async function recAiGo(d){
  const q=String(d.aiq||'').trim();if(q.length<3){toast('Schreib kurz, was du kochen willst');return}
  if(aiNeedLogin())return;
  d.aiL=true;d.aiErr='';renderSheets();
  try{const o=await aiCall('recipe',{q:q});const it=(o.items||[]).filter(x=>x&&x.name&&num(x.grams)>0).map(aiTplItem);
    if(!it.length)d.aiErr='Daraus konnte ich kein Rezept machen. Beschreib das Gericht etwas genauer.';
    else{d.items=it;d.name=String(o.name||q).slice(0,60);d.portions=String(clamp(Math.round(num(o.portions))||4,1,40));d.cw=num(o.cookedG)>0?String(Math.round(num(o.cookedG))):'';
      d.steps=(o.steps||[]).map(x=>String(x).trim()).filter(Boolean).slice(0,10).join('\n');d.aiOpen=false}
  }catch(e){d.aiErr=aiErrTxt(e)}
  d.aiL=false;if(ui.sheet&&ui.sheet.draft===d){renderSheets();if(!d.aiErr)toast('Rezept erstellt. Prüf die Mengen und speichere es.')}
}
async function recZaiGo(d){
  const q=String(d.zq||'').trim();if(q.length<2){toast('Schreib, welche Zutat du suchst');return}
  if(aiNeedLogin())return;
  d.zL=true;d.zErr='';renderSheets();
  try{const o=await aiCall('describe',{q:q});const it=(o.items||[]).filter(x=>x&&x.name&&num(x.grams)>0).map(aiTplItem);
    if(!it.length)d.zErr='Keine Zutat erkannt. Schreib sie etwas genauer, z. B. „200 g Reis“.';
    else{d.items.push(...it);d.zq='';d.zai=false;toast(it.length===1?'„'+it[0].name+'“ hinzugefügt':it.length+' Zutaten hinzugefügt')}
  }catch(e){d.zErr=aiErrTxt(e)}
  d.zL=false;if(ui.sheet&&ui.sheet.draft===d)renderSheets();
}
const PORTIONS=[0.5,1,1.5,2,3];
function tplUseHtml(d){
  const t=state.mealTpls.find(x=>x.id===d.id);if(!t)return hdr('Rezept')+'<p class="empty">Das Rezept gibt es nicht mehr.</p>';
  const n=d.n,s=tplSum(t),por=tplPor(t),pg=t.cw>0?t.cw/por:0,st=t.steps||[];
  return hdr(esc(t.name))+'<p class="small muted" style="margin:0">'+(por>1?'🍲 Rezept für '+por+' Portionen'+(pg?' · 1 Portion ≈ '+fmt(pg)+' g':''):esc(t.items.map(x=>x.name+(x.g?' '+fmt(x.g*n,0)+' g':'')).join(', ')))+'</p>'+
    '<div class="label">In welche Mahlzeit?</div><div class="chips wrap">'+mealTypes().map(tp=>'<button class="chip" data-act="fd-utype" data-v="'+tp+'" aria-pressed="'+(d.type===tp)+'">'+mtIco(tp)+' '+tp+'</button>').join('')+'</div>'+
    '<div class="label">Portionen</div><div class="row" style="align-items:center"><div class="stepper"><button class="btn sm" data-act="fd-un" data-v="'+Math.max(.25,n-.5)+'" aria-label="Weniger">−</button><b>'+fmt(n,2)+'</b><button class="btn sm" data-act="fd-un" data-v="'+Math.min(20,n+.5)+'" aria-label="Mehr">+</button></div><div class="chips grow">'+PORTIONS.map(p=>'<button class="chip" data-act="fd-un" data-v="'+p+'" aria-pressed="'+(n===p&&!d.g)+'">'+String(p).replace('.',',')+'×</button>').join('')+'</div></div>'+
    (pg?'<label class="field"><span>Oder abgewogen (g)</span><input class="in l" inputmode="decimal" data-ug="1" value="'+esc(d.g||'')+'" placeholder="z. B. '+fmt(pg)+'"></label>':'')+
    '<div class="card usesum" id="usesum">'+useSumHtml(s,n)+'</div>'+per100Html(t)+
    (st.length?'<details class="card recst"><summary><b>Zubereitung</b> · '+st.length+' Schritte</summary><ol>'+st.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details>':'')+
    '<button class="btn primary" data-act="fd-ulog">Zu '+d.type+' '+(ui.foodDay===today()?'heute':'am '+dayLabel(ui.foodDay))+' hinzufügen</button>'+
    '<button class="btn ghost" data-act="fd-rshare" data-id="'+esc(t.id)+'">📤 Rezept teilen</button>';
}
/* 2.21 Werte pro 100 g: fertig gekocht (t.cw), sonst aus dem Rohgewicht der Zutaten */
function per100(t){const por=tplPor(t),S=tplSum(t),tot={kcal:S.kcal*por,p:S.p*por,c:S.c*por,f:S.f*por};let g=t.cw>0?t.cw:0,raw=false;
  if(!g&&t.items.length&&t.items.every(x=>x.g>0)){g=t.items.reduce((a,x)=>a+x.g,0);raw=true}
  return g>0?{kcal:tot.kcal*100/g,p:tot.p*100/g,c:tot.c*100/g,f:tot.f*100/g,raw:raw,g:g}:null}
function per100Html(t){const v=per100(t);if(!v)return'';return'<div class="p100"><b>Pro 100 g'+(v.raw?' (roh gewogen)':'')+'</b><span>'+fmt(v.kcal)+' kcal · P '+fmt(v.p,1)+' · K '+fmt(v.c,1)+' · F '+fmt(v.f,1)+' g</span></div>'}
/* 2.21 Rezept teilen: Name~Portionen~Gewicht gekocht~Zutat*g*kcal*P*K*F|…~Schritt^Schritt, als Link #rec= und QR */
const REC_URL='https://toniammersee.github.io/Gym/#rec=';
const recClean=s=>String(s).replace(/[~|*^]/g,' ');
function recShort(t,steps){return[recClean(t.name).slice(0,40),tplPor(t),Math.round(t.cw||0),t.items.slice(0,25).map(x=>[recClean(x.name).slice(0,40),Math.round(x.g||0),Math.round(x.kcal),r1(x.p),r1(x.c),r1(x.f)].join('*')).join('|'),steps?(t.steps||[]).map(x=>recClean(x).slice(0,160)).join('^'):''].join('~')}
function recUrl(t,steps){return REC_URL+encodeURIComponent(recShort(t,steps))}
function recFromShort(c){
  let x=String(c||'').trim();const i=x.indexOf('#rec=');if(i<0)return null;x=x.slice(i+5);try{x=decodeURIComponent(x)}catch(e){}
  const p=x.split('~');if(p.length<4)return null;
  const items=p[3].split('|').filter(Boolean).slice(0,25).map(r=>{const q=r.split('*'),g=Math.max(0,+q[1]||0),o={name:String(q[0]||'').slice(0,60),kcal:Math.max(0,Math.round(+q[2]||0)),p:Math.max(0,r1(+q[3]||0)),c:Math.max(0,r1(+q[4]||0)),f:Math.max(0,r1(+q[5]||0))};if(g>0)o.g=g;return o}).filter(o=>o.name);
  if(!items.length)return null;
  return{name:String(p[0]||'Rezept').slice(0,60)||'Rezept',portions:clamp(Math.round(+p[1])||1,1,40),cw:Math.max(0,Math.round(+p[2]||0)),items:items,steps:String(p[4]||'').split('^').map(s=>s.trim()).filter(Boolean).slice(0,15)};
}
function recShareSheet(d){
  const t=state.mealTpls.find(x=>x.id===d.id);if(!t)return hdr('Rezept teilen')+'<p class="empty">Das Rezept gibt es nicht mehr.</p>';
  const q=recUrl(t,false),qrOk=q.length<=1200;
  return hdr('Rezept teilen')+'<div class="qrbox">'+(qrOk?QR.svg(q,'qr'):'')+'<b data-notr>'+esc(t.name)+'</b><small>'+t.items.length+' Zutaten · '+tplPor(t)+' Portionen</small></div>'+
    '<p class="small muted" style="margin:0">'+(qrOk?'Im Gym einfach scannen lassen. ':'Für einen QR-Code hat das Rezept zu viele Zutaten, teile es als Link. ')+'Der Link enthält auch die Zubereitung. Dein Freund übernimmt das Rezept mit einem Tipp.</p>'+
    '<div class="row"><button class="btn primary grow" data-act="fd-rlink" data-id="'+esc(t.id)+'">Link teilen</button><button class="btn grow" data-act="fd-rcopy" data-id="'+esc(t.id)+'">Link kopieren</button></div>';
}
function recImpSheet(d){
  const o=d.o,t=Object.assign({},o),s=tplSum(t),v=per100(t);
  return hdr('Rezept übernehmen')+'<div class="card stack"><b data-notr>'+esc(o.name)+'</b><small class="muted">'+o.portions+' Portionen · '+fmt(s.kcal)+' kcal · P '+fmt(s.p,0)+' g pro Portion'+(v?' · '+fmt(v.kcal)+' kcal/100 g':'')+'</small>'+
    o.items.map(x=>'<div class="row"><span class="grow" data-notr>'+esc(x.name)+'</span><small class="muted">'+(x.g?fmt(x.g)+' g · ':'')+fmt(x.kcal)+' kcal</small></div>').join('')+'</div>'+
    (o.steps.length?'<details class="card recst"><summary><b>Zubereitung</b> · '+o.steps.length+' Schritte</summary><ol>'+o.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details>':'')+
    '<button class="btn primary" data-act="fd-rimp">Rezept speichern</button>';
}
function useSumHtml(s,n){return'<b>'+fmt(s.kcal*n)+' kcal</b><span>'+fmt(s.p*n,0)+' g Protein · '+fmt(s.c*n,0)+' g Kohlenh. · '+fmt(s.f*n,0)+' g Fett</span>'}
function tplPickHtml(d){
  const l=state.mealTpls.slice().sort((a,b)=>((b.type===d.type)-(a.type===d.type))||a.name.localeCompare(b.name));
  return hdr('Rezept für '+d.type)+'<p class="small muted" style="margin:0">Tippen trägt ein. Bei Rezepten mit mehreren Portionen wählst du die Menge.</p><div class="card">'+l.map(t=>{const s=tplSum(t);return'<button class="meal lrow" data-act="fd-tpllog" data-id="'+esc(t.id)+'"><span class="grow"><b>'+esc(t.name)+'</b><small>'+(t.type?mtIco(t.type)+' '+t.type+' · ':'')+'P '+fmt(s.p,0)+' g</small></span><span class="r"><b>'+fmt(s.kcal)+'</b><small>kcal</small></span></button>'}).join('')+'</div><button class="btn ghost sm" data-act="fd-tplnew">+ Neue Vorlage</button>';
}
function foodSheet2(s){
  if(s.type==='recshare')return recShareSheet(s.draft);
  if(s.type==='recimp')return recImpSheet(s.draft);
  if(s.type==='mtpl')return tplEditHtml(s.draft);
  if(s.type==='mtpluse')return tplUseHtml(s.draft);
  if(s.type==='mtplpick')return tplPickHtml(s.draft);
  return'';
}
function logTpl(t,day,type,n,gw){
  n=n||1;const ty=type||t.type||guessType(),por=Math.max(1,Math.round(num(t.portions))||1);
  if(por>1){const S=tplSum(t);state.meals.push({id:uid(),day:day,type:ty,name:t.name+(gw>0?' ('+fmt(gw)+' g)':n!==1?' ('+fmt(n,2)+' Portionen)':''),kcal:Math.round(S.kcal*n),p:r1(S.p*n),c:r1(S.c*n),f:r1(S.f*n)});return}
  t.items.forEach(m=>{const k=n;state.meals.push(Object.assign({id:uid(),day:day,type:ty,name:m.name,kcal:Math.round(m.kcal*k),p:r1(m.p*k),c:r1(m.c*k),f:r1(m.f*k)},m.g?{g:r1(m.g*k)}:{},mscale(m,k)))});
}
/* Gewähltes Lebensmittel (Datenbank, Barcode, Online) in die offene Vorlage */
function tplTakeFood(base,name){
  if(!ui.sheet||ui.sheet.type!=='mtpl')return false;
  ui.sheet.draft.items.push(tplItem(base,name,100));return true;
}
function openTplEdit(t,pre){
  ui.sheet={type:'mtpl',draft:t?{id:t.id,name:t.name,type:t.type||'',portions:String(t.portions||1),cw:t.cw?String(t.cw):'',steps:(t.steps||[]).join('\n'),items:JSON.parse(JSON.stringify(t.items))}:Object.assign({id:'',name:'',type:'',items:[]},pre||{})};renderSheets();
}
function foodAct(act,el){
  switch(act){
    case'fd-add':openMeal({type:el.dataset.type});return true;
    case'fd-photo-rm':{const d=ui.sheet&&ui.sheet.draft;if(d){d.photoDel=true;d.photoBlob=null;renderSheets()}return true}
    case'fd-edit':{const m=state.meals.find(x=>x.id===el.dataset.id);if(!m)return true;const b=baseOf(m),dd={id:m.id,type:m.type,name:m.name,p:'',c:'',f:'',kcal:''};
      if(b)fdSel(dd,Object.assign({},fFind(m.name)||{},{name:m.name,base:b,src:''}),m.g);
      else Object.assign(dd,{v:'own',mode:'por',p:String(m.p),c:String(m.c),f:String(m.f),kcal:String(m.kcal)},['fi','su','sa'].reduce((o,k)=>{if(m[k]!=null)o[k]=String(m[k]);return o},{}),(m.fi||m.su||m.sa)?{more:true}:{});
      ui.sheet={type:'meal',draft:dd};renderSheets();return true}
    case'fd-mtype':ui.sheet.draft.type=el.dataset.v;ui.sheet.draft.mdd=false;renderSheets();return true;
    case'fd-tplnew':openTplEdit(null);return true;
    case'fd-tpledit':{const t=state.mealTpls.find(x=>x.id===el.dataset.id);if(t)openTplEdit(t);return true}
    case'fd-tplfrom':{const tp=el.dataset.type,l=dayMeals(ui.foodDay).filter(m=>m.type===tp);openTplEdit(null,{type:tp,name:'Mein '+tp,items:l.map(itemFromMeal)});return true}
    case'fd-ttype':ui.sheet.draft.type=el.dataset.v;renderSheets();return true;
    case'fd-titem-del':ui.sheet.draft.items.splice(+el.dataset.i,1);renderSheets();return true;
    case'fd-tman':ui.sheet.draft.man=true;renderSheets();setTimeout(()=>{const i=document.querySelector('[data-d="mn"]');if(i)i.focus()},50);return true;
    case'fd-tman-add':{const d=ui.sheet.draft,nm=(d.mn||'').trim(),p=num(d.mp),c=num(d.mc),f=num(d.mf),k=num(d.mk)||Math.round(4*p+4*c+9*f);
      if(!nm){toast('Gib der Zutat einen Namen');return true}if(!k){toast('Trag Kalorien oder Makros ein');return true}
      d.items.push({name:nm,kcal:Math.round(k),p:r1(p),c:r1(c),f:r1(f)});d.mn=d.mk=d.mp=d.mc=d.mf='';d.man=false;renderSheets();return true}
    case'fd-timport':{const d=ui.sheet.draft,l=dayMeals(ui.foodDay).filter(m=>m.type===el.dataset.v);l.forEach(m=>d.items.push(itemFromMeal(m)));if(!d.type)d.type=el.dataset.v;renderSheets();toast(l.length+' Zutaten übernommen');return true}
    case'fd-recnew':openTplEdit(null);return true;
    case'fd-recai':openTplEdit(null);setTimeout(()=>{const a=$('#raiq');if(a)a.focus()},80);return true;
    case'fd-raiopen':ui.sheet.draft.aiOpen=true;renderSheets();setTimeout(()=>{const a=$('#raiq');if(a)a.focus()},60);return true;
    case'fd-raigo':{const a=$('#raiq');if(a)ui.sheet.draft.aiq=a.value;recAiGo(ui.sheet.draft);return true}
    case'fd-zai':{const d=ui.sheet.draft;d.zai=!d.zai;renderSheets();if(d.zai)setTimeout(()=>{const a=$('#zaiq');if(a)a.focus()},60);return true}
    case'fd-zaigo':{const a=$('#zaiq');if(a)ui.sheet.draft.zq=a.value;recZaiGo(ui.sheet.draft);return true}
    case'fd-tpor':{const d=ui.sheet.draft;d.portions=String(clamp((Math.round(num(d.portions))||1)+(+el.dataset.v),1,40));renderSheets();return true}
    case'fd-tplsave':{const d=ui.sheet.draft,nm=(d.name||'').trim();
      if(!nm){toast('Gib dem Rezept einen Namen');return true}if(!d.items.length){toast('Füg mindestens eine Zutat hinzu');return true}
      const items=d.items.map(it=>{const o=Object.assign({},it);delete o.base;if(!(o.g>0))delete o.g;return o});
      const t=state.mealTpls.find(x=>x.id===d.id);
      const por=clamp(Math.round(num(d.portions))||1,1,40);
      const cw=por>1?Math.round(num(d.cw))||0:0,steps=String(d.steps||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,15);
      if(t){Object.assign(t,{name:nm,type:d.type||'',items:items});if(por>1)t.portions=por;else delete t.portions;if(cw>0)t.cw=cw;else delete t.cw;if(steps.length)t.steps=steps;else delete t.steps}else state.mealTpls.push(Object.assign({id:uid(),name:nm,type:d.type||'',items:items},por>1?{portions:por}:{},cw>0?{cw:cw}:{},steps.length?{steps:steps}:{}));
      save();ui.sheet=null;ui.foodTab='vorlagen';render();toast(t?'Rezept gespeichert':'Rezept „'+nm+'“ angelegt');return true}
    case'fd-tpldel':state.mealTpls=state.mealTpls.filter(x=>x.id!==ui.sheet.draft.id);save();ui.sheet=null;render();toast('Rezept gelöscht');return true;
    case'fd-tplpick':ui.sheet={type:'mtplpick',draft:{type:el.dataset.type}};renderSheets();return true;
    case'fd-tpllog':{const t=state.mealTpls.find(x=>x.id===el.dataset.id),tp=ui.sheet&&ui.sheet.draft.type;if(!t)return true;
      if(isRecipe(t)){ui.sheet={type:'mtpluse',draft:{id:t.id,type:tp||t.type||guessType(),n:1,back:'pick'}};renderSheets();return true}logTpl(t,ui.foodDay,tp,1);save();ui.sheet=null;render();toast('„'+t.name+'“ zu '+tp+' hinzugefügt');return true}
    case'fd-utype':ui.sheet.draft.type=el.dataset.v;renderSheets();return true;
    case'fd-rshare':ui.sheet={type:'recshare',draft:{id:el.dataset.id}};renderSheets();return true;
    case'fd-rlink':case'fd-rcopy':{const t=state.mealTpls.find(x=>x.id===el.dataset.id);if(!t)return true;const u=recUrl(t,true);
      if(act==='fd-rlink'&&navigator.share)navigator.share({title:t.name,text:'Mein Rezept „'+t.name+'“ für Upcurve',url:u}).catch(()=>{});else copyText(u).then(ok=>toast(ok?'Link kopiert':'Kopieren nicht möglich'));return true}
    case'fd-rimp':{const o=ui.sheet.draft.o,t=Object.assign({id:uid(),name:o.name,type:'',items:o.items},o.portions>1?{portions:o.portions}:{},o.cw>0?{cw:o.cw}:{},o.steps.length?{steps:o.steps}:{});state.mealTpls.push(t);save();ui.sheet=null;ui.foodTab='vorlagen';render();toast('Rezept „'+o.name+'“ gespeichert');return true}
    case'fd-un':ui.sheet.draft.n=+el.dataset.v;ui.sheet.draft.g='';renderSheets();return true;
    case'fd-ulog':{const d=ui.sheet.draft,t=state.mealTpls.find(x=>x.id===d.id);if(!t)return true;if(!(d.n>0)){toast('Trag eine Menge ein');return true}logTpl(t,ui.foodDay,d.type,d.n,num(d.g)>0?num(d.g):0);save();ui.sheet=null;ui.foodTab='essen';render();toast('„'+t.name+'“ zu '+d.type+' hinzugefügt');return true}
  }
  return false;
}
/* Mengen im Rezept live ändern */
function tplInput(t){
  if(t.dataset.ug!=null&&ui.sheet&&ui.sheet.type==='mtpluse'){const d=ui.sheet.draft,tp=state.mealTpls.find(x=>x.id===d.id);if(!tp||!(tp.cw>0))return true;
    const g=num(t.value);d.g=t.value;d.n=g>0?g/(tp.cw/tplPor(tp)):1;const e=$('#usesum');if(e)e.innerHTML=useSumHtml(tplSum(tp),d.n);return true}
  if(t.dataset.ti==null||!ui.sheet||ui.sheet.type!=='mtpl')return false;
  const d=ui.sheet.draft,i=+t.dataset.ti,it=d.items[i];if(!it)return true;
  const g=num(t.value);if(g>0){it.g=g;tplScale(it);const e=$('#ti'+i);if(e)e.textContent=fmt(it.kcal)+' kcal · '+mMac(it);const s=$('#tplsum');if(s)s.innerHTML=tplSumTxt(d)}
  return true;
}

/* ---------- Zusatz-Ansichten ---------- */
function suggest(e,a){
  const prev=lastSets(e.exId,a.start);if(!prev||!prev.length)return null;
  const tr=e.tr||10,W=Math.max(...prev.map(x=>x.kg)),work=prev.filter(x=>x.kg>=W*0.9),eq=exById(e.exId).eq;
  if(!work.length)return null;
  const X=exById(e.exId),ok=work.every(x=>x.reps>=tr),step=X.mstep?X.mstep*exRatio(X):eq==='Kurzhantel'?2:(eq==='Langhantel'&&W<40?1.25:2.5);
  if(ok){const n=Math.round((W+step)*100)/100;return{kind:'up',kg:n,text:'Letztes Mal hast du alle Sätze mit '+fmt(W,2)+' kg und '+tr+' Wdh. geschafft. Probiere '+fmt(n,2)+' kg.'}}
  return{kind:'hold',kg:W,text:'Bleib bei '+fmt(W,2)+' kg und steigere die Wiederholungen auf '+tr+' (zuletzt mindestens '+Math.min(...work.map(x=>x.reps))+').'};
}
const exRatio=ex=>+(ex&&ex.ratio)||1;
function swTick(){
  const w=ui.sw;if(!w||!state.active)return;const v=Math.round((Date.now()-w.start)/1000);
  const sec=document.querySelector('[data-ex="'+w.ei+'"] .setrow[data-set="'+w.si+'"] [data-f="reps"]');if(sec)sec.value=v;
  const e=state.active.exercises[w.ei];if(e&&e.sets[w.si]){const z=e.sets[w.si];z.reps=String(v);z.ty=Object.assign(z.ty||{},{reps:1});if(sec){sec.classList.remove('au');delete sec.dataset.au}}
  w.t=setTimeout(swTick,500);
}
const r2=v=>Math.round(v*100)/100;
const ratioTxt=R=>R===0.5?'2:1':R===2?'1:2':R===1/3?'3:1':R===0.25?'4:1':'× '+fmt(R,2);
function exMenuSheet(d){
  const A=state.active,e=A&&A.exercises[d.i];if(!e)return hdr('Übung');
  const ex=exById(e.exId),i=d.i,n=A.exercises.length,R=exRatio(ex),uni=!!ex.uni,TM=isTimed(e.exId),BW=isBW(e.exId),ss=e.ss&&A.exercises[i+1]&&A.exercises[i+1].ss===e.ss,anyDone=e.sets.some(x=>x.done);
  const steps=[1,1.25,2.5,5,7,10],ratios=[[1,'1:1','Gewicht wie angezeigt'],[0.5,'2:1','Kabel halbiert (Rolle)'],[0.25,'4:1','Doppelte Rolle'],[2,'1:2','Hebel verdoppelt']];
  const prev=lastSets(e.exId,A.start);let best=0;
  if(!TM)state.workouts.forEach(w=>w.exercises.forEach(x=>{if(x.exId===e.exId)work(x.sets).forEach(z=>{best=Math.max(best,e1(num(z.kg),num(z.reps)))})}));
  const last=prev&&prev.length?(TM?prev.map(z=>z.reps+' s').join(' · '):prev.map(z=>fmt(R===1?z.kg:z.kg/R,2)+'×'+(z.l!=null?z.l:z.reps)).join(' · ')):'';
  const sw=(act,id,on,l,sub)=>'<div class="swrow"><div><b>'+l+'</b><small class="muted" style="display:block">'+sub+'</small></div><button class="switch" role="switch" data-act="'+act+'" data-id="'+esc(id)+'" aria-checked="'+on+'" aria-label="'+l+'"></button></div>';
  const tile=(ic,l,act,x,dis)=>'<button class="exm-t" data-act="'+act+'"'+x+(dis?' disabled':'')+'><span aria-hidden="true">'+ic+'</span>'+l+'</button>';
  const rs=e.rest||state.exRest[e.exId]||state.rest,sr=!TM&&stdOf(e.exId);
  return hdr(esc(ex.name))+
    '<p class="exm-sub">'+(sr?'<b style="color:'+STDR[sr.lv][2]+'">'+STDR[sr.lv][0]+'</b> · ':'')+e.sets.length+' Sätze · '+esc(ex.muscle)+(last?'<br>Letztes Mal: <b data-notr>'+esc(last)+'</b>':'')+(best>0&&!BW?' · 1RM ca. <b>'+fmt(best,1)+' kg</b>':'')+'</p>'+
    '<div class="exm-q">'+
      tile('🔄','Tauschen','swap-open',' data-i="'+i+'"',anyDone)+
      tile('📝','Notiz','exm-note','')+
      tile('📈','Verlauf','ex-info',' data-id="'+esc(ex.id)+'"')+
      tile('🗑️','Entfernen','rm-ex',' data-i="'+i+'" data-close="1" data-confirm="1"')+
    '</div>'+
    '<div class="label">Einstellungen</div><div class="card stack exm-c">'+
      '<div class="swrow"><div><b>Pause</b></div><div class="stepper"><button class="btn sm" data-act="exm-rest" data-v="-15" data-i="'+i+'" aria-label="15 Sekunden weniger">−</button><b>'+restLabel(rs)+'</b><button class="btn sm" data-act="exm-rest" data-v="15" data-i="'+i+'" aria-label="15 Sekunden mehr">+</button></div></div>'+
      sw('uni-toggle',e.exId,uni,'Einseitig','Links/rechts, eine Wdh-Zahl')+
      (i<n-1||ss?'<div class="swrow"><div><b>Superset mit nächster</b><small class="muted" style="display:block">'+(ss?'verbunden mit '+esc(exById(A.exercises[i+1].exId).name):'ohne Pause dazwischen')+'</small></div><button class="switch" role="switch" data-act="ss-toggle" data-i="'+i+'" aria-checked="'+!!ss+'" aria-label="Superset"></button></div>':'')+
      sw('timed-toggle',e.exId,TM,'Zeitübung','Sekunden statt Wdh, mit Stoppuhr')+
    '</div>'+
    '<label class="field"'+(e.note||d.note?'':' hidden')+' id="exmnote"><span>Notiz zur Übung</span><input class="in l" data-a="exnote" data-ei="'+i+'" value="'+esc(e.note||'')+'" placeholder="z. B. Sitz auf Stufe 4"></label>'+
    (BW||TM?'':'<details class="card exm-mach"'+(R!==1||d.mach?' open':'')+'><summary><b>⚙️ Maschine</b><small class="muted">Übersetzung '+(R===1?'1:1':ratioTxt(R))+' · Schritt '+fmt(+ex.mstep||2.5,2)+' kg</small></summary>'+
      '<div class="stack"><div><b>Plattengröße</b><small class="muted" style="display:block">Schritt für den Steigerungs-Vorschlag.</small></div><div class="chips wrap">'+steps.map(v=>'<button class="chip" data-act="ex-mstep" data-id="'+esc(ex.id)+'" data-v="'+v+'" aria-pressed="'+(+ex.mstep===v)+'">'+fmt(v,2)+' kg</button>').join('')+'</div>'+
      '<div><b>Übersetzung</b><small class="muted" style="display:block">Du trägst ein, was am Stapel steht. Die App rechnet das echte Gewicht für Volumen und Rekorde.</small></div><div class="chips wrap">'+ratios.map(r=>'<button class="chip" data-act="ex-ratio" data-id="'+esc(ex.id)+'" data-v="'+r[0]+'" aria-pressed="'+(R===r[0])+'" title="'+r[2]+'">'+r[1]+'</button>').join('')+'</div>'+
      (R!==1?'<small class="muted">40 am Stapel = '+fmt(40*R,2)+' kg echtes Gewicht.</small>':'')+'</div></details>')+
    '<div class="exm-legend"><span><i class="sn w">W</i> Aufwärmen, zählt nicht</span><span><i class="sn d">D</i> Dropsatz</span><span><i class="sn f">F</i> Fehlversuch</span></div>'+
    '<p class="small muted" style="margin:0">Satznummer antippen ändert den Satztyp. Graue Zahlen sind Vorschläge. Zum Verschieben in „Als Nächstes“ am ⠿ gedrückt halten.</p>';
}
function sugHtml(a,e,i){
  if(e.sets.some(x=>x.done))return'';
  const sg=suggest(e,a);if(!sg)return'';
  if(sg.kind!=='up'||SET().sug===false)return'';
  const R=exRatio(exById(e.exId));
  return'<p class="sug2">↑ Heute '+fmt(sg.kg/R,2)+(R!==1?' am Stapel':' kg')+' probieren · <button class="link" data-act="sug-apply" data-i="'+i+'">übernehmen</button></p>';
}
function ssInfo(a,i){
  const e=a.exercises[i];if(!e||!e.ss)return null;
  const grp=a.exercises.filter(x=>x.ss===e.ss);if(grp.length<2)return null;
  const order=[];a.exercises.forEach(x=>{if(x.ss&&order.indexOf(x.ss)<0&&a.exercises.filter(y=>y.ss===x.ss).length>1)order.push(x.ss)});
  return String.fromCharCode(65+order.indexOf(e.ss))+(grp.indexOf(e)+1);
}
const ssPill=(a,i)=>{const l=ssInfo(a,i);return l?'<span class="pill ss">Superset '+l+'</span>':''};
function goalsSection(){
  let h='<section><div class="sec-h"><h3>Saisonziele</h3><button class="link" data-act="goal-open">+ Ziel</button></div>';
  if(!state.targets.length)return h+'<p class="empty">Setze dir ein Saisonziel, zum Beispiel Bankdrücken 100 kg bis zum Sommer. Der Weg wird in Meilensteine geteilt, jeder bringt Punkte.</p></section>';
  return h+'<div class="card goals">'+state.targets.map(goalCard).join('')+'</div></section>';
}
function weekCounts(){const m={};state.workouts.forEach(w=>{const k=weekStart(w.day);m[k]=(m[k]||0)+1});return m}
function streaks(){return memo('streaks',dataSig()+'|'+today(),streaks0)}
function streaks0(){
  const g=state.weeklyGoal||3,m=weekCounts(),c0=weekStart(today());
  let cur=0,k=c0;if((m[k]||0)>=g)cur++;
  k=addDays(c0,-7);while((m[k]||0)>=g||pausedWeek(k)){if((m[k]||0)>=g)cur++;k=addDays(k,-7)}
  let best=0,run=0,prev=null;
  Object.keys(m).sort().forEach(w=>{if(m[w]>=g){run=(prev&&addDays(prev,7)===w)?run+1:1;prev=w;best=Math.max(best,run)}else{run=0;prev=null}});
  return{cur:cur,best:best,thisWeek:m[c0]||0,g:g};
}
function prCount(){return memo('prCount',dataSig(),prCount0)}
function prCount0(){
  const best={};let n=0;
  state.workouts.forEach(w=>w.exercises.forEach(e=>{
    const eff=effSets(e.exId,e.sets,w.day),b=bestSet(eff);if(!b)return;
    const v=e1(b.kg,b.reps);
    if(best[e.exId]!=null&&v>best[e.exId]+0.01)n++;
    best[e.exId]=Math.max(best[e.exId]||0,v);
  }));
  return n;
}
function badges(){return memo('badges',dataSig()+'|'+today(),badges0)}
function badges0(){
  const n=state.workouts.length,st=streaks(),vol=state.workouts.reduce((a,w)=>a+wkVol(w),0)/1000,pr=prCount();
  const goal=state.targets.some(t=>{const ses=sessionsFor(t.exId);return ses.length&&Math.max(...ses.map(x=>x.e1))>=t.kg});
  const B=(name,desc,cur,max)=>({name:name,desc:desc,cur:cur,max:max,ok:cur>=max});
  return[B('Erstes Training','Das erste Training speichern',n,1),B('10 Trainings','10 Trainings gespeichert',n,10),B('25 Trainings','25 Trainings gespeichert',n,25),B('50 Trainings','50 Trainings gespeichert',n,50),B('100 Trainings','100 Trainings gespeichert',n,100),
    B('4 Wochen Serie','4 Wochen in Folge das Wochenziel',st.best,4),B('8 Wochen Serie','8 Wochen in Folge das Wochenziel',st.best,8),B('12 Wochen Serie','12 Wochen in Folge das Wochenziel',st.best,12),
    B('100 Tonnen','100 Tonnen insgesamt bewegt',vol,100),B('500 Tonnen','500 Tonnen insgesamt bewegt',vol,500),
    B('5 Rekorde','5 neue Bestwerte erreicht',pr,5),B('25 Rekorde','25 neue Bestwerte erreicht',pr,25),B('Ziel erreicht','Ein eigenes Ziel schaffen',goal?1:0,1)];
}
function streakSection(){
  const st=streaks(),bd=badges();
  return'<section><div class="sec-h"><h3>Serie und Abzeichen</h3><small>'+bd.filter(b=>b.ok).length+' von '+bd.length+'</small></div>'+
    '<div class="stats"><div class="stat"><b>'+st.cur+'</b><span>Wochen in Folge</span></div><div class="stat"><b>'+st.best+'</b><span>Längste Serie</span></div><div class="stat"><b>'+st.thisWeek+'/'+st.g+'</b><span>diese Woche</span></div></div>'+
    '<div class="row"><span class="small muted grow">Wochenziel: '+st.g+' Trainings pro Woche</span><button class="btn sm" data-act="wgoal" data-n="-1" aria-label="Wochenziel senken">−</button><button class="btn sm" data-act="wgoal" data-n="1" aria-label="Wochenziel erhöhen">+</button></div>'+
    '<div class="badges">'+bd.map(b=>'<div class="badge'+(b.ok?' on':'')+'"><b>'+esc(b.name)+'</b><span>'+esc(b.desc)+'</span>'+(b.ok?'<span class="pill good">Erreicht</span>':'<div class="track"><i style="width:'+clamp(b.cur/b.max*100,0,100)+'%"></i></div><small>'+fmt(b.cur,0)+' / '+fmt(b.max,0)+'</small>')+'</div>').join('')+'</div></section>';
}
function photosSection(){
  let h='<section><div class="sec-h"><h3>Fortschrittsfotos</h3><span><button class="link" data-act="pick" data-k="photo">+ Foto</button></span></div>';
  if(ui.photosOk===false)return h+'<p class="empty">Fotos sind in dieser Ansicht nicht verfügbar.</p></section>';
  if(!ui.photos.length)return h+'<p class="empty">Noch keine Fotos. Mache regelmäßig ein Foto aus demselben Winkel, dann siehst du die Veränderung.</p></section>';
  h+='<div class="photos">'+ui.photos.map(p=>'<button class="ph'+(ui.photoSel.includes(p.id)?' sel':'')+'" data-act="photo-sel" data-id="'+esc(p.id)+'" aria-pressed="'+ui.photoSel.includes(p.id)+'"><img src="'+p.url+'" alt="Foto vom '+dayLabel(p.day)+'"><span>'+shortDay(p.day)+'</span></button>').join('')+'</div>';
  if(ui.photos.length>=2&&!ui.photoSel.length)h+='<button class="btn block" data-act="photo-cmp">↔ Erstes und neuestes Foto vergleichen</button>';
  if(ui.photoSel.length)h+='<div class="row"><button class="btn primary grow" data-act="photo-view">'+(ui.photoSel.length>1?'Nebeneinander ansehen':'Ansehen')+'</button><button class="btn danger" data-act="photo-del" data-confirm="1">Löschen</button></div>';
  return h+'<p class="small muted" style="margin:0">Tippe bis zu zwei Fotos an, um sie zu vergleichen. Fotos bleiben nur auf diesem Gerät und sind nicht im Backup.</p></section>';
}
function measuresSection(){
  const ms=[...state.measures].sort((a,b)=>a.day<b.day?-1:1),key=ui.measKey;
  let h='<section><div class="sec-h"><h3>Körpermaße</h3><button class="link" data-act="meas-open">+ Messung</button></div>';
  if(!ms.length)return h+'<p class="empty">Noch keine Messung. Miss zum Beispiel Brust, Taille und Oberarm und verfolge die Veränderung in cm.</p></section>';
  const pts=ms.filter(x=>x[key]>0).map(x=>({t:parseDay(x.day).getTime(),v:x[key]})),last=ms[ms.length-1];
  h+='<div class="chips">'+MEAS.map(m=>'<button class="chip" data-act="meas-key" data-k="'+m[0]+'" aria-pressed="'+(key===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+
    '<div class="card">'+lineChart(pts,{label:'Körpermaß in cm'})+'</div>'+
    '<div class="card">'+MEAS.filter(m=>last[m[0]]>0).map(m=>{
      const pv=ms.slice(0,-1).reverse().find(x=>x[m[0]]>0),d=pv?last[m[0]]-pv[m[0]]:null;
      return'<div class="meal"><div><b>'+m[1]+'</b></div><div class="r"><b>'+fmt(last[m[0]],1)+' cm</b>'+(d!=null?'<small>'+(d>0?'+':d<0?'−':'±')+fmt(Math.abs(d),1)+' cm</small>':'')+'</div></div>';
    }).join('')+'<p class="small muted" style="margin:6px 0 0">Stand '+dayLabel(last.day)+'. Die Änderung gilt gegenüber der Messung davor.</p></div></section>';
  return h;
}
function waterSection(day){
  const ml=state.water[day]||0,g=state.goals.water||3000,n=Math.min(12,Math.ceil(g/250)),f=Math.floor(ml/250);
  return'<section><div class="sec-h"><h3>Wasser</h3><small>'+fmt(ml/1000,2)+' / '+fmt(g/1000,1)+' l</small></div><div class="card wglass">'+Array.from({length:n},(_,i)=>'<button class="wg'+(i<f?' on':'')+'" data-act="water-set" data-n="'+((i<f&&i===f-1)?i*250:(i+1)*250)+'" aria-label="'+((i+1)*250)+' ml">'+(i<f?'💧':'')+'</button>').join('')+(ml>n*250?'<small>+'+fmt((ml-n*250)/1000,2)+' l</small>':'')+'</div></section>';
}
function suppSection(day){
  const log=state.suppLog[day]||[];
  return'<section><div class="sec-h"><h3>Supplements</h3><button class="link" data-act="supps-open">Verwalten</button></div>'+
    (state.supps.length?'<div class="chips wrap">'+state.supps.map(x=>'<button class="chip supc'+(log.includes(x.id)?' on':'')+'" data-act="supp" data-id="'+esc(x.id)+'" aria-pressed="'+log.includes(x.id)+'"><span class="ck">'+(log.includes(x.id)?'✓':'')+'</span>'+esc(x.name)+(x.dose?' · '+esc(x.dose):'')+'</button>').join('')+'</div>':'<button class="chip sm" data-act="supps-open">+ Supplement anlegen</button>')+'</section>';
}
function exListHtml(q){
  q=(q||'').toLowerCase();
  const l=state.exercises.filter(e=>!q||nmHit(e.name,q)||nmHit(e.muscle,q)||(e.eq||'').toLowerCase().includes(q)).sort((a,b)=>(b.fav?1:0)-(a.fav?1:0)||tl(a.name).localeCompare(tl(b.name),LANG));
  return l.length?l.map(e=>'<div class="meal"><button class="x star'+(e.fav?' on':'')+'" data-act="fav" data-id="'+esc(e.id)+'" aria-pressed="'+!!e.fav+'" aria-label="Favorit">'+(e.fav?'★':'☆')+'</button><div class="grow"><b>'+esc(e.name)+'</b><small>'+esc(e.muscle||'Sonstige')+((e.sec&&e.sec.length)?' (+'+esc(e.sec.join(', '))+')':'')+' · '+esc(e.eq||'')+(e.uni?' · einseitig':'')+'</small></div><button class="btn sm ghost" data-act="ex-info" data-id="'+esc(e.id)+'">Anleitung</button><button class="btn sm ghost" data-act="ex-edit" data-id="'+esc(e.id)+'">Bearbeiten</button></div>').join(''):'<p class="empty">Keine Treffer.</p>';
}
function exUsed(id){return state.workouts.some(w=>w.exercises.some(e=>e.exId===id))||state.templates.some(t=>t.exercises.some(e=>e.exId===id))||state.targets.some(t=>t.exId===id)}
function foodsListHtml(q){
  q=(q||'').toLowerCase();
  const l=state.foods.filter(f=>!q||nmHit(f.name,q)).sort((a,b)=>tl(a.name).localeCompare(tl(b.name),LANG));
  return l.length?l.map(f=>'<div class="meal"><div><b>'+esc(f.name)+'</b><small>'+fmt(f.kcal)+' kcal · P '+fmt(f.p,1)+' · K '+fmt(f.c,1)+' · F '+fmt(f.f,1)+' pro 100 g</small></div><button class="x" data-act="foods-del" data-id="'+esc(f.id)+'" aria-label="Löschen">×</button></div>').join(''):'<p class="empty">Keine Treffer.</p>';
}
function calcOut(d){
  if(d.tab==='plates'){
    const target=num(d.target),bar=num(d.bar)||20;
    if(target<=bar)return'<p class="empty">Das Zielgewicht muss über dem Stangengewicht ('+fmt(bar,1)+' kg) liegen.</p>';
    let rest=(target-bar)/2;const out=[];
    [25,20,15,10,5,2.5,1.25].forEach(pl=>{const n=Math.floor(rest/pl+1e-9);if(n>0){out.push([pl,n]);rest-=n*pl}});
    return'<div class="card"><div class="label">Pro Seite auflegen</div>'+out.map(o=>'<div class="meal"><b>'+o[1]+' × '+fmt(o[0],2)+' kg</b></div>').join('')+
      '<p class="small muted" style="margin:8px 0 0">'+(rest>1e-6?'Nicht genau erreichbar. Geladen sind '+fmt(target-rest*2,2)+' kg (kleinste Scheibe 1,25 kg).':'Gesamt '+fmt(target,2)+' kg mit '+fmt(bar,1)+' kg Stange.')+'</p></div>';
  }
  const kg=num(d.kg),r=Math.round(num(d.reps));
  if(!kg||r<1)return'<p class="empty">Trag Gewicht und Wiederholungen eines harten Satzes ein.</p>';
  const orm=e1(kg,r),rows=[[100,1],[95,2],[90,4],[85,6],[80,8],[75,10],[70,12],[65,15],[60,20]];
  return'<div class="card"><div class="label">Geschätztes 1RM (Epley)</div><div class="stat" style="border:0;padding:4px 0"><b>'+fmt(orm,1)+' kg</b></div><div class="tblwrap"><table><thead><tr><th>Anteil</th><th class="n">Gewicht</th><th class="n">ca. Wdh.</th></tr></thead><tbody>'+
    rows.map(x=>'<tr><td>'+x[0]+' %</td><td class="n">'+fmt(orm*x[0]/100,1)+' kg</td><td class="n">'+x[1]+'</td></tr>').join('')+'</tbody></table></div></div>';
}

/* ---------- Prognose, Deload, Bericht, Bestwerte, Ernährung ---------- */
function slopePerDay(pts){
  const n=pts.length;if(n<3)return null;
  const t0=pts[0].t,xs=pts.map(p=>(p.t-t0)/864e5),ys=pts.map(p=>p.v);
  if(xs[n-1]-xs[0]<7)return null;
  const mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;
  let nu=0,de=0;for(let i=0;i<n;i++){nu+=(xs[i]-mx)*(ys[i]-my);de+=(xs[i]-mx)*(xs[i]-mx)}
  return de?nu/de:null;
}
function forecast(t){
  const all=sessionsFor(t.exId).map(x=>({t:x.t,v:x.e1}));
  if(!all.length)return{txt:'Noch keine Trainings zu dieser Übung, daher keine Prognose.'};
  const cur=Math.max(...all.map(x=>x.v));if(cur>=t.kg)return null;
  const recent=all.filter(x=>x.t>=Date.now()-56*864e5),sl=slopePerDay(recent.length>=3?recent:all.slice(-5));
  if(sl==null)return{txt:'Für eine Prognose braucht es mindestens drei Trainings über zwei Wochen.'};
  if(sl<=0.01)return{txt:'Noch kein Aufwärtstrend, daher keine Prognose.'};
  const days=(t.kg-cur)/sl;
  if(days>730)return{txt:'Bei diesem Tempo dauert es über zwei Jahre.'};
  const d=new Date(Date.now()+days*864e5);
  return{txt:'Prognose: etwa '+d.getDate()+'. '+MON[d.getMonth()]+' '+d.getFullYear()+' bei aktuell +'+fmt(sl*7,1)+' kg 1RM pro Woche.'};
}
function deloadCheck(){
  const now=Date.now(),r=[],avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const drop=[];
  Object.keys(exCounts()).forEach(id=>{
    const ses=sessionsFor(id),rec=ses.filter(x=>x.t>=now-14*864e5),old=ses.filter(x=>x.t<now-14*864e5&&x.t>=now-70*864e5);
    if(rec.length>=2&&old.length>=2&&avg(rec.map(x=>x.e1))<Math.max(...old.map(x=>x.e1))*0.97)drop.push(exById(id).name);
  });
  if(drop.length>=2)r.push('Bei '+drop.slice(0,3).join(', ')+' liegt dein 1RM seit zwei Wochen unter deinem Bestwert.');
  const rc=[...state.recovery].sort((a,b)=>a.day<b.day?-1:1).slice(-5);
  if(rc.length>=4){const a=avg(rc.map(readiness));if(a<55)r.push('Deine Bereitschaft lag zuletzt im Schnitt bei '+Math.round(a)+' von 100.')}
  const wc=weekCounts();let k=weekStart(today()),weeks=0;
  if((wc[k]||0)<2)k=addDays(k,-7);
  while((wc[k]||0)>=2&&weeks<52){weeks++;k=addDays(k,-7)}
  if(weeks>=6)r.push('Seit '+weeks+' Wochen trainierst du mindestens zweimal pro Woche ohne leichte Woche.');
  return{level:r.length>=2?'deload':r.length===1?'watch':'none',reasons:r};
}
function deloadCard(){
  if((SET().deloadSnooze||'')>today())return'';
  const d=deloadCheck();if(d.level==='none')return'';
  return'<div class="card deload '+d.level+'"><b>'+(d.level==='deload'?'Eine leichte Woche wäre jetzt sinnvoll':'Behalte deine Erholung im Blick')+'</b>'+d.reasons.map(x=>'<p>'+esc(x)+'</p>').join('')+
    '<p class="small muted">'+(d.level==='deload'?'Deload: eine Woche lang etwa 60 Prozent der Sätze und rund 90 Prozent der Gewichte. Danach startest du meist stärker.':'Ein Hinweis allein ist noch kein Grund zur Pause. Wenn ein zweites Zeichen dazukommt, meldet sich die App.')+'</p><button class="btn sm" data-act="deload-snooze">Eine Woche nicht erinnern</button></div>';
}
function periodBounds(p,off){
  if(p==='week'){const f=addDays(weekStart(today()),-7*off);return{from:f,to:addDays(f,6),label:'Woche ab '+shortDay(f)}}
  const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-off);const y=d.getFullYear(),m=d.getMonth();
  return{from:y+'-'+pad(m+1)+'-01',to:ymd(new Date(y,m+1,0)),label:MONF[m]+' '+y};
}
function reportData(from,to){
  const ws=state.workouts.filter(w=>w.day>=from&&w.day<=to),ms=state.meals.filter(m=>m.day>=from&&m.day<=to),rc=state.recovery.filter(r=>r.day>=from&&r.day<=to);
  const tb=pointsTable().filter(x=>x.w.day>=from&&x.w.day<=to),md=[...new Set(ms.map(m=>m.day))],avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  const kgs=allKg().filter(r=>r.day>=from&&r.day<=to);
  const prn=[];ws.forEach(w=>{const prior=state.workouts.filter(x=>x.start<w.start);prsFor(w.exercises,prior).forEach(q=>prn.push(q.name+' (≈ '+fmt(q.e,1)+' kg 1RM)'))});
  return{n:ws.length,sets:ws.reduce((a,w)=>a+wkSets(w),0),vol:ws.reduce((a,w)=>a+wkVol(w),0),min:ws.reduce((a,w)=>a+wkMin(w),0),pr:tb.reduce((a,x)=>a+x.pr,0),pts:tb.reduce((a,x)=>a+x.pts,0),prn:prn,
    mdays:md.length,kcal:md.length?ms.reduce((a,m)=>a+m.kcal,0)/md.length:0,prot:md.length?ms.reduce((a,m)=>a+m.p,0)/md.length:0,
    sleep:avg(rc.map(r=>r.sleep)),ready:avg(rc.map(readiness)),rn:rc.length,kg0:kgs.length?kgs[0].kg:0,kg1:kgs.length?kgs[kgs.length-1].kg:0,load:loadSince(from,to)};
}
function nutriLink(){
  const G=state.goals,rows=[];
  state.workouts.forEach(w=>{
    const same=state.workouts.filter(x=>x.name===w.name);if(same.length<3)return;
    const mean=same.reduce((a,x)=>a+wkVol(x),0)/same.length,m=dayMeals(addDays(w.day,-1));if(!m.length||!mean)return;
    const T=totals(m);rows.push({idx:(wkVol(w)/mean-1)*100,p:T.p,k:T.kcal});
  });
  const avg=a=>a.reduce((x,y)=>x+y.idx,0)/a.length;
  const one=(key,thr,what)=>{
    const a=rows.filter(r=>r[key]>=thr),b=rows.filter(r=>r[key]<thr);
    if(a.length<3||b.length<3)return null;
    const d=avg(a)-avg(b);
    return'Nach Tagen mit mindestens '+fmt(thr)+' '+what+' (Vortag, '+a.length+' Trainings) war dein Trainingsvolumen im Schnitt '+(d>=0?'+':'−')+fmt(Math.abs(d),1)+' % '+(d>=0?'höher':'niedriger')+' als nach Tagen darunter ('+b.length+' Trainings).';
  };
  const out=[one('p',(G.p||150)*0.9,'g Protein'),one('k',(G.kcal||2500)*0.9,'kcal')].filter(Boolean);
  return{n:rows.length,lines:out};
}
function nutriSection(){
  const x=nutriLink();
  return'<section><div class="sec-h"><h3>Essen und Training</h3></div><div class="card" style="display:flex;flex-direction:column;gap:8px">'+
    (x.lines.length?x.lines.map(t=>'<p style="margin:0;font-size:14px">'+esc(t)+'</p>').join('')+'<p class="small muted" style="margin:0">Das ist ein Zusammenhang in deinen Daten, kein Beweis. Schlaf und Tagesform spielen mit.</p>':
    '<p class="empty">Noch zu wenig Daten ('+x.n+' Trainings mit Essens-Eintrag am Vortag). Trag Mahlzeiten ein: Ab je drei Trainings mit hoher und niedriger Zufuhr vergleicht die App für dich.</p>')+'</div></section>';
}
function recordsHtml(q,sort){
  q=(q||'').toLowerCase();
  const rows=Object.keys(exCounts()).map(id=>{const ss=sessionsFor(id),b=ss.reduce((m,x)=>x.e1>m.e1?x:m,ss[0]);return{id:id,ex:exById(id),b:b,n:ss.length,top:Math.max(...ss.map(x=>x.top))}}).filter(r=>!q||nmHit(r.ex.name,q)||(r.ex.muscle||'').toLowerCase().includes(q));
  rows.sort((a,b)=>sort==='name'?tl(a.ex.name).localeCompare(tl(b.ex.name),LANG):sort==='orm'?b.b.e1-a.b.e1:(b.b.w.day<a.b.w.day?-1:b.b.w.day>a.b.w.day?1:0));
  return rows.length?rows.map(r=>'<div class="meal"><div class="grow"><b>'+esc(r.ex.name)+'</b><small>'+esc(r.ex.muscle||'')+' · '+r.n+' Trainings · '+dayLabel(r.b.w.day)+'</small></div><div class="r"><b>'+(isBW(r.id)?'+':'')+fmt(r.b.best.kg,2)+' × '+repTxt(r.b.best)+'</b><small>≈ '+fmt(r.b.e1,1)+' kg 1RM</small></div></div>').join(''):'<p class="empty">Keine Treffer.</p>';
}
function reportHtml(d){
  const B=periodBounds(d.p,d.off),P=periodBounds(d.p,d.off+1),R=reportData(B.from,B.to),Q=reportData(P.from,P.to),isW=d.p==='week';
  let h=hdr('Bericht')+'<div class="seg" role="group" aria-label="Zeitraum"><button data-act="report-p" data-v="week" aria-pressed="'+isW+'">Woche</button><button data-act="report-p" data-v="month" aria-pressed="'+!isW+'">Monat</button></div>'+
    '<div class="daynav"><button class="btn sm" data-act="report-nav" data-n="1" aria-label="Früher">‹</button><b>'+esc(B.label)+'</b><button class="btn sm" data-act="report-nav" data-n="-1" aria-label="Später"'+(d.off===0?' disabled':'')+'>›</button></div>';
  if(!R.n&&!R.mdays&&!R.rn)return h+'<p class="empty">In diesem Zeitraum gibt es keine Einträge.</p>';
  const st=(v,l)=>'<div class="stat"><b>'+v+'</b><span>'+l+'</span></div>';
  h+='<div class="stats">'+st(R.n,'Trainings')+st(R.sets,'Sätze')+st(fmt(R.vol/1000,1)+' t','Volumen')+st(fmt(R.min/60,1)+' h','Trainingszeit')+st(R.pr,'Rekorde')+st(fmt(R.pts),'Punkte')+'</div>';
  const rows=[['Trainings',R.n,Q.n,'',0,false],['Sätze',R.sets,Q.sets,'',0,false],['Volumen',R.vol/1000,Q.vol/1000,' t',1,false],['Punkte',R.pts,Q.pts,'',0,false]];
  h+='<section><h3>Gegenüber '+(isW?'der Vorwoche':'dem Vormonat')+'</h3><div class="card tblwrap"><table><thead><tr><th></th><th class="n">Jetzt</th><th class="n">Davor</th><th class="n">Änderung</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+fmt(r[1],r[4])+r[3]+'</td><td class="n">'+fmt(r[2],r[4])+r[3]+'</td><td class="n">'+delta(r[1],r[2],'',r[4],r[5])+'</td></tr>').join('')+'</tbody></table></div></section>';
  const mk=Object.keys(R.load).filter(k=>R.load[k]>0).sort((a,b)=>R.load[b]-R.load[a]),mm=Math.max(1,...mk.map(k=>R.load[k]));
  if(mk.length)h+='<section><h3>Muskeln</h3><div class="card" style="display:flex;flex-direction:column;gap:10px">'+mk.map(k=>'<div class="hbar"><span>'+esc(k)+'</span><div class="tr"><div class="fi" style="width:'+(R.load[k]/mm*100)+'%"></div></div><b>'+fmtSets(R.load[k])+'</b></div>').join('')+'</div></section>';
  if(R.prn.length)h+='<section><h3>Highlights</h3><div class="card">'+R.prn.slice(0,6).map(t=>'<div class="pr" style="padding-block:3px"><span class="pill good">Rekord</span><span>'+esc(t)+'</span></div>').join('')+'</div></section>';
  const G=state.goals;
  h+='<section><h3>Essen, Schlaf, Gewicht</h3><div class="card" style="display:flex;flex-direction:column;gap:6px">'+
    (R.mdays?'<div class="meal"><div><b>Ernährung</b><small>an '+R.mdays+' Tagen eingetragen</small></div><div class="r"><b>'+fmt(R.kcal)+' kcal</b><small>'+fmt(R.prot)+' g Protein ('+fmt(G.p)+' g Ziel)</small></div></div>':'<p class="empty">Keine Mahlzeiten eingetragen.</p>')+
    (R.rn?'<div class="meal"><div><b>Erholung</b><small>'+R.rn+' Check-ins</small></div><div class="r"><b>'+fmt(R.sleep,1)+' h Schlaf</b><small>Bereitschaft '+Math.round(R.ready)+' von 100</small></div></div>':'')+
    (R.kg0&&R.kg1?'<div class="meal"><div><b>Körpergewicht</b></div><div class="r"><b>'+fmt(R.kg1,1)+' kg</b><small>'+(R.kg1>R.kg0?'+':R.kg1<R.kg0?'−':'±')+fmt(Math.abs(R.kg1-R.kg0),1)+' kg im Zeitraum</small></div></div>':'')+'</div></section>';
  const goal=state.weeklyGoal||3,fz=[];
  if(isW)fz.push(R.n>=goal?'Wochenziel von '+goal+' Trainings geschafft.':'Wochenziel: '+R.n+' von '+goal+' Trainings.');
  else fz.push(R.n+' Trainings in diesem Monat'+(Q.n?(R.n>=Q.n?', mindestens so viele wie davor.':', weniger als davor ('+Q.n+').'):'.'));
  if(R.pr)fz.push(R.pr+(R.pr>1?' neue Bestwerte.':' neuer Bestwert.'));
  if(Q.vol&&R.vol)fz.push('Volumen '+(R.vol>=Q.vol?'+':'−')+fmt(Math.abs(R.vol-Q.vol)/Q.vol*100,0)+' % gegenüber '+(isW?'der Vorwoche':'dem Vormonat')+'.');
  if(R.mdays&&G.p&&R.prot<G.p*0.8)fz.push('Protein lag im Schnitt unter deinem Ziel.');
  if(R.rn&&R.sleep<7)fz.push('Schlaf im Schnitt unter 7 Stunden.');
  h+='<section><h3>Fazit</h3><div class="card"><p style="margin:0;font-size:14px">'+esc(fz.join(' '))+'</p></div></section>'+nutriSection()+'<button class="btn primary" data-act="close-sheet">Fertig</button>';
  return h;
}

/* ---------- Bibliothek, Standards, Jahresrückblick, Vorlagen ---------- */
const EXINFO=[
[/liegestütz/,'Hände etwas breiter als die Schultern, Körper bildet eine Linie vom Kopf bis zu den Fersen. Brust zum Boden senken, dann hochdrücken.',['Bauch und Gesäß fest anspannen','Ellbogen etwa 45 Grad vom Körper weg','Zu schwer? Hände erhöhen, zu leicht? Füße erhöhen'],['Hängendes Becken','Kopf nach vorn gestreckt','Nur halbe Bewegung']],
[/dips an der bank/,'Hände hinter dir auf der Bank, Beine ausgestreckt. Ellbogen beugen, bis die Oberarme etwa waagerecht sind, dann strecken.',['Schultern tief halten','Ellbogen zeigen nach hinten, nicht zur Seite'],['Schultern zu den Ohren ziehen','Zu tief absenken']],
[/dips/,'An den Holmen aufstützen, Oberkörper leicht nach vorn für mehr Brust, aufrecht für mehr Trizeps. Absenken, bis der Oberarm waagerecht ist.',['Schultern tief und stabil','Kontrolliert absenken, nicht fallen lassen','Mit Zusatzgewicht erst steigern, wenn 12 saubere Wiederholungen gehen'],['Schultern nach vorn rollen','Zu tiefes Absenken mit schmerzender Schulter']],
[/reverse butterfly|face pulls/,'Gewicht auf Gesichtshöhe ziehen, Ellbogen hoch und nach außen, am Ende die Schulterblätter zusammenführen. Trainiert die hintere Schulter und die Haltung.',['Leichtes Gewicht, sauber und langsam','Kurz am Ende halten'],['Mit Schwung ziehen','Mit dem Nacken statt der Schulter arbeiten']],
[/fliegende|butterfly|crossover/,'Arme leicht gebeugt in einem Bogen vor der Brust zusammenführen, als würdest du jemanden umarmen. Brust bewusst dehnen und zusammendrücken.',['Ellbogenwinkel während der Bewegung gleich halten','Schulterblätter bleiben hinten und unten','Leichter als beim Drücken wählen'],['Zu viel Gewicht, dadurch wird es ein Drücken','Zu tief dehnen und die Schulter überlasten']],
[/enges bankdrücken/,'Hände etwa schulterbreit, Ellbogen nah am Körper. Stange zur unteren Brust senken und hochdrücken. Betont den Trizeps.',['Ellbogen nah am Körper halten','Handgelenke gerade'],['Hände zu eng, das belastet die Handgelenke']],
[/bankdrücken|brustpresse|negativ|schrägbank/,'Schulterblätter zusammen und nach unten, Füße fest am Boden. Gewicht kontrolliert zur Brust senken, dann explosiv hochdrücken.',['Schulterblätter bleiben die ganze Zeit fest','Ellbogen etwa 45 bis 60 Grad vom Körper','Die Stange berührt die mittlere Brust (bei Schräg: obere Brust)','Beim Langhantel-Training einen Spotter oder die Sicherheitsablage nutzen'],['Po hebt von der Bank ab','Gewicht federt von der Brust','Ellbogen weit nach außen (belastet die Schulter)']],
[/rumänisches|einbeiniges kreuz|good morning/,'Knie leicht gebeugt, Hüfte nach hinten schieben und den Rücken lang halten. Gewicht nah am Bein absenken, bis die Rückseite der Oberschenkel stark dehnt, dann Hüfte nach vorn.',['Die Bewegung kommt aus der Hüfte, nicht aus dem Rücken','Stange oder Hanteln gleiten nah am Körper','Blick geradeaus oder leicht nach unten'],['Runder Rücken','Knie zu stark beugen (wird zur Kniebeuge)','Gewicht weit vom Körper']],
[/sumo|kreuzheben|rack pulls/,'Stange nah am Schienbein, Rücken gerade und Brust raus. Mit den Beinen aus dem Boden drücken, dann die Hüfte strecken. Oben aufrecht stehen, nicht überstrecken.',['Vor dem Zug Körperspannung aufbauen','Stange bleibt die ganze Zeit am Körper','Ablegen kontrolliert, nicht fallen lassen','Anfangs mit Gürtel und Gurten erst bei schweren Sätzen'],['Runder Rücken','Hüfte schießt zuerst hoch','Stange zu weit vorn']],
[/klimmzüge/,'Schulterbreit greifen, Schulterblätter zuerst nach unten ziehen, dann das Kinn über die Stange bringen. Kontrolliert wieder ablassen.',['Ganz hängen, ganz hochziehen','Zu schwer? Gummiband oder Negativ-Wiederholungen','Untergriff betont den Bizeps stärker'],['Schwung aus den Beinen','Nur halbe Wiederholungen','Schultern zu den Ohren']],
[/latziehen|pullover/,'Leicht nach hinten lehnen, Stange zur oberen Brust ziehen und die Ellbogen nach unten führen. Oben die Schultern nicht hochziehen.',['Denk an Ellbogen zu den Hosentaschen','Brust raus, Schulterblätter zusammen','Langsam zurück, Arme ganz strecken'],['Mit dem Oberkörper wippen','Stange hinter den Nacken','Mit den Armen statt dem Rücken ziehen']],
[/rudern/,'Rücken gerade, Oberkörper stabil. Zum Bauchnabel ziehen und die Schulterblätter am Ende zusammendrücken. Kontrolliert zurück.',['Ellbogen eng am Körper','Kurz halten in der Endposition','Gewicht so wählen, dass der Oberkörper still bleibt'],['Mit Schwung aus dem Rücken ziehen','Runder Rücken','Schultern hochziehen']],
[/hyperext/,'Hüfte auf dem Polster, Oberkörper aus der Hüfte senken und wieder bis zur geraden Linie heben. Nicht überstrecken.',['Gesäß mit anspannen','Langsam und kontrolliert'],['Zu weit nach hinten überstrecken','Mit Schwung arbeiten']],
[/shrugs/,'Schultern gerade nach oben zu den Ohren ziehen, oben kurz halten, langsam senken.',['Kein Kreisen','Kopf bleibt neutral'],['Schultern nach vorn rollen','Zu viel Gewicht mit kleinen Bewegungen']],
[/schulterdrücken|military|arnold/,'Fest stehen oder sitzen, Bauch und Gesäß anspannen. Gewicht von Schulterhöhe nach oben drücken, bis die Arme gestreckt sind.',['Unterarme bleiben senkrecht','Kopf kurz zurück, wenn die Stange vorbeikommt','Rippen unten halten, nicht ins Hohlkreuz'],['Hohlkreuz','Mit den Beinen mitdrücken (außer bei Push Press)','Ellbogen zu weit nach hinten']],
[/seitheben/,'Arme leicht gebeugt seitlich bis etwa Schulterhöhe heben, als würdest du Wasser aus Krügen gießen. Langsam senken.',['Leichtes Gewicht, saubere Bewegung','Ellbogen führen, nicht die Hände','Nicht höher als die Schulter'],['Mit Schwung aus dem Rücken','Schultern hochziehen','Zu schwer gewählt']],
[/frontheben|aufrechtes/,'Gewicht kontrolliert bis etwa Schulterhöhe heben, Oberkörper bleibt still. Langsam absenken.',['Gesäß und Bauch anspannen','Leichter wählen als beim Drücken'],['Mit Schwung arbeiten','Ins Hohlkreuz lehnen']],
[/handgelenk/,'Unterarme aufgelegt, nur die Handgelenke bewegen. Gewicht heben und langsam senken.',['Leicht und mit vielen Wiederholungen','Volle Bewegung'],['Unterarme heben von der Auflage ab']],
[/curl/,'Ellbogen am Körper fixieren, Gewicht hochbeugen und oben kurz anspannen. Langsam wieder senken, bis der Arm fast gestreckt ist.',['Ellbogen bleiben stehen','Langsames Senken (2 bis 3 Sekunden)','Handgelenke gerade'],['Mit dem Rücken schwingen','Ellbogen wandern nach vorn','Halbe Wiederholungen']],
[/kickbacks gesäß|hip thrust|glute bridge|abduktoren/,'Oberer Rücken auf der Bank, Füße fest am Boden. Hüfte hochdrücken, bis Oberschenkel und Rücken eine Linie bilden, oben das Gesäß fest anspannen.',['Kinn leicht zur Brust','Schienbeine sind oben senkrecht','Oben eine Sekunde halten'],['Hohlkreuz oben','Fersen heben ab','Hüfte nicht ganz strecken']],
[/trizeps|french|skull|überkopf|kickbacks/,'Oberarme bleiben fest, nur die Unterarme bewegen. Gewicht strecken, oben kurz anspannen, kontrolliert zurück.',['Ellbogen zeigen nach vorn oder unten','Bei Skullcrushern Gewicht hinter den Kopf, nicht auf die Stirn senken','Volle Streckung oben'],['Ellbogen driften nach außen','Schultern mit einsetzen','Zu schweres Gewicht']],
[/kniebeug|squat|hackenschmidt|goblet/,'Füße etwa schulterbreit, Fußspitzen leicht nach außen. Hüfte und Knie gleichzeitig beugen, bis die Oberschenkel mindestens waagerecht sind, Brust oben halten, dann aufstehen.',['Knie folgen den Fußspitzen','Ganzer Fuß bleibt am Boden','Atem vor dem Abwärtsgehen holen und Körperspannung aufbauen','Sicherheitsablage nutzen, wenn du allein trainierst'],['Knie fallen nach innen','Fersen heben ab','Rücken rundet sich unten','Zu wenig Tiefe']],
[/beinpresse/,'Rücken fest am Polster, Füße schulterbreit auf der Platte. Knie kontrolliert beugen und wieder strecken, ohne die Knie ganz durchzudrücken.',['Becken bleibt am Polster','Knie in Richtung der Fußspitzen'],['Becken hebt unten ab','Knie komplett durchgestreckt','Knie fallen nach innen']],
[/ausfallschritt|bulgarian|step-ups/,'Großer Schritt, hinteres Knie senkt sich Richtung Boden, vorderes Knie bleibt über dem Fuß. Mit dem vorderen Bein wieder hochdrücken.',['Oberkörper aufrecht','Schrittlänge so wählen, dass der vordere Schienbeinwinkel etwa senkrecht bleibt','Bei Wackeln: kurz an etwas festhalten'],['Vorderes Knie schiebt weit über die Zehen','Knie fällt nach innen','Zu kleine Schritte']],
[/beinstrecker/,'Knie in der Drehachse der Maschine, Beine bis fast zur Streckung heben und oben kurz anspannen. Langsam senken.',['Rücken fest am Polster','Gewicht kontrolliert absenken'],['Mit Schwung hochschleudern','Knie ganz durchdrücken']],
[/beinbeuger|nordic/,'Fersen zum Gesäß ziehen, oben kurz anspannen, langsam zurück. Hüfte bleibt am Polster.',['Langsames Senken (3 Sekunden)','Hüfte nicht anheben'],['Hüfte hebt ab','Zu viel Schwung']],
[/wadenheben|wadenpresse/,'Auf den Fußballen so hoch wie möglich, oben kurz halten, unten voll dehnen. Langsam und mit voller Bewegung.',['Pause unten und oben','Sitzend trifft den tieferen Wadenmuskel, stehend den äußeren'],['Federn ohne volle Dehnung','Zu schnelle Wiederholungen']],
[/plank|unterarmstütz/,'Auf den Unterarmen, Körper bildet eine gerade Linie. Bauch und Gesäß fest anspannen und die Position halten.',['Kopf in Verlängerung der Wirbelsäule','Gleichmäßig atmen'],['Hängendes Becken','Hohlkreuz','Gesäß zu hoch']],
[/crunch|ab wheel|russian|beinheben/,'Bauch aktiv anspannen, den unteren Rücken am Boden oder stabil halten. Langsam und kontrolliert ausführen.',['Lieber wenige saubere als viele hektische Wiederholungen','Ausatmen bei der Anstrengung'],['Mit Schwung arbeiten','Am Nacken ziehen','Hohlkreuz']],
[/farmer/,'Schwere Gewichte aufnehmen, aufrecht gehen, Schultern tief und Griff fest. Kurze, kontrollierte Schritte.',['Schulterblätter nach hinten unten','Bauch fest anspannen'],['Schultern ziehen nach vorn','Seitlich neigen']]
];
const MUSINFO={Brust:'Drücken: Schulterblätter fixieren, Ellbogen nicht ganz nach außen.',Rücken:'Ziehen: erst die Schulterblätter bewegen, dann die Arme.',Schultern:'Leichte Gewichte und saubere Technik schützen die Schulter.',Bizeps:'Ellbogen fixieren, langsam senken.',Trizeps:'Oberarm fixieren, volle Streckung.',Unterarme:'Leicht und mit vielen Wiederholungen.',Quadrizeps:'Knie folgen den Fußspitzen.',Beinbeuger:'Hüfte aktiv beugen, Rücken gerade.',Gesäß:'Oben die Hüfte ganz strecken und anspannen.',Waden:'Volle Dehnung, kurze Pause oben.',Bauch:'Kontrolle statt Schwung.'};
function exInfo(e){
  const n=e.name.toLowerCase();let r=EXINFO.find(x=>x[0].test(n));
  if(!r)return{how:'Wähle ein Gewicht, mit dem du alle Wiederholungen sauber schaffst. Bewege dich langsam, nutze den vollen Bewegungsumfang und halte den Rumpf stabil.',tips:[MUSINFO[e.muscle]||'Technik vor Gewicht.','Senken in 2 bis 3 Sekunden, Heben kontrolliert'],err:['Zu schweres Gewicht','Schwung statt Muskelkraft']};
  return{how:r[1],tips:r[2].slice(),err:r[3].slice()};
}
function infoSheet(d){
  const e=exById(d.id),I=exInfo(e),ss=e.id&&state.workouts.length?sessionsFor(e.id):[];
  const vals={};if(e.muscle)vals[e.muscle]={c:'var(--accent)',o:.95};(e.sec||[]).forEach(m=>{if(!vals[m])vals[m]={c:'var(--accent)',o:.4}});
  let h=hdr(esc(e.name))+exAnim(e,true)+'<div class="card">'+bodyFig(vals,e.name)+'<div class="grow" style="margin-top:8px"><div class="label">Hauptmuskel</div><b>'+esc(e.muscle||'–')+'</b><div class="label" style="margin-top:8px">Nebenmuskeln</div><span class="small">'+((e.sec&&e.sec.length)?esc(e.sec.join(', ')):'–')+'</span><div class="label" style="margin-top:8px">Gerät</div><span class="small">'+esc(e.eq||'–')+(e.uni?' · einseitig':'')+'</span></div></div>'+
    '<section><div class="label">So geht’s</div><div class="card"><p style="margin:0;font-size:14px">'+esc(I.how)+'</p></div></section>'+
    '<section><div class="label">Tipps</div><div class="card">'+I.tips.map(t=>'<div class="meal"><div class="grow small">• '+esc(t)+'</div></div>').join('')+'</div></section>'+
    '<section><div class="label">Typische Fehler</div><div class="card">'+I.err.map(t=>'<div class="meal"><div class="grow small">• '+esc(t)+'</div></div>').join('')+'</div></section>';
  if(ss.length){const b=ss.reduce((m,x)=>x.e1>m.e1?x:m,ss[0]);const sr=stdOf(e.id);h+='<section><div class="label">Dein Stand</div>'+(sr?'<div class="card">'+stdLine(sr)+'</div>':'')+'<div class="card"><div class="meal"><div class="grow"><b>Bestleistung</b><small>'+dayLabel(b.w.day)+' · '+ss.length+' Trainings</small></div><div class="r"><b>'+(isBW(e.id)?'+':'')+fmt(b.best.kg,2)+' × '+repTxt(b.best)+'</b><small>≈ '+fmt(b.e1,1)+' kg 1RM</small></div></div></div></section>'}
  return h+'<p class="small muted" style="margin:0">Allgemeine Hinweise, keine Trainerberatung. Bei Schmerzen abbrechen und Gewicht senken.</p>';
}
function libListHtml(q){
  q=(q||'').toLowerCase();
  const l=state.exercises.filter(e=>!q||nmHit(e.name,q)||nmHit(e.muscle,q)).sort((a,b)=>(a.muscle||'').localeCompare(b.muscle||'','de')||tl(a.name).localeCompare(tl(b.name),LANG));
  return l.length?l.map(e=>'<button class="meal" style="width:100%;text-align:left;background:none;border:0;color:inherit" data-act="ex-info" data-id="'+esc(e.id)+'"><div class="grow"><b>'+esc(e.name)+'</b><small>'+esc(e.muscle||'Sonstige')+' · '+esc(e.eq||'')+'</small></div><span aria-hidden="true">›</span></button>').join(''):'<p class="empty">Keine Treffer.</p>';
}

/* Ränge pro Übung: 1RM geteilt durch Körpergewicht (bei Körpergewichtsübungen inkl. Körpergewicht).
   Grenzen für Silber/Gold/Platin/Diamant, angelehnt an gängige Kraftstandards; [Männer, Frauen] */
const STD=[['Bankdrücken',[.75,1,1.5,2],[.5,.7,1,1.3]],['Kniebeugen',[1,1.5,2,2.5],[.8,1.2,1.6,2]],['Kreuzheben',[1.25,1.75,2.5,3],[1,1.4,2,2.5]],['Schulterdrücken',[.55,.75,1,1.25],[.35,.5,.7,.9]],
  ['Langhantelrudern',[.65,.9,1.15,1.5],[.45,.65,.85,1.1]],['Klimmzüge',[1.05,1.25,1.5,1.85],[1,1.1,1.3,1.6]],['Dips',[1.1,1.4,1.75,2.1],[1,1.2,1.5,1.8]],['Hip Thrust',[1,1.5,2.25,3],[1,1.5,2.25,3]],
  ['Frontkniebeugen',[.8,1.2,1.6,2],[.65,1,1.3,1.6]],['Rumänisches Kreuzheben',[1,1.5,2,2.5],[.8,1.2,1.6,2]],['Langhantelcurls',[.4,.55,.75,.95],[.25,.35,.5,.65]],['Beinpresse',[1.5,2.5,3.5,4.5],[1.2,2,3,4]],
  /* 2.22: weitere Übungen. Kurzhanteln: Gewicht einer Hantel; Maschinen/Kabel: echtes Gewicht (nach Übersetzung) */
  ['Bankdrücken Kurzhantel',[.3,.4,.55,.7],[.2,.28,.38,.5]],['Schrägbankdrücken Kurzhantel',[.28,.38,.5,.65],[.18,.25,.35,.45]],['Schrägbankdrücken Langhantel',[.65,.85,1.25,1.65],[.45,.6,.85,1.1]],
  ['Enges Bankdrücken',[.7,.95,1.3,1.7],[.45,.65,.9,1.15]],['Brustpresse Maschine',[.75,1.1,1.5,2],[.5,.75,1,1.35]],['Butterfly Maschine',[.5,.8,1.15,1.5],[.35,.55,.8,1.05]],
  ['Latziehen',[.75,1,1.3,1.6],[.5,.7,.9,1.15]],['Rudern am Kabel',[.75,1,1.35,1.7],[.5,.7,.95,1.2]],['Rudern Kurzhantel einarmig',[.35,.5,.7,.9],[.22,.32,.45,.6]],
  ['T-Bar-Rudern',[.6,.9,1.25,1.6],[.4,.6,.85,1.1]],['Rudern Maschine',[.7,1,1.4,1.8],[.45,.65,.95,1.25]],['Klimmzüge Untergriff',[1.1,1.3,1.55,1.9],[1,1.12,1.32,1.62]],
  ['Sumo-Kreuzheben',[1.25,1.75,2.5,3],[1,1.4,2,2.5]],['Shrugs',[.9,1.35,1.9,2.5],[.6,.9,1.3,1.7]],
  ['Schulterdrücken Kurzhantel',[.22,.32,.45,.58],[.14,.2,.3,.4]],['Military Press',[.55,.75,1,1.25],[.35,.5,.7,.9]],['Arnold Press',[.2,.3,.42,.55],[.13,.19,.28,.37]],['Seitheben',[.08,.12,.17,.23],[.05,.08,.11,.15]],
  ['Kurzhantelcurls',[.15,.22,.3,.4],[.09,.14,.2,.27]],['Hammercurls',[.16,.24,.33,.43],[.1,.15,.21,.28]],['Scott Curls',[.3,.45,.62,.8],[.2,.3,.42,.55]],['Kabelcurls',[.3,.45,.62,.8],[.18,.28,.4,.52]],
  ['Trizepsdrücken Kabel',[.4,.6,.85,1.1],[.25,.38,.55,.72]],['Trizepsdrücken Seil',[.35,.55,.8,1.05],[.22,.35,.5,.68]],['French Press',[.35,.5,.7,.9],[.2,.3,.45,.6]],
  ['Kniebeugen Multipresse',[.9,1.35,1.8,2.3],[.7,1.05,1.45,1.85]],['Hackenschmidt',[1,1.6,2.3,3],[.75,1.2,1.75,2.3]],['Beinstrecker',[.6,.9,1.25,1.65],[.45,.7,1,1.3]],
  ['Beinbeuger liegend',[.45,.65,.9,1.2],[.32,.48,.68,.9]],['Beinbeuger sitzend',[.5,.75,1,1.3],[.35,.55,.75,1]],['Hip Thrust Maschine',[1,1.5,2.25,3],[1,1.5,2.25,3]],['Wadenheben stehend',[.9,1.4,2,2.6],[.7,1.1,1.6,2.1]]];
const STDR=[['Bronze','Anfänger','#C9824A'],['Silber','Geübt','#AEB8C6'],['Gold','Fortgeschritten','#E8B931'],['Platin','Stark','#3FD0C9'],['Diamant','Elite','#7DB7FF']];
const STDL=STDR.map(r=>r[0]);
function stdRow(x){
  const ex=state.exercises.find(e=>e.name===x[0]);if(!ex)return null;const ss=sessionsFor(ex.id);if(!ss.length)return null;
  const bw=bwKg(today()),e=Math.max(...ss.map(a=>a.e1)),th=state.settings.sex==='w'?x[2]:x[1],ratio=e/bw;let lv=0;th.forEach(v=>{if(ratio>=v)lv++});
  const lo=lv?th[lv-1]:th[0]*.6,hi=lv<4?th[lv]:null;
  return{id:ex.id,name:x[0],e:e,ratio:ratio,lv:lv,pct:hi?clamp((ratio-lo)/(hi-lo)*100,0,100):100,need:hi?hi*bw-e:0,next:hi?STDL[lv+1]:null,th:th};
}
function stdRows(){return STD.map(stdRow).filter(Boolean)}
function stdOf(exId){const ex=exById(exId),x=ex&&STD.find(s=>s[0]===ex.name);return x?stdRow(x):null}
function stdBadge(r){const R=STDR[r.lv];return'<span class="stdb" style="--sc:'+R[2]+'">'+R[0]+'</span>'}
function stdLine(r){const R=STDR[r.lv];return'<div class="stdl">'+stdBadge(r)+'<div class="grow"><b>'+R[1]+'</b><small>'+(r.next?'noch '+fmt(Math.max(0,r.need),1)+' kg 1RM bis '+r.next:'höchster Rang')+' · '+fmt(r.ratio,2)+' × Körpergewicht</small><div class="track"><i style="width:'+r.pct+'%;background:'+R[2]+'"></i></div></div></div>'}
function standardsSection(){
  const rows=stdRows(),sx=state.settings.sex==='w';
  let h='<section><div class="sec-h"><h3>Ränge pro Übung</h3><small>1RM zu Körpergewicht</small></div><div class="seg" role="group" aria-label="Maßstab"><button data-act="std-sex" data-v="m" aria-pressed="'+!sx+'">Männer</button><button data-act="std-sex" data-v="w" aria-pressed="'+sx+'">Frauen</button></div>';
  if(!rows.length)return h+'<p class="empty">Sobald du Bankdrücken, Kniebeugen, Kreuzheben, Schulterdrücken, Rudern, Klimmzüge, Dips, Hip Thrust, Curls oder Beinpresse trainiert hast, siehst du hier deinen Rang.</p></section>';
  h+=scoreCard(rows);
  h+='<div class="card">'+rows.map(r=>'<div class="meal" style="flex-wrap:wrap"><div class="grow"><b>'+esc(r.name)+'</b><small>≈ '+fmt(r.e,1)+' kg 1RM · '+fmt(r.ratio,2)+' × Körpergewicht</small></div><div class="r">'+stdBadge(r)+'<small>'+(r.next?'noch '+fmt(Math.max(0,r.need),1)+' kg bis '+r.next:'höchster Rang')+'</small></div><div class="track" style="width:100%;flex-basis:100%"><i style="width:'+r.pct+'%;background:'+STDR[r.lv][2]+'"></i></div></div>').join('')+'</div>'+
    '<div class="rarleg">'+STDR.map(R=>'<span><i style="background:'+R[2]+'"></i>'+R[0]+' = '+R[1]+'</span>').join('')+'</div>'+
    '<p class="small muted" style="margin:0">Grobe Richtwerte aus bekannten Kraftstandards, gerechnet mit '+fmt(bwKg(today()),1)+' kg Körpergewicht'+(allKg().length?'':' (noch keins eingetragen)')+'. Sie sind eine Orientierung, kein Urteil.</p></section>';
  return h;
}

function yearData(y){
  const from=y+'-01-01',to=y+'-12-31',R=reportData(from,to),ws=state.workouts.filter(w=>w.day>=from&&w.day<=to);
  const cnt={};ws.forEach(w=>w.exercises.forEach(e=>{cnt[e.exId]=(cnt[e.exId]||0)+1}));
  const fav=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],mo={},wd={},wk={};
  ws.forEach(w=>{const m=w.day.slice(5,7);mo[m]=(mo[m]||0)+1;const d=parseDay(w.day).getDay();wd[d]=(wd[d]||0)+1;wk[weekStart(w.day)]=1});
  const bm=Object.keys(mo).sort((a,b)=>mo[b]-mo[a])[0],bd=Object.keys(wd).sort((a,b)=>wd[b]-wd[a])[0];
  const wks=Object.keys(wk).sort();let best=0,cur=0,prev=null;
  wks.forEach(k=>{cur=(prev&&addDays(prev,7)===k)?cur+1:1;best=Math.max(best,cur);prev=k});
  const top=ws.reduce((m,w)=>!m||wkVol(w)>wkVol(m)?w:m,null),ld=R.load||{},mus=Object.keys(ld).sort((a,b)=>ld[b]-ld[a]).slice(0,3);
  return{y:y,R:R,n:ws.length,fav:fav?exById(fav).name:'',favN:fav?cnt[fav]:0,bm:bm?['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][+bm-1]:'',bmN:bm?mo[bm]:0,bd:bd!=null?WDF[+bd]:'',bdN:bd!=null?wd[bd]:0,streak:best,top:top,mus:mus,ld:ld};
}
function yearHtml(d){
  const Y=yearData(d.y),R=Y.R,yrs=[...new Set(state.workouts.map(w=>+w.day.slice(0,4)))].sort(),cy=new Date().getFullYear();
  let h=hdr('Jahresrückblick')+'<div class="daynav"><button class="btn sm" data-act="year-nav" data-n="-1" aria-label="Voriges Jahr"'+(d.y<=(yrs[0]||cy)?' disabled':'')+'>‹</button><b>'+d.y+'</b><button class="btn sm" data-act="year-nav" data-n="1" aria-label="Nächstes Jahr"'+(d.y>=cy?' disabled':'')+'>›</button></div>';
  if(!Y.n)return h+'<p class="empty">Für '+d.y+' gibt es keine Trainings.</p>';
  const t=R.vol/1000,car=R.vol/1500;
  h+='<div class="stats"><div class="stat"><b>'+Y.n+'</b><span>Trainings</span></div><div class="stat"><b>'+fmt(R.sets)+'</b><span>Sätze</span></div><div class="stat"><b>'+fmt(t,t<100?1:0)+' t</b><span>Volumen</span></div></div>'+
    '<div class="stats"><div class="stat"><b>'+fmt(R.min/60,0)+' h</b><span>Trainingszeit</span></div><div class="stat"><b>'+R.pr+'</b><span>Rekorde</span></div><div class="stat"><b>'+fmt(R.pts)+'</b><span>Punkte</span></div></div>';
  if(car>=1)h+='<div class="card"><b>'+fmt(car,0)+' Autos</b><div class="small muted">So viel hast du insgesamt bewegt, gerechnet mit 1,5 t pro Auto.</div></div>';
  h+='<section><div class="label">Highlights</div><div class="card">'+
    (Y.fav?'<div class="meal"><div class="grow"><b>Lieblingsübung</b></div><div class="r"><b>'+esc(Y.fav)+'</b><small>'+Y.favN+' Trainings</small></div></div>':'')+
    (Y.bm?'<div class="meal"><div class="grow"><b>Stärkster Monat</b></div><div class="r"><b>'+Y.bm+'</b><small>'+Y.bmN+' Trainings</small></div></div>':'')+
    (Y.bd?'<div class="meal"><div class="grow"><b>Lieblings-Wochentag</b></div><div class="r"><b>'+Y.bd+'</b><small>'+Y.bdN+' Trainings</small></div></div>':'')+
    '<div class="meal"><div class="grow"><b>Längste Serie</b></div><div class="r"><b>'+Y.streak+' '+(Y.streak===1?'Woche':'Wochen')+'</b><small>in Folge trainiert</small></div></div>'+
    (Y.top?'<div class="meal"><div class="grow"><b>Härtestes Training</b><small>'+dayLabel(Y.top.day)+'</small></div><div class="r"><b>'+fmt(wkVol(Y.top)/1000,1)+' t</b><small>'+esc(Y.top.name||'')+'</small></div></div>':'')+
    (Y.mus.length?'<div class="meal"><div class="grow"><b>Meist trainiert</b></div><div class="r"><b>'+esc(Y.mus.join(', '))+'</b></div></div>':'')+
    (R.kg0&&R.kg1&&R.kg0!==R.kg1?'<div class="meal"><div class="grow"><b>Körpergewicht</b></div><div class="r"><b>'+fmt(R.kg0,1)+' → '+fmt(R.kg1,1)+' kg</b></div></div>':'')+'</div></section>'+
    (R.prn.length?'<section><div class="label">Rekorde des Jahres</div><div class="card">'+R.prn.slice(-8).reverse().map(x=>'<div class="meal"><div class="grow small">'+esc(x)+'</div></div>').join('')+'</div></section>':'')+
    '<div class="row"><button class="btn primary grow" data-act="wrap-open" data-y="'+d.y+'">▶ Als Story ansehen</button><button class="btn grow" data-act="year-share">Als Bild teilen</button></div>';
  return h;
}
function yearText(y){
  const Y=yearData(y),R=Y.R;
  return['Mein Trainingsjahr '+y,'Trainings: '+Y.n,'Sätze: '+fmt(R.sets),'Volumen: '+fmt(R.vol/1000,1)+' t','Trainingszeit: '+fmt(R.min/60,0)+' h','Rekorde: '+R.pr,'Punkte: '+fmt(R.pts),Y.fav?'Lieblingsübung: '+Y.fav:'',Y.bm?'Stärkster Monat: '+Y.bm:'','Längste Serie: '+Y.streak+' Wochen'].filter(Boolean).join('\n');
}

/* 2.16 Jahresrückblick als Story zum Durchtippen */
function wrapSlides(y){
  const Y=yearData(y),R=Y.R;if(!Y.n)return[];
  const ws=state.workouts.filter(w=>w.day.slice(0,4)===String(y)&&dOk(w)),n=ws.length;
  const hrs=ws.filter(w=>w.start).map(w=>new Date(w.start).getHours()),early=hrs.filter(h=>h<9).length,late=hrs.filter(h=>h>=20).length,we=ws.filter(w=>[0,6].includes(parseDay(w.day).getDay())).length;
  const top=Y.mus[0]||'',legs=['Quadrizeps','Beinbeuger','Gesäß','Waden'].reduce((a,k)=>a+(Y.ld[k]||0),0),all=Object.values(Y.ld).reduce((a,b)=>a+b,0)||1;
  let ty=['💪','Allrounder','Du trainierst alles, ohne Lieblinge. Sehr erwachsen.'];
  if(n>=150)ty=['🤖','Die Maschine',n+' Trainings. Ruhetage kennst du vom Hörensagen.'];
  else if(early>=n*0.4)ty=['🌅','Frühaufsteher','Die meisten deiner Trainings waren vor 9 Uhr fertig, während andere noch schliefen.'];
  else if(late>=n*0.4)ty=['🌙','Nachteule','Dein Gym hat abends Licht, weil du da bist.'];
  else if(we>=n*0.45)ty=['🏖️','Wochenend-Krieger','Samstag und Sonntag gehören dem Eisen.'];
  else if(legs/all>=0.35)ty=['🦵','Beintag-Held','Du hast den Beintag nicht geschwänzt. Respekt.'];
  else if(top==='Brust')ty=['🏋️','Bankdrück-Fan','Brust war dein Lieblingsmuskel. International Chest Day jeden Tag.'];
  else if(top==='Rücken')ty=['🦍','Rücken wie ein Schrank','Du hast mehr gezogen als gedrückt. Deine Haltung dankt es dir.'];
  const meals=state.meals.filter(m=>m.day.slice(0,4)===String(y)&&!m.demo),pd={};meals.forEach(m=>{pd[m.day]=(pd[m.day]||0)+(m.p||0)});const pdays=Object.keys(pd).length,pavg=pdays?Object.values(pd).reduce((a,b)=>a+b,0)/pdays:0;
  const t=R.vol/1000,cars=R.vol/1500,ele=R.vol/6000;
  const S=[];
  S.push({c:'w0',e:'✨',k:'Dein Jahr',b:String(y),s:'Tippe rechts für weiter, links für zurück.',m:'cheer'});
  S.push({c:'w1',e:'🏋️',k:'Du warst',b:String(n),u:n===1?'Mal trainieren':'Mal trainieren',s:'Das sind '+fmt(R.min/60,0)+' Stunden und '+fmt(R.sets)+' Sätze.',m:'happy'});
  S.push({c:'w2',e:'🐘',k:'Insgesamt bewegt',b:fmt(t,t<100?1:0),u:'Tonnen',s:ele>=1?'So schwer wie '+fmt(ele,0)+' '+(Math.round(ele)===1?'Elefant':'Elefanten')+(cars>=2?' oder '+fmt(cars,0)+' Autos':'')+'.':'Jedes Kilo zählt.',m:'tired'});
  if(Y.fav)S.push({c:'w3',e:'❤️',k:'Deine Lieblingsübung',b:Y.fav,small:1,s:Y.favN+' Trainings lang immer dabei.',m:'love'});
  if(R.pr)S.push({c:'w4',e:'🏆',k:'Neue Rekorde',b:String(R.pr),s:R.prn.slice(-3).reverse().join(' · '),m:'thumb'});
  if(Y.bm)S.push({c:'w5',e:'📅',k:'Dein stärkster Monat',b:Y.bm,small:1,s:Y.bmN+' Trainings'+(Y.bd?'. Lieblingstag: '+Y.bd+'.':'.'),m:'happy'});
  S.push({c:'w6',e:'🔥',k:'Längste Serie',b:String(Y.streak),u:Y.streak===1?'Woche':'Wochen am Stück',s:Y.streak>=8?'Konstanz schlägt Motivation. Du hast es bewiesen.':'Nächstes Jahr knacken wir das.',m:'cheer'});
  if(pdays>=14)S.push({c:'w7',e:'🥩',k:'Im Schnitt pro Tag',b:fmt(pavg,0),u:'g Protein',s:'An '+pdays+' Tagen eingetragen. '+(pavg>=pGoal()*0.9?'Stark.':'Da geht noch was.'),m:pavg>=pGoal()*0.9?'cheer':'happy'});
  if(R.kg0&&R.kg1&&Math.abs(R.kg1-R.kg0)>=0.5)S.push({c:'w8',e:'⚖️',k:'Körpergewicht',b:(R.kg1>R.kg0?'+':'−')+fmt(Math.abs(R.kg1-R.kg0),1),u:'kg',s:fmt(R.kg0,1)+' → '+fmt(R.kg1,1)+' kg',m:'happy'});
  S.push({c:'w9',e:ty[0],k:'Dein Trainingstyp',b:ty[1],small:1,s:ty[2],m:'cheer'});
  S.push({c:'w10',e:'🎉',k:hamName()+' sagt',b:'Weiter so in '+(y+1)+'!',small:1,s:n+' Trainings · '+fmt(t,1)+' t · '+R.pr+' Rekorde',m:'cheer',end:1});
  return S;
}
const WR={y:0,i:0,S:[],t:0};
function wrapOpen(y){
  WR.S=wrapSlides(y);if(!WR.S.length){toast('Für '+y+' gibt es keine Trainings');return}
  WR.y=y;WR.i=0;state.settings.wrapSeen=y;save();
  let o=document.getElementById('wrap');if(!o){o=document.createElement('div');o.id='wrap';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  wrapPaint();
}
function wrapPaint(){
  const o=document.getElementById('wrap');if(!o)return;const S=WR.S[WR.i],st=hamStage(xpInfo().lv);
  o.className='wr-'+S.c;
  o.innerHTML='<div class="wr-bars">'+WR.S.map((x,i)=>'<i class="'+(i<WR.i?'done':i===WR.i?'cur':'')+'"></i>').join('')+'</div><button class="wr-x" data-act="wrap-close" aria-label="Schließen">×</button>'+
    '<div class="wr-s"><div class="wr-e">'+S.e+'</div><div class="wr-k">'+esc(S.k)+'</div><div class="wr-b'+(S.small?' sm':'')+'" data-notr>'+esc(S.b)+'</div>'+(S.u?'<div class="wr-u">'+esc(S.u)+'</div>':'')+(S.s?'<p class="wr-t">'+esc(S.s)+'</p>':'')+
    '<div class="wr-h">'+hamSvg(st,S.m,'big')+'</div>'+(S.end?'<div class="wr-btns"><button class="btn primary" data-act="year-share" data-y="'+WR.y+'">Als Bild teilen</button><button class="btn" data-act="wrap-close">Fertig</button></div>':'')+'</div>'+
    '<button class="wr-prev" data-act="wrap-prev" aria-label="Zurück"></button><button class="wr-next" data-act="wrap-next" aria-label="Weiter"></button>';
  clearTimeout(WR.t);if(!S.end&&!RM())WR.t=setTimeout(()=>wrapGo(1),6500);
  if(S.m==='cheer'&&WR.i>0&&!RM()&&typeof fxRain==='function')fxRain(18,'');
}
function wrapGo(d){const n=WR.i+d;if(n<0)return;if(n>=WR.S.length){wrapClose();return}WR.i=n;buzz(6);wrapPaint()}
function wrapClose(){clearTimeout(WR.t);const o=document.getElementById('wrap');if(o)o.remove();render()}
function wrapCard(){
  const n=new Date(),m=n.getMonth(),d=n.getDate(),y=m===11&&d>=15?n.getFullYear():m===0&&d<=15?n.getFullYear()-1:0;
  if(!y||+SET().wrapSeen===y||!state.workouts.some(w=>w.day.slice(0,4)===String(y)&&dOk(w)))return'';
  return'<button class="card wrapc" data-act="wrap-open" data-y="'+y+'"><span>✨</span><div class="grow"><b>Dein Jahr '+y+' ist da</b><small>Dein Rückblick als Story, mit Trainingstyp</small></div><span class="chev">›</span></button>';
}

function tplSum(t){const n=Math.max(1,Math.round(num(t.portions))||1),s=t.items.reduce((a,m)=>({kcal:a.kcal+m.kcal,p:a.p+m.p,c:a.c+m.c,f:a.f+m.f}),{kcal:0,p:0,c:0,f:0});return{kcal:s.kcal/n,p:s.p/n,c:s.c/n,f:s.f/n}}
function fillSuggest(T,G){
  const gap=G.p-T.p;if(gap<15)return'';
  const c=state.foods.filter(f=>f.p>=18&&f.kcal<=420&&f.name!=='Whey Protein').sort((a,b)=>b.p/b.kcal-a.p/a.kcal).slice(0,3);
  const w=state.foods.find(f=>f.name==='Whey Protein');if(w)c.push(w);
  if(!c.length)return'';
  return'<section><div class="label">Dir fehlen noch '+fmt(gap,0)+' g Protein</div><div class="chips">'+c.map(f=>{const g=Math.max(20,Math.round(Math.min(gap,35)/f.p*100/5)*5);return'<button class="chip" data-act="food-fill" data-id="'+esc(f.id)+'" data-g="'+g+'">'+esc(f.name)+' '+g+' g · '+fmt(f.p*g/100,0)+' g P</button>'}).join('')+'</div></section>';
}

const REM=[['breakfast','Frühstück eintragen','08:30','Frühstück nicht vergessen einzutragen.'],['lunch','Mittagessen eintragen','12:30','Trag dein Mittagessen ein.'],['dinner','Abendessen eintragen','19:00','Trag dein Abendessen ein.'],['water','Wasser trinken','15:00','Zeit für ein Glas Wasser.'],['supp','Supplements','09:00','Supplements nehmen.'],['weigh','Wiegen (sonntags)','08:00','Wiege dich und trag das Gewicht ein.'],['checkin','Erholungs-Check-in','21:00','Kurzer Check-in für deine Erholung.']];
function bodyCsv(){
  const rows=[['Datum','Gewicht kg',...MEAS.map(m=>m[1]+' cm')]],days=new Set([...allKg().map(x=>x.day),...state.measures.map(x=>x.day)]);
  const kg={};allKg().forEach(x=>kg[x.day]=x.kg);
  [...days].sort().forEach(d=>{const m=state.measures.find(x=>x.day===d)||{};rows.push([d,kg[d]||'',...MEAS.map(x=>m[x[0]]||'')])});
  return'﻿'+rows.map(r=>r.map(csvEsc).join(';')).join('\n');
}
function bestsCsv(){
  const rows=[['Übung','Muskel','Trainings','Bestes Training','Gewicht kg','Wiederholungen','Geschätztes 1RM kg']];
  Object.keys(exCounts()).forEach(id=>{const ss=sessionsFor(id),b=ss.reduce((m,x)=>x.e1>m.e1?x:m,ss[0]);rows.push([exById(id).name,exById(id).muscle||'',ss.length,b.w.day,b.best.kg,repTxt(b.best),Math.round(b.e1*10)/10])});
  return'﻿'+rows.map(r=>r.map(csvEsc).join(';')).join('\n');
}

/* ---------- Version 1.7: Satztypen, Tausch, Pause, Equipment, Plan-Code, Körper, Cardio ---------- */
const STYPES=[['','Arbeitssatz'],['w','Aufwärmsatz'],['d','Dropsatz'],['f','Fehlversuch']];
function pausedWeek(wk){return(state.pauses||[]).some(p=>p.from<=addDays(wk,6)&&p.to>=wk)}
function pauseNow(){const t=today();return(state.pauses||[]).find(p=>p.from<=t&&p.to>=t)||null}
function pauseCard(){
  const p=pauseNow();
  if(p)return'<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>'+esc(p.kind)+'-Modus aktiv bis '+dayLabel(p.to)+'</b><span class="small muted">Deine Wochenserie bleibt geschützt. Trainingserinnerungen pausieren.</span><button class="btn sm" data-act="pause-end">Pause beenden</button></div>';
  return'<div class="row" style="justify-content:flex-end"><button class="link" data-act="pause-open">Urlaub oder krank? Pause einlegen</button></div>';
}
function musicBtn(){
  const u=state.settings.music;
  return u?'<a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener">Musik öffnen</a>':'';
}
function gearOk(e){
  const st=state.settings;
  if(!st.gearOn||!e.eq)return true;
  return(st.gear||EQS).includes(e.eq);
}
function swapHtml(d){
  const a=state.active;
  if(!a||!a.exercises[d.i])return hdr('Austauschen')+'<p class="empty">Kein aktives Training.</p>';
  const cur=exById(a.exercises[d.i].exId),inW=a.exercises.map(e=>e.exId);
  const alts=state.exercises.filter(e=>e.id!==cur.id&&!inW.includes(e.id)&&e.muscle===cur.muscle&&gearOk(e)).sort((x,y)=>((y.eq===cur.eq)-(x.eq===cur.eq))||((y.fav?1:0)-(x.fav?1:0))||tl(x.name).localeCompare(tl(y.name),LANG));
  return hdr('Ersatz für '+esc(cur.name))+'<p class="small muted" style="margin:0">Gleicher Hauptmuskel ('+esc(cur.muscle||'–')+'). Oben stehen Übungen mit dem gleichen Gerät.</p>'+
    (alts.length?'<div class="card">'+alts.slice(0,30).map(e=>'<button class="meal" style="width:100%;text-align:left;background:none;border:0;color:inherit" data-act="swap-pick" data-id="'+esc(e.id)+'"><div class="grow"><b>'+esc(e.name)+'</b><small>'+esc(e.eq||'')+(e.uni?' · einseitig':'')+'</small></div><span aria-hidden="true">›</span></button>').join('')+'</div>':'<p class="empty">Keine passende Übung gefunden. Prüfe dein Equipment in den Einstellungen.</p>');
}
/* 2.9 QR-Code-Erzeuger (Byte-Modus, Fehlerkorrektur M, sonst L; nach dem Verfahren von Nayuki) */
const QR=(()=>{
  const ECC={M:[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
    L:[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30]};
  const NB={M:[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],
    L:[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25]};
  const FB={L:1,M:0};
  const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const dataCw=(v,e)=>Math.floor(raw(v)/8)-ECC[e][v]*NB[e][v];
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const rsDiv=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
  const rsRem=(data,dv)=>{const r=dv.map(()=>0);data.forEach(b=>{const f=b^r.shift();r.push(0);dv.forEach((c,i)=>{r[i]^=mul(c,f)})});return r};
  const bit=(x,i)=>((x>>>i)&1)!==0;
  function make(text){
    const bytes=Array.from(new TextEncoder().encode(text));let v,e;
    outer:for(const ec of['M','L'])for(let ver=1;ver<=40;ver++){const cap=dataCw(ver,ec)*8,need=4+(ver<10?8:16)+bytes.length*8;if(need<=cap){v=ver;e=ec;break outer}}
    if(!v)return null;
    const bb=[];const app=(val,len)=>{for(let i=len-1;i>=0;i--)bb.push((val>>>i)&1)};
    app(4,4);app(bytes.length,v<10?8:16);bytes.forEach(b=>app(b,8));
    const cap=dataCw(v,e)*8;app(0,Math.min(4,cap-bb.length));app(0,(8-bb.length%8)%8);
    for(let p=0xEC;bb.length<cap;p^=0xEC^0x11)app(p,8);
    const data=[];for(let i=0;i<bb.length;i+=8){let x=0;for(let j=0;j<8;j++)x=(x<<1)|bb[i+j];data.push(x)}
    /* Fehlerkorrektur + Verschachtelung */
    const nb=NB[e][v],el=ECC[e][v],rc=Math.floor(raw(v)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb),dv=rsDiv(el),blocks=[];
    for(let i=0,k=0;i<nb;i++){const dat=data.slice(k,k+sl-el+(i<ns?0:1));k+=dat.length;const ecc=rsRem(dat,dv);if(i<ns)dat.push(0);blocks.push(dat.concat(ecc))}
    const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)all.push(b[i])});
    /* Raster */
    const n=v*4+17,M=[],F=[];for(let y=0;y<n;y++){M.push(new Array(n).fill(false));F.push(new Array(n).fill(false))}
    const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
    for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
    const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<n&&yy>=0&&yy<n)set(xx,yy,d!==2&&d!==4)}};
    finder(3,3);finder(n-4,3);finder(3,n-4);
    const al=[];if(v>1){const na=Math.floor(v/7)+2,st=v===32?26:Math.ceil((v*4+4)/(na*2-2))*2;al.push(6);for(let p=n-7;al.length<na;p-=st)al.splice(1,0,p)}
    al.forEach((a,i)=>al.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
    const fmt=mask=>{const d=FB[e]<<3|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=(d<<10|r)^0x5412;
      for(let i=0;i<=5;i++)set(8,i,bit(b,i));set(8,7,bit(b,6));set(8,8,bit(b,7));set(7,8,bit(b,8));for(let i=9;i<15;i++)set(14-i,8,bit(b,i));
      for(let i=0;i<8;i++)set(n-1-i,8,bit(b,i));for(let i=8;i<15;i++)set(8,n-15+i,bit(b,i));set(8,n-8,true)};
    fmt(0);
    if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=v<<12|r;for(let i=0;i<18;i++){const x=n-11+i%3,y=Math.floor(i/3);set(x,y,bit(b,i));set(y,x,bit(b,i))}}
    let i=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let vt=0;vt<n;vt++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?n-1-vt:vt;if(!F[y][x]&&i<all.length*8){M[y][x]=bit(all[i>>>3],7-(i&7));i++}}}
    const MK=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
    const apply=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MK[m](x,y))M[y][x]=!M[y][x]};
    const pen=()=>{let p=0,dark=0;for(let y=0;y<n;y++){let rx=1,ry=1;for(let x=0;x<n;x++){if(M[y][x])dark++;
        if(x>0){if(M[y][x]===M[y][x-1]){rx++;if(rx===5)p+=3;else if(rx>5)p++}else rx=1;if(M[x][y]===M[x-1][y]){ry++;if(ry===5)p+=3;else if(ry>5)p++}else ry=1}
        if(x<n-1&&y<n-1){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}}}
      return p+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10};
    let best=0,bp=1e9;for(let m=0;m<8;m++){apply(m);fmt(m);const q=pen();if(q<bp){bp=q;best=m}apply(m)}
    apply(best);fmt(best);
    return{n:n,m:M,v:v,e:e};
  }
  function svg(text,cls){const q=make(text);if(!q)return'';const n=q.n,b=4;let d='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.m[y][x])d+='M'+(x+b)+' '+(y+b)+'h1v1h-1z';
    return'<svg class="'+(cls||'qr')+'" viewBox="0 0 '+(n+2*b)+' '+(n+2*b)+'" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
  return{make:make,svg:svg};
})();
const PLAN_URL='https://toniammersee.github.io/Gym/#plan=';
/* Kurzform für den QR-Code: Name~Übung*Sätze*Wdh*Muskel|… */
function planShort(t){return String(t.name).replace(/[~|*]/g,' ').slice(0,30)+'~'+t.exercises.map(e=>{const x=exById(e.exId);return String(x.name).replace(/[~|*]/g,' ').slice(0,40)+'*'+(e.sets||3)+'*'+(e.reps||10)+'*'+Math.max(0,MUSCLES.indexOf(x.muscle)).toString(36)}).join('|')}
function planUrl(t){return PLAN_URL+encodeURIComponent(planShort(t))}
function planFromShort(c){
  let x=String(c||'').trim();const i=x.indexOf('#plan=');if(i>=0)x=x.slice(i+6);else if(x.indexOf('plan=')===0)x=x.slice(5);else return null;
  try{x=decodeURIComponent(x)}catch(e){}
  const k=x.indexOf('~');if(k<0)return null;
  const e=x.slice(k+1).split('|').filter(Boolean).slice(0,40).map(r=>{const p=r.split('*');return[p[0],MUSCLES[parseInt(p[3],36)]||'','',+p[1]||3,+p[2]||10]}).filter(r=>r[0]);
  return e.length?{n:x.slice(0,k)||'Geteilter Plan',e:e}:null;
}
/* QR einlesen: Android-Scanner, sonst Kamera im Browser */
let qrStream=null,qrTimer=null;
function qrStop(){clearInterval(qrTimer);qrTimer=null;if(qrStream){qrStream.getTracks().forEach(t=>t.stop());qrStream=null}const v=$('#qrvid');if(v)v.hidden=true}
function qrGot(txt){qrStop();const fc=frFromQr(txt);if(fc){ui.sheet={type:'friends',draft:{code:fc}};renderSheets();if(syncOn())frAct('fr-add',null);return}const rc=recFromShort(txt);if(rc){ui.sheet={type:'recimp',draft:{o:rc}};renderSheets();return}const o=planFromShort(txt)||tplFromCode(txt);if(!o){toast('Das ist kein Upcurve-Plan');return}ui.sheet={type:'tplimp',draft:{code:'',prev:o}};renderSheets()}
async function qrScan(){
  const C=CAP(),BS=C&&C.BarcodeScanner;
  if(BS){try{const r=await BS.scan();const c=r&&r.barcodes&&r.barcodes[0]&&r.barcodes[0].rawValue;if(c)qrGot(c);else toast('Kein Code erkannt')}catch(e){if(!/cancel/i.test(String(e&&e.message||e))){try{await BS.installGoogleBarcodeScannerModule()}catch(_){}toast('Der Scanner wird eingerichtet. Versuche es gleich noch einmal.')}}return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Kamera ist hier nicht verfügbar. Scanne den Code mit der Kamera-App deines Handys.');return}
  let det=null;
  try{if('BarcodeDetector' in window&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch(e){}
  if(!det){try{if(!window.BarcodeDetectionAPI)await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/barcode-detector.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
    const A=window.BarcodeDetectionAPI;A.prepareZXingModule({overrides:{locateFile:(path,prefix)=>path.endsWith('.wasm')?new URL('vendor/'+path,location.href).href:prefix+path}});det=new A.BarcodeDetector({formats:['qr_code']})}catch(e){}}
  if(!det){toast('Kamera-Scan ist hier nicht verfügbar');return}
  try{qrStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=$('#qrvid');if(!v){qrStop();return}v.srcObject=qrStream;v.hidden=false;await v.play();
    qrTimer=setInterval(async()=>{try{const r=await det.detect(v);if(r.length)qrGot(r[0].rawValue)}catch(e){}},300)}catch(e){qrStop();toast('Die Kamera ist nicht verfügbar oder nicht erlaubt')}
}
function tplCode(t){
  return'GP1.'+btoa(unescape(encodeURIComponent(JSON.stringify({n:t.name,e:t.exercises.map(e=>{const x=exById(e.exId);return[x.name,x.muscle||'',x.eq||'',e.sets||3,e.reps||10]})}))));
}
function tplFromCode(c){
  try{
    c=String(c||'').trim();if(c.indexOf('GP1.')!==0)return null;
    const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
    if(!o||!Array.isArray(o.e)||!o.e.length||o.e.length>40)return null;
    return o;
  }catch(e){return null}
}
function tplImport(o){
  const exs=[];
  o.e.forEach(r=>{
    const nm=String(r[0]||'').slice(0,60);if(!nm)return;
    let ex=state.exercises.find(x=>x.name.toLowerCase()===nm.toLowerCase());
    if(!ex){const mu=MUSCLES.includes(r[1])?r[1]:'Brust',eq=EQS.includes(r[2])?r[2]:guessEq(nm);ex={id:'x'+uid(),name:nm,muscle:mu,eq:eq,sec:guessSec(nm,mu)};if(guessUni(nm))ex.uni=true;state.exercises.push(ex)}
    exs.push({exId:ex.id,sets:clamp(Math.round(+r[3])||3,1,12),reps:clamp(Math.round(+r[4])||10,1,50)});
  });
  const base=String(o.n||'Importierter Plan').slice(0,30);let nm=base,k=2;
  while(state.templates.some(t=>t.name===nm))nm=base+' ('+(k++)+')';
  state.templates.push({id:'t'+uid(),name:nm,exercises:exs});
  return nm;
}

function lastMeas(k){const m=[...state.measures].sort((a,b)=>a.day<b.day?1:-1).find(x=>x[k]>0);return m?m[k]:0}
function bfCalc(d){
  const h=num(d.h),age=num(d.age),neck=num(d.neck)||lastMeas('neck'),kg=bwKg(today()),waist=lastMeas('waist'),hip=lastMeas('hip'),man=state.settings.sex!=='w',out=[];
  if(h>100&&age>10){const bmi=kg/((h/100)*(h/100));out.push({n:'Aus BMI und Alter',v:clamp(1.2*bmi+0.23*age-(man?10.8:0)-5.4,3,60),note:'BMI '+fmt(bmi,1)})}
  if(h>100&&neck>0&&waist>0){
    let v=null;
    if(man&&waist>neck)v=495/(1.0324-0.19077*Math.log10(waist-neck)+0.15456*Math.log10(h))-450;
    else if(!man&&hip>0&&waist+hip>neck)v=495/(1.29579-0.35004*Math.log10(waist+hip-neck)+0.221*Math.log10(h))-450;
    if(v!=null&&isFinite(v))out.push({n:'Aus Taille und Nacken (Navy-Methode)',v:clamp(v,3,60),note:'Taille '+fmt(waist,1)+' cm'+(man?'':', Hüfte '+fmt(hip,1)+' cm')});
  }
  return{kg:kg,out:out,man:man,waist:waist};
}
function bfCat(v,man){
  const t=man?[[6,'unter Wettkampfniveau'],[14,'sportlich'],[18,'fit'],[25,'durchschnittlich'],[100,'erhöht']]:[[14,'unter Wettkampfniveau'],[21,'sportlich'],[25,'fit'],[32,'durchschnittlich'],[100,'erhöht']];
  return t.find(x=>v<x[0])[1];
}
function bfHtml(d){
  let h=hdr('Körperfett schätzen')+'<p class="small muted" style="margin:0">Das ist nur eine grobe Schätzung. Für Verläufe ist wichtiger, immer gleich zu messen.</p>'+
    '<div class="g2"><label class="field"><span>Größe (cm)</span><input class="in l" inputmode="decimal" data-d="h" value="'+esc(d.h)+'"></label><label class="field"><span>Alter (Jahre)</span><input class="in l" inputmode="numeric" data-d="age" value="'+esc(d.age)+'"></label></div>'+
    '<label class="field"><span>Halsumfang (cm, für die genauere Navy-Methode)</span><input class="in l" inputmode="decimal" data-d="neck" value="'+esc(d.neck||lastMeas('neck')||'')+'"></label>'+
    '<div class="seg" role="group"><button data-act="bf-sex" data-v="m" aria-pressed="'+(state.settings.sex!=='w')+'">Mann</button><button data-act="bf-sex" data-v="w" aria-pressed="'+(state.settings.sex==='w')+'">Frau</button></div>'+
    '<p class="small muted" style="margin:0">Taille'+(state.settings.sex==='w'?', Hüfte':'')+' und Hals nehme ich aus deinen Körpermaßen. Miss morgens, im Stehen, Taille auf Höhe des Bauchnabels.</p><button class="btn primary" data-act="bf-calc">Berechnen</button>';
  if(d.run){
    const R=bfCalc(d);
    if(!R.out.length)return h+'<p class="empty">Trag mindestens Größe und Alter ein. Für die Navy-Methode brauchst du außerdem Nacken und Taille.</p>';
    const avg=R.out.reduce((a,x)=>a+x.v,0)/R.out.length;
    h+='<div class="card">'+R.out.map(x=>'<div class="meal"><div class="grow"><b>'+x.n+'</b><small>'+x.note+'</small></div><div class="r"><b>'+fmt(x.v,1)+' %</b><small>'+bfCat(x.v,R.man)+'</small></div></div>').join('')+'</div>'+
      '<div class="stats"><div class="stat"><b>'+fmt(avg,1)+' %</b><span>Schätzung</span></div><div class="stat"><b>'+fmt(R.kg*avg/100,1)+'</b><span>kg Fett</span></div><div class="stat"><b>'+fmt(R.kg*(1-avg/100),1)+'</b><span>kg fettfrei</span></div></div>'+
      '<button class="btn" data-act="bf-save">Als Stand speichern</button>';
  }
  return h;
}
function bfLog(){const s=state.settings;if(!s.bfLog){s.bfLog=s.bfLast?[{d:s.bfLast.d,v:s.bfLast.v}]:[]}return s.bfLog}
function bfPush(v){const L=bfLog(),t=today(),o=L.find(x=>x.d===t);if(o)o.v=v;else L.push({d:t,v:v});L.sort((a,b)=>a.d<b.d?-1:1);if(L.length>200)L.splice(0,L.length-200);state.settings.bfLast={d:t,v:v}}
function bfScale(v,man){
  const t=man?[[2,'Wettkampf'],[6,'sehr sportlich'],[14,'sportlich'],[18,'fit'],[25,'normal'],[40,'erhöht']]:[[10,'Wettkampf'],[14,'sehr sportlich'],[21,'sportlich'],[25,'fit'],[32,'normal'],[45,'erhöht']];
  const lo=t[0][0],hi=t[t.length-1][0],P=x=>clamp((x-lo)/(hi-lo)*100,0,100),cols=['#7c9cff','#52d1a8','#7bd389','#c4d66b','#f2b45a','#ef6b6b'];
  return'<div class="bfs">'+t.slice(1).map((x,i)=>'<i style="left:'+P(t[i][0])+'%;width:'+(P(x[0])-P(t[i][0]))+'%;background:'+cols[i+1]+'"></i>').join('')+'<b style="left:'+P(v)+'%"></b></div><div class="bfl"><span>'+lo+' %</span><span>'+hi+' %</span></div>';
}
function bfAuto(){
  const s=state.settings,h=num(s.height),neck=lastMeas('neck'),waist=lastMeas('waist'),hip=lastMeas('hip'),man=s.sex!=='w';
  if(!(h>100&&neck>0&&waist>neck))return null;
  let v=man?495/(1.0324-0.19077*Math.log10(waist-neck)+0.15456*Math.log10(h))-450:(hip>0?495/(1.29579-0.35004*Math.log10(waist+hip-neck)+0.221*Math.log10(h))-450:null);
  return v!=null&&isFinite(v)?r1(clamp(v,3,60)):null;
}
function bfSection(){
  const L=bfLog(),b=L[L.length-1],man=state.settings.sex!=='w';
  let h='<section><div class="sec-h"><h3>Körperfett</h3><button class="link" data-act="bf-open">'+(b?'Neu schätzen':'Schätzen')+'</button></div>';
  if(!b)return h+'<p class="empty">Trag Größe, Hals und Taille ein, dann schätze ich deinen Körperfettanteil (Navy-Methode). Bei jeder neuen Messung rechne ich automatisch mit.</p></section>';
  const pv=L.length>1?L[L.length-2]:null,dl=pv?b.v-pv.v:null,kg=bwKg(today());
  h+='<div class="card col"><div class="bfh"><div><b>'+fmt(b.v,1)+' %</b><small>'+bfCat(b.v,man)+' · '+dayLabel(b.d)+'</small></div>'+(dl!=null?'<span class="bfd '+(dl<=0?'good':'bad')+'">'+(dl>0?'+':dl<0?'−':'±')+fmt(Math.abs(dl),1)+' %</span>':'')+'</div>'+bfScale(b.v,man);
  if(kg>0)h+='<div class="stats"><div class="stat"><b>'+fmt(kg*b.v/100,1)+'</b><span>kg Fett</span></div><div class="stat"><b>'+fmt(kg*(1-b.v/100),1)+'</b><span>kg fettfrei</span></div></div>';
  if(L.length>1)h+=lineChart(L.map(x=>({t:parseDay(x.d).getTime(),v:x.v})),{label:'Körperfett in %'});
  return h+'<p class="small muted" style="margin:0">Grobe Schätzung. Wichtiger als der genaue Wert ist der Verlauf, also immer gleich messen.</p></div></section>';
}

const CARDIO=['Laufen','Radfahren','Schwimmen','Rudern','Gehen/Wandern','Crosstrainer','HIIT','Sonstiges'];
function activitySection(){
  const cs=state.cardio||[],ss=state.steps||{},g=state.settings.stepGoal||8000,t=today();
  let h='<section><div class="sec-h"><h3>Cardio und Schritte</h3><span><button class="link" data-act="cardio-open">+ Cardio</button> <button class="link" data-act="steps-open">+ Schritte</button></span></div>';
  if(!cs.length&&!Object.keys(ss).length)return h+'<p class="empty">Trag Läufe, Radfahrten oder deine Schritte ein. '+(GN()?'Die Schritte kommen automatisch, wenn du in den Einstellungen unter Konto Health Connect einschaltest.':'Die Schritte trägst du von Hand ein.')+'</p></section>';
  if(cs.length){
    const wk=[];for(let i=7;i>=0;i--){const w=addDays(weekStart(t),-7*i),d=parseDay(w);wk.push({label:d.getDate()+'.'+(d.getMonth()+1)+'.',v:cs.filter(c=>weekStart(c.day)===w).reduce((a,c)=>a+c.min,0),dim:i===0})}
    h+='<div class="card"><div class="label" style="margin-bottom:6px">Cardio pro Woche (Minuten)</div>'+barChart(wk,{fmtV:v=>fmt(v,0),h:130,label:'Cardio Minuten pro Woche'})+'</div>'+
      '<div class="card">'+[...cs].sort((a,b)=>a.day<b.day?1:-1).slice(0,4).map(c=>'<div class="meal"><div class="grow"><b>'+esc(c.type)+'</b><small>'+dayLabel(c.day)+(c.km>0?' · '+fmt(c.km,1)+' km':'')+'</small></div><div class="r"><b>'+fmt(c.min)+' min</b></div><button class="x" data-act="cardio-del" data-id="'+esc(c.id)+'" aria-label="Löschen">×</button></div>').join('')+'</div>';
  }
  if(Object.keys(ss).length){
    const dd=[];for(let i=6;i>=0;i--){const d=addDays(t,-i);dd.push({label:WD[parseDay(d).getDay()],v:ss[d]||0,dim:i===0})}
    h+='<div class="card"><div class="label" style="margin-bottom:6px">Schritte, letzte 7 Tage (gestrichelt: Ziel)</div>'+barChart(dd,{goal:g,fmtV:v=>fmt(v,0),h:130,label:'Schritte pro Tag'})+'</div>';
  }
  return h+'</section>';
}
function scoreCard(rows){
  const pos=rows.reduce((a,r)=>a+r.lv+(r.lv<4?r.pct/100:1),0)/rows.length,score=Math.round(pos/5*100);
  const g=n=>{const r=rows.find(x=>x.name===n);return r?r.e:0},tot=(g('Bankdrücken')&&g('Kniebeugen')&&g('Kreuzheben'))?g('Bankdrücken')+g('Kniebeugen')+g('Kreuzheben'):0;
  return'<div class="stats"><div class="stat"><b>'+score+'</b><span>Kraft-Score von 100</span></div>'+(tot?'<div class="stat"><b>'+fmt(tot,0)+'</b><span>kg Total (BD+KB+KH)</span></div><div class="stat"><b>'+fmt(tot/bwKg(today()),2)+'</b><span>Total pro kg Körpergewicht</span></div>':'<div class="stat"><b>'+rows.length+'</b><span>Übungen gewertet</span></div>')+'</div>';
}

