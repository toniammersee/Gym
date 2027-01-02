/* Upcurve: Rendern, Training-Logik, Export, Ereignisse, Widget, Health Connect, Sprache, Start.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Rendern ---------- */
/* Weiche Übergänge: Balken und Ringe gleiten auf den neuen Wert, neue Einträge blenden ein */
const BARSEL='.track>i,.tr>.fi,.fi[data-tw],.xpbar i',RINGSEL='.ring .fg,.dring .fg,.lring .fg';
function snapMotion(M){
  return{bars:[...M.querySelectorAll(BARSEL)].map(e=>e.style.width),rings:[...M.querySelectorAll(RINGSEL)].map(e=>e.getAttribute('stroke-dasharray')),ids:new Set([...M.querySelectorAll('[data-mid]')].map(e=>e.dataset.mid))};
}
function tweenMotion(M,o){
  const bars=[...M.querySelectorAll(BARSEL)],rings=[...M.querySelectorAll(RINGSEL)],todo=[];
  if(bars.length===o.bars.length)bars.forEach((e,i)=>{const nw=e.style.width;if(o.bars[i]&&nw&&o.bars[i]!==nw){e.style.transition='none';e.style.width=o.bars[i];todo.push(()=>{e.style.transition='';e.classList.add('tw');e.style.width=nw})}});
  if(rings.length===o.rings.length)rings.forEach((e,i)=>{const nv=e.getAttribute('stroke-dasharray');if(o.rings[i]&&nv&&o.rings[i]!==nv){e.style.transition='none';e.setAttribute('stroke-dasharray',o.rings[i]);todo.push(()=>{e.style.transition='';e.classList.add('tw');e.setAttribute('stroke-dasharray',nv)})}});
  if(o.ids.size)M.querySelectorAll('[data-mid]').forEach(e=>{if(!o.ids.has(e.dataset.mid))e.classList.add('new')});
  if(todo.length){void M.offsetWidth;requestAnimationFrame(()=>todo.forEach(f=>f()))}
}
function render(){
  if(!state){return}
  const y=window.scrollY;
  $('#main').className='';
  document.body.classList.toggle('has-dock',!!(state.active&&ui.tab==='train'));
  const views={home:vHome,train:vTrain,profile:vProfile,recovery:vRecovery,food:vFood};
  const vk=[ui.tab,ui.trainTab,ui.foodTab,ui.progTab,ui.logView,ui.foodDay,ui.lcMonth,ui.calMonth].join('|'),same=vk===render.vk,sameTab=ui.tab===render.tab;
  const M=$('#main'),old=same&&!RM()?snapMotion(M):null;
  M.innerHTML=views[ui.tab]();
  if(old)tweenMotion(M,old);
  else if(sameTab&&render.vk&&!RM()){void M.offsetWidth;M.classList.add('swap')}
  render.vk=vk;render.tab=ui.tab;
  lvTopPaint();setTimeout(hamTrPaint,0);if(ui.spind)spindPaint();
  {const hg=document.getElementById('hmgrid');if(hg)hg.parentElement.scrollLeft=1e5}
  if(ui.sheet&&ui.sheet.type==='exmenu')renderSheets();
  $('#nav').innerHTML=TABS.map(t=>'<a href="#'+t[0]+'"'+(ui.tab===t[0]?' aria-current="page"':'')+'>'+ico(t[0])+'<span>'+t[1]+'</span></a>').join('');
  const demo=state.workouts.some(w=>w.demo)||state.meals.some(m=>m.demo)||state.recovery.some(r=>r.demo)||state.measures.some(m=>m.demo);
  $('#banner').innerHTML=demo?'<div class="banner"><span>Beispieldaten aktiv. Sie zeigen dir, wie die Auswertungen aussehen.</span><button class="btn sm" data-act="demo-remove" data-confirm="1">Entfernen</button></div>':'';
  renderSheets();
  if(window.scrollY!==y)window.scrollTo(0,y);
}
let shKey={a:'',b:''};
function sheetSet(box,html,had){
  if(!html&&had&&!RM()){
    if(box.classList.contains('closing'))return;
    box.classList.add('closing');clearTimeout(box._t);
    box._t=setTimeout(()=>{box.classList.remove('closing');if(!box.querySelector('.sheet')||box.dataset.empty!=='0')box.innerHTML=''},230);
    box.dataset.empty='1';return;
  }
  clearTimeout(box._t);box.classList.remove('closing');box.dataset.empty=html?'0':'1';box.innerHTML=html;
}
/* Zurück: Unterseite -> Einstellungen -> zu; Sheets aus den Einstellungen kehren dorthin zurück.
   Jedes offene Sheet hat einen eigenen Verlaufseintrag, damit die Zurück-Geste (Android, Browser) nur eine Ebene schließt. */
const SH={hist:false,ignore:0};
function sheetBack(){
  if(ui.picker){ui.picker=null;return true}
  const s=ui.sheet;if(!s)return false;
  if(s.type==='settings'&&ui.setPage){ui.setPage='';return true}
  stopScan();ui.importData=null;
  if(s.back!=null){ui.setPage=s.back;ui.sheet={type:'settings'};return true}
  ui.sheet=null;return true;
}
window.addEventListener('popstate',e=>{
  if(SH.ignore){SH.ignore--;return}
  if(ui.spind&&!ui.sheet&&!ui.picker){ui.spind=false;ui.cosPrev=null;spindPaint();return}
  if(e.state&&e.state.dead){history.back();return}
  SH.hist=false;
  if(sheetBack())renderSheets();
});
function renderSheets(){
  if(qrStream&&!(ui.sheet&&ui.sheet.type==='tplimp'))qrStop();
  setTimeout(()=>{hamPeekPaint();hamTrPaint()},0);
  const prev=renderSheets.cur;
  if(ui.sheet&&prev&&prev!==ui.sheet&&prev.type==='settings'&&ui.sheet.type!=='settings'&&ui.sheet.back==null)ui.sheet.back=ui.setPage||'';
  renderSheets.cur=ui.sheet;
  const open=!!(ui.sheet||ui.picker);
  if(open&&!SH.hist){SH.hist=true;try{history.pushState({sh:1},'')}catch(e){}}
  else if(!open&&SH.hist){SH.hist=false;if(history.state&&history.state.sh){
    /* Eintrag als erledigt markieren; nur zurückgehen, wenn nicht gleichzeitig der Tab gewechselt wurde */
    try{history.replaceState({dead:1},'')}catch(e){}
    setTimeout(()=>{if(history.state&&history.state.dead){SH.ignore++;history.back()}},0)}}
  const k1=ui.sheet?ui.sheet.type+':'+((ui.sheet.draft&&ui.sheet.draft.id)||''):'',k2=ui.picker?String(ui.picker.target):'';
  const o1=document.querySelector('#sheet .sheet'),o2=document.querySelector('#picker .sheet');
  const s1=o1?o1.scrollTop:0,s2=o2?o2.scrollTop:0;
  sheetSet($('#sheet'),sheetHtml(),o1);sheetSet($('#picker'),pickerHtml(),o2);
  const n1=document.querySelector('#sheet .sheet'),n2=document.querySelector('#picker .sheet');
  if(n1&&k1){if(k1===shKey.a)n1.scrollTop=s1;else{n1.classList.add('anim');const sc=document.querySelector('#sheet .scrim');if(sc)sc.classList.add('anim')}}
  if(n2&&k2){if(k2===shKey.b)n2.scrollTop=s2;else{n2.classList.add('anim');const sc=document.querySelector('#picker .scrim');if(sc)sc.classList.add('anim')}}
  shKey={a:k1,b:k2};
  if(ui.sheet&&ui.sheet.type==='avcrop')cropBind();
  const lock=!!(ui.sheet||ui.picker);
  if(lock!==renderSheets.lock){renderSheets.lock=lock;const y=window.scrollY;document.documentElement.style.overflow=lock?'hidden':'';window.scrollTo(0,y)}
}
function toast(m,undo){
  const t=$('#toast');t.textContent=m;
  if(undo){const b=document.createElement('button');b.className='tbtn';b.dataset.act='undo';b.textContent='Rückgängig';t.appendChild(b)}
  t.hidden=false;t.classList.remove('out','in');void t.offsetWidth;t.classList.add('in');clearTimeout(toast.t);clearTimeout(toast.h);
  toast.t=setTimeout(()=>{t.classList.remove('in');t.classList.add('out');toast.h=setTimeout(()=>{t.hidden=true;t.classList.remove('out')},RM()?0:200);if(undo)ui.undo=null},undo?7000:3000);
}

/* ---------- Training-Logik ---------- */
async function wake(on){
  try{
    if(on){if(!wake.l&&navigator.wakeLock){wake.l=await navigator.wakeLock.request('screen');wake.l.addEventListener('release',()=>{wake.l=null})}}
    else if(wake.l){await wake.l.release();wake.l=null}
  }catch(e){}
}
/* 2.9 Wiedereinstieg nach Krankheit: die ersten 2 Trainings innerhalb von 10 Tagen nach einer Krank-Pause mit ca. 70 % */
function sickBack(){
  const t=today(),p=(state.pauses||[]).filter(x=>x.kind==='Krank'&&x.to<t&&addDays(x.to,10)>=t).sort((a,b)=>a.to<b.to?1:-1)[0];
  if(!p)return null;
  const n=state.workouts.filter(w=>w.day>p.to).length;
  return n<2?p:null;
}
function kgBack(kg,exId){const v=num(kg);if(!(v>0))return kg;const ex=exById(exId)||{},st=+ex.mstep||(v<20?1:2.5);return Math.max(st,Math.round(v*0.7/st)*st)}
function startWorkout(tpl){ui.exPin=null;
  const exs=tpl?tpl.exercises.map(te=>{
    const prev=lastSets(te.exId);
    const sets=[];for(let i=0;i<te.sets;i++){const p=prev?(prev[i]||prev[prev.length-1]):null;sets.push({kg:p?p.kg:'',reps:p?(p.l!=null?p.l:p.reps):te.reps,repsR:p?(p.r!=null?p.r:p.reps):te.reps,done:false})}
    return{exId:te.exId,sets:sets,rest:state.exRest[te.exId]||state.rest,tr:te.reps};
  }):[];
  const cb=sickBack();if(cb)exs.forEach(e=>e.sets.forEach(x=>{x.kg=kgBack(x.kg,e.exId)}));
  state.active={id:uid(),name:tpl?tpl.name:'Freies Training',templateId:tpl?tpl.id:null,start:Date.now(),exercises:exs};if(cb)state.active.comeback=1;
  save();wake(true);render();window.scrollTo(0,0);
  if(cb&&exs.length)setTimeout(()=>{toast('Wiedereinstieg nach Krankheit: Gewichte auf ca. 70 %');hamTrSay('Langsam wieder rein. Heute zählt nur, dass du da bist. 💚','hop')},400);
  else if(exs.length&&tpl&&tpl.name!=='Comeback-Mini')setTimeout(()=>{const n=hamNext(0);if(n)hamTrSay(exById(exs[0].exId).name+': '+n,'hop',6000)},700);
  if(!exs.length)openPicker('active');
}
function newSetFor(exId){const p=lastSets(exId);const l=p&&p[p.length-1];return{kg:l?l.kg:'',reps:l?(l.l!=null?l.l:l.reps):'',repsR:l?(l.r!=null?l.r:l.reps):'',done:false}}
function prsFor(done,prior){
  const out=[],day=today();
  done.forEach(e=>{
    let best=0,had=false;
    prior.forEach(w=>{const x=w.exercises.find(y=>y.exId===e.exId);if(x){had=true;effSets(e.exId,x.sets,w.day).forEach(s=>{best=Math.max(best,e1(s.kg,s.reps))})}});
    const raw=bestRaw(e.exId,e.sets,day);if(!raw)return;
    const v=e1(effKg(e.exId,raw.kg,day),raw.reps);
    if(had&&v>best+0.01)out.push({name:exById(e.exId).name,kg:raw.kg,reps:raw.reps,e:v,bw:isBW(e.exId)});
  });
  return out;
}
function finishWorkout(){
  const a=state.active;
  const done=a.exercises.map(e=>{const uni=!!exById(e.exId).uni;const o={exId:e.exId,sets:e.sets.filter(s=>s.done&&num(s.reps)>0).map(s=>{const l=Math.round(num(s.reps));if(uni){const r=Math.round(num(s.repsR))||l;return Object.assign({kg:num(s.kg),reps:Math.min(l,r),l:l,r:r},s.t?{t:s.t}:{})}return Object.assign({kg:num(s.kg),reps:l},s.t?{t:s.t}:{})})};if(e.ss)o.ss=e.ss;if(e.note&&e.note.trim())o.note=e.note.trim();return o}).filter(e=>e.sets.length);
  if(!done.length){state.active=null;save();wake(false);hideRest();render();toast('Keine Sätze abgehakt, nichts gespeichert');return}
  const prs=prsFor(done,state.workouts),skip=a.exercises.reduce((n,e)=>n+e.sets.filter(s=>!s.done&&s.t!=='w').length,0);
  const w={id:uid(),day:ymd(a.start),start:a.start,end:Date.now(),name:(a.name||'Training').trim()||'Training',templateId:a.templateId,exercises:done};
  if(a.note&&a.note.trim())w.note=a.note.trim();
  const x0=xpInfo(),lv0=x0.lv,q0=dayQuests(today()).filter(q=>q.done).map(q=>q.id);
  state.workouts.push(w);state.workouts.sort((x,y)=>x.start-y.start);
  state.active=null;save();wake(false);hideRest();
  XPC=null;DXC=null;const qd=dayQuests(today()).filter(q=>q.done&&!q0.includes(q.id));
  ui.sheet={type:'summary',w:w,prs:prs,skip:skip,late:lateEnd(a,w.end),fresh:true,lv0:lv0,pct0:x0.pct,qd:qd};render();animSummary();sfx('done');if(prs.length)setTimeout(()=>prParty(prs),700);
  hcSync({force:true});wsumStart(w);
  celebrateSoon(1500);if(typeof partnerFinish==='function')partnerFinish(w);
}
/* Pausen-Timer */
function startRest(ex){
  const sec=(ex&&(ex.rest||state.exRest[ex.exId]))||state.rest;
  ui.rest={end:Date.now()+sec*1000,total:sec,exId:ex?ex.exId:null,done:false,cancelled:false};
  const b=$('#restbar');b.hidden=false;b.classList.remove('done');$('#restL').textContent='Pause';$('#restSkip').textContent='Skip';
  tick();restNotify(ui.rest.end);setTimeout(hamTrPaint,30);
}
function hideRest(){ui.rest=null;$('#restbar').hidden=true;restNotify(null);setTimeout(hamTrPaint,30)}
function tick(){
  if(state&&state.active){const el=$('#elapsed');if(el)el.textContent=mmss((Date.now()-state.active.start)/1000)}
  const r=ui.rest;if(!r)return;
  const left=(r.end-Date.now())/1000;
  if(!r.done){
    if(left>0&&left<=1.2&&!r.cancelled&&document.visibilityState==='visible'){r.cancelled=true;restNotify(null)}
    if(left<=0){
      if(left<-12){hideRest();return}
      r.done=true;r.hideAt=Date.now()+9000;restDone();hamTrSay('Auf geht’s, nächster Satz! 💪','hop');
      const b=$('#restbar');b.classList.add('done');$('#restL').textContent='Pause vorbei, weiter geht’s';$('#restSkip').textContent='OK';$('#restT').textContent='0:00';$('#restP').style.width='0%';
      return;
    }
    if(left<=10&&!r.hamA&&r.total>=20){r.hamA=1;const nx=hamNextRest(r);hamTrSay('Noch 10 Sekunden! '+(nx||'Bereit machen!'),'antsy',8000)}
    $('#restT').textContent=mmss(left);$('#restP').style.width=(left/r.total*100)+'%';
  }else if(Date.now()>r.hideAt)hideRest();
}
setInterval(tick,500);
document.addEventListener('pointerdown',unlockAudio,{passive:true});

/* ---------- Picker / Sheets öffnen ---------- */
function openPicker(target){ui.picker={target:target,q:''};renderSheets();setTimeout(()=>{const q=$('#pq');if(q)q.focus()},50)}
function addExercise(exId){
  const p=ui.picker;ui.picker=null;
  if(p.target==='active'){state.active.exercises.push({exId:exId,sets:[newSetFor(exId),newSetFor(exId),newSetFor(exId)],rest:state.exRest[exId]||state.rest});save();render()}
  else if(p.target==='tpl'&&ui.sheet&&ui.sheet.type==='tpl'){ui.sheet.draft.exercises.push({exId:exId,sets:3,reps:10});renderSheets()}
}
function openTpl(id){
  const t=id&&state.templates.find(x=>x.id===id);
  ui.sheet={type:'tpl',draft:t?JSON.parse(JSON.stringify(t)):{id:null,name:'',exercises:[]}};renderSheets();
}
function openMeal(pre){
  ui.sheet={type:'meal',draft:Object.assign({v:'browse',q:'',name:'',type:guessType(),p:'',c:'',f:'',kcal:''},pre||{})};renderSheets();
}

/* ---------- Rechner, Scan, Export, Erinnerungen ---------- */
const r1=v=>Math.round(v*10)/10;
const CAP=()=>window.Capacitor&&window.Capacitor.Plugins;
const LN=()=>{const c=CAP();return c&&c.LocalNotifications||(c?null:WPN())};
async function scheduleReminders(){
  const L=LN();if(!L)return false;
  try{
    await L.cancel({notifications:[0,1,2,3,4,5,6,10,11,12,13,14,15,16,17,18,19].map(i=>({id:100+i}))});
    const r=state.remind,ex=r.extra||{},list=[];
    const exOn=REM.filter(q=>(ex[q[0]]||{}).on);
    if(!r.on&&!exOn.length)return true;
    const perm=await L.requestPermissions();
    if(!perm||perm.display!=='granted'){toast('Benachrichtigungen sind nicht erlaubt');return false}
    exOn.forEach((q,i)=>{const t=(ex[q[0]].t||q[2]).split(':'),sch={hour:+t[0]||0,minute:+t[1]||0};if(q[0]==='weigh')sch.weekday=1;list.push({id:110+REM.indexOf(q),title:'Upcurve',body:tl(q[3]),schedule:{on:sch}})});
    if(r.on&&!pauseNow())[0,1,2,3,4,5,6].forEach(dow=>{
      const t=state.templates.find(x=>x.id===state.plan[dow]);if(!t)return;
      list.push({id:100+dow,title:'Upcurve',body:LANG==='en'?'Today: '+tl(t.name)+'.':'Heute steht '+t.name+' an.',schedule:{on:{weekday:dow+1,hour:r.hour,minute:r.minute}}});
    });
    if(list.length)await L.schedule({notifications:list});
    return true;
  }catch(e){toast('Erinnerungen konnten nicht gesetzt werden');return false}
}
let scanStream=null,scanTimer=null;
function stopScan(){clearInterval(scanTimer);scanTimer=null;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null}}
function scanMsg(t){const m=$('#scanmsg');if(m)m.textContent=t}
async function lookupBarcode(code){
  scanMsg('Suche nach '+code+' …');
  try{
    const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=product_name,product_name_de,brands,nutriments,serving_quantity');
    const j=await r.json();
    if(j.status!==1||!j.product){scanMsg('Zu '+code+' gibt es keinen Eintrag. Probier die Online-Suche mit dem Produktnamen oder trag die Werte von Hand ein.');return}
    const n=j.product.nutriments||{};
    const kcal=n['energy-kcal_100g']!=null?n['energy-kcal_100g']:(n['energy_100g']?n['energy_100g']/4.184:0);
    const nm=(j.product.product_name_de||j.product.product_name||'Produkt '+code)+(j.product.brands?' ('+String(j.product.brands).split(',')[0].trim()+')':'');
    const B={kcal:Math.round(kcal),p:r1(n.proteins_100g||0),c:r1(n.carbohydrates_100g||0),f:r1(n.fat_100g||0),fi:r1(n.fiber_100g||0),su:r1(n.sugars_100g||0),sa:r1(n.salt_100g||0)};
    if(tplTakeFood(B,nm)){}
    else if(ui.sheet&&ui.sheet.type==='meal'){const sq=+j.product.serving_quantity;fdSel(ui.sheet.draft,{ico:'🏷️',name:nm,base:B,pg:sq>0&&sq<2000?sq:100,pl:sq>0&&sq<2000?'1 Portion':'100 g',src:'Barcode',save:true})}
    stopScan();ui.picker=null;renderSheets();toast('Gefunden: '+nm);
  }catch(e){scanMsg('Keine Verbindung zu Open Food Facts. Das klappt nur in der installierten App mit Internet.')}
}
/* Barcode im Browser: eingebauter BarcodeDetector (Chrome) oder mitgelieferter Scanner (z. B. iPhone) */
let WEBDET=null;
async function webDetector(){
  if(WEBDET)return WEBDET;
  const F=['ean_13','ean_8','upc_a','upc_e'];
  try{if('BarcodeDetector' in window){const ok=await BarcodeDetector.getSupportedFormats();if(ok.includes('ean_13'))return WEBDET=new BarcodeDetector({formats:F})}}catch(e){}
  try{
    if(!window.BarcodeDetectionAPI)await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/barcode-detector.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
    const A=window.BarcodeDetectionAPI;
    A.prepareZXingModule({overrides:{locateFile:(path,prefix)=>path.endsWith('.wasm')?new URL('vendor/'+path,location.href).href:prefix+path}});
    return WEBDET=new A.BarcodeDetector({formats:F});
  }catch(e){return null}
}
async function startScan(){
  const C=CAP(),BS=C&&C.BarcodeScanner;
  if(BS){
    try{
      const r=await BS.scan();const code=r&&r.barcodes&&r.barcodes[0]&&r.barcodes[0].rawValue;
      if(code)return lookupBarcode(code);
      scanMsg('Kein Code erkannt.');
    }catch(e){
      const msg=String(e&&e.message||e);if(/cancel/i.test(msg))return;
      try{await BS.installGoogleBarcodeScannerModule()}catch(_){}
      scanMsg('Der Scanner wird eingerichtet. Versuche es in einer Minute noch einmal oder tippe die Nummer ein.');
    }
    return;
  }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){scanMsg('Kamera-Scan ist hier nicht verfügbar. Tippe die Nummer unter dem Strichcode ein.');return}
  scanMsg('Kamera wird gestartet …');
  const det=await webDetector();
  if(!det){scanMsg('Kamera-Scan ist hier nicht verfügbar. Tippe die Nummer unter dem Strichcode ein.');return}
  try{
    scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v=$('#scanvid');v.srcObject=scanStream;v.hidden=false;await v.play();scanMsg('Halte den Strichcode ins Bild.');
    scanTimer=setInterval(async()=>{try{const r=await det.detect(v);if(r.length){const c=r[0].rawValue;stopScan();lookupBarcode(c)}}catch(e){}},300);
  }catch(e){stopScan();scanMsg('Die Kamera ist nicht verfügbar oder nicht erlaubt. Tippe die Nummer ein.')}
}
function csvEsc(v){v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function buildCsv(){
  const rows=[['Datum','Training','Übung','Muskelgruppe','Satz','kg','Wdh','Wdh links','Wdh rechts','Volumen kg','Notiz']];
  state.workouts.forEach(w=>w.exercises.forEach(e=>e.sets.forEach((s,i)=>{const x=exById(e.exId);rows.push([w.day,w.name,x.name,x.muscle,i+1,s.kg,s.reps,s.l!=null?s.l:'',s.r!=null?s.r:'',setVol([s]),e.note||''])})));
  return'﻿'+rows.map(r=>r.map(csvEsc).join(';')).join('\n');
}
function buildMealsCsv(){
  const rows=[['Datum','Mahlzeit','Name','Menge g','kcal','Protein g','Kohlenhydrate g','Fett g']];
  state.meals.forEach(m=>rows.push([m.day,m.type,m.name,m.g||'',m.kcal,m.p,m.c,m.f]));
  return'﻿'+rows.map(r=>r.map(csvEsc).join(';')).join('\n');
}
async function deliver(name,text){
  const C=CAP();
  try{
    if(C&&C.Filesystem&&C.Share){
      const r=await C.Filesystem.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'});
      await C.Share.share({title:name,files:[r.uri],dialogTitle:'Datei speichern oder teilen'});
      return'shared';
    }
  }catch(e){if(/cancel|dismiss/i.test(String(e&&e.message||e)))return'cancel'}
  try{
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){await dl.save({filename:name,data:text});return'saved'}
  }catch(e){if(e&&e.code==='declined')return'cancel'}
  try{await navigator.clipboard.writeText(text);return'copied'}catch(e){return'fail'}
}
async function doExport(kind){
  const day=today();let name,text;
  if(kind==='json'){name='gym-tracker-backup-'+day+'.json';text=JSON.stringify({app:'gym-tracker',version:1,exported:new Date().toISOString(),state:state})}
  else if(kind==='csv'){name='gym-tracker-trainings-'+day+'.csv';text=buildCsv()}
  else if(kind==='body'){name='gym-tracker-koerper-'+day+'.csv';text=bodyCsv()}
  else if(kind==='bests'){name='gym-tracker-bestwerte-'+day+'.csv';text=bestsCsv()}
  else if(kind==='year'){name='gym-tracker-jahr-'+ui.sheet.draft.y+'.txt';text=yearText(ui.sheet.draft.y)}
  else{name='gym-tracker-essen-'+day+'.csv';text=buildMealsCsv()}
  const r=await deliver(name,text);
  if(kind==='json'&&(r==='shared'||r==='saved')){state.settings.lastExport=Date.now();save()}
  toast({shared:'Bereit zum Speichern oder Teilen',saved:'Datei gespeichert',copied:'In die Zwischenablage kopiert. Füge den Inhalt in eine Notiz-App ein.',cancel:'Abgebrochen',fail:'Export ist hier nicht möglich'}[r]||'Fertig');
}
function handleImport(file){
  if(!file)return;
  const fr=new FileReader();
  fr.onload=()=>{
    try{
      const j=JSON.parse(fr.result),st=j&&j.state?j.state:j;
      if(!st||!Array.isArray(st.workouts)||!Array.isArray(st.exercises))throw new Error('format');
      st.meals=st.meals||[];ui.importData=st;renderSheets();
    }catch(e){toast('Diese Datei ist kein Gym-Tracker-Backup')}
  };
  fr.readAsText(file);
}

/* ---------- Auto-Backup, Fotos, Aussehen ---------- */
const BK_PATH='GymTracker/auto-backup.json';
let autoTimer=null;
function scheduleAuto(){const C=CAP();if(!C||!C.Filesystem)return;clearTimeout(autoTimer);autoTimer=setTimeout(autoBackup,15000)}
async function autoBackup(){
  const F=CAP()&&CAP().Filesystem;if(!F||!state)return;
  try{
    if(!autoBackup.perm){autoBackup.perm=true;try{await F.requestPermissions()}catch(e){}}
    const data=JSON.stringify({app:'gym-tracker',version:1,exported:new Date().toISOString(),state:state});
    await F.writeFile({path:BK_PATH,data:data,directory:'DOCUMENTS',encoding:'utf8',recursive:true});
    ui.lastAuto=Date.now();ui.autoErr=false;
    try{await F.writeFile({path:BK_DIR+'/backup-'+today()+'.json',data:data,directory:'DOCUMENTS',encoding:'utf8',recursive:true});if(!autoBackup.pruned){autoBackup.pruned=true;await pruneBackups(F)}}catch(e){}
  }catch(e){ui.autoErr=true}
}
async function readAuto(){
  const F=CAP()&&CAP().Filesystem;if(!F)return null;
  try{
    try{await F.requestPermissions()}catch(e){}
    const r=await withTimeout(F.readFile({path:BK_PATH,directory:'DOCUMENTS',encoding:'utf8'}),5000);
    const j=JSON.parse(typeof r.data==='string'?r.data:'null'),st=j&&j.state?j.state:j;
    return st&&Array.isArray(st.workouts)&&Array.isArray(st.exercises)?st:null;
  }catch(e){return null}
}
async function restoreAuto(){
  const st=await readAuto();
  if(!st){toast('Kein Auto-Backup gefunden');return}
  st.meals=st.meals||[];ui.importData=st;renderSheets();
}
let themeSet=true;
function applyTheme(){
  const st=(state&&state.settings)||{accent:'lav',mode:'dark'},r=document.documentElement;
  const ac=state&&state.settings?cosEq('accent'):st.accent;if(ac&&ac!=='lav')r.setAttribute('data-accent',ac);else r.removeAttribute('data-accent');
  const bg=state&&state.settings?cosEq('bg'):'none';if(bg!=='none')r.setAttribute('data-bg',bg);else r.removeAttribute('data-bg');
  if(st.mode==='light'||st.mode==='dark'){r.setAttribute('data-theme',st.mode);themeSet=true}
  else if(themeSet){r.removeAttribute('data-theme');themeSet=false}
}
let pdb=null;
function photoDb(){return new Promise((res,rej)=>{if(pdb)return res(pdb);try{const r=indexedDB.open('gymtracker-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>{pdb=r.result;res(pdb)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
const pStore=mode=>photoDb().then(db=>db.transaction('photos',mode).objectStore('photos'));
const pReq=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
async function loadPhotos(){
  try{
    const all=await pReq((await pStore('readonly')).getAll());
    ui.photos.forEach(p=>URL.revokeObjectURL(p.url));
    ui.photos=all.filter(p=>p.kind!=='meal').sort((a,b)=>b.ts-a.ts).map(p=>({id:p.id,day:p.day,ts:p.ts,url:URL.createObjectURL(p.blob)}));
    ui.photoSel=ui.photoSel.filter(id=>ui.photos.some(p=>p.id===id));ui.photosOk=true;
  }catch(e){ui.photosOk=false}
  if(ui.tab==='train'&&ui.trainTab==='fort'&&!ui.sheet)render();
}
/* Mahlzeit-Fotos: nur auf diesem Gerät (IndexedDB), nicht synchronisiert */
ui.mph={};
async function mealPhotosLoad(){
  try{const all=await pReq((await pStore('readonly')).getAll());Object.values(ui.mph).forEach(u=>URL.revokeObjectURL(u));ui.mph={};
    all.filter(p=>p.kind==='meal').forEach(p=>{ui.mph[p.id.slice(2)]=URL.createObjectURL(p.blob)});if(ui.tab==='food'&&!ui.sheet)render()}catch(e){}
}
async function mealPhotoPick(file){
  const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft;if(!file||!d)return;
  try{const bmp=await createImageBitmap(file),sc=Math.min(1,MPH_MAX/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    d.photoBlob=await new Promise(r=>c.toBlob(r,'image/jpeg',MPH_Q));if(d.photoUrl)URL.revokeObjectURL(d.photoUrl);d.photoUrl=URL.createObjectURL(d.photoBlob);d.photoDel=false;renderSheets();
  }catch(e){toast('Das Foto konnte nicht geladen werden')}
}
/* 2.18: Mahlzeit-Fotos klein halten (640 px, JPEG 0,72: meist 40–80 KB) */
const MPH_MAX=640,MPH_Q=.72;
async function shrinkBlob(blob,max,q){
  const bmp=await createImageBitmap(blob),sc=Math.min(1,max/Math.max(bmp.width,bmp.height));
  if(sc>=1&&blob.size<120000)return blob;
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const out=await new Promise(r=>c.toBlob(r,'image/jpeg',q));return out&&out.size<blob.size?out:blob;
}
/* Einmalig: ältere, große Mahlzeit-Fotos (z. B. aus der Foto-Erkennung) nachträglich verkleinern */
async function mealPhotosShrink(){
  if(localStorage.getItem('upc.phMig'))return;
  try{const all=await pReq((await pStore('readonly')).getAll());
    for(const p of all){if(p.kind!=='meal'||!p.blob||p.blob.size<150000)continue;
      const b=await shrinkBlob(p.blob,MPH_MAX,MPH_Q);if(b!==p.blob){p.blob=b;await pReq((await pStore('readwrite')).put(p))}}
    localStorage.setItem('upc.phMig','1');
  }catch(e){}
}
async function mealPhotoSave(id,day,blob){try{try{blob=await shrinkBlob(blob,MPH_MAX,MPH_Q)}catch(e){}await pReq((await pStore('readwrite')).put({id:'m:'+id,kind:'meal',day:day,ts:Date.now(),blob:blob}));await mealPhotosLoad()}catch(e){toast('Das Foto konnte nicht gespeichert werden')}}
async function mealPhotoDel(id){try{await pReq((await pStore('readwrite')).delete('m:'+id));await mealPhotosLoad()}catch(e){}}
async function addPhoto(file){
  if(!file)return;
  try{
    const bmp=await createImageBitmap(file),sc=Math.min(1,900/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.8));
    await pReq((await pStore('readwrite')).put({id:uid(),day:today(),ts:Date.now(),blob:blob}));
    await loadPhotos();toast('Foto gespeichert');
  }catch(e){toast('Das Foto konnte nicht gespeichert werden')}
}
async function deleteSelectedPhotos(){
  try{const st=await pStore('readwrite');for(const id of ui.photoSel)await pReq(st.delete(id));ui.photoSel=[];await loadPhotos();toast('Foto gelöscht')}catch(e){toast('Löschen nicht möglich')}
}

/* ---------- Ereignisse ---------- */
const armed={key:null,t:0};
function backUp(){const sh=document.querySelector('#sheet .sheet');ui.exBack=ui.sheet&&ui.sheet.type==='exlist'?{q:ui.sheet.draft.q||'',y:sh?sh.scrollTop:0}:null}
function backList(){
  const b=ui.exBack||{q:'',y:0};ui.sheet={type:'exlist',draft:{q:b.q}};renderSheets();
  const sh=document.querySelector('#sheet .sheet');if(sh)sh.scrollTop=b.y;ui.exBack=null;
}
document.addEventListener('click',function(ev){
  const na=ev.target.closest('nav a');if(na&&na.getAttribute('aria-current')==='page')window.scrollTo({top:0,behavior:'smooth'});
  const el=ev.target.closest('[data-act]');if(!el)return;
  const act=el.dataset.act;
  if(el.dataset.confirm){
    const key=act+(el.dataset.id||el.dataset.i||'');
    if(armed.key!==key){armed.key=key;el.dataset.label=el.textContent;el.textContent='Wirklich?';el.classList.add('armed');clearTimeout(armed.t);armed.t=setTimeout(()=>{armed.key=null;if(el.isConnected){el.textContent=el.dataset.label;el.classList.remove('armed')}},3000);return}
    armed.key=null;clearTimeout(armed.t);
  }
  const A=state&&state.active,i=+el.dataset.i;
  if(el.dataset.close&&ui.sheet&&(ui.sheet.type==='exmenu'||ui.sheet.type==='trmenu')){ui.sheet=null;renderSheets()}
  const undoSnap=UNDO_ACTS[act]&&state?JSON.stringify(state):null;
  if(act.startsWith('sync-')){syncAct(act,el);return}
  if(motAct(act,el))return;
  if(act.startsWith('mc-')&&mcAct(act,el))return;
  if((act.startsWith('onb-')||act==='plans-open'||act==='plan-install')&&onbAct(act,el))return;
  if(act.startsWith('fr-')||act==='friends-open'||act==='pt-tpl'){if(act==='fr-inv'){frInvite(el.dataset.u).then(()=>{ui.sheet=null;renderSheets();render()}).catch(e=>toast(String(e.message||e)));return}frAct(act,el);return}
  if(act.startsWith('pt-')){ptAct(act,el);return}
  if(act.startsWith('ham-')&&hamAct(act,el))return;
  if(act.startsWith('coach-')&&coachAct(act,el))return;
  if(act.startsWith('ah-')&&ahAct(act,el))return;
  if((act==='ai-chat'||act.startsWith('aic-'))&&chatAct(act,el))return;
  if(aiXAct(act,el))return;
  if(act.startsWith('imp-')&&impAct(act,el))return;
  if((act.startsWith('caff-')&&caffAct(act,el))||(act.startsWith('xt-')&&xtAct(act,el)))return;
  if((act.startsWith('fd-')&&fdAct(act,el))||(act.startsWith('ai-')&&aiAct(act,el)))return;
  if(act.startsWith('fd-')&&foodAct(act,el)){if(undoSnap&&JSON.stringify(state)!==undoSnap)offerUndo(UNDO_ACTS[act],undoSnap);return}
  if(act==='ios-hint-off'){localStorage.setItem('gt.iosHint','1');render();return}
  switch(act){
    case'undo':undoLast();break;
    case'start-tpl':startWorkout(state.templates.find(t=>t.id===el.dataset.id));break;
    case'start-free':startWorkout(null);break;
    case'new-tpl':openTpl(null);break;
    case'edit-tpl':openTpl(el.dataset.id);break;
    case'exm-note':if(ui.sheet&&ui.sheet.type==='exmenu'){ui.sheet.draft.note=1;renderSheets();const n=document.querySelector('#exmnote input');if(n)n.focus()}break;
    case'exm-rest':{const e=A&&A.exercises[i];if(!e)break;const c=e.rest||state.exRest[e.exId]||state.rest;applyRest('ex:'+e.exId,clamp(c+ +el.dataset.v,15,600),true);save();renderSheets();break}
    case'tr-menu':ui.sheet={type:'trmenu'};renderSheets();break;
    case'ex-open':{const e=A&&A.exercises[i];if(!e)break;ui.exPin=e;render();const c=document.querySelector('.card.exo');if(c&&c.scrollIntoView)c.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'});break}
    case'toggle-set':{
      const row=el.closest('.setrow'),ei=+el.closest('[data-ex]').dataset.ex,si=+row.dataset.set,cur0=A.exercises[ei],s=cur0.sets[si],uni=!!exById(cur0.exId).uni;
      if(!s.done&&!(num(s.reps)>0)){toast(uni?'Trag erst die Wiederholungen für links ein':'Trag erst die Wiederholungen ein');return}
      s.done=!s.done;if(s.done){s.ty={kg:1,reps:1};s.at=Date.now()}save();
      if(s.done&&s.t==='d'){hideRest();toast('Dropsatz: sofort weiter, ohne Pause')}else if(s.done){const cur=A.exercises[ei],nx=A.exercises[ei+1];if(cur.ss&&nx&&nx.ss===cur.ss){hideRest();toast('Weiter mit '+exById(nx.exId).name)}else startRest(cur)}else hideRest();
      const fin=s.done&&cur0.sets.every(x=>x.done)&&!(cur0.ss&&A.exercises.some(x=>x!==cur0&&x.ss===cur0.ss&&x.sets.some(y=>!y.done)));
      if(fin){ui.exPin=null}
      render();
      if(fin){sfx('pr');setTimeout(()=>{const c=document.querySelector('.card.exo');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'})},80)}
      if(s.done&&!fin){const ck=document.querySelector('[data-ex="'+ei+'"] [data-set="'+si+'"] .chk');if(ck)ck.classList.add('pop');setDoneFx(ck);const p=livePr(ei,si);sfx(p?'pr':'set');if(p)setTimeout(()=>prBanner(p),250);setTimeout(()=>hamTrSet(ei,si,!!p),60);if(typeof partnerPush==='function')partnerPush(p)}
      break}
    case'add-set':{const e=A.exercises[i],l=e.sets[e.sets.length-1];e.sets.push({kg:l?l.kg:'',reps:l?l.reps:'',repsR:l?(l.repsR!=null?l.repsR:l.reps):'',done:false});save();render();break}
    case'rm-set':A.exercises[i].sets.pop();save();render();break;
    case'exm-set':{const e=A.exercises[i];if(!e)break;if(+el.dataset.v>0){const l=e.sets[e.sets.length-1];e.sets.push({kg:l?l.kg:'',reps:l?l.reps:'',repsR:l?(l.repsR!=null?l.repsR:l.reps):'',done:false})}else if(e.sets.length>1&&!e.sets[e.sets.length-1].done)e.sets.pop();save();render();renderSheets();break}
    case'rm-ex':A.exercises.splice(i,1);save();render();break;
    case'add-ex':openPicker('active');break;
    case'finish':finishWorkout();break;
    case'cancel-workout':{const had=state.active&&state.active.exercises.some(e=>e.sets.some(s=>s.done));state.active=null;if(PT.code)ptStop();save();wake(false);hideRest();render();if(had&&hamOn())setTimeout(()=>{hamPeekPaint();hamFeel('facepalm',3800,'Abgebrochen? 🤦 Morgen ziehen wir’s durch.')},350);break}
    case'rest-add':if(ui.rest&&!ui.rest.done){const n=+el.dataset.n,R=ui.rest;R.end+=n*1000;R.total=Math.max(15,R.total+n);R.cancelled=false;if(R.exId){if(A)A.exercises.forEach(x=>{if(x.exId===R.exId)x.rest=R.total});if(SET().remember!==false)state.exRest[R.exId]=R.total}save();restNotify(R.end);tick()}break;
    case'rest-skip':hideRest();break;
    case'pick-ex':addExercise(el.dataset.id);render();break;
    case'pick-create':{
      const name=ui.picker.q.trim();if(!name)return;
      const mu=$('#newMuscle').value,ex={id:'x'+uid(),name:name,muscle:mu,eq:$('#newEq').value,sec:guessSec(name,mu)};if(guessUni(name))ex.uni=true;state.exercises.push(ex);save();addExercise(ex.id);render();break}
    case'close-picker':stopScan();ui.picker=null;renderSheets();break;
    case'close-sheet':if(!el.classList.contains('setback')){stopScan();ui.importData=null;ui.sheet=null;ui.picker=null}else sheetBack();renderSheets();break;
    case'tpl-add-ex':openPicker('tpl');break;
    case'tpl-rm-ex':ui.sheet.draft.exercises.splice(i,1);renderSheets();break;
    case'tpl-save':{
      const d=ui.sheet.draft;
      if(!d.name.trim()){toast('Gib der Vorlage einen Namen');return}
      if(!d.exercises.length){toast('Füge mindestens eine Übung hinzu');return}
      d.name=d.name.trim();d.exercises.forEach(e=>{e.sets=clamp(Math.round(num(e.sets))||3,1,12);e.reps=clamp(Math.round(num(e.reps))||10,1,100)});
      if(d.id){const k=state.templates.findIndex(t=>t.id===d.id);state.templates[k]=d}else{d.id='t'+uid();state.templates.push(d)}
      save();ui.sheet=null;render();toast('Vorlage gespeichert');break}
    case'del-tpl':state.templates=state.templates.filter(t=>t.id!==ui.sheet.draft.id);save();ui.sheet=null;render();break;
    case'summary-tpl':{
      const w=ui.sheet.w,t={id:'t'+uid(),name:w.name,exercises:w.exercises.map(e=>({exId:e.exId,sets:e.sets.length,reps:e.sets[0].reps}))};
      state.templates.push(t);w.templateId=t.id;save();ui.sheet=null;render();toast('Vorlage „'+t.name+'“ gespeichert');break}
    case'toggle-wk':ui.open[el.dataset.id]=!ui.open[el.dataset.id];render();break;
    case'wt-open':{const w=state.workouts.find(x=>x.id===el.dataset.id);if(!w)break;const ret=ui.sheet&&ui.sheet.type==='summary'?ui.sheet:null;ui.sheet={type:'wktime',draft:{id:w.id,day:w.day,st:hhmm(w.start),en:hhmm(w.end||w.start+36e5),ret:ret}};renderSheets();break}
    case'wt-dur':{const d=ui.sheet.draft,r=wtCalc(Object.assign({},d,{en:d.st}));if(!r){toast('Trag erst die Startzeit ein');break}d.en=hhmm(r.s+(+el.dataset.v)*60000);renderSheets();break}
    case'wt-back':ui.sheet=ui.sheet.draft&&ui.sheet.draft.ret||null;renderSheets();break;
    case'wt-save':{const d=ui.sheet.draft,w=state.workouts.find(x=>x.id===d.id),r=wtCalc(d);if(!w)break;
      if(!r){toast('Trag Start und Ende ein');break}if(r.e>Date.now()+60000){toast('Das Ende liegt in der Zukunft');break}if(r.min>720){toast('Höchstens 12 Stunden');break}
      w.start=r.s;w.end=r.e;w.day=ymd(r.s);state.workouts.sort((x,y)=>x.start-y.start);XPC=null;DXC=null;save();hcSync({force:true});
      const ret=d.ret;if(ret)ret.late=0;ui.sheet=ret||null;render();renderSheets();toast('Trainingszeit gespeichert · '+r.min+' min');break}
    case'wt-late':{const s=ui.sheet,w=s&&s.w;if(!w||!s.late)break;w.end=s.late;s.late=0;XPC=null;DXC=null;save();hcSync({force:true});renderSheets();toast('Ende auf '+hhmm(w.end)+' Uhr gesetzt · '+wkMin(w)+' min');break}
    case'del-wk':state.workouts=state.workouts.filter(w=>w.id!==el.dataset.id);save();render();break;
    case'log-seg':ui.logView=el.dataset.v;render();break;
    case'log-all':ui.logAll=1;render();break;
    case'prog-metric':ui.progMetric=el.dataset.v;render();break;
    case'ci-set':recSet(el.dataset.f,+el.dataset.v);break;
    case'ci-sleep':{const r=recToday(),hd=state.hcData||{},cur=r?num(r.sleep):((hd.sleep&&hd.sleep[today()])||7.5);recSet('sleep',clamp(Math.round((cur+(+el.dataset.v))*4)/4,0,14));break}
    case'ci-kg2':{const r=recToday(),t=today(),k=allKg().filter(x=>x.day<t),base=r&&num(r.kg)>0?num(r.kg):k.length?k[k.length-1].kg:(bwKg(t)||75);recSet('kg',Math.round((base+(+el.dataset.v))*10)/10);break}
    case'ci-done':{const r=recToday();ui.recEdit=0;if(!r||!r.energy)recSet('energy',3);if(!recToday().mood)recSet('mood',3);else render();sfx('set');window.scrollTo(0,0);break}
    case'rec-edit':ui.recEdit=1;render();break;
    case'mus-sel':ui.musSel=ui.musSel===el.dataset.m?null:el.dataset.m;render();break;
    case'sleep-goal':state.settings.sleepGoal=+el.dataset.v;{const r=recToday();if(r)r.sc=recScore(r)}save();render();renderSheets();break;
    case'food-prev':ui.foodDay=addDays(ui.foodDay,-1);render();break;
    case'food-next':if(ui.foodDay<today()){ui.foodDay=addDays(ui.foodDay,1);render()}break;
    case'food-add':openMeal();break;
    case'food-quick':{const m=state.meals.find(x=>x.id===el.dataset.id);if(m){state.meals.push(Object.assign({id:uid(),day:ui.foodDay,type:guessType(),name:m.name,kcal:m.kcal,p:m.p,c:m.c,f:m.f},m.g?{g:m.g}:{},micro(m)));save();render();toast('„'+m.name+'“ hinzugefügt')}break}
    case'food-del':{const id=el.dataset.id,row=!ui.sheet&&!RM()?document.querySelector('#main [data-mid="'+CSS.escape(id)+'"]'):null;
      const go=()=>{const snap=JSON.stringify(state);state.meals=state.meals.filter(m=>m.id!==id);if(ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft.id===id)ui.sheet=null;save();render();if(row)offerUndo(UNDO_ACTS['food-del'],snap)};
      if(row){row.style.height=row.offsetHeight+'px';void row.offsetWidth;row.classList.add('gone');setTimeout(go,220)}else go();break}
    case'meal-save':{
      const d=ui.sheet.draft,nm=(d.v==='item'&&d.it?d.it.name:(d.name||'')).trim();if(!nm){toast('Gib einen Namen ein');return}
      const v=fdVals(d);
      if(d.v==='item'){if(!(num(d.g)>0)){toast('Gib eine Menge ein');return}}else if(!v.kcal&&!(v.p+v.c+v.f)){toast('Trag Kalorien oder Makros ein');return}
      if(d.v!=='item'&&d.mode==='100'&&!(num(d.g)>0)){toast('Gib ein, wie viel Gramm du gegessen hast');return}
      const ml=Object.assign({id:uid(),day:ui.foodDay,type:d.type,name:nm},v);if(!(ml.g>0))delete ml.g;
      if(d.id){const o=state.meals.find(x=>x.id===d.id);if(o){ml.id=o.id;ml.day=o.day;if(o.ph&&!d.photoDel)ml.ph=1;Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,ml)}}else state.meals.push(ml);
      if(d.photoBlob&&!d.photoDel){ml.ph=1;mealPhotoSave(ml.id,ml.day,d.photoBlob)}else if(d.photoDel&&d.id){delete ml.ph;mealPhotoDel(ml.id)}
      toast(d.id?'Gespeichert':'„'+ml.name+'“ zu '+ml.type+' hinzugefügt');
      if(d.saveFood&&!state.foods.some(x=>x.name.toLowerCase()===nm.toLowerCase())){
        const b=d.v==='item'&&d.it?d.it.base:d.mode==='100'?{kcal:num(d.kcal)||Math.round(4*num(d.p)+4*num(d.c)+9*num(d.f)),p:num(d.p),c:num(d.c),f:num(d.f),fi:num(d.fi),su:num(d.su),sa:num(d.sa)}:null;
        if(b)state.foods.push(Object.assign({id:uid(),name:nm,kcal:Math.round(b.kcal),p:r1(b.p),c:r1(b.c),f:r1(b.f)},micro(b)))}
      save();ui.sheet=null;render();break}
    case'goals-open':ui.sheet={type:'goals',draft:Object.assign({water:3000},state.goals)};renderSheets();break;
    case'goals-save':{const d=ui.sheet.draft;state.goals={kcal:num(d.kcal)||2000,p:num(d.p),c:num(d.c),f:num(d.f),water:num(d.water)||3000};save();ui.sheet=null;render();break}
    case'sw-toggle':{const si=+el.dataset.si;if(ui.sw&&ui.sw.ei===i&&ui.sw.si===si){clearTimeout(ui.sw.t);const v=Math.round((Date.now()-ui.sw.start)/1000);const st=A.exercises[i].sets[si];st.reps=String(v);ui.sw=null;st.done=true;save();render();startRest(A.exercises[i]);toast(v+' s');}
      else{if(ui.sw)clearTimeout(ui.sw.t);ui.sw={ei:i,si:si,start:Date.now()};render();swTick()}break}
    case'timed-toggle':{const x=state.exercises.find(z=>z.id===el.dataset.id);if(x){x.timed=!isTimed(x.id);save();renderSheets();render()}break}
    case'exm-open':ui.sheet={type:'exmenu',draft:{i:i}};renderSheets();break;
    case'ex-mstep':{const x=state.exercises.find(z=>z.id===el.dataset.id);if(x){x.mstep=+el.dataset.v;if(ui.sheet&&ui.sheet.draft)ui.sheet.draft.mach=1;save();renderSheets();render()}break}
    case'ex-ratio':{const x=state.exercises.find(z=>z.id===el.dataset.id);if(x){const v=+el.dataset.v;if(v===1)delete x.ratio;else x.ratio=v;if(ui.sheet&&ui.sheet.draft)ui.sheet.draft.mach=1;save();renderSheets();render()}break}
    case'sug-apply':{const e=A.exercises[i],sg=suggest(e,A);if(sg){e.sets.forEach(x=>{if(!x.done)x.kg=sg.kg});save();render()}break}
    case'exlist-open':ui.sheet={type:'exlist',draft:{q:''}};renderSheets();break;
    case'ex-new':{backUp();ui.sheet={type:'exedit',draft:{id:null,name:'',muscle:'Brust',eq:'Langhantel',sec:guessSec('','Brust'),uni:false}};renderSheets();break}
    case'ex-edit':{const e=state.exercises.find(x=>x.id===el.dataset.id);if(e){backUp();ui.sheet={type:'exedit',draft:{id:e.id,name:e.name,muscle:e.muscle||'Brust',eq:e.eq||'Sonstiges',sec:(e.sec||[]).slice(),uni:!!e.uni,secTouched:true,uniTouched:true}};renderSheets()}break}
    case'ex-save':{
      const d=ui.sheet.draft,nm=d.name.trim();
      if(!nm){toast('Gib der Übung einen Namen');return}
      if(state.exercises.some(x=>x.id!==d.id&&x.name.toLowerCase()===nm.toLowerCase())){toast('Diese Übung gibt es schon');return}
      const sec=(d.sec||[]).filter(x=>x!==d.muscle),uni=d.uniTouched?!!d.uni:(!!d.uni||guessUni(nm));
      if(d.id){const e=state.exercises.find(x=>x.id===d.id);e.name=nm;e.muscle=d.muscle;e.eq=d.eq;e.sec=sec;e.uni=uni}
      else state.exercises.push({id:'x'+uid(),name:nm,muscle:d.muscle,eq:d.eq,sec:sec,uni:uni});
      save();backList();render();toast('Übung gespeichert');break}
    case'ex-del':{const id=ui.sheet.draft.id;if(id&&!exUsed(id)){state.exercises=state.exercises.filter(x=>x.id!==id);save()}backList();render();break}
    case'fav':{const e=state.exercises.find(x=>x.id===el.dataset.id);if(e){if(e.fav)delete e.fav;else e.fav=true;save();renderSheets()}break}
    case'bg-open':delete AIX.body;ui.sheet={type:'bodygoal',draft:{kg:state.settings.bwGoal||'',bf:state.settings.bfGoal||''}};renderSheets();break;
    case'bg-save':{const d=ui.sheet.draft,k=num(d.kg),b=num(d.bf);if(!(k>30&&k<300)){toast('Trag ein Wunschgewicht ein');return}if(d.bf&&!(b>=3&&b<=50)){toast('Körperfett zwischen 3 und 50 %');return}state.settings.bwGoal=k;if(b)state.settings.bfGoal=b;else delete state.settings.bfGoal;ui.sheet=null;save();render();toast('Zielkörper gespeichert');break}
    case'bg-del':delete state.settings.bwGoal;delete state.settings.bfGoal;ui.sheet=null;save();render();break;
    case'goal-open':{delete AIX.goal;const t=el.dataset.id&&state.targets.find(x=>x.id===el.dataset.id);if(t){ui.sheet={type:'goal',draft:{id:t.id,exId:t.exId,kg:String(t.kg),by:t.by||''}};renderSheets();break}const c=exCounts(),top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||state.exercises[0].id;ui.sheet={type:'goal',draft:{exId:top,kg:'',by:''}};renderSheets();break}
    case'goal-save':{const d=ui.sheet.draft,kg=num(d.kg);if(!(kg>0)){toast('Trag ein Zielgewicht ein');return}if(d.by&&d.by<=today()){toast('Das Datum muss in der Zukunft liegen');return}
      const ses=sessionsFor(d.exId),cur=ses.length?Math.max(...ses.map(x=>x.e1)):0;
      if(d.id){const t=state.targets.find(x=>x.id===d.id);if(t){t.kg=kg;if(d.by)t.by=d.by;else delete t.by;if(t.s0==null){t.s0=Math.round(Math.min(cur,kg*0.999)*10)/10;t.created=today()}}}
      else state.targets.push(Object.assign({id:uid(),exId:d.exId,kg:kg,s0:Math.round(Math.min(cur,kg*0.999)*10)/10,created:today()},d.by?{by:d.by}:{}));
      save();ui.sheet=null;render();toast('Ziel gespeichert');break}
    case'goal-del':state.targets=state.targets.filter(t=>t.id!==el.dataset.id);if(ui.sheet&&ui.sheet.type==='goal')ui.sheet=null;save();render();break;
    case'gstep':{const k=el.dataset.k,n=+el.dataset.n,G=state.goals=state.goals||{};
      if(k==='kcal')G.kcal=clamp((G.kcal||2000)+n*50,1000,6000);else if(k==='p')G.p=clamp((G.p||0)+n*5,0,400);else if(k==='water')G.water=clamp((G.water||3000)+n*250,500,8000);
      else if(k==='sleep'){state.settings.sleepGoal=clamp(sleepGoal()+n*.5,5,11);const r=recToday();if(r)r.sc=recScore(r)}
      save();render();renderSheets();break}
    case'supp-tog':state.settings.suppTime=state.settings.suppTime?'':'09:00';save();renderSheets();scheduleLife(true);break;
    case'supp-cyc':{const T=['07:30','09:00','12:00','18:00','21:00'],i2=T.indexOf(state.settings.suppTime);state.settings.suppTime=T[(i2+1)%T.length];save();renderSheets();scheduleLife(true);break}
    case'wgoal':state.weeklyGoal=clamp((state.weeklyGoal||3)+ +el.dataset.n,1,7);save();render();renderSheets();break;
    case'step-goal':state.settings.stepGoal=clamp(stepGoal()+(+el.dataset.n)*1000,2000,30000);save();render();renderSheets();break;
    case'whatsnew':ui.sheet={type:'whatsnew'};renderSheets();break;
    case'ota-check':if(window.otaCheck){window.otaCheck(true);toast('Ich schaue nach einem Update …')}break;
    case'ota-reload':persistNow();location.reload();break;
    case'set-mode':state.settings.mode=el.dataset.v;save();applyTheme();renderSheets();break;
    case'set-accent':{const ac=ACCENTS.find(x=>x[0]===el.dataset.v);if(ac&&(ac[3]||1)>xpInfo().lv){toast(ac[1]+' gibt es ab Level '+ac[3]);break}}state.settings.accent=el.dataset.v;save();applyTheme();renderSheets();render();break;
    case'auto-restore':restoreAuto();break;
    case'photo-sel':{const id=el.dataset.id,k=ui.photoSel.indexOf(id);if(k>=0)ui.photoSel.splice(k,1);else{ui.photoSel.push(id);if(ui.photoSel.length>2)ui.photoSel.shift()}render();break}
    case'photo-view':ui.pvX=50;ui.sheet={type:'photoview'};renderSheets();break;
    case'pv-mode':ui.pvMode=el.dataset.v;renderSheets();break;
    case'photo-cmp':{const l=[...ui.photos].sort((a,b)=>a.ts-b.ts);ui.photoSel=[l[0].id,l[l.length-1].id];ui.pvX=50;ui.pvMode='slide';ui.sheet={type:'photoview'};renderSheets();break}
    case'photo-del':deleteSelectedPhotos();break;
    case'ss-toggle':{
      const e=A.exercises[i],n=A.exercises[i+1];if(!n)break;
      if(e.ss&&n.ss===e.ss){delete n.ss;if(A.exercises.filter(x=>x.ss===e.ss).length<2)delete e.ss}
      else{const g=e.ss||n.ss||uid();e.ss=g;n.ss=g}
      save();render();if(ui.sheet&&ui.sheet.type==='exmenu')renderSheets();break}
    case'calc-open':ui.sheet={type:'calc',draft:{tab:'plates',target:'100',bar:'20',kg:'100',reps:'5'}};renderSheets();break;
    case'calc-tab':ui.sheet.draft.tab=el.dataset.v;renderSheets();break;
    case'plan-open':{const r=state.remind;ui.sheet={type:'plan',draft:{plan:Object.assign({},state.plan),on:!!r.on,time:pad(r.hour)+':'+pad(r.minute),extra:JSON.parse(JSON.stringify(r.extra||{}))}};renderSheets();break}
    case'plan-save':{
      const d=ui.sheet.draft;Object.keys(d.plan).forEach(k=>{if(!d.plan[k])delete d.plan[k]});
      const tm=(d.time||'18:00').split(':');
      state.plan=d.plan;state.remind={on:!!d.on&&!!LN(),hour:+tm[0]||18,minute:+tm[1]||0,extra:d.extra||{}};
      save();ui.sheet=null;render();
      scheduleReminders().then(ok=>{if((state.remind.on||REM.some(r=>(state.remind.extra[r[0]]||{}).on))&&ok)toast('Erinnerungen gesetzt')});break}
    case'settings-open':ui.importData=null;ui.setPage='';ui.sheet={type:'settings'};renderSheets();break;
    case'supp-rem':state.settings.suppTime=el.dataset.v;save();renderSheets();scheduleLife(true);toast(el.dataset.v?'Erinnerung um '+el.dataset.v:'Erinnerung aus');break;
    case'pick':filePick(el.dataset.k);break;
    case'me-set':{const k=el.dataset.k,v=el.dataset.v;if(k==='goal')state.goal=v;else state.settings[k]=v;save();renderSheets();break}
    case'me-apply':{const S=SET(),r=goalCalc({kg:allKg().length?bwKg(today()):0,h:S.height,age:myAge(),sex:S.sex,goal:state.goal,days:state.weeklyGoal});if(!r)break;Object.assign(state.goals,{kcal:r.kcal,p:r.p,c:r.c,f:r.f,water:r.water});save();renderSheets();render();toast('Ziele übernommen: '+fmt(r.kcal)+' kcal · '+r.p+' g Protein');break}
    case'set-page':ui.setPage=el.dataset.v;renderSheets();{const sh=document.querySelector('#sheet .sheet');if(sh)sh.scrollTop=0}break;
    case'export':doExport(el.dataset.k);break;
    case'import-apply':{
      const st=Object.assign(defaultState(),ui.importData);ensureLib(st);
      state=st;ui.importData=null;ui.recDraft=null;ui.sheet=null;save();applyTheme();render();toast('Backup eingespielt');break}
    case'cal-day':ui.calSel=ui.calSel===el.dataset.day?'':el.dataset.day;render();break;
    case'cal-prev':case'cal-next':{
      const p=ui.calMonth.split('-').map(Number),d=new Date(p[0],p[1]-1+(act==='cal-next'?1:-1),1);
      ui.calMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);render();break}
    case'meas-open':ui.sheet={type:'measure',draft:Object.assign({day:today()},Object.fromEntries(MEAS.map(m=>[m[0],''])))};renderSheets();break;
    case'meas-save':{
      const d=ui.sheet.draft,e={id:uid(),day:d.day||today()};let any=false;
      MEAS.forEach(m=>{const v=num(d[m[0]]);if(v>0){e[m[0]]=v;any=true}});
      if(!any){toast('Trag mindestens ein Maß ein');return}
      const old=state.measures.find(x=>x.day===e.day);
      if(old){MEAS.forEach(m=>{if(e[m[0]])old[m[0]]=e[m[0]];});delete old.demo}else state.measures.push(e);
      const bv=(e.waist||e.neck||e.hip)?bfAuto():null;if(bv!=null)bfPush(bv);
      save();ui.sheet=null;render();toast(bv!=null?'Messung gespeichert · Körperfett ca. '+fmt(bv,1)+' %':'Messung gespeichert');break}
    case'meas-del':state.measures=state.measures.filter(x=>x.id!==el.dataset.id);save();ui.sheet.draft=ui.sheet.draft;renderSheets();render();break;
    case'meas-key':ui.measKey=el.dataset.k;render();break;
    case'home-water':{const d=today();state.water[d]=Math.max(0,(state.water[d]||0)+ +el.dataset.n);save();render();sfx('drop');{const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,8)}break}
    case'supp-open':if(state.supps.length===1){const d=today(),l=(state.suppLog[d]||[]).slice(),id=state.supps[0].id,k=l.indexOf(id);if(k>=0)l.splice(k,1);else l.push(id);state.suppLog[d]=l;save();render()}else{ui.sheet={type:'suppday'};renderSheets()}break;
    case'rec-checkin':case'sleep-open':location.hash='#recovery';break;
    case'water-set':{const d=ui.foodDay,o=state.water[d]||0;state.water[d]=+el.dataset.n;save();render();if(+el.dataset.n>o)sfx('drop');break}
    case'mlt-tog':ui.mOpen=ui.mOpen===el.dataset.v?null:el.dataset.v;render();break;
    case'mly-day':{const d=ui.foodDay,tp=el.dataset.type,y=dayMeals(addDays(d,-1)).filter(m=>m.type===tp);if(!y.length)break;y.forEach(m=>state.meals.push(Object.assign({},m,{id:uid(),day:d,ph:0})));save();render();break}
    case'xt-go':ui.foodTab='extras';ui.foodX=el.dataset.v;render();window.scrollTo(0,0);break;
    case'water':{const d=ui.foodDay;state.water[d]=Math.max(0,(state.water[d]||0)+ +el.dataset.n);save();render();if(+el.dataset.n>0)sfx('drop');break}
    case'supp':{
      const d=el.dataset.day||ui.foodDay,l=(state.suppLog[d]||[]).slice(),k=l.indexOf(el.dataset.id);
      if(k>=0)l.splice(k,1);else{l.push(el.dataset.id);if(el.dataset.day){const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+r.height/2,10);buzz(12)}}
      state.suppLog[d]=l;save();render();if(ui.sheet&&ui.sheet.type==='suppday')renderSheets();break}
    case'supps-open':ui.sheet={type:'supps',draft:{name:'',dose:''}};renderSheets();break;
    case'supp-add':{
      const d=ui.sheet.draft;if(!d.name.trim()){toast('Gib dem Supplement einen Namen');return}
      state.supps.push({id:'s'+uid(),name:d.name.trim(),dose:d.dose.trim()});ui.sheet.draft={name:'',dose:''};save();renderSheets();render();break}
    case'supp-del':state.supps=state.supps.filter(x=>x.id!==el.dataset.id);save();renderSheets();render();break;
    case'foods-open':ui.sheet={type:'foods',draft:{name:'',kcal:'',p:'',c:'',f:'',q:''}};renderSheets();break;
    case'foods-add':{
      const d=ui.sheet.draft,p=num(d.p),c=num(d.c),f=num(d.f),k=num(d.kcal)||Math.round(4*p+4*c+9*f);
      if(!d.name.trim()||!k){toast('Trag Name und Kalorien oder Makros ein');return}
      state.foods.push({id:uid(),name:d.name.trim(),kcal:Math.round(k),p:r1(p),c:r1(c),f:r1(f)});
      ui.sheet.draft={name:'',kcal:'',p:'',c:'',f:'',q:''};save();renderSheets();toast('Lebensmittel gespeichert');break}
    case'foods-del':state.foods=state.foods.filter(x=>x.id!==el.dataset.id);save();renderSheets();break;
    case'pick-food-open':ui.picker={target:'food',q:''};renderSheets();break;
    case'pick-food':{
      const f=state.foods.find(x=>x.id===el.dataset.id);ui.picker=null;
      if(f&&tplTakeFood(Object.assign({kcal:f.kcal,p:f.p,c:f.c,f:f.f},micro(f)),f.name)){}
      else if(f&&ui.sheet&&ui.sheet.type==='meal'){fdSel(ui.sheet.draft,Object.assign({ico:'⭐'},f,{base:Object.assign({kcal:f.kcal,p:f.p,c:f.c,f:f.f},micro(f))}))}
      renderSheets();break}
    case'scan-open':ui.picker={target:'scan'};renderSheets();break;
    case'scan-start':startScan();break;
    case'scan-lookup':{const c=($('#ean').value||'').trim();if(!/^\d{6,14}$/.test(c)){scanMsg('Bitte nur Ziffern eintippen.');return}lookupBarcode(c);break}
    case'ex-up':case'ex-down':{
      const j=act==='ex-up'?i-1:i+1;if(j<0||j>=A.exercises.length)break;
      const t=A.exercises[i];A.exercises[i]=A.exercises[j];A.exercises[j]=t;save();render();
      const nd=document.querySelector('[data-ex="'+j+'"]');if(nd)nd.scrollIntoView({block:'nearest',behavior:'smooth'});break}
    case'tpl-up':case'tpl-down':{
      const d=ui.sheet.draft.exercises,j=act==='tpl-up'?i-1:i+1;if(j<0||j>=d.length)break;
      const t=d[i];d[i]=d[j];d[j]=t;renderSheets();break}
    case'rp-toggle':ui.rpOpen[el.dataset.id]=!ui.rpOpen[el.dataset.id];render();break;
    case'rp-set':applyRest(el.dataset.k,+el.dataset.v);break;
    case'rest-all':{state.exRest={};if(A)A.exercises.forEach(e=>{e.rest=state.rest});save();toast('Alle Übungen nutzen jetzt '+restLabel(state.rest));break}
    case'set-sfx':state.settings.sfx=el.dataset.v;save();renderSheets();setTimeout(()=>sfx('pr'),50);break;
    case'set-sound':state.settings.sound=el.dataset.v;save();playSound(el.dataset.v);renderSheets();break;
    case'snd-test':{playSound(SET().sound==='aus'?'klingel':SET().sound);try{if(SET().vib!==false&&navigator.vibrate)navigator.vibrate(200)}catch(e){}break}
    case'fbk-open':ui.sheet={type:'feedback',draft:{}};renderSheets();break;
    case'fbk-img':filePick('fbkimg');break;
    case'fbk-imgx':if(ui.sheet&&ui.sheet.draft){delete ui.sheet.draft.img;renderSheets()}break;
    case'fbk-send':fbkSend();break;
    case'adm-open':ui.setPage='meldungen';ui.admTab='err';renderSheets();admLoad();break;
    case'adm-load':admLoad();break;
    case'adm-tab':ui.admTab=el.dataset.v;renderSheets();break;
    case'adm-done':admDone(el);break;
    case'wp-tog':wpToggle();break;
    case'wp-test':wpTest();break;
    case'flag':{const k=el.dataset.k;state.settings[k]=!(SET()[k]!==false);save();renderSheets();render();if(k==='weekRecap'||k==='hamNotify')scheduleLife(true);if(k==='widget'&&SET().widget===false){const G=GN();if(G&&G.widgetUpdate)G.widgetUpdate({title:'UPCURVE',big:'Upcurve',line1:'',line2:''}).catch(()=>{})}break}
    case'uni-toggle':{
      const ex=state.exercises.find(x=>x.id===el.dataset.id);
      if(ex){ex.uni=!ex.uni;if(ex.uni&&A)A.exercises.forEach(x=>{if(x.exId===ex.id)x.sets.forEach(st=>{if(st.repsR===''||st.repsR==null)st.repsR=st.reps})});save();render();if(ui.sheet&&ui.sheet.type==='exmenu')renderSheets()}break}
    case'sec-toggle':{const d=ui.sheet.draft,m=el.dataset.m,k=d.sec.indexOf(m);if(k>=0)d.sec.splice(k,1);else d.sec.push(m);d.secTouched=true;renderSheets();break}
    case'wk-info':{const w=state.workouts.find(x=>x.id===el.dataset.id);if(w){ui.sheet={type:'summary',w:w,prs:[],fresh:false};renderSheets();ptCmpRefresh(w)}break}
    case'prog-tab':ui.progTab=el.dataset.v;render();break;
    case'train-tab':ui.trainTab=el.dataset.v;if(ui.tab!=='train')location.hash='#train';else{render();window.scrollTo(0,0)}if(ui.trainTab==='fort')loadPhotos();break;
    case'prestige':{const x=xpInfo();if(x.lv<PRESTIGE_LV)break;const P=PRS();state.prestige={n:P.n+1,base:x.total};save();render();toast('Prestige '+(P.n+1)+' ★ Willkommen zurück auf Level 1');setTimeout(()=>fxRain(90),100);break}
    case'fig-mode':ui.figMode=el.dataset.v;render();break;
    case'rank-view':ui.rankView=el.dataset.v;render();break;
    case'rank-open':ui.sheet={type:'rank',draft:{name:SET().name||'',code:''}};renderSheets();break;
    case'rank-name':{state.settings.name=(ui.sheet.draft.name||'').trim().slice(0,20);save();renderSheets();render();toast('Name gespeichert');break}
    case'rank-copy':copyText(myCode()).then(ok=>toast(ok?'Code kopiert':'Markiere den Code und kopiere ihn von Hand'));break;
    case'rank-add':{
      const f=parseCode(ui.sheet.draft.code);if(!f){toast('Das ist kein gültiger Code');return}
      const k=state.friends.findIndex(x=>x.n.toLowerCase()===f.n.toLowerCase());if(k>=0)state.friends[k]=f;else state.friends.push(f);
      ui.sheet.draft.code='';save();renderSheets();render();toast('„'+f.n+'“ ist in der Rangliste');break}
    case'friend-del':state.friends.splice(i,1);save();renderSheets();render();break;
    case'rec-open':ui.sheet={type:'records',draft:{q:'',sort:'date'}};renderSheets();break;
    case'rec-sort':ui.sheet.draft.sort=el.dataset.v;renderSheets();break;
    case'year-open':{const ys=state.workouts.map(w=>+w.day.slice(0,4));ui.sheet={type:'year',draft:{y:ys.includes(new Date().getFullYear())?new Date().getFullYear():(Math.max(...ys,new Date().getFullYear()))}};renderSheets();break}
    case'year-nav':ui.sheet.draft.y+=(+el.dataset.n);renderSheets();break;
    case'year-share':{const y=el.dataset.y?+el.dataset.y:ui.sheet.draft.y;if(document.getElementById('wrap'))wrapClose();openShareImg('year',y);break}
    case'wrap-open':ui.sheet=null;renderSheets();wrapOpen(+el.dataset.y||new Date().getFullYear());break;
    case'wrap-next':wrapGo(1);break;
    case'wrap-prev':wrapGo(-1);break;
    case'wrap-close':wrapClose();break;
    case'week-share':openShareImg('week');break;
    case'lib-open':ui.sheet={type:'lib',draft:{q:''}};renderSheets();break;
    case'ex-info':ui.sheet={type:'exinfo',draft:{id:el.dataset.id}};renderSheets();break;
    case'std-sex':state.settings.sex=el.dataset.v;save();render();break;
    case'bw-open':ui.sheet={type:'bw',draft:{day:today(),kg:'',goal:state.settings.bwGoal||''}};renderSheets();break;
    case'bw-save':{const d=ui.sheet.draft,kg=num(d.kg),g=num(d.goal);
      if(g>0)state.settings.bwGoal=g;else delete state.settings.bwGoal;
      if(kg>0){if(kg<20||kg>400){toast('Trag ein Gewicht zwischen 20 und 400 kg ein');return}state.bw=(state.bw||[]).filter(x=>x.day!==d.day);state.bw.push({day:d.day,kg:kg});state.bw.sort((a,b)=>a.day<b.day?-1:1)}
      else if(!(g>0)){toast('Trag ein Gewicht ein');return}
      save();ui.sheet=null;render();toast('Gespeichert');break}
    case'bw-del':state.bw=state.bw.filter(x=>x.day!==el.dataset.day);save();render();renderSheets();break;
    case'mtpl-open':openTplEdit(null);break;
    case'mtpl-use':{const t=state.mealTpls.find(x=>x.id===el.dataset.id);if(!t)break;ui.sheet={type:'mtpluse',draft:{id:t.id,type:t.type||guessType(),n:1}};renderSheets();break}
    case'mtpl-del':state.mealTpls=state.mealTpls.filter(x=>x.id!==el.dataset.id);save();renderSheets();render();break;
    case'food-fill':{const f=state.foods.find(x=>x.id===el.dataset.id),g=+el.dataset.g;if(!f)break;const k=g/100;
      state.meals.push(Object.assign({id:uid(),day:ui.foodDay,type:guessType(),name:f.name,g:g,kcal:Math.round(f.kcal*k),p:r1(f.p*k),c:r1(f.c*k),f:r1(f.f*k)},mscale(f,k)));save();render();toast(f.name+' '+g+' g hinzugefügt');break}
    case'set-type':{const row=el.closest('.setrow'),ei=+el.closest('[data-ex]').dataset.ex,st=A.exercises[ei].sets[+row.dataset.set],o=['','w','d','f'];st.t=o[(o.indexOf(st.t||'')+1)%4];if(!st.t)delete st.t;save();render();break}
    case'swap-open':{const e=A.exercises[i];if(!e)break;if(e.sets.some(x=>x.done)){toast('Tausche die Übung, bevor du Sätze abgehakt hast');return}ui.sheet={type:'swap',draft:{i:i}};renderSheets();break}
    case'swap-pick':{const e=A&&A.exercises[ui.sheet.draft.i];if(!e)break;const id=el.dataset.id;e.exId=id;e.sets=e.sets.map(()=>newSetFor(id));e.rest=state.exRest[id]||state.rest;delete e.note;ui.sheet=null;save();render();toast('Ausgetauscht gegen '+exById(id).name);break}
    case'gear-open':ui.sheet={type:'gear',draft:{}};renderSheets();break;
    case'gear-toggle':{const g=(state.settings.gear||EQS.slice()).slice(),k=el.dataset.k,x=g.indexOf(k);if(x>=0)g.splice(x,1);else g.push(k);state.settings.gear=g;save();renderSheets();break}
    case'music-open':ui.sheet={type:'music',draft:{url:state.settings.music||''}};renderSheets();break;
    case'music-save':{const u=(ui.sheet.draft.url||'').trim();if(!/^https:\/\/[^\s]+$/i.test(u)){toast('Der Link muss mit https:// beginnen');return}state.settings.music=u;save();ui.sheet=null;render();toast('Musik-Link gespeichert');break}
    case'music-clear':delete state.settings.music;save();ui.sheet=null;render();break;
    case'tplshare-open':ui.sheet={type:'tplshare',draft:{id:ui.sheet.draft.id}};renderSheets();break;
    case'tplcode-copy':{const t=state.templates.find(x=>x.id===ui.sheet.draft.id);if(t)copyText(tplCode(t)).then(ok=>toast(ok?'Code kopiert':'Kopieren nicht möglich, markiere den Text von Hand'));break}
    case'tplimp-open':ui.sheet={type:'tplimp',draft:{code:''}};renderSheets();break;
    case'qr-scan':qrScan();break;
    case'plan-link':{const t=state.templates.find(x=>x.id===ui.sheet.draft.id);if(!t)break;const u=planUrl(t);if(navigator.share)navigator.share({title:t.name,text:'Mein Trainingsplan „'+t.name+'“ für Upcurve',url:u}).catch(()=>{});else copyText(u).then(ok=>toast(ok?'Link kopiert':'Kopieren nicht möglich'));break}
    case'tplimp-prev':{const o=ui.sheet.draft.prev;const nm=tplImport(o);save();ui.sheet=null;ui.trainTab='train';render();toast('Plan „'+nm+'“ gespeichert');break}
    case'tplimp-do':{const o=tplFromCode(ui.sheet.draft.code)||planFromShort(ui.sheet.draft.code);if(!o){toast('Das ist kein gültiger Plan-Code');return}const nm=tplImport(o);save();ui.sheet=null;render();toast('Plan „'+nm+'“ eingelesen');break}
    case'pause-open':ui.sheet={type:'pause',draft:{kind:'Krank',from:today(),to:addDays(today(),6)}};renderSheets();break;
    case'pause-kind':ui.sheet.draft.kind=el.dataset.v;renderSheets();break;
    case'pause-save':{const d=ui.sheet.draft;if(!d.from||!d.to||d.to<d.from){toast('Das Enddatum muss nach dem Start liegen');return}state.pauses.push({id:uid(),kind:d.kind,from:d.from,to:d.to});save();ui.sheet=null;render();scheduleReminders();toast(d.kind+'-Modus gestartet');break}
    case'pause-end':{const p=pauseNow();if(p){if(p.from>addDays(today(),-1))state.pauses=state.pauses.filter(x=>x!==p);else p.to=addDays(today(),-1)}save();render();scheduleReminders();toast('Pause beendet');break}
    case'bf-open':ui.sheet={type:'bf',draft:{h:state.settings.height||'',age:myAge()||'',neck:state.settings.neck||'',run:false}};renderSheets();break;
    case'bf-calc':{const d=ui.sheet.draft;d.run=true;state.settings.height=d.h;state.settings.age=d.age;state.settings.neck=d.neck;save();renderSheets();break}
    case'bf-save':{const R=bfCalc(ui.sheet.draft);if(R.out.length){const nv=R.out.find(x=>/Navy/.test(x.n));bfPush(r1(nv?nv.v:R.out.reduce((a,x)=>a+x.v,0)/R.out.length));save();ui.sheet=null;render();toast('Gespeichert')}break}
    case'bf-sex':state.settings.sex=el.dataset.v;save();renderSheets();break;
    case'cardio-open':ui.sheet={type:'cardio',draft:{day:today(),type:'Laufen',min:'',km:''}};renderSheets();break;
    case'cardio-save':{const d=ui.sheet.draft,m=Math.round(num(d.min));if(!(m>0)){toast('Trag die Dauer in Minuten ein');return}state.cardio.push({id:uid(),ts:Date.now(),day:d.day||today(),type:d.type,min:m,km:num(d.km)||0});state.cardio.sort((a,b)=>a.day<b.day?-1:1);save();ui.sheet=null;render();toast('Cardio gespeichert');break}
    case'cardio-del':state.cardio=state.cardio.filter(x=>x.id!==el.dataset.id);save();render();break;
    case'steps-open':ui.sheet={type:'steps',draft:{day:today(),n:stepsOn(today())||'',goal:stepGoal()}};renderSheets();break;
    case'steps-add':{const d=ui.sheet.draft;d.n=Math.round(num(d.n))+(+el.dataset.v);renderSheets();break}
    case'steps-save':{const d=ui.sheet.draft,n=Math.round(num(d.n));if(!(n>0)){toast('Trag deine Schritte ein');return}state.steps[d.day||today()]=n;if(num(d.goal)>0)state.settings.stepGoal=Math.round(num(d.goal));save();ui.sheet=null;render();toast('Schritte gespeichert');break}
    case'food-tab':ui.foodTab=el.dataset.v;render();break;
    case'online-open':ui.picker={target:'online',q:'',res:[],loading:false,msg:''};renderSheets();break;
    case'online-go':{const q=(($('#oq')||{}).value||'').trim();if(q.length<2){toast('Gib einen Suchbegriff ein');return}ui.picker.q=q;onlineSearch(q);break}
    case'online-pick':{const x=ui.picker.res[+el.dataset.i];if(x&&tplTakeFood(x.b,x.n)){}else if(x&&ui.sheet&&ui.sheet.type==='meal'){fdSel(ui.sheet.draft,{ico:'🏷️',name:x.n,base:x.b,pg:100,pl:'100 g',src:x.src,save:true})}ui.picker=null;renderSheets();break}
    case'left-open':ui.sheet={type:'left',draft:{}};renderSheets();break;
    case'fast-goal':state.fast.goal=+el.dataset.g;save();render();break;
    case'fast-start':state.fast.start=Date.now();save();render();fastNotify(true);break;
    case'fast-stop':{const f=state.fast,h=(Date.now()-f.start)/36e5;f.log=(f.log||[]).concat([{d:ymd(f.start),h:r1(h),goal:f.goal}]).slice(-60);f.start=0;save();render();fastNotify(false);toast('Fasten beendet: '+fmt(h,1)+' Stunden');break}
    case'caff-del':state.caff=state.caff.filter(x=>x.id!==el.dataset.id);save();render();break;
    case'alc-add':{const c=ALC[i];state.alc.push({id:uid(),day:today(),name:c[0],ml:c[1],pct:c[2]});save();render();break}
    case'alc-del':state.alc=state.alc.filter(x=>x.id!==el.dataset.id);save();render();break;
    case'prepnew-open':ui.sheet={type:'prepnew',draft:{tplId:'',n:'4'}};renderSheets();break;
    case'prep-add':{const d=ui.sheet.draft,n=clamp(Math.round(num(d.n))||1,1,40),p=state.prep.find(x=>x.tplId===d.tplId);if(p)p.n+=n;else state.prep.push({id:uid(),tplId:d.tplId,n:n});save();ui.sheet=null;render();toast('Im Vorrat');break}
    case'prep-copy':{const d=ui.sheet.draft,t=state.mealTpls.find(x=>x.id===d.tplId);if(t)copyText('Einkauf für '+t.name+' ('+(Math.round(num(d.n))||1)+' Portionen)\n'+tplAgg(t,clamp(Math.round(num(d.n))||1,1,40)).join('\n')).then(ok=>toast(ok?'Liste kopiert':'Kopieren nicht möglich'));break}
    case'prep-eat':{const p=state.prep.find(x=>x.id===el.dataset.id),t=p&&state.mealTpls.find(x=>x.id===p.tplId);if(!p||!t)break;logTpl(t,ui.foodDay);p.n--;if(p.n<=0)state.prep=state.prep.filter(x=>x!==p);save();render();toast('„'+t.name+'“ eingetragen');break}
    case'prep-del':state.prep=state.prep.filter(x=>x.id!==el.dataset.id);save();render();break;
    case'duel-start':{const f=state.friends[i];if(!f)break;if(state.duels.some(d=>d.fn===f.n&&d.end>=today())){toast('Mit '+f.n+' läuft schon ein Duell');return}state.duels.push({id:uid(),fn:f.n,start:today(),end:addDays(today(),6),my0:xpInfo().total,fr0:f.xp});save();ui.sheet=null;render();toast('Duell mit '+f.n+' gestartet, 7 Tage');break}
    case'duel-del':state.duels=state.duels.filter(x=>x.id!==el.dataset.id);save();render();break;
    case'report-open':ui.sheet={type:'report',draft:{p:el.dataset.p,off:0}};renderSheets();break;
    case'report-p':ui.sheet.draft.p=el.dataset.v;ui.sheet.draft.off=0;renderSheets();break;
    case'report-nav':ui.sheet.draft.off=Math.max(0,ui.sheet.draft.off+(+el.dataset.n));renderSheets();break;
    case'deload-snooze':state.settings.deloadSnooze=addDays(today(),7);save();render();break;
    case'demo-remove':
      state.workouts=state.workouts.filter(w=>!w.demo);state.meals=state.meals.filter(m=>!m.demo);state.recovery=state.recovery.filter(r=>!r.demo);state.measures=state.measures.filter(m=>!m.demo);
      ui.recDraft=null;save();render();toast('Beispieldaten entfernt');break;
    case'set-lang':state.settings.lang=el.dataset.v;save();persistNow();setTimeout(()=>location.reload(),50);break;
    case'hc-on':{const v=!hcOn();state.settings.hcOn=v;if(!v)state.settings.hc=false;save();if(v)hcRefresh().then(()=>renderSheets());renderSheets();break}
    case'hc-connect':hcConnect();break;
    case'hc-sync':hcSync({manual:true});break;
    case'steps-link':ui.sheet={type:'stepslink'};renderSheets();break;
    case'steps-link-go':state.settings.hcOn=true;save();ui.sheet=null;render();hcConnect();break;
    case'hc-settings':{const G=GN();if(G)G.hcSettings().catch(()=>toast('Health Connect konnte nicht geöffnet werden'));break}
    case'backups-open':openBackups();break;
    case'backup-load':loadBackup(el.dataset.n);break;
    case'nudge-later':state.settings.nudgeSnooze=Date.now()+14*864e5;save();render();break;
  }
  if(undoSnap&&JSON.stringify(state)!==undoSnap)offerUndo(UNDO_ACTS[act],undoSnap);
});
/* Übungen im Training verschieben: ⠿ kurz gedrückt halten (Schutz vor versehentlichem Antippen), dann ziehen.
   Karten klappen zusammen, die gezogene Karte springt an die neue Stelle */
let EXD=null,EXP=null;
document.addEventListener('pointerdown',function(ev){
  const h=ev.target.closest&&ev.target.closest('.exdrag');if(!h||!state.active||EXD)return;
  ev.preventDefault();const card=h.closest('.card.ex');if(!card)return;
  if(EXP)clearTimeout(EXP.t);h.classList.add('hold');
  EXP={id:ev.pointerId,x:ev.clientX,y:ev.clientY,h:h,t:setTimeout(()=>{const p=EXP;EXP=null;h.classList.remove('hold');if(p&&h.isConnected)exdStart(card,h,p.id,p.y)},380)};
});
/* 2.22 Vorlage bearbeiten: Übungen am ⠿ direkt ziehen (ohne Gedrückthalten, der Griff scrollt nicht) */
let TXD=null;
document.addEventListener('pointerdown',function(ev){
  const h=ev.target.closest&&ev.target.closest('.txdrag');if(!h||TXD||!ui.sheet||ui.sheet.type!=='tpl')return;
  const card=h.closest('.card.tx'),sc=card&&card.closest('.sheet');if(!card||!sc)return;ev.preventDefault();
  sc.classList.add('txsort');card.classList.add('drag');try{h.setPointerCapture(ev.pointerId)}catch(e){}
  const r=card.getBoundingClientRect();sc.scrollTop+=r.top+r.height/2-ev.clientY;
  TXD={card:card,sc:sc,id:ev.pointerId,y:ev.clientY};buzz(12);txdScroll();
});
function txdMove(y){const c=TXD.card,p=c.parentNode;let moved=true;
  while(moved){moved=false;const pr=c.previousElementSibling,nx=c.nextElementSibling;
    if(pr&&pr.matches('.card.tx')){const b=pr.getBoundingClientRect();if(y<b.top+b.height/2){p.insertBefore(c,pr);moved=true;buzz(5);continue}}
    if(nx&&nx.matches('.card.tx')){const b=nx.getBoundingClientRect();if(y>b.top+b.height/2){p.insertBefore(c,nx.nextSibling);moved=true;buzz(5)}}}}
function txdScroll(){if(!TXD)return;const b=TXD.sc.getBoundingClientRect(),y=TXD.y,v=y<b.top+70?-(b.top+70-y)/5:y>b.bottom-70?(y-(b.bottom-70))/5:0;if(v){TXD.sc.scrollTop+=v;txdMove(y)}requestAnimationFrame(txdScroll)}
document.addEventListener('pointermove',function(ev){if(!TXD||ev.pointerId!==TXD.id)return;ev.preventDefault();TXD.y=ev.clientY;txdMove(ev.clientY)},{passive:false});
function txdEnd(ev){if(!TXD||ev.pointerId!==TXD.id)return;const T=TXD;TXD=null;T.sc.classList.remove('txsort');T.card.classList.remove('drag');
  const order=[...T.sc.querySelectorAll('.card.tx[data-tx]')].map(x=>+x.dataset.tx),d=ui.sheet&&ui.sheet.draft;
  if(d&&order.length===d.exercises.length&&order.some((v,k)=>v!==k)){const old=d.exercises;d.exercises=order.map(k=>old[k])}
  const st=T.sc.scrollTop;renderSheets();const s2=document.querySelector('.sheet');if(s2)s2.scrollTop=st}
document.addEventListener('pointerup',txdEnd);document.addEventListener('pointercancel',txdEnd);
function exdCancelHold(tap){if(!EXP)return;clearTimeout(EXP.t);EXP.h.classList.remove('hold');EXP=null;if(tap)toast('Zum Verschieben ⠿ gedrückt halten und ziehen')}
function exdStart(card,h,pid,y0){
  document.body.classList.add('exsort');card.classList.add('drag');const ev={clientY:y0,pointerId:pid};
  const r=card.getBoundingClientRect();window.scrollBy(0,r.top+r.height/2-ev.clientY);
  try{h.setPointerCapture(ev.pointerId)}catch(e){}
  EXD={card:card,h:h,id:ev.pointerId,y:ev.clientY};buzz(15);exdScroll();
}
function exdMove(y){
  const c=EXD.card,p=c.parentNode;let moved=true;
  while(moved){moved=false;const pr=c.previousElementSibling,nx=c.nextElementSibling;
    if(pr&&pr.matches('.card.ex')){const b=pr.getBoundingClientRect();if(y<b.top+b.height/2){p.insertBefore(c,pr);moved=true;buzz(5);continue}}
    if(nx&&nx.matches('.card.ex')){const b=nx.getBoundingClientRect();if(y>b.top+b.height/2){p.insertBefore(c,nx.nextSibling);moved=true;buzz(5)}}}
}
function exdScroll(){if(!EXD)return;const y=EXD.y,H=window.innerHeight;const v=y<90?-(90-y)/6:y>H-170?(y-(H-170))/6:0;if(v){window.scrollBy(0,v);exdMove(y)}requestAnimationFrame(exdScroll)}
document.addEventListener('pointermove',function(ev){if(EXP&&ev.pointerId===EXP.id&&Math.hypot(ev.clientX-EXP.x,ev.clientY-EXP.y)>10){exdCancelHold(false);return}if(!EXD||ev.pointerId!==EXD.id)return;ev.preventDefault();EXD.y=ev.clientY;exdMove(ev.clientY)},{passive:false});
function exdEnd(ev){
  if(EXP&&ev.pointerId===EXP.id){exdCancelHold(ev.type==='pointerup');return}
  if(!EXD||ev.pointerId!==EXD.id)return;const c=EXD.card,A=state.active;EXD=null;
  document.body.classList.remove('exsort');c.classList.remove('drag');
  const order=[...c.parentNode.querySelectorAll('.card.ex[data-ex]')].map(x=>+x.dataset.ex),srt=order.slice().sort((x,y)=>x-y);
  let moved=null;
  if(A&&order.some((v,k)=>v!==srt[k])){const old=A.exercises,sw=ui.sw&&old[ui.sw.ei];moved=old[+c.dataset.ex];
    A.exercises=old.filter((_,k)=>order.indexOf(k)<0).concat(order.map(k=>old[k]));if(sw)ui.sw.ei=A.exercises.indexOf(sw);save()}
  render();const nc=moved&&document.querySelector('.card.ex[data-ex="'+A.exercises.indexOf(moved)+'"]');if(nc&&nc.scrollIntoView)nc.scrollIntoView({block:'center'});
}
document.addEventListener('pointerup',exdEnd);document.addEventListener('pointercancel',exdEnd);
/* Satz-Eingabe: Enter/OK auf der Tastatur springt von kg zu Wdh, bei Wdh wird der Satz abgehakt (graue Vorschläge werden übernommen) */
document.addEventListener('keydown',function(ev){
  if(ev.key!=='Enter')return;const t=ev.target;if(!t||!t.dataset||!t.dataset.f)return;const row=t.closest('.setrow');if(!row)return;
  ev.preventDefault();if(t.dataset.f==='kg'){const r=row.querySelector('[data-f="reps"]');if(r){r.focus();return}}
  t.blur();const c=row.querySelector('.chk');if(c&&c.getAttribute('aria-pressed')!=='true')c.click();
});
document.addEventListener('input',function(ev){
  const t=ev.target;
  if(t.dataset.rps){applyRest(t.dataset.rps,RSTEPS[+t.value],false);return}
  if(t.id==='pq'&&ui.picker){ui.picker.q=t.value;$('#plist').innerHTML=ui.picker.target==='food'?foodPickerList():pickerList();return}
  if(t.classList&&t.classList.contains('ci2-r')){const b=$('#cisl');if(b)b.textContent=fmtHM(+t.value)+' h'}
  if(t.dataset.a==='wnote'&&state.active){state.active.note=t.value;save();return}
  if(t.dataset.a==='exnote'&&state.active){const ei=t.dataset.ei!=null?+t.dataset.ei:+t.closest('[data-ex]').dataset.ex;state.active.exercises[ei].note=t.value;save();return}
  if(t.dataset.a==='name'&&state.active){state.active.name=t.value;save();return}
  if(t.dataset.f&&state.active){
    const row=t.closest('.setrow');if(!row)return;
    const e=state.active.exercises[+t.closest('[data-ex]').dataset.ex],s=e.sets[+row.dataset.set];
    const ex=exById(e.exId),R=exRatio(ex);
    const f=t.dataset.f;s.ty=s.ty||{};
    if(t.value===''&&t.dataset.au!=null){s[f]=t.dataset.au;delete s.ty[f];t.classList.add('au')}
    else{s[f]=f==='kg'&&R!==1&&t.value!==''?String(r2(num(t.value)*R)):t.value;s.ty[f]=1;t.classList.remove('au')}
    if(f==='reps'&&ex.uni)s.repsR=s.reps;
    if(f==='kg'&&s.kg!==''){const si=+row.dataset.set,sec=t.closest('[data-ex]');
      e.sets.forEach((x,k)=>{if(k<=si||x.done||(x.ty&&x.ty.kg)||(x.t==='w')!==(s.t==='w'))return;x.kg=s.kg;
        const inp=sec.querySelector('.setrow[data-set="'+k+'"] [data-f="kg"]');if(inp&&inp.dataset.au!=null){inp.dataset.au=s.kg;inp.placeholder=String(R===1?s.kg:r2(num(s.kg)/R))}})}
    save();
    const st=activeStats();$('#lsets').textContent=st.sets;$('#lvol').textContent=fmt(st.vol)+' kg';return}
  if(tplInput(t))return;
  if(ui.sheet&&ui.sheet.draft){
    const d=ui.sheet.draft;
    if(t.dataset.ai!==undefined&&d.ai){const x=d.ai.items[+t.dataset.ai];if(x){x.g=t.value;const k=$('#aik'+t.dataset.ai);if(k)k.textContent=fmt(aiKcal(x))+' kcal';const o=$('#aitot');if(o)o.innerHTML=aiTot(d)}return}
    if(t.dataset.di!==undefined){d.exercises[+t.dataset.di][t.dataset.df]=t.value;return}
    if(t.dataset.d){
      d[t.dataset.d]=t.value;
      if(ui.sheet.type==='caff'&&d.custom&&t.dataset.d==='mg'){const pos=t.selectionStart;renderSheets();const i=document.querySelector('.sheet [data-d="mg"]');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}}
      if(ui.sheet.type==='meal'){
        if(t.dataset.d==='q'){document.querySelectorAll('.fdtabs,.fdfoot,.fdai').forEach(c=>{c.hidden=!!t.value});fdListPaint()}
        else if(t.dataset.d!=='name'&&t.dataset.d!=='desc')fdLivePaint();
      }
      if(ui.sheet.type==='goals'){const g=$('#goalcal');if(g)g.textContent='Die Makros ergeben '+fmt(4*num(d.p)+4*num(d.c)+9*num(d.f))+' kcal.'}
      if(ui.sheet.type==='calc'){const o=$('#calcout');if(o)o.innerHTML=calcOut(d)}
      if(ui.sheet.type==='goal'){const g=$('#gcoach');if(g)g.innerHTML=goalCoachPreview(d);if(AIX.goal&&AIX.goal.text){delete AIX.goal}}
      if(ui.sheet.type==='wktime'){const g=$('#wtinfo');if(g)g.textContent=wtInfo(wtCalc(d))}
      if(ui.sheet.type==='bodygoal'){const g=$('#bgprev'),k=num(d.kg);if(AIX.body&&AIX.body.text)delete AIX.body;if(g)g.innerHTML=k>30&&bodyGoalPlan(k,num(d.bf))?bodyGoalHtml(bodyGoalPlan(k,num(d.bf)),k,num(d.bf)):'<p class="small muted" style="margin:0">Trag ein Wunschgewicht ein.</p>'}
      if(ui.sheet.type==='records'&&t.dataset.d==='q'){const l=$('#recl');if(l)l.innerHTML=recordsHtml(d.q,d.sort)}
      if(ui.sheet.type==='lib'&&t.dataset.d==='q'){const l=$('#liblist');if(l)l.innerHTML=libListHtml(d.q)}
      if(ui.sheet.type==='exlist'&&t.dataset.d==='q'){const l=$('#exlist');if(l)l.innerHTML=exListHtml(d.q)}
      if(ui.sheet.type==='foods'&&t.dataset.d==='q'){const l=$('#foodlist');if(l)l.innerHTML=foodsListHtml(d.q)}
    }
  }
});
document.addEventListener('click',function(ev){
  const g=ev.target&&ev.target.closest?ev.target.closest('#recfig .mu'):null;if(!g||!state)return;
  ui.musSel=ui.musSel===g.dataset.m?null:g.dataset.m;render();
});
setInterval(()=>{if(state&&ui.tab==='food'&&ui.foodTab==='extras'&&!ui.sheet&&!ui.picker&&(state.fast&&state.fast.start>0||ui.foodX==='caff'))render()},60000);
document.addEventListener('input',function(ev){const t=ev.target;if(t&&t.id==='setq'){const q=t.value.trim().toLowerCase();document.querySelectorAll('#sheet .setlrow').forEach(r=>{r.hidden=!!q&&!(r.dataset.kw||'').includes(q)});document.querySelectorAll('#sheet .setlist').forEach(c=>{const v=[...c.children].some(r=>!r.hidden);c.hidden=!v;const l=c.previousElementSibling;if(l&&l.classList.contains('setg'))l.hidden=!v});return}if(t&&t.id==='cropz'&&ui.crop){const c=ui.crop,nz=+t.value,f=nz/c.z;c.z=nz;c.x*=f;c.y*=f;cropPaint();return}if(t&&t.id==='cmprng'){ui.pvX=+t.value;const c=document.querySelector('.cmpv');if(c)c.style.setProperty('--x',t.value+'%')}});
document.addEventListener('change',function(ev){
  const t=ev.target,k=t.dataset.actChange;
  if(t.id==='gpick'){const f=t.files&&t.files[0],kd=t.dataset.k;t.value='';if(kd==='av'){if(ui.sheet&&ui.sheet.type==='profedit')ui.cropBack=true;avatarPick(f)}else if(kd==='photo')addPhoto(f);else if(kd==='meal')mealPhotoPick(f);else if(kd==='aifood')aiRun(f);else if(kd==='ailabel')aiLabel(f);else if(kd==='fbkimg')fbkImg(f);return}
  if(t.dataset.mc&&ui.sheet&&ui.sheet.type==='mealcfg'){const [i,k]=t.dataset.mc.split(':'),d=ui.sheet.draft,m=d.list[+i];if(!m)return;m[k]=t.value;return}
  if(t.dataset.me){const k=t.dataset.me,v=t.value.trim(),S=state.settings;
    if(k==='name')S.name=v.slice(0,24);
    else if(k==='bday'){if(!v||ageFrom(v))S.bday=v}
    else if(k==='height'){const h=num(v);if(!v)S.height='';else if(h>100&&h<250)S.height=String(Math.round(h));else{toast('Gib deine Größe in cm ein, z. B. 180');return}}
    else if(k==='kg'){const kg=num(v);if(kg>=30&&kg<=400){state.bw=(state.bw||[]).filter(x=>x.day!==today());state.bw.push({day:today(),kg:r1(kg)})}else if(v){toast('Gib dein Gewicht in kg ein');return}}
    save();renderSheets();if(k==='name'||k==='kg')render();return}
  if(t.id==='photofile'){addPhoto(t.files&&t.files[0]);t.value='';return}
  if(t.id==='avfile'){avatarPick(t.files&&t.files[0]);t.value='';return}
  if(t.id==='mealphoto'){mealPhotoPick(t.files&&t.files[0]);t.value='';return}
  if(t.id==='impfile'){handleImport(t.files&&t.files[0]);t.value='';return}
  if(t.id==='extfile'){impFile(t.files&&t.files[0]);t.value='';return}
  if(t.dataset.imp!=null&&ui.sheet&&ui.sheet.type==='extimp'){const P=ui.sheet.draft.res;if(P&&P.names[+t.dataset.imp])P.map[P.names[+t.dataset.imp][0]]=t.value;return}
  if(t.dataset.a==='exrest'&&state.active){const e=state.active.exercises[+t.closest('[data-ex]').dataset.ex];e.rest=+t.value;state.exRest[e.exId]=+t.value;save();return}
  if(t.dataset.pl!==undefined&&ui.sheet&&ui.sheet.type==='plan'){ui.sheet.draft.plan[t.dataset.pl]=t.value;return}
  if(t.dataset.xc&&ui.sheet&&ui.sheet.draft&&ui.sheet.draft.extra){const x=ui.sheet.draft.extra,k=t.dataset.xc;x[k]=Object.assign({t:(REM.find(r=>r[0]===k)||[])[2]},x[k],{on:t.checked});return}
  if(t.dataset.xt&&ui.sheet&&ui.sheet.draft&&ui.sheet.draft.extra){const x=ui.sheet.draft.extra,k=t.dataset.xt;x[k]=Object.assign({},x[k],{t:t.value});return}
  if(t.dataset.bed){state.settings.bed=t.value||'23:00';save();render();return}
  if(t.dataset.gearOn&&state.settings){state.settings.gearOn=t.checked;save();return}
  if(t.dataset.rps){save();return}
  if(t.dataset.dCheck&&ui.sheet&&ui.sheet.draft){ui.sheet.draft[t.dataset.dCheck]=t.checked;if(t.dataset.dCheck==='uni')ui.sheet.draft.uniTouched=true;return}
  if(t.dataset.d&&ui.sheet&&ui.sheet.draft&&t.tagName==='SELECT'){
    const d=ui.sheet.draft;d[t.dataset.d]=t.value;
    if(ui.sheet.type==='goal'){const g=$('#gcoach');if(g)g.innerHTML=goalCoachPreview(d)}
    if(ui.sheet.type==='exedit'){
      if(t.dataset.d==='muscle'){d.sec=d.secTouched?(d.sec||[]).filter(x=>x!==d.muscle):guessSec(d.name,d.muscle);renderSheets()}
      else if(t.dataset.d==='eq')renderSheets();
    }
    return}
  if(!k)return;
  if(k==='cmpA'){ui.cmpA=t.value;render()}
  else if(k==='cmpB'){ui.cmpB=t.value;render()}
  else if(k==='progEx'){ui.progEx=t.value;render()}
  else if(k==='ci-hr'){recSet('hr',num(t.value)||'')}
  else if(k==='ci-sl'){recSet('sleep',+t.value)}
  else if(k==='ci-kg'){recSet('kg',num(t.value)||'')}
});
function route(){
  if((location.hash||'').indexOf('#friend=')===0){const fc=frFromQr(location.hash);history.replaceState(null,'','#home');ui.tab='home';render();ui.sheet={type:'friends',draft:{code:fc}};renderSheets();return}
  if((location.hash||'').indexOf('#rec=')===0){const o=recFromShort(location.hash);history.replaceState(null,'','#food');ui.tab='food';ui.foodTab='vorlagen';render();if(o){ui.sheet={type:'recimp',draft:{o:o}};renderSheets()}else toast('Der Rezept-Link ist beschädigt');return}
  if((location.hash||'').indexOf('#plan=')===0){const o=planFromShort(location.hash);history.replaceState(null,'','#train');if(o){ui.tab='train';render();ui.sheet={type:'tplimp',draft:{code:'',prev:o}};renderSheets();return}}
  const h=(location.hash||'').replace('#','');
  const al=TAB_ALIAS[h];if(al){if(al[1])ui.trainTab=al[1];history.replaceState(null,'','#'+al[0]);}
  const h2=al?al[0]:h,t=TABS.find(x=>x[0]===h2);ui.tab=t?t[0]:'home';
  if(ui.tab!=='recovery')ui.recDraft=ui.recDraft;
  render();window.scrollTo(0,0);
  const mn=$('#main');mn.classList.add('enter');if(ui.slide){mn.classList.add(ui.slide==='l'?'sl':'sr');ui.slide=null}
  if(ui.tab==='train'&&ui.trainTab==='fort')loadPhotos();
}
window.addEventListener('hashchange',route);
let tsx=0,tsy=0,tsEl=null;
document.addEventListener('touchstart',e=>{const t=e.touches[0];tsx=t.clientX;tsy=t.clientY;tsEl=e.target},{passive:true});
document.addEventListener('touchend',e=>{
  if(ui.sheet||ui.picker||!state)return;
  const t=e.changedTouches[0],dx=t.clientX-tsx,dy=t.clientY-tsy;
  if(Math.abs(dx)<80||Math.abs(dy)>45||Math.abs(dx)<Math.abs(dy)*2.2)return;
  if(tsEl&&tsEl.closest&&tsEl.closest('input,select,textarea,.chips,.tblwrap,.rng,.rest,.photos'))return;
  const i=TABS.findIndex(x=>x[0]===ui.tab),j=i+(dx<0?1:-1);
  if(j<0||j>=TABS.length)return;
  ui.slide=dx<0?'l':'r';location.hash=TABS[j][0];
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state)dailyOpen();if(document.hidden&&state)scheduleLife(false);if(!document.hidden&&state&&state.active)wake(true);tick();if(!document.hidden&&state)hcRefresh().then(()=>hcSync({}));});

/* ---------- Rückgängig ---------- */
const UNDO_ACTS={'mly-day':'Von gestern übernommen','fd-tpldel':'Rezept gelöscht','ev-del':'Termin gelöscht','ev-skip':'Termin entfernt','task-del':'Aufgabe gelöscht','task-clear':'Erledigte gelöscht','rm-set':'Satz entfernt','rm-ex':'Übung entfernt','cancel-workout':'Training verworfen','del-tpl':'Vorlage gelöscht','del-wk':'Training gelöscht','food-del':'Mahlzeit gelöscht','ex-del':'Übung gelöscht','goal-del':'Ziel gelöscht','meas-del':'Messung gelöscht','supp-del':'Supplement gelöscht','foods-del':'Lebensmittel gelöscht','friend-del':'Freund entfernt','bw-del':'Gewicht gelöscht','mtpl-del':'Vorlage gelöscht','cardio-del':'Cardio-Einheit gelöscht','caff-del':'Eintrag gelöscht','alc-del':'Eintrag gelöscht','prep-del':'Meal-Prep gelöscht','duel-del':'Duell gelöscht','demo-remove':'Beispieldaten entfernt','import-apply':'Backup eingespielt'};
function offerUndo(msg,snap){ui.undo={snap:snap};toast(msg,true)}
function undoLast(){
  const u=ui.undo;if(!u)return;ui.undo=null;
  try{state=Object.assign(defaultState(),JSON.parse(u.snap))}catch(e){toast('Rückgängig nicht möglich');return}
  ui.recDraft=null;save();applyTheme();
  if(state.active)wake(true);
  render();toast('Wiederhergestellt');
}

/* ---------- Pausen-Timer im Sperrbildschirm ---------- */
/* Nächster offener Satz: erst in der gerade trainierten Übung, sonst die nächste Übung danach (2.17: nach dem letzten Satz steht die neue Übung da) */
function restNext(){
  const A=state.active;if(!A)return'';const L=A.exercises,R=ui.rest;
  let k=R&&R.exId?L.findIndex(x=>x.exId===R.exId&&x.sets.some(s=>!s.done)):-1;
  if(k<0){const from=R&&R.exId?L.findIndex(x=>x.exId===R.exId):-1;for(let d=1;d<=L.length&&k<0;d++){const j=(Math.max(from,-1)+d)%L.length;if(L[j].sets.some(s=>!s.done))k=j}}
  if(k<0)return tl('Alle Sätze geschafft. Tippe auf Fertig.');
  const e=L[k],j=e.sets.findIndex(s=>!s.done),s=e.sets[j],ex=exById(e.exId),Rt=exRatio(ex),TM=isTimed(e.exId),kg=num(s.kg);
  return tl('Danach:')+' '+tl(ex.name)+' · '+tl('Satz')+' '+(j+1)+' '+tl('von')+' '+e.sets.length+(TM?(num(s.reps)?' · '+s.reps+' s':''):(kg>0?' · '+fmt(Rt===1?kg:kg/Rt,2)+' kg':'')+(num(s.reps)?' × '+s.reps:''));
}
const GN=()=>{const c=CAP();return c&&c.GymNative};
async function restNative(end){
  const G=GN();if(!G)return;
  try{
    if(end==null||SET().lockTimer===false){await G.restStop();return}
    const nx=restNext();
    await G.restStart({end:end,title:tl('Pause läuft'),body:nx||tl('Tippe hier, um zur App zu wechseln.'),channel:tl('Pausen-Timer')});
  }catch(e){}
}

/* ---------- Bildschirmzeit (alte Daten, zählen noch für Punkte) ---------- */
/* ---------- Widget (Android, optional) ---------- */
let widgetT=0;
function widgetSoon(){const G=GN();if(!G||!G.widgetUpdate||SET().widget===false)return;clearTimeout(widgetT);widgetT=setTimeout(widgetPush,1500)}
/* Widget (Android): Texte + Hamster als PNG (nur wenn sich sein Aussehen ändert) */
let WHK='';
function hamPng(svg,px){return new Promise(res=>{try{
  const img=new Image(),c=document.createElement('canvas');c.width=c.height=px;
  img.onload=()=>{try{const g=c.getContext('2d');g.drawImage(img,0,0,px,px);res(c.toDataURL('image/png'))}catch(e){res('')}};img.onerror=()=>res('');
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+px+'" height="'+px+'" '));
}catch(e){res('')}})}
async function widgetPush(){
  const G=GN();if(!G||!G.widgetUpdate||!state)return;
  try{
    const x=xpInfo(),ds=x.dstreak,t=today(),qs=dayQuests(t),open=qs.filter(q=>!q.done),n=nextTemplate();
    const T=totals(dayMeals(t)),Gl=state.goals||{},pc=(a,b)=>b>0?Math.round(clamp(a/b*100,0,100)):0;
    const mood0=hamMood(),mood=['angry','love','cheer'].includes(mood0)?'happy':mood0,st=hamStage(x.lv),o=hamOpts();
    const L=hamOn()?hamLines():[],say=L.length?L[(new Date().getDate()+new Date().getHours())%L.length]:'';
    const mon=addDays(t,-((parseDay(t).getDay()+6)%7));
    const week=[0,1,2,3,4,5,6].map(k=>{const d=addDays(mon,k),v=ds.st[d];return WD[parseDay(d).getDay()].slice(0,2)+' '+(v==='ok'?'●':v==='frz'?'❄':v==='pause'?'–':d===t?'◐':d>t?'·':'○')}).join('  ');
    const acc=(getComputedStyle(document.documentElement).getPropertyValue('--accent')||'').trim();
    const data={title:'UPCURVE · LEVEL '+x.lv,big:'🔥 '+ds.cur+' '+tl(ds.cur===1?'Tag':'Tage'),
      sub:tl('Level')+' '+x.lv+' · '+(open.length?open.length+' '+tl('offen'):tl('alles erledigt ✓')),
      lvPct:Math.round(x.pct||0),say:say,
      goals:qs.map(q=>(q.done?'✓ ':'○ ')+tl(q.t)).join('   '),
      line1:open.length?tl('Offen')+': '+open.map(q=>tl(q.t)).join(', '):tl('Heute alles erledigt ✓'),
      line2:state.active?tl('Training läuft')+': '+state.active.name:n?tl('Nächstes')+': '+tl(n.t.name):'',
      kcalT:tl('Kalorien')+'  '+fmt(T.kcal)+' / '+fmt(Gl.kcal||0)+' kcal',kcalPct:pc(T.kcal,Gl.kcal),
      protT:tl('Protein')+'  '+fmt(T.p)+' / '+fmt(Gl.p||0)+' g',protPct:pc(T.p,Gl.p),
      week:week,acc:/^#[0-9a-f]{6}$/i.test(acc)?acc:''};
    const hk=[st,mood,o.fur,o.out,o.glow?1:0,o.chub?1:0,hamOn()?1:0].join('|');
    if(hk!==WHK){const png=await hamPng(hamSvg(st,mood,'',o),192);if(png){data.ham=png;WHK=hk}}
    G.widgetUpdate(data).catch(()=>{WHK=''});
  }catch(e){}
}
/* ---------- Health Connect ---------- */
const HC={status:null,granted:{},busy:false,last:0};
/* Health Connect/Uhr nur, wenn in den Einstellungen eingeschaltet (früher verbunden zählt als an) */
const hcOn=()=>!!(GN()&&state&&state.settings&&(state.settings.hcOn===true||(state.settings.hcOn==null&&state.settings.hc)));
async function hcRefresh(){
  const G=GN();if(!G||!hcOn())return;
  try{const r=await G.hcStatus();HC.status=r.status;HC.granted=r.granted||{}}catch(e){HC.status='error'}
}
async function hcConnect(){
  const G=GN();if(!G)return;
  await hcRefresh();
  if(HC.status==='unavailable'||HC.status==='update'){try{await G.hcInstall()}catch(e){}return}
  try{
    const r=await G.hcRequest();HC.granted=r.granted||{};
    if(!Object.values(HC.granted).some(Boolean)){toast('Keine Berechtigung erteilt');renderSheets();return}
    state.settings.hc=true;if(!state.settings.hcSince)state.settings.hcSince=Date.now();save();
    await hcSync({manual:true});
  }catch(e){toast('Health Connect ist nicht erreichbar')}
  renderSheets();
}
async function hcSync(o){
  o=o||{};
  const G=GN();if(!G||!state||!state.settings.hc||!hcOn()||HC.busy)return;
  if(!o.manual&&!o.force&&Date.now()-HC.last<5*60000)return;
  HC.busy=true;
  try{
    const r=await G.hcRead({days:o.manual?30:14});
    HC.granted=r.granted||HC.granted;HC.status='available';
    const t=today();let nSteps=0,nKg=0,nW=0;
    state.steps=state.steps||{};
    Object.keys(r.steps||{}).forEach(d=>{const n=Math.round(r.steps[d]);if(n>(state.steps[d]||0)){state.steps[d]=n;nSteps++}});
    state.bw=state.bw||[];
    Object.keys(r.weight||{}).forEach(d=>{const kg=Math.round(r.weight[d]*10)/10;if(kg>=20&&kg<=400&&!state.bw.some(x=>x.day===d)&&!state.recovery.some(x=>x.day===d&&x.kg>0)){state.bw.push({day:d,kg:kg,hc:1});nKg++}});
    state.bw.sort((a,b)=>a.day<b.day?-1:1);
    state.hcData={sleep:r.sleep||{},rhr:r.rhr||{}};
    const d=ui.recDraft;
    if(d&&d.day===t&&!state.recovery.some(x=>x.day===t)){if(r.sleep&&r.sleep[t])d.sleep=r.sleep[t];if(r.rhr&&r.rhr[t]&&!d.hr)d.hr=r.rhr[t]}
    if(state.settings.hcWrite!==false&&HC.granted.workouts){
      const since=state.settings.hcSince||Date.now(),list=state.workouts.filter(w=>!w.hc&&!w.demo&&(w.end||w.start)>=since-864e5);
      if(list.length){
        const res=await G.hcWriteWorkouts({workouts:list.map(w=>({id:w.id,start:w.start,end:w.end||w.start+36e5,title:tl(w.name)||'Training',notes:w.note||''}))});
        nW=res.written||0;list.forEach(w=>{w.hc=1});
      }
    }
    HC.last=Date.now();state.settings.hcLast=HC.last;save();
    const act=document.activeElement;
    if(!(act&&/INPUT|TEXTAREA|SELECT/.test(act.tagName)))render();else renderSheets();
    if(o.manual){
      const parts=[];if(nSteps)parts.push(nSteps+' '+(nSteps===1?'Tag Schritte':'Tage Schritte'));if(nKg)parts.push(nKg+' '+(nKg===1?'Gewicht':'Gewichte'));if(nW)parts.push(nW+' '+(nW===1?'Training eingetragen':'Trainings eingetragen'));
      toast(parts.length?'Abgeglichen: '+parts.join(', '):'Abgeglichen, nichts Neues');
    }
  }catch(e){if(o.manual)toast('Abgleich mit Health Connect fehlgeschlagen')}
  HC.busy=false;
}
function hcSection(sw){
  if(!GN())return'';
  const tg='<div class="swrow"><div><b>Health Connect und Uhr</b><small class="muted" style="display:block">Schritte, Gewicht, Schlaf und Ruhepuls aus Google Fit, Samsung Health, Fitbit, Garmin oder deiner Uhr übernehmen.</small></div><button class="switch" role="switch" data-act="hc-on" aria-checked="'+hcOn()+'" aria-label="Health Connect und Uhr"></button></div>';
  if(!hcOn())return'<section><div class="label">Uhr und Gesundheitsdaten</div><div class="card stack">'+tg+'</div></section>';
  const on=state.settings.hc,g=HC.granted||{};
  const names=[['steps','Schritte'],['weight','Gewicht'],['sleep','Schlaf'],['rhr','Ruhepuls'],['workouts','Trainings eintragen']].filter(x=>g[x[0]]).map(x=>x[1]);
  let h='<section><div class="label">Uhr und Gesundheitsdaten</div><div class="card stack">'+tg;
  if(HC.status==='unavailable'||HC.status==='update'){
    h+='<p class="small muted" style="margin:0">'+(HC.status==='update'?'Health Connect muss aktualisiert werden.':'Health Connect ist auf diesem Handy nicht installiert.')+' Damit holt die App Schritte, Gewicht, Schlaf und Ruhepuls automatisch.</p><button class="btn" data-act="hc-connect">Health Connect installieren</button>';
  }else if(on&&names.length){
    h+='<div><b>Verbunden</b><small class="muted" style="display:block">Freigegeben: '+names.join(', ')+'.</small></div>'+
      '<div class="row"><button class="btn grow" data-act="hc-sync">Jetzt abgleichen</button><button class="btn grow" data-act="hc-settings">Berechtigungen</button></div>'+
      sw('hcWrite','Trainings in Health Connect eintragen','Abgeschlossene Trainings erscheinen dann auch in anderen Fitness-Apps.')+
      (state.settings.hcLast?'<p class="small muted" style="margin:0">Letzter Abgleich: '+agoTxt(state.settings.hcLast)+'</p>':'');
  }else{
    h+='<div><b>Nicht verbunden</b><small class="muted" style="display:block">Holt Schritte, Gewicht, Schlaf und Ruhepuls automatisch von deinem Handy oder deiner Uhr.</small></div><button class="btn primary" data-act="hc-connect">Mit Health Connect verbinden</button>';
  }
  return h+'</div></section>';
}

/* ---------- Backups: Tagesstände und Hinweis ---------- */
const BK_DIR='GymTracker/Verlauf',BK_KEEP=14;
async function listBackups(F){
  const r=await F.readdir({path:BK_DIR,directory:'DOCUMENTS'});
  return(r.files||[]).map(f=>typeof f==='string'?{name:f}:{name:f.name,size:f.size}).filter(f=>/^backup-\d{4}-\d\d-\d\d\.json$/.test(f.name)).map(f=>Object.assign(f,{day:f.name.slice(7,17)})).sort((a,b)=>a.name<b.name?1:-1);
}
async function pruneBackups(F){
  const l=await listBackups(F);
  for(const f of l.slice(BK_KEEP)){try{await F.deleteFile({path:BK_DIR+'/'+f.name,directory:'DOCUMENTS'})}catch(e){}}
}
async function openBackups(){
  const F=CAP()&&CAP().Filesystem;if(!F)return;
  ui.importData=null;ui.sheet={type:'backups',list:null};renderSheets();
  try{const l=await listBackups(F);if(ui.sheet&&ui.sheet.type==='backups'){ui.sheet.list=l;renderSheets()}}
  catch(e){if(ui.sheet&&ui.sheet.type==='backups'){ui.sheet.list=[];ui.sheet.err=!/exist|not found|does not/i.test(String(e&&e.message||e));renderSheets()}}
}
async function loadBackup(name){
  const F=CAP()&&CAP().Filesystem;if(!F||!/^backup-[\d-]+\.json$/.test(name||''))return;
  try{
    const r=await F.readFile({path:BK_DIR+'/'+name,directory:'DOCUMENTS',encoding:'utf8'});
    const j=JSON.parse(typeof r.data==='string'?r.data:'null'),st=j&&j.state?j.state:j;
    if(!st||!Array.isArray(st.workouts)||!Array.isArray(st.exercises))throw new Error('format');
    st.meals=st.meals||[];ui.importData=st;renderSheets();
    const sh=document.querySelector('#sheet .sheet');if(sh)sh.scrollTop=0;
  }catch(e){toast('Dieser Stand lässt sich nicht lesen')}
}
function importCard(im){
  return im?'<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Backup gefunden</b><span class="small muted">'+im.workouts.length+' Trainings, '+im.meals.length+' Mahlzeiten, '+im.exercises.length+' Übungen. Das ersetzt alle Daten in der App.</span><button class="btn danger" data-act="import-apply" data-confirm="1">Daten ersetzen</button></div>':'';
}
function agoTxt(ts){
  const d=Math.floor((Date.now()-ts)/864e5);
  if(d<1){const h=Math.floor((Date.now()-ts)/36e5);return h<1?'gerade eben':'vor '+h+' Std.'}
  return d===1?'gestern':'vor '+d+' Tagen';
}
function backupNudge(){
  const st=state.settings,real=state.workouts.filter(w=>!w.demo);
  if(real.length<5||(st.nudgeSnooze||0)>Date.now())return'';
  const ref=st.lastExport||real[0].start;
  if(Date.now()-ref<30*864e5)return'';
  return'<section><div class="card stack"><div><b>Sichere deine Daten auch außerhalb des Handys</b><small class="muted" style="display:block">'+(st.lastExport?'Die letzte externe Sicherung ist '+agoTxt(st.lastExport)+'.':'Du hast noch nie ein Backup außerhalb der App gespeichert.')+' Wähle nach dem Tippen Google Drive oder eine andere Cloud.</small></div><div class="row"><button class="btn primary grow" data-act="export" data-k="json">Backup sichern</button><button class="btn ghost" data-act="nudge-later">Später</button></div></div></section>';
}

/* ---------- Sprache ---------- */
const I18N={dict:null,vals:null,re:null,cache:new Map(),obs:null};
const NUMRE=/\d+(?:[.,:]\d+)*/g,TR_ATTRS=['placeholder','aria-label','title'];
const fbase=s=>fnorm(String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
const NMC=new Map();
function nmHay(n){let h=NMC.get(n);if(!h){const en=(window.GT_EN||{})[n]||'',al=EX_ALIAS[n]||'',t=[n,en,al].map(x=>fnorm(x)+' | '+fbase(x)).join(' | ');h=[t,t.replace(/ /g,'')];if(NMC.size>3000)NMC.clear();NMC.set(n,h)}return h}
function nmHit(n,q){n=String(n||'');const Q=fnorm(q);if(!Q)return true;
  const H=nmHay(n),hay=H[0],hayC=H[1];
  return Q.split(' ').every(w=>hay.includes(w)||hayC.includes(w))||hayC.includes(Q.replace(/ /g,''))}
/* Zusätzliche Suchwörter (Gym-Slang, englische Varianten) für Übungen */
const EX_ALIAS={'Bankdrücken':'bench press flat bench','Kniebeugen':'squat back squat','Kreuzheben':'deadlift','Klimmzüge':'pull ups pullups','Klimmzüge Untergriff':'chin ups chinups','Liegestütze':'push ups pushups','Latziehen':'lat pulldown','Schulterdrücken':'ohp overhead press','Military Press':'ohp overhead press','Rumänisches Kreuzheben':'rdl romanian deadlift','Hip Thrust':'glute','Beinpresse':'leg press','Seitheben':'lateral raises side raises','Hammercurls':'hammer curls','Trizepsdrücken Kabel':'pushdown','Trizepsdrücken Seil':'rope pushdown','Hackenschmidt':'hack squat','Wadenheben stehend':'calf raises','Hängendes Beinheben':'hanging leg raises','Plank':'unterarmstütz','Shrugs':'schulterheben','Dips':'barren','Face Pulls':'facepull','Butterfly Maschine':'pec deck','Reverse Butterfly':'rear delt reverse pec deck','Muscle-ups':'muscleup','Australian Pull-ups':'rudern körpergewicht inverted rows','Pistol Squats':'einbeinige kniebeuge','Handstand-Liegestütze':'hspu','L-Sit':'l sit','Dead Hang':'hängen','Wandsitzen':'wall sit','Burpees':'burpee','Pendelkniebeuge':'pendulum','Kettlebell Swings':'kb swing'};
function tl(s){
  if(LANG!=='en'||s==null||!I18N.dict)return s;
  return trText(String(s));
}
function trText(s){
  const t=s.trim();
  if(!t||!/[A-Za-zÄÖÜäöüß]/.test(t)||I18N.vals.has(t))return s;
  let c=I18N.cache.get(t);
  if(c===undefined){c=trCore(t);I18N.cache.set(t,c)}
  if(c===t)return s;
  const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0];
  return lead+c+trail;
}
/* Ganzer Text -> Text mit Zahlen als # -> in Teilstücke zerlegen (· , ( ) : …) und jedes ganz übersetzen.
   Erst ganz zum Schluss einzelne bekannte Wörter ersetzen. Markennamen bleiben. */
const KEEP=/^(gymapp-.*|Hamsti|Hamster|Cap|.{1,30}, locked: .{1,60}|Tap .{1,20}|.{1,20} says something|Add [\d½]+ .{1,12}|Bodybuilder|Cappuccino|Synthwave|Champion|Aura|Synthwave, locked: Level #|Champion, locked: Prestige #|👣 #|Google Fit|Samsung Health|Fitbit|Garmin Connect|Pixel Watch|Mi Fitness \/ Zepp|# \/ # · auto|Banner|Plasma|→ Gold|🏃 Cardio|# s|t|LEVEL|Quests|Up|curve|Upcurve|UPCURVE|Health Connect|Firebase|Google|Instagram|YouTube|TikTok|Spotify|Whey|HIIT|Push|Pull|Snack|Feedback|Okay|Level|Streak|Dips|Plank|Shrugs|Crunches|Kickbacks|Step-ups|Hyperextensions|Face Pulls)$/;
function trExact(t){
  const D=I18N.dict;
  if(D[t]!=null)return D[t];
  if(KEEP.test(t)||I18N.vals.has(t))return t;
  const nums=[];const k=t.replace(NUMRE,m=>{nums.push(m);return'#'});
  if(nums.length&&D[k]!=null){let i=0;return D[k].replace(/#/g,()=>nums[i++]||'')}
  /* Vorlagen mit % (beliebiger Name) und # (Zahl) */
  for(const P of I18N.pats){const m=t.match(P.re);if(m){let i=1;return P.en.replace(/\{\}|#/g,c=>{const v=m[i++]||'';return c==='{}'?(trCore(v.trim())||v):v})}}
  if(!/[A-Za-zÄÖÜäöüß]/.test(t))return t;
  if(UNITRE.test(k))return k==='#'?t:t.replace(/\bIE\b/,'IU').replace(/\bStd\.?/,'h');
  if(!/[äöüÄÖÜß]/.test(t)&&I18N.ew&&t.split(/[^A-Za-z]+/).filter(Boolean).every(w=>I18N.ew.has(w)))return t;
  return null;
}
const UNITRE=/^[#\s.,:%+−\-]*(kg|g|ml|l|kcal|min|h|s|cm|mg|t|IE|RM|#RM|Std\.?|km|m|x|×|°C)?[#\s.,:%]*$/;
const SEGRE=/(\s*[·•|–—]\s*|,\s+|\s*\(\+?|\)\s*|:\s+|\s*\/\s*|\s+[×≈]\s+|^[+−\-]\s*|\s+laut\s+)/;
function trCore(t){
  const x=trExact(t);if(x!=null)return x;
  const parts=t.split(SEGRE);
  if(parts.length>1){
    let ok=true;const out=parts.map((p,i)=>{if(i%2)return p;if(!p.trim())return p;const r=trExact(p.trim());if(r==null){ok=false;return p}return r});
    if(ok)return out.join('');
    return out.map((p,i)=>i%2||trExact(p.trim())!=null?p:p.replace(I18N.re,m=>I18N.dict[m]!=null?I18N.dict[m]:m)).join('');
  }
  return t.replace(I18N.re,m=>I18N.dict[m]!=null?I18N.dict[m]:m);
}
function trNode(n){
  if(n.nodeType===3){
    const p=n.parentElement;if(!p||p.closest('script,style,textarea,[data-notr]'))return;
    if(n.__tr===n.data)return;
    const r=trText(n.data);if(r!==n.data)n.data=r;n.__tr=n.data;return;
  }
  if(n.nodeType!==1||n.closest('script,style,[data-notr]'))return;
  trAttrs(n);n.querySelectorAll('[placeholder],[aria-label],[title]').forEach(trAttrs);
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;const list=[];
  while((x=w.nextNode()))list.push(x);
  list.forEach(trNode);
}
function trAttrs(el){
  TR_ATTRS.forEach(a=>{const v=el.getAttribute(a);if(v){const r=trText(v);if(r!==v)el.setAttribute(a,r)}});
}
function applyLang(){
  const pick=state&&state.settings&&state.settings.lang;
  LANG=pick==='de'||pick==='en'?pick:(/^de\b/i.test(navigator.language||'de')?'de':'en');
  document.documentElement.lang=LANG;
  if(LANG!=='en')return;
  LOC='en-GB';
  const D=window.GT_EN||{};I18N.dict=D;I18N.vals=new Set(Object.values(D));
  const W=/[\p{L}\p{N}]/u,keys=Object.keys(D).filter(k=>k.length>=3&&!k.includes('#')&&!/^(Aus|Art|Ich|Von|Bis|Tag)$/.test(k)).sort((a,b)=>b.length-a.length).map(k=>(W.test(k[0])?'(?<![\\p{L}\\p{N}])':'')+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(W.test(k[k.length-1])?'(?![\\p{L}\\p{N}])':''));
  I18N.re=new RegExp(keys.join('|'),'gu');
  I18N.pats=Object.keys(D).filter(k=>k.includes('{}')).map(k=>({re:new RegExp('^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\}/g,'(.+?)').replace(/#/g,'(\\d+(?:[.,:]\\d+)*)')+'$','u'),en:D[k]}));
  I18N.ew=new Set();Object.values(D).forEach(v=>String(v).split(/[^A-Za-z]+/).forEach(w=>{if(w)I18N.ew.add(w)}));['Sun','Mon','Tue','Wed','Thu','Fri','Sat','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','January','February','March','April','June','July','August','September','October','November','December','Level','Streak','Push','Pull','Start','Name','Snack','Omega','Vitamin','Gold','Mint','Orange','Bronze','Silver','III','II','I','IV','V','Cardio','Extras','Supplements','Protein','Espresso','Cola','Energy','Drink','Pre','Workout','HIIT','Whey'].forEach(w=>I18N.ew.add(w));
  WD.splice(0,7,'Sun','Mon','Tue','Wed','Thu','Fri','Sat');
  WDF.splice(0,7,'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday');
  MON.splice(0,12,'Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec');
  MONF.splice(0,12,'January','February','March','April','May','June','July','August','September','October','November','December');
  trNode(document.body);
  I18N.obs=new MutationObserver(ms=>{ms.forEach(m=>{
    if(m.type==='childList')m.addedNodes.forEach(trNode);
    else if(m.type==='characterData')trNode(m.target);
    else if(m.type==='attributes')trAttrs(m.target);
  })});
  I18N.obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TR_ATTRS});
}
/* ---------- Start ---------- */
(async function init(){
  setSync('local');
  await loadAll();
  applyLang();
  ui.loading=false;
  applyTheme();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  if(state.active)wake(true);
  if(LN()&&(state.remind.on||REM.some(q=>((state.remind.extra||{})[q[0]]||{}).on)))scheduleReminders();
  scheduleLife(false);
  dailyOpen();
  /* Start immer auf Heute, außer ein Training läuft */
  history.replaceState(null,'',state.active?'#train':'#home');
  route();
  if(!seenGet())localStorage.setItem(SEEN_LS,JSON.stringify(seenNow()));
  if(syncOn())syncNow();
  if(syncOn())setTimeout(frStart,1500);
  if(PT.code){if(state.active)ptStart();else ptStop(true)}
  if(ui.restored)toast('Daten aus dem Auto-Backup wiederhergestellt');
  else if(needOnb()&&!state.active)setTimeout(()=>{if(!ui.sheet){onbAct('onb-open');}},600);
  mealPhotosLoad();
  setTimeout(mealPhotosShrink,20000);
  if(GN())hcRefresh().then(()=>{renderSheets();hcSync({})});
  if(state.settings.seenVer!==APP_VER){const old=state.settings.seenVer;state.settings.seenVer=APP_VER;save();if((old||state.workouts.some(w=>!w.demo))&&!ui.sheet&&!state.active)setTimeout(()=>{if(!ui.sheet){ui.sheet={type:'whatsnew'};renderSheets()}},1200)}
  if(!window.Capacitor&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  }
})();
