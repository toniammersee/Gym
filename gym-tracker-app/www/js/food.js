/* Upcurve: Essen: Mikronährstoffe, Fasten, Koffein, Extras, Datenbank, Suche, Belohnungen/Duelle.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Mikronährstoffe ---------- */
const MICROF={'Haferflocken':[10,1,0],'Skyr':[0,4,.1],'Magerquark':[0,4,.1],'Hüttenkäse':[0,3,.8],'Hähnchenbrust':[0,0,.2],'Ei':[0,.4,.4],'Thunfisch (Dose, im Saft)':[0,0,.9],'Lachs':[0,0,.1],'Reis, gekocht':[.4,0,0],'Nudeln, gekocht':[1.8,.6,0],'Kartoffeln':[1.8,.8,0],'Vollkornbrot':[7,3,1.2],'Banane':[2.6,12,0],'Apfel':[2.4,10,0],'Brokkoli':[2.6,1.7,.1],'Mandeln':[12,4,0],'Erdnussbutter':[6,9,1],'Olivenöl':[0,0,0],'Whey Protein':[1,4,.5]};
function micro(o){const r={};['fi','su','sa'].forEach(k=>{if(o&&o[k]>0)r[k]=o[k]});return r}
function mscale(o,k){const r={};['fi','su','sa'].forEach(x=>{if(o&&o[x]>0)r[x]=r1(o[x]*k)});return r}
function microCard(){
  const ms=dayMeals(today()),tot=k=>ms.reduce((a,m)=>a+(m[k]||0),0),n=ms.filter(m=>m.fi>0||m.su>0||m.sa>0).length;
  const row=(nm,v,g,max)=>{const bad=max?v>g:false,col=bad?'var(--bad)':'var(--good)';return'<div class="mac"><div class="h"><span>'+nm+'</span><span><b>'+fmt(v,1)+'</b> / '+(max?'max. ':'')+fmt(g)+' g</span></div><div class="tr"><div class="fi" style="width:'+clamp(g?v/g*100:0,0,100)+'%;background:'+col+'"></div></div></div>'};
  return'<section><div class="sec-h"><h3>Ballaststoffe, Zucker, Salz</h3><small>heute</small></div><div class="card" style="display:flex;flex-direction:column;gap:10px">'+row('Ballaststoffe',tot('fi'),30,false)+row('Zucker',tot('su'),50,true)+row('Salz',tot('sa'),6,true)+
    '<p class="small muted" style="margin:0">'+(ms.length?n+' von '+ms.length+' Einträgen haben diese Angaben. Per Barcode oder Online-Suche kommen sie automatisch mit.':'Noch nichts eingetragen.')+'</p></div></section>';
}

/* ---------- Fasten ---------- */
async function fastNotify(on){
  const L=LN();if(!L)return;
  try{
    await L.cancel({notifications:[{id:210}]});
    if(!on)return;
    const perm=await L.requestPermissions();if(!perm||perm.display!=='granted')return;
    const f=state.fast;
    await L.schedule({notifications:[{id:210,title:'Fasten',body:'Dein Fastenziel von '+f.goal+' Stunden ist erreicht.',schedule:{at:new Date(f.start+f.goal*36e5),allowWhileIdle:true}}]});
  }catch(e){}
}
function fastCard(){
  const f=state.fast,run=f.start>0,goal=f.goal||16,el=run?(Date.now()-f.start)/36e5:0;
  let h='<section><div class="sec-h"><h3>Fasten</h3><small>Intervall-Timer</small></div><div class="card" style="display:flex;flex-direction:column;gap:10px">';
  if(run){
    const hh=Math.floor(el),mm=Math.floor((el-hh)*60);
    h+='<div class="stats"><div class="stat"><b>'+hh+':'+pad(mm)+'</b><span>von '+goal+' Stunden</span></div><div class="stat"><b>'+new Date(f.start).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+'</b><span>gestartet</span></div></div><div class="track"><i style="width:'+clamp(el/goal*100,0,100)+'%"></i></div>'+
      (el>=goal?'<p class="small" style="margin:0"><b>Ziel erreicht.</b> Du kannst jetzt essen.</p>':'<p class="small muted" style="margin:0">Noch '+fmt(goal-el,1)+' Stunden.</p>')+'<button class="btn primary" data-act="fast-stop">Fasten beenden</button>';
  }else{
    h+='<div class="chips">'+[12,14,16,18,20,24].map(g=>'<button class="chip" data-act="fast-goal" data-g="'+g+'" aria-pressed="'+(g===goal)+'">'+g+' h</button>').join('')+'</div><button class="btn primary" data-act="fast-start">Fasten starten ('+goal+' h)</button>';
  }
  const lg=(f.log||[]).slice(-7);
  if(lg.length)h+='<p class="small muted" style="margin:0">Letzte '+lg.length+': Ø '+fmt(lg.reduce((a,x)=>a+x.h,0)/lg.length,1)+' h, '+lg.filter(x=>x.h>=x.goal).length+' mal Ziel erreicht.</p>';
  return h+'</div></section>';
}

/* ---------- Koffein (2.7) ---------- */
const CAFF=[['Kaffee',80,'Tasse','☕'],['Espresso',65,'Tasse','☕'],['Cappuccino',80,'Tasse','☕'],['Schwarztee',40,'Tasse','🍵'],['Grüntee',30,'Tasse','🍵'],['Cola',35,'Dose','🥤'],['Energy Drink',80,'Dose','⚡'],['Monster / große Dose',160,'Dose','⚡'],['Koffeintablette',200,'Tablette','💊']];
const CAFF_LIM=400,CAFF_SLEEP=50;
function caffProds(){return CAFF.map(c=>({id:'d:'+c[0],name:c[0],mg:c[1],u:c[2],ico:c[3]})).concat((state.settings.caffP||[]).map(x=>Object.assign({ico:'💥',own:true},x)))}
function caffLeft(at){return(state.caff||[]).reduce((a,x)=>a+(at>=x.t?x.mg*Math.pow(.5,(at-x.t)/(5*36e5)):0),0)}
function caffBed(now){const bed=(state.settings.bed||'23:00'),bp=bed.split(':'),b=new Date(now);b.setHours(+bp[0]||23,+bp[1]||0,0,0);if(b.getTime()<now-6*36e5)b.setDate(b.getDate()+1);return b.getTime()}
function caffDay0(){const d=new Date();d.setHours(0,0,0,0);return d.getTime()}
const caffTm=t=>new Date(t).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'});
function caffCurve(extra){
  const d0=caffDay0(),t0=d0+5*36e5,t1=d0+26*36e5,now=Date.now(),bed=caffBed(now),W=340,H=120,P=6;
  const val=t=>caffLeft(t)+(extra&&t>=extra.t?extra.mg*Math.pow(.5,(t-extra.t)/(5*36e5)):0);
  const pts=[];let mx=CAFF_SLEEP*2;for(let t=t0;t<=t1;t+=15*6e4){const v=val(t);pts.push([t,v]);if(v>mx)mx=v}
  mx=Math.ceil(mx/50)*50;
  const X=t=>P+(t-t0)/(t1-t0)*(W-2*P),Y=v=>H-18-(v/mx)*(H-30);
  const line=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
  const area=line+' L'+X(t1).toFixed(1)+' '+Y(0)+' L'+X(t0).toFixed(1)+' '+Y(0)+' Z';
  let s='<svg class="cfc" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Aktives Koffein über den Tag"><defs><linearGradient id="cfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".45"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>';
  s+='<line x1="'+P+'" x2="'+(W-P)+'" y1="'+Y(CAFF_SLEEP)+'" y2="'+Y(CAFF_SLEEP)+'" class="cfs"/><text x="'+(W-P)+'" y="'+(Y(CAFF_SLEEP)-4)+'" text-anchor="end" class="cft">Schlafgrenze '+CAFF_SLEEP+' mg</text>';
  [6,12,18,24].forEach(h=>{const t=d0+h*36e5;s+='<text x="'+X(t)+'" y="'+(H-4)+'" text-anchor="middle" class="cft">'+(h%24)+':00</text>'});
  s+='<path d="'+area+'" fill="url(#cfg)"/><path d="'+line+'" class="cfl"/>';
  if(bed>t0&&bed<t1)s+='<line x1="'+X(bed)+'" x2="'+X(bed)+'" y1="8" y2="'+Y(0)+'" class="cfb"/><text x="'+X(bed)+'" y="10" text-anchor="middle" class="cft">🌙</text>';
  if(now>t0&&now<t1)s+='<circle cx="'+X(now)+'" cy="'+Y(val(now))+'" r="4.5" class="cfn"/>';
  (state.caff||[]).filter(x=>x.t>=t0&&x.t<=t1).forEach(x=>{s+='<circle cx="'+X(x.t)+'" cy="'+Y(val(x.t))+'" r="3" class="cfd"/>'});
  if(extra)s+='<circle cx="'+X(extra.t)+'" cy="'+Y(val(extra.t))+'" r="4" class="cfx"/>';
  return s+'</svg>';
}
function caffCard(){
  const now=Date.now(),left=caffLeft(now),tod=(state.caff||[]).filter(x=>x.t>=caffDay0()),sum=tod.reduce((a,x)=>a+x.mg,0);
  let clear=null;for(let m=0;m<=144;m++){const at=now+m*15*6e4;if(caffLeft(at)<CAFF_SLEEP){clear=at;break}}
  const bed=caffBed(now),atBed=caffLeft(bed),over=sum>CAFF_LIM;
  let h='<section><div class="sec-h"><h3>Koffein</h3><small>Halbwertszeit etwa 5 Stunden</small></div><div class="card col">';
  h+='<div class="stats"><div class="stat"><b>'+fmt(left,0)+'</b><span>mg aktiv jetzt</span></div><div class="stat"><b'+(over?' style="color:var(--bad)"':'')+'>'+fmt(sum,0)+'</b><span>von '+CAFF_LIM+' mg heute</span></div><div class="stat"><b>'+(left>=CAFF_SLEEP&&clear?caffTm(clear):'✓')+'</b><span>'+(left>=CAFF_SLEEP?'unter Schlafgrenze':'schlafbereit')+'</span></div></div>';
  h+='<div class="track"><i style="width:'+clamp(sum/CAFF_LIM*100,0,100)+'%;'+(over?'background:var(--bad)':sum>CAFF_LIM*.75?'background:var(--warn)':'')+'"></i></div>';
  h+=caffCurve();
  if(over)h+='<p class="small" style="margin:0;color:var(--bad)">Du liegst über '+CAFF_LIM+' mg. Mehr wird für Erwachsene nicht empfohlen.</p>';
  if(atBed>CAFF_SLEEP)h+='<p class="small" style="margin:0;color:var(--warn)">Um '+caffTm(bed)+' Uhr wären noch etwa '+fmt(atBed,0)+' mg aktiv. Das kann deinen Schlaf stören.</p>';
  h+='<div class="label">Eintragen</div><div class="cfp">'+caffProds().map(p=>'<button class="cfpb" data-act="caff-pick" data-id="'+esc(p.id)+'"><span>'+p.ico+'</span><b>'+esc(p.name)+'</b><small>'+p.mg+' mg / '+esc(p.u)+'</small></button>').join('')+
    '<button class="cfpb add" data-act="caff-new"><span>＋</span><b>Eigenes Produkt</b><small>z. B. dein Pre-Workout</small></button></div>';
  if(tod.length)h+='<div class="label">Heute</div><div>'+tod.slice().sort((a,b)=>b.t-a.t).map(x=>'<div class="meal"><div class="grow"><b>'+esc(x.name)+'</b><small>'+caffTm(x.t)+' Uhr</small></div><div class="r"><b>'+fmt(x.mg)+' mg</b></div><button class="x" data-act="caff-del" data-id="'+esc(x.id)+'" aria-label="Löschen">×</button></div>').join('')+'</div>';
  h+='<label class="field"><span>Schlafenszeit</span><input class="in l" type="time" data-bed="1" value="'+esc(state.settings.bed||'23:00')+'"></label>';
  return h+'</div></section>';
}
function caffSheet(d){
  if(d.mode==='new'||d.mode==='edit'){
    return hdr(d.mode==='edit'?'Produkt bearbeiten':'Eigenes Produkt')+
      '<label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name||'')+'" placeholder="z. B. Mein Pre-Workout"></label>'+
      '<label class="field"><span>Koffein pro Portion (steht auf der Packung)</span><span class="fdunit"><input class="in l" inputmode="decimal" data-d="mg" value="'+esc(d.mg||'')+'" placeholder="z. B. 275"><span>mg</span></span></label>'+
      '<div class="label">Eine Portion ist …</div><div class="chips wrap">'+['Scoop','Kapsel','Dose','Tasse','Shot','Tablette','Portion'].map(u=>'<button class="chip" data-act="caff-unit" data-v="'+u+'" aria-pressed="'+(d.u===u)+'">1 '+u+'</button>').join('')+'</div>'+
      '<div class="row">'+(d.mode==='edit'?'<button class="btn danger" data-act="caff-pdel">Löschen</button>':'')+'<button class="btn primary grow" data-act="caff-psave">Speichern</button></div>';
  }
  const p=caffProds().find(x=>x.id===d.id);if(!p)return hdr('Koffein');
  const n=d.n,mg=d.custom?num(d.mg):Math.round(p.mg*n),t=Date.now()-(d.ago||0)*6e4,bed=caffBed(Date.now());
  const atBed=caffLeft(bed)+(mg>0?mg*Math.pow(.5,(bed-t)/(5*36e5)):0),sum=(state.caff||[]).filter(x=>x.t>=caffDay0()).reduce((a,x)=>a+x.mg,0)+mg;
  return hdr(p.ico+' '+esc(p.name))+
    '<div class="label">Wie viel?</div><div class="chips wrap">'+[.5,1,1.5,2,3].map(v=>'<button class="chip" data-act="caff-n" data-v="'+v+'" aria-pressed="'+(!d.custom&&n===v)+'">'+(v===.5?'½':v===1.5?'1½':v)+' '+esc(p.u)+' <small>'+Math.round(p.mg*v)+' mg</small></button>').join('')+'<button class="chip" data-act="caff-n" data-v="c" aria-pressed="'+!!d.custom+'">Andere Menge</button></div>'+
    (d.custom?'<label class="field"><span>Koffein</span><span class="fdunit"><input class="in l" inputmode="decimal" data-d="mg" value="'+esc(d.mg||'')+'" placeholder="mg"><span>mg</span></span></label>':'')+
    '<div class="label">Wann?</div><div class="chips wrap">'+[[0,'Jetzt'],[30,'vor 30 Min.'],[60,'vor 1 Std.'],[120,'vor 2 Std.'],[240,'vor 4 Std.']].map(a=>'<button class="chip" data-act="caff-ago" data-v="'+a[0]+'" aria-pressed="'+((d.ago||0)===a[0])+'">'+a[1]+'</button>').join('')+'</div>'+
    '<div class="card col" id="cfprev">'+caffCurve(mg>0?{t:t,mg:mg}:null)+
      '<p class="small" style="margin:0'+(atBed>CAFF_SLEEP?';color:var(--warn)':'')+'">'+(mg>0?(atBed>CAFF_SLEEP?'⚠️ Zum Schlafen um '+caffTm(bed)+' Uhr wären noch etwa '+fmt(atBed,0)+' mg aktiv. Lieber weniger oder früher.':'Zum Schlafen um '+caffTm(bed)+' Uhr ist es wieder unter der Grenze.'):'')+'</p>'+
      (sum>CAFF_LIM?'<p class="small" style="margin:0;color:var(--bad)">Damit wären es heute '+fmt(sum)+' mg, mehr als die empfohlenen '+CAFF_LIM+' mg.</p>':'')+'</div>'+
    '<div class="row">'+(p.own?'<button class="btn ghost" data-act="caff-pedit">Bearbeiten</button>':'')+'<button class="btn primary grow" data-act="caff-log">'+fmt(mg)+' mg eintragen</button></div>';
}
function caffAct(act,el){
  const d=ui.sheet&&ui.sheet.type==='caff'&&ui.sheet.draft;
  switch(act){
    case'caff-pick':ui.sheet={type:'caff',draft:{id:el.dataset.id,n:1,ago:0}};renderSheets();return true;
    case'caff-new':ui.sheet={type:'caff',draft:{mode:'new',u:'Scoop',name:'',mg:''}};renderSheets();return true;
    case'caff-unit':if(d){d.u=el.dataset.v;renderSheets()}return true;
    case'caff-n':if(d){if(el.dataset.v==='c'){d.custom=true;const p=caffProds().find(x=>x.id===d.id);d.mg=d.mg||String(p?p.mg:'')}else{d.custom=false;d.n=+el.dataset.v}renderSheets()}return true;
    case'caff-ago':if(d){d.ago=+el.dataset.v;renderSheets()}return true;
    case'caff-pedit':{if(!d)return true;const p=caffProds().find(x=>x.id===d.id);if(p)ui.sheet.draft={mode:'edit',pid:p.id,name:p.name,mg:String(p.mg),u:p.u};renderSheets();return true}
    case'caff-psave':{if(!d)return true;const nm=(d.name||'').trim(),mg=num(d.mg);if(!nm||!(mg>0)){toast('Gib Name und Koffein in mg ein');return true}
      const L=state.settings.caffP||(state.settings.caffP=[]);let p=d.pid&&L.find(x=>x.id===d.pid);
      if(p)Object.assign(p,{name:nm.slice(0,40),mg:Math.round(mg),u:d.u||'Portion'});else{p={id:'u'+uid(),name:nm.slice(0,40),mg:Math.round(mg),u:d.u||'Portion'};L.push(p)}
      save();render();ui.sheet={type:'caff',draft:{id:p.id,n:1,ago:0}};renderSheets();return true}
    case'caff-pdel':{if(!d)return true;state.settings.caffP=(state.settings.caffP||[]).filter(x=>x.id!==d.pid);save();ui.sheet=null;render();toast('Produkt gelöscht');return true}
    case'caff-log':{if(!d)return true;const p=caffProds().find(x=>x.id===d.id);if(!p)return true;const mg=d.custom?num(d.mg):Math.round(p.mg*d.n);if(!(mg>0)){toast('Gib eine Menge ein');return true}
      const t=Date.now()-(d.ago||0)*6e4,cut=t-90*864e5;state.caff=(state.caff||[]).filter(x=>x.t>cut);state.caff.push({id:uid(),t:t,mg:Math.round(mg),name:p.name});
      const bed=caffBed(Date.now()),late=caffLeft(bed)>CAFF_SLEEP;save();ui.sheet=null;render();toast(fmt(mg)+' mg '+p.name+' eingetragen'+(late?'. Achtung, das wirkt noch beim Schlafen':''));return true}
  }
  return false;
}
/* ---------- Extras als Kacheln (2.7) ---------- */
const XT=[['fast','⏱️','Fasten'],['caff','☕','Koffein'],['alc','🍺','Alkohol'],['micro','🌾','Ballaststoffe, Zucker, Salz'],['prep','🥡','Meal-Prep']];
function xtStatus(k){
  const t=today();
  if(k==='fast'){const f=state.fast||{};if(f.start>0){const el=(Date.now()-f.start)/36e5,hh=Math.floor(el);return[hh+':'+pad(Math.floor((el-hh)*60))+' h','läuft, Ziel '+(f.goal||16)+' h',true]}return['Aus','Ziel '+((f&&f.goal)||16)+' h']}
  if(k==='caff'){const l=caffLeft(Date.now()),s=(state.caff||[]).filter(x=>x.t>=caffDay0()).reduce((a,x)=>a+x.mg,0);return s?[fmt(l,0)+' mg','aktiv · heute '+fmt(s)+' mg',l>=CAFF_SLEEP]:['0 mg','heute noch nichts']}
  if(k==='alc'){const al=state.alc||[];let free=0;for(let i=0;i<7;i++){if(!al.some(x=>x.day===addDays(t,-i)))free++}return[free+' / 7','trinkfreie Tage']}
  if(k==='micro'){const ms=dayMeals(t),fi=ms.reduce((a,m)=>a+(m.fi||0),0);return[fmt(fi,0)+' / 30 g','Ballaststoffe heute']}
  if(k==='prep'){const n=(state.prep||[]).reduce((a,p)=>a+(p.n||0),0);return[n?n+' Port.':'–',n?'im Vorrat':'nichts geplant']}
  return['',''];
}
function xtCard(k){return k==='fast'?fastCard():k==='caff'?caffCard():k==='alc'?alcCard():k==='micro'?microCard():k==='prep'?prepCard():''}
function foodExtras(){
  const hid=state.settings.xHide||[];
  let h='<h2>Essen</h2>'+foodSeg();
  if(ui.foodX&&XT.some(x=>x[0]===ui.foodX))return h+'<button class="link xtback" data-act="xt-open" data-v="">‹ Alle Extras</button>'+xtCard(ui.foodX);
  const list=XT.filter(x=>ui.xtEdit||!hid.includes(x[0]));
  h+='<div class="xtg">'+list.map(x=>{const st=xtStatus(x[0]),off=hid.includes(x[0]);
    return ui.xtEdit?'<button class="xt'+(off?' off':'')+'" data-act="xt-hide" data-v="'+x[0]+'" aria-pressed="'+!off+'"><span class="xti">'+x[1]+'</span><b>'+x[2]+'</b><small>'+(off?'ausgeblendet':'wird angezeigt')+'</small><em>'+(off?'＋':'✓')+'</em></button>'
    :'<button class="xt'+(st[2]?' live':'')+'" data-act="xt-open" data-v="'+x[0]+'"><span class="xti">'+x[1]+'</span><b>'+x[2]+'</b><strong>'+st[0]+'</strong><small>'+st[1]+'</small></button>'}).join('')+'</div>';
  if(!list.length&&!ui.xtEdit)h+='<p class="empty">Alle Extras sind ausgeblendet.</p>';
  h+='<button class="link small" data-act="xt-edit">'+(ui.xtEdit?'Fertig':'Kacheln anpassen')+'</button>';
  return h;
}
function xtAct(act,el){
  if(act==='xt-open'){ui.foodX=el.dataset.v||null;render();window.scrollTo(0,0);return true}
  if(act==='xt-edit'){ui.xtEdit=!ui.xtEdit;render();return true}
  if(act==='xt-hide'){const L=state.settings.xHide||(state.settings.xHide=[]),k=el.dataset.v,i=L.indexOf(k);if(i>=0)L.splice(i,1);else L.push(k);save();render();return true}
  return false;
}

/* ---------- Alkohol ---------- */
const ALC=[['Bier 0,5 l',500,5],['Weizen 0,5 l',500,5.4],['Wein 0,2 l',200,12],['Sekt 0,1 l',100,11],['Schnaps 2 cl',20,40],['Cocktail 0,3 l',300,12]];
const alcG=x=>x.ml*x.pct/100*0.789;
function alcCard(){
  const al=state.alc||[],t=today(),gT=al.filter(x=>x.day===t).reduce((a,x)=>a+alcG(x),0),w0=weekStart(t),gW=al.filter(x=>x.day>=w0).reduce((a,x)=>a+alcG(x),0);
  let free=0;for(let i=0;i<7;i++){if(!al.some(x=>x.day===addDays(t,-i)))free++}
  const days=new Set(al.map(x=>x.day)),after=[],other=[];
  state.recovery.forEach(r=>{if(!(r.sleep>0))return;(days.has(addDays(r.day,-1))?after:other).push(r.sleep)});
  const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
  let h='<section><div class="sec-h"><h3>Alkohol-Tagebuch</h3><small>reiner Alkohol</small></div><div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="chips wrap">'+ALC.map((c,i)=>'<button class="chip" data-act="alc-add" data-i="'+i+'">'+c[0]+'</button>').join('')+'</div>'+
    '<div class="stats"><div class="stat"><b>'+fmt(gT,0)+'</b><span>g heute</span></div><div class="stat"><b>'+fmt(gW,0)+'</b><span>g diese Woche</span></div><div class="stat"><b>'+free+'</b><span>trinkfreie Tage von 7</span></div></div>';
  if(gT>0)h+='<p class="small muted" style="margin:0">Heute etwa '+fmt(gT*7,0)+' kcal aus Alkohol. Sie sind nicht in der Essens-Bilanz.</p>';
  if(after.length>=3&&other.length>=3)h+='<p class="small muted" style="margin:0">Dein Schlaf nach Alkohol-Tagen: Ø '+fmt(av(after),1)+' h, sonst Ø '+fmt(av(other),1)+' h.</p>';
  const td=al.filter(x=>x.day===t);
  if(td.length)h+='<div>'+td.map(x=>'<div class="meal"><div class="grow"><b>'+esc(x.name)+'</b></div><div class="r"><b>'+fmt(alcG(x),0)+' g</b></div><button class="x" data-act="alc-del" data-id="'+esc(x.id)+'" aria-label="Löschen">×</button></div>').join('')+'</div>';
  return h+'</div></section>';
}

/* ---------- Meal-Prep ---------- */
function tplAgg(t,n){
  const m={};t.items.forEach(x=>{const k=x.name;m[k]=m[k]||{g:0,c:0};if(x.g>0)m[k].g+=x.g*n;else m[k].c+=n});
  return Object.keys(m).map(k=>k+': '+(m[k].g>0?fmt(m[k].g,0)+' g':'')+(m[k].g>0&&m[k].c>0?' + ':'')+(m[k].c>0?m[k].c+' ×':''));
}
function prepCard(){
  const pr=state.prep||[];
  let h='<section><div class="sec-h"><h3>Meal-Prep</h3><button class="link" data-act="prepnew-open">+ Planen</button></div>';
  const rows=pr.map(p=>{const t=state.mealTpls.find(x=>x.id===p.tplId);if(!t)return'';const s=tplSum(t);return'<div class="meal"><div class="grow"><b>'+esc(t.name)+'</b><small>'+p.n+' Portionen im Vorrat · '+fmt(s.kcal)+' kcal, P '+fmt(s.p,0)+' pro Portion</small></div><button class="btn sm" data-act="prep-eat" data-id="'+esc(p.id)+'">Essen</button><button class="x" data-act="prep-del" data-id="'+esc(p.id)+'" aria-label="Löschen">×</button></div>'}).join('');
  if(!rows)return h+'<p class="empty">Plane, wie viele Portionen du vorkochst. Die App rechnet die Einkaufsmenge aus und zählt deinen Vorrat. Dafür brauchst du eine Mahlzeiten-Vorlage.</p></section>';
  return h+'<div class="card">'+rows+'</div></section>';
}
function prepNewHtml(d){
  if(!state.mealTpls.length)return hdr('Meal-Prep planen')+'<p class="empty">Speichere zuerst im Essen-Tab eine Mahlzeiten-Vorlage. Daraus plane ich dann die Portionen.</p>';
  if(!d.tplId||!state.mealTpls.some(t=>t.id===d.tplId))d.tplId=state.mealTpls[0].id;
  const t=state.mealTpls.find(x=>x.id===d.tplId),n=clamp(Math.round(num(d.n))||1,1,40),s=tplSum(t);
  return hdr('Meal-Prep planen')+'<label class="field"><span>Gericht</span><select class="sel" data-d="tplId">'+state.mealTpls.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===d.tplId?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+
    '<label class="field"><span>Portionen</span><input class="in l" inputmode="numeric" data-d="n" value="'+esc(d.n)+'"></label>'+
    '<div class="stats"><div class="stat"><b>'+fmt(s.kcal)+'</b><span>kcal pro Portion</span></div><div class="stat"><b>'+fmt(s.p,0)+'</b><span>g Protein</span></div><div class="stat"><b>'+fmt(s.kcal*n)+'</b><span>kcal gesamt</span></div></div>'+
    '<div class="label">Einkaufsliste für '+n+' Portionen</div><div class="card">'+tplAgg(t,n).map(x=>'<div class="meal"><div class="grow small">'+esc(x)+'</div></div>').join('')+'</div>'+
    '<div class="row"><button class="btn grow" data-act="prep-copy">Liste kopieren</button><button class="btn primary grow" data-act="prep-add">In den Vorrat</button></div>';
}

/* ---------- Was passt noch? ---------- */
function leftHtml(){
  const day=ui.foodDay,T=totals(dayMeals(day)),G=state.goals,rk=G.kcal-T.kcal,rp=G.p-T.p,rc=G.c-T.c,rf=G.f-T.f;
  let h=hdr('Was passt noch?')+'<div class="stats"><div class="stat"><b>'+fmt(Math.max(0,rk))+'</b><span>kcal übrig</span></div><div class="stat"><b>'+fmt(Math.max(0,rp))+'</b><span>g Protein</span></div><div class="stat"><b>'+fmt(Math.max(0,rc))+' / '+fmt(Math.max(0,rf))+'</b><span>g Kohlenh. / Fett</span></div></div>';
  if(rk<80)return h+'<p class="empty">Dein Kalorienziel ist für heute erreicht. Wasser, Tee oder Gemüse gehen immer.</p>';
  const tp=state.mealTpls.map(t=>({t:t,s:tplSum(t)})).filter(x=>x.s.kcal<=rk+30).sort((a,b)=>b.s.p-a.s.p).slice(0,3);
  const fd=state.foods.filter(f=>f.kcal>0&&(rp<=5||f.p>0)).map(f=>{
    let g=rp>5?clamp(Math.round(Math.min(rp,40)/f.p*100/5)*5,20,300):100,k=f.kcal*g/100;
    while(k>rk&&g>20){g-=10;k=f.kcal*g/100}
    return{f:f,g:g,k:k,p:f.p*g/100};
  }).filter(x=>x.k<=rk&&(rp<=5||x.p>=Math.min(8,rp))).sort((a,b)=>rp>5?(b.p/b.k-a.p/a.k):(Math.abs(a.k-Math.min(rk,350))-Math.abs(b.k-Math.min(rk,350)))).slice(0,6);
  if(tp.length)h+='<section><div class="label">Deine Vorlagen</div><div class="card">'+tp.map(x=>'<div class="meal"><div class="grow"><b>'+esc(x.t.name)+'</b><small>P '+fmt(x.s.p,0)+' · K '+fmt(x.s.c,0)+' · F '+fmt(x.s.f,0)+'</small></div><div class="r"><b>'+fmt(x.s.kcal)+'</b><small>kcal</small></div><button class="btn sm" data-act="mtpl-use" data-id="'+esc(x.t.id)+'">Eintragen</button></div>').join('')+'</div></section>';
  if(fd.length)h+='<section><div class="label">Einzelne Lebensmittel</div><div class="card">'+fd.map(x=>'<div class="meal"><div class="grow"><b>'+esc(x.f.name)+' '+x.g+' g</b><small>P '+fmt(x.p,0)+' g</small></div><div class="r"><b>'+fmt(x.k)+'</b><small>kcal</small></div><button class="btn sm" data-act="food-fill" data-id="'+esc(x.f.id)+'" data-g="'+x.g+'">Eintragen</button></div>').join('')+'</div></section>';
  if(!tp.length&&!fd.length)h+='<p class="empty">Nichts in deiner Datenbank passt zu den Resten. Probier etwas Leichtes.</p>';
  return h;
}

/* Muskelkater-Daten (state.sore) bleiben gespeichert, werden aber nicht mehr angezeigt */
function duelSection(){
  const ds=(state.duels||[]).slice(-3).reverse();if(!ds.length)return'';
  const my=xpInfo().total,t=today();
  return'<section><div class="sec-h"><h3>Duell</h3></div>'+ds.map(d=>{
    const f=state.friends.find(x=>x.n===d.fn),a=Math.max(0,my-d.my0),b=f?Math.max(0,f.xp-d.fr0):0,over=t>d.end,left=Math.round((parseDay(d.end)-parseDay(t))/864e5)+1;
    return'<div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="stats"><div class="stat"><b>'+fmt(a)+'</b><span>Du</span></div><div class="stat"><b>'+fmt(b)+'</b><span>'+esc(d.fn)+'</span></div></div>'+
      '<span class="small muted">'+(over?(a>b?'Du hast gewonnen.':a<b?esc(d.fn)+' hat gewonnen.':'Unentschieden.')+' Hol dir von '+esc(d.fn)+' einen neuen Code, damit der Endstand stimmt.':'Noch '+left+(left===1?' Tag':' Tage')+'. Punkte seit Start. Hol dir zwischendurch einen neuen Code von '+esc(d.fn)+', um ihren Stand zu aktualisieren.')+'</span>'+
      '<div class="row"><button class="btn sm grow" data-act="rank-open">Code einlesen</button><button class="btn sm" data-act="duel-del" data-id="'+esc(d.id)+'">Entfernen</button></div></div>';
  }).join('')+'</section>';
}

const FDB_RAW=`🍌|Banane|obst|89|1.1|23|0.3|120|1 Stück||Banana
🍎|Apfel|obst|52|0.3|14|0.2|180|1 Stück|äpfel|Apple
🍐|Birne|obst|57|0.4|15|0.1|180|1 Stück||Pear
🍊|Orange|obst|47|0.9|12|0.1|150|1 Stück|apfelsine|Orange
🍊|Mandarine|obst|53|0.8|13|0.3|70|1 Stück|clementine|Mandarin
🍓|Erdbeeren|obst|32|0.7|7.7|0.3|150|1 Schale|erdbeere|Strawberries
🫐|Heidelbeeren|obst|57|0.7|14|0.3|125|1 Schale|blaubeeren,blaubeere|Blueberries
🍇|Weintrauben|obst|69|0.7|18|0.2|125|1 Handvoll|trauben|Grapes
🍉|Wassermelone|obst|30|0.6|7.6|0.2|300|1 Stück|melone|Watermelon
🍈|Honigmelone|obst|36|0.5|9|0.1|200|1 Stück|melone|Honeydew melon
🍍|Ananas|obst|50|0.5|13|0.1|150|1 Portion||Pineapple
🥭|Mango|obst|60|0.8|15|0.4|200|1 Stück||Mango
🥝|Kiwi|obst|61|1.1|15|0.5|75|1 Stück||Kiwi
🍑|Pfirsich|obst|39|0.9|10|0.3|150|1 Stück|nektarine|Peach
🍒|Kirschen|obst|63|1.1|16|0.2|125|1 Handvoll|kirsche|Cherries
🍋|Zitrone|obst|29|1.1|9|0.3|60|1 Stück||Lemon
🫐|Himbeeren|obst|52|1.2|12|0.7|125|1 Schale|himbeere|Raspberries
🍇|Rosinen|obst|299|3.1|79|0.5|30|1 Handvoll||Raisins
🌴|Datteln|obst|282|2.5|75|0.4|24|3 Stück|dattel|Dates
🥑|Avocado|obst|160|2|8.5|15|80|½ Stück||Avocado
🍏|Apfelmus|obst|68|0.2|17|0.1|100|1 Portion||Apple sauce
🍑|Aprikose|obst|48|1.4|11|0.4|40|1 Stück|marille|Apricot
🫒|Oliven|gemuese|145|1|3.8|15|30|1 Handvoll|olive|Olives
🥦|Brokkoli|gemuese|34|2.8|7|0.4|150|1 Portion|broccoli|Broccoli
🥕|Karotte|gemuese|41|0.9|10|0.2|80|1 Stück|möhre,möhren,karotten,rüebli|Carrot
🥒|Gurke|gemuese|15|0.7|3.6|0.1|100|½ Stück|salatgurke|Cucumber
🍅|Tomate|gemuese|18|0.9|3.9|0.2|80|1 Stück|tomaten|Tomato
🫑|Paprika|gemuese|31|1|6|0.3|150|1 Stück||Bell pepper
🥬|Salat (Blattsalat)|gemuese|15|1.4|2.9|0.2|80|1 Schale|kopfsalat,eisberg,blattsalat|Lettuce
🥬|Spinat|gemuese|23|2.9|3.6|0.4|150|1 Portion|blattspinat|Spinach
🧅|Zwiebel|gemuese|40|1.1|9|0.1|80|1 Stück|zwiebeln|Onion
🧄|Knoblauch|gemuese|149|6.4|33|0.5|4|1 Zehe||Garlic
🌽|Mais (Dose)|gemuese|86|3.3|19|1.4|140|1 Dose klein|maiskolben|Corn (canned)
🥔|Süßkartoffel|beilage|86|1.6|20|0.1|200|1 Stück|suesskartoffel|Sweet potato
🍄|Champignons|gemuese|22|3.1|3.3|0.3|100|1 Portion|pilze|Mushrooms
🥒|Zucchini|gemuese|17|1.2|3.1|0.3|200|1 Stück||Zucchini
🍆|Aubergine|gemuese|25|1|6|0.2|250|1 Stück||Eggplant
🥦|Blumenkohl|gemuese|25|1.9|5|0.3|150|1 Portion||Cauliflower
🥬|Rosenkohl|gemuese|43|3.4|9|0.3|150|1 Portion||Brussels sprouts
🫛|Erbsen|gemuese|81|5.4|14|0.4|100|1 Portion||Peas
🫛|Grüne Bohnen|gemuese|31|1.8|7|0.2|150|1 Portion|bohnen,prinzessbohnen|Green beans
🥬|Rotkohl|gemuese|31|1.4|7|0.2|150|1 Portion|blaukraut,rotkraut|Red cabbage
🥬|Sauerkraut|gemuese|19|0.9|4.3|0.1|150|1 Portion||Sauerkraut
🥗|Rucola|gemuese|25|2.6|3.7|0.7|40|1 Handvoll|rauke|Arugula
🫚|Ingwer|gemuese|80|1.8|18|0.8|10|1 Stück||Ginger
🥩|Hähnchenbrust|fleisch|110|23|0|1.5|150|1 Stück|hähnchen,huhn,hühnchen,chicken,poulet,hühnerbrust|Chicken breast
🍗|Hähnchenschenkel|fleisch|180|18|0|12|180|1 Stück|chicken,keule|Chicken thigh
🦃|Putenbrust|fleisch|105|24|0|1|150|1 Stück|pute,truthahn,turkey|Turkey breast
🥩|Rinderhack|fleisch|250|17|0|20|125|1 Portion|hackfleisch,hack,gehacktes,faschiertes|Ground beef
🥩|Rinderhack mager (5 %)|fleisch|137|21|0|5|125|1 Portion|hackfleisch,hack mager|Lean ground beef (5 %)
🥩|Gemischtes Hack|fleisch|260|17|0|21|125|1 Portion|hackfleisch,hack|Mixed ground meat
🥩|Rindersteak|fleisch|158|22|0|7.5|200|1 Steak|steak,rind,rumpsteak,hüftsteak|Beef steak
🥩|Schweinefilet|fleisch|111|22|0|2|150|1 Portion|schwein,filet|Pork tenderloin
🥩|Schweineschnitzel|fleisch|116|22|0|2.5|150|1 Stück|schnitzel,schwein|Pork cutlet
🥓|Bacon|fleisch|400|14|1|38|20|2 Scheiben|speck,frühstücksspeck|Bacon
🌭|Bratwurst|fleisch|300|13|1|27|100|1 Stück|wurst|Bratwurst
🌭|Wiener Würstchen|fleisch|270|12|1|24|50|1 Stück|würstchen,frankfurter,wienerle|Frankfurter
🍖|Kochschinken|fleisch|110|19|1|3.5|20|1 Scheibe|schinken|Cooked ham
🍖|Putenbrust Aufschnitt|fleisch|103|20|1.5|1.5|15|1 Scheibe|putenaufschnitt,geflügelwurst|Turkey breast cold cuts
🍖|Salami|fleisch|380|22|1|32|10|1 Scheibe||Salami
🍖|Leberwurst|fleisch|320|14|1.5|29|20|1 Portion||Liver sausage
🥩|Lammfleisch|fleisch|230|19|0|17|150|1 Portion|lamm|Lamb
🥩|Döner-Fleisch|fleisch|230|19|3|16|120|1 Portion|döner,gyros|Doner meat
🥩|Gyros|fleisch|210|19|2|14|150|1 Portion||Gyros
🥩|Rinderhüfte|fleisch|121|22|0|3.5|200|1 Steak||Beef rump
🍖|Serranoschinken|fleisch|240|30|0|13|15|1 Scheibe|parmaschinken,rohschinken|Serrano ham
🐟|Lachs|fisch|208|20|0|13|125|1 Filet|salmon|Salmon
🐟|Thunfisch (Dose, im Saft)|fisch|116|26|0|1|130|1 Dose|thunfisch,tuna|Tuna (canned, in water)
🐟|Thunfisch (Dose, in Öl)|fisch|190|25|0|10|130|1 Dose|thunfisch|Tuna (canned, in oil)
🐟|Kabeljau|fisch|82|18|0|0.7|150|1 Filet|dorsch,seelachs|Cod
🐟|Seelachs|fisch|80|18|0|0.9|150|1 Filet|alaska|Pollock
🐟|Forelle|fisch|119|20|0|3.5|150|1 Filet||Trout
🐟|Makrele|fisch|205|19|0|14|125|1 Filet||Mackerel
🐟|Hering|fisch|200|18|0|14|100|1 Filet|matjes|Herring
🦐|Garnelen|fisch|85|19|0|1|100|1 Portion|shrimps,krabben,scampi|Shrimp
🐟|Fischstäbchen|fisch|210|13|18|9|90|3 Stück||Fish sticks
🐟|Räucherlachs|fisch|180|22|0|10|50|1 Portion|lachs geräuchert|Smoked salmon
🍣|Sushi (Maki)|gericht|150|5|28|2|150|6 Stück||Sushi (maki)
🥛|Milch 1,5 %|milch|47|3.4|4.8|1.5|250|1 Glas|milch,fettarme milch|Milk 1.5 %
🥛|Milch 3,5 %|milch|64|3.3|4.8|3.5|250|1 Glas|vollmilch,milch|Milk 3.5 %
🥛|Haferdrink|milch|42|0.3|6.7|1.5|250|1 Glas|hafermilch,oatly|Oat drink
🥛|Sojadrink|milch|39|3.3|1.5|1.8|250|1 Glas|sojamilch|Soy drink
🥛|Mandeldrink|milch|22|0.5|3|1.1|250|1 Glas|mandelmilch|Almond drink
🥛|Skyr|milch|63|11|4|0.2|150|½ Becher||Skyr
🥛|Magerquark|milch|67|12|4|0.3|250|1 Becher|quark,topfen|Low-fat quark
🥛|Quark 20 %|milch|110|12|3.5|5|250|1 Becher|speisequark|Quark 20 %
🥛|Griechischer Joghurt (10 %)|milch|120|4|4|10|150|1 Portion|joghurt,griechisch|Greek yogurt (10 %)
🥛|Naturjoghurt 1,5 %|milch|47|4|5|1.5|150|1 Portion|joghurt,jogurt|Plain yogurt 1.5 %
🥛|Naturjoghurt 3,5 %|milch|64|3.5|4.5|3.5|150|1 Portion|joghurt,jogurt|Plain yogurt 3.5 %
🥛|Fruchtjoghurt|milch|95|3.5|15|2.5|150|1 Becher|joghurt|Fruit yogurt
🥛|Proteinpudding|milch|80|10|7|1.5|200|1 Becher|protein pudding,ehrmann,high protein|Protein pudding
🥛|Pudding|suess|105|3|18|2.5|125|1 Becher|schokopudding,vanillepudding|Pudding
🥛|Buttermilch|milch|38|3.5|4|0.5|250|1 Glas||Buttermilk
🥛|Kefir|milch|60|3.3|4|3.5|250|1 Glas||Kefir
🥛|Sahne|milch|300|2.4|3.2|30|20|1 EL|schlagsahne|Cream
🥛|Saure Sahne|milch|190|2.7|3.6|18|30|1 EL|schmand,creme fraiche|Sour cream
🧀|Hüttenkäse|kaese|98|11|3.4|4.3|200|1 Becher|cottage cheese,körniger frischkäse|Cottage cheese
🧀|Gouda|kaese|356|25|0|28|30|1 Scheibe|käse|Gouda
🧀|Emmentaler|kaese|380|29|0|30|30|1 Scheibe|käse|Emmental
🧀|Mozzarella|kaese|250|18|1|19|125|1 Kugel||Mozzarella
🧀|Mozzarella light|kaese|160|19|1|9|125|1 Kugel||Mozzarella light
🧀|Feta|kaese|264|14|4|21|50|1 Portion|schafskäse,hirtenkäse|Feta
🧀|Parmesan|kaese|420|36|0|29|10|1 EL||Parmesan
🧀|Frischkäse|kaese|250|6|3.5|24|30|1 Portion|philadelphia|Cream cheese
🧀|Frischkäse light|kaese|150|8|4|11|30|1 Portion||Cream cheese light
🧀|Harzer Käse|kaese|110|27|0|0.5|50|1 Portion|harzer,handkäse|Harzer cheese
🧀|Halloumi|kaese|320|22|2|25|60|2 Scheiben|grillkäse|Halloumi
🧀|Camembert|kaese|300|20|0|24|30|1 Portion|brie|Camembert
🥚|Ei|kaese|143|12.6|0.7|9.5|60|1 Stück|eier|Egg
🥚|Eiklar|kaese|52|11|0.7|0.2|33|1 Stück|eiweiß,eiweiss,eiklar|Egg white
🥚|Rührei|kaese|160|11|1.5|12|120|2 Eier||Scrambled eggs
🥚|Spiegelei|kaese|196|13.6|0.8|15|60|1 Stück||Fried egg
🍞|Vollkornbrot|brot|220|8|40|2|50|1 Scheibe|brot|Wholegrain bread
🍞|Mischbrot|brot|240|7|47|1.5|50|1 Scheibe|brot,graubrot|Mixed rye bread
🍞|Toast|brot|260|8|48|3.5|28|1 Scheibe|toastbrot|Toast
🍞|Vollkorntoast|brot|245|9|42|4|28|1 Scheibe|toast|Wholegrain toast
🥖|Brötchen|brot|270|9|55|1.5|60|1 Stück|semmel,weck,schrippe,brötchen|Bread roll
🥖|Vollkornbrötchen|brot|250|10|45|3|65|1 Stück||Wholegrain roll
🥨|Laugenbrezel|brot|270|8|54|2|80|1 Stück|brezel,brezn,laugenstange|Pretzel
🥐|Croissant|brot|406|8|46|21|60|1 Stück||Croissant
🥖|Baguette|brot|260|9|53|1.5|60|1 Stück||Baguette
🫓|Wrap (Tortilla)|brot|300|8|50|7|60|1 Stück|tortilla,wrap|Wrap (tortilla)
🍘|Reiswaffel|brot|387|8|81|3|8|1 Stück|reiswaffeln|Rice cake
🍞|Knäckebrot|brot|350|10|65|2|10|1 Scheibe||Crispbread
🥣|Haferflocken|brot|372|13.5|58|7|50|1 Portion|hafer,oats,porridge|Oats
🥣|Müsli|brot|360|10|60|7|60|1 Portion||Muesli
🥣|Granola|brot|450|9|62|18|50|1 Portion|knuspermüsli,crunchy|Granola
🥣|Cornflakes|brot|375|7|84|1|30|1 Portion||Cornflakes
🥣|Porridge mit Milch|brot|110|4.5|16|3|300|1 Schale|haferbrei|Porridge with milk
🥞|Pfannkuchen|brot|200|6|25|8|80|1 Stück|pancake,eierkuchen,crepe|Pancake
🍚|Reis gekocht|beilage|130|2.7|28|0.3|200|1 Portion|reis|Rice, cooked
🍚|Reis roh|beilage|350|7|78|0.6|70|1 Portion|reis ungekocht|Rice, raw
🍚|Basmatireis gekocht|beilage|125|2.8|28|0.3|200|1 Portion|basmati,reis|Basmati rice, cooked
🍚|Vollkornreis gekocht|beilage|123|2.7|26|1|200|1 Portion|naturreis,brauner reis|Brown rice, cooked
🍝|Nudeln gekocht|beilage|158|5.8|31|0.9|220|1 Portion|pasta,spaghetti,penne|Pasta, cooked
🍝|Nudeln roh|beilage|356|12|72|1.5|100|1 Portion|pasta roh|Pasta, raw
🍝|Vollkornnudeln gekocht|beilage|150|6|28|1.5|220|1 Portion||Wholegrain pasta, cooked
🍝|Gnocchi|beilage|150|3.5|33|0.5|200|1 Portion||Gnocchi
🥔|Kartoffeln|beilage|77|2|17|0.1|200|1 Portion|kartoffel,erdäpfel,salzkartoffeln|Potatoes
🍟|Pommes|beilage|290|3.4|36|15|150|1 Portion|pommes frites,fritten|Fries
🍟|Ofenpommes|beilage|160|2.5|25|5|150|1 Portion||Oven fries
🥔|Kartoffelpüree|beilage|85|2|13|3|200|1 Portion|püree,stampf|Mashed potatoes
🥔|Bratkartoffeln|beilage|150|2.5|20|6.5|200|1 Portion||Fried potatoes
🥔|Kartoffelsalat|beilage|140|2|14|8|200|1 Portion||Potato salad
🌾|Couscous gekocht|beilage|112|3.8|23|0.2|200|1 Portion||Couscous, cooked
🌾|Bulgur gekocht|beilage|83|3|19|0.2|200|1 Portion||Bulgur, cooked
🌾|Quinoa gekocht|beilage|120|4.4|21|1.9|180|1 Portion||Quinoa, cooked
🫘|Kidneybohnen|huelse|90|7|12|0.5|125|½ Dose|bohnen,chili|Kidney beans
🫘|Kichererbsen|huelse|120|7|16|2.5|125|½ Dose|hummus|Chickpeas
🫘|Linsen gekocht|huelse|116|9|20|0.4|150|1 Portion|linse|Lentils, cooked
🫘|Weiße Bohnen|huelse|90|6.5|13|0.5|125|½ Dose|baked beans|White beans
🫘|Edamame|huelse|121|12|9|5|100|1 Portion|sojabohnen|Edamame
🧊|Tofu|huelse|125|13|2|7.5|100|1 Portion||Tofu
🧊|Räuchertofu|huelse|155|16|2|9.5|100|1 Portion||Smoked tofu
🌱|Tempeh|huelse|190|19|9|11|100|1 Portion||Tempeh
🌱|Seitan|huelse|120|25|4|1.5|100|1 Portion||Seitan
🥙|Hummus|huelse|250|7|14|18|50|1 Portion|humus|Hummus
🥜|Mandeln|nuss|579|21|22|50|30|1 Handvoll|mandel|Almonds
🥜|Walnüsse|nuss|654|15|14|65|30|1 Handvoll|walnuss|Walnuts
🥜|Cashews|nuss|553|18|30|44|30|1 Handvoll|cashewkerne|Cashews
🥜|Erdnüsse|nuss|567|26|16|49|30|1 Handvoll|erdnuss|Peanuts
🥜|Haselnüsse|nuss|628|15|17|61|30|1 Handvoll|haselnuss|Hazelnuts
🥜|Pistazien|nuss|560|20|28|45|30|1 Handvoll||Pistachios
🌰|Nussmischung|nuss|600|18|18|52|30|1 Handvoll|studentenfutter|Mixed nuts
🌱|Chiasamen|nuss|486|17|42|31|15|1 EL|chia|Chia seeds
🌱|Leinsamen|nuss|534|18|29|42|10|1 EL||Flaxseed
🌻|Sonnenblumenkerne|nuss|584|21|20|51|15|1 EL||Sunflower seeds
🎃|Kürbiskerne|nuss|559|30|11|49|15|1 EL||Pumpkin seeds
🥜|Erdnussbutter|fett|600|25|12|50|15|1 EL|erdnussmus,peanut butter|Peanut butter
🌰|Mandelmus|fett|610|21|7|55|15|1 EL||Almond butter
🫒|Olivenöl|fett|884|0|0|100|10|1 EL|öl|Olive oil
🌻|Rapsöl|fett|884|0|0|100|10|1 EL|öl,sonnenblumenöl|Rapeseed oil
🥥|Kokosöl|fett|862|0|0|100|10|1 EL||Coconut oil
🧈|Butter|fett|741|0.7|0.6|83|10|1 Portion||Butter
🧈|Margarine|fett|720|0.2|0.4|80|10|1 Portion||Margarine
🍯|Honig|fett|304|0.3|82|0|20|1 TL||Honey
🍓|Marmelade|fett|250|0.4|60|0.1|20|1 Portion|konfitüre|Jam
🍫|Nuss-Nougat-Creme|fett|540|6|57|31|20|1 Portion|nutella,nougatcreme|Chocolate spread
🍁|Ahornsirup|fett|260|0|67|0|20|1 EL||Maple syrup
🥫|Ketchup|fett|100|1.2|23|0.1|15|1 EL||Ketchup
🥫|Mayonnaise|fett|680|1|1.5|75|15|1 EL|mayo|Mayonnaise
🥫|Senf|fett|90|6|6|5|10|1 TL||Mustard
🥫|Pesto|fett|450|5|6|45|30|1 Portion||Pesto
🍬|Zucker|suess|400|0|100|0|5|1 TL||Sugar
🍫|Schokolade (Vollmilch)|suess|535|7.5|56|31|25|1 Riegel|schokolade,schoki|Milk chocolate
🍫|Zartbitterschokolade|suess|550|7|33|42|20|2 Stücke|dunkle schokolade|Dark chocolate
🍪|Kekse|suess|480|6|68|20|20|2 Stück|keks,cookies,butterkeks|Cookies
🍰|Kuchen|suess|350|5|45|17|100|1 Stück|torte|Cake
🍩|Donut|suess|420|5|50|22|60|1 Stück|berliner,krapfen|Donut
🍦|Eis|suess|200|3.5|24|10|100|2 Kugeln|speiseeis,eiscreme|Ice cream
🍬|Gummibärchen|suess|343|6.9|77|0.1|25|1 Handvoll|haribo,fruchtgummi|Gummy bears
🍿|Popcorn (süß)|suess|480|5|70|20|30|1 Portion||Popcorn (sweet)
🥔|Chips|suess|536|6|53|33|30|1 Handvoll|kartoffelchips|Chips
🥨|Salzstangen|suess|380|10|76|3.5|30|1 Handvoll|salzbrezeln|Pretzel sticks
🍫|Müsliriegel|suess|420|6|65|15|25|1 Riegel||Cereal bar
🍫|Schokoriegel|suess|480|5|60|23|50|1 Riegel|snickers,mars,twix|Chocolate bar
🍰|Käsekuchen|suess|260|7|25|15|120|1 Stück||Cheesecake
🥤|Wasser|getr|0|0|0|0|500|1 Flasche||Water
☕|Kaffee schwarz|getr|2|0.1|0|0|200|1 Tasse|kaffee|Black coffee
☕|Cappuccino|getr|45|2.4|3.6|2.2|200|1 Tasse|kaffee,latte|Cappuccino
☕|Latte Macchiato|getr|50|2.8|4|2.6|300|1 Glas|kaffee,latte|Latte macchiato
🍵|Tee|getr|1|0|0.2|0|250|1 Tasse||Tea
🧃|Orangensaft|getr|45|0.7|10|0.2|250|1 Glas|saft,o-saft|Orange juice
🧃|Apfelsaft|getr|46|0.1|11|0.1|250|1 Glas|saft|Apple juice
🧃|Apfelschorle|getr|24|0|5.5|0|330|1 Glas|schorle|Apple spritzer
🥤|Cola|getr|42|0|10.6|0|330|1 Dose|coca cola,pepsi|Cola
🥤|Cola Zero|getr|0.3|0|0|0|330|1 Dose|cola light,zero|Cola Zero
🥤|Limonade|getr|40|0|10|0|330|1 Dose|fanta,sprite,limo|Soda
⚡|Energy Drink|getr|45|0|11|0|250|1 Dose|red bull,monster|Energy drink
⚡|Energy Drink zuckerfrei|getr|3|0|0.5|0|250|1 Dose||Energy drink sugar-free
🍺|Bier|getr|43|0.5|3.6|0|500|1 Flasche|pils,helles|Beer
🍺|Alkoholfreies Bier|getr|25|0.4|5|0|500|1 Flasche||Non-alcoholic beer
🍷|Wein|getr|83|0.1|2.6|0|200|1 Glas|rotwein,weißwein|Wine
🥤|Smoothie|getr|55|0.7|12|0.3|250|1 Flasche||Smoothie
🥛|Kakao|getr|80|3.5|11|2|250|1 Glas|kakao,schokomilch|Hot chocolate
🥤|Isodrink|getr|25|0|6|0|500|1 Flasche|isotonisch|Sports drink
🍕|Pizza Margherita|gericht|250|10|30|9|350|1 Pizza|pizza|Pizza Margherita
🍕|Pizza Salami|gericht|270|11|29|12|350|1 Pizza|pizza|Pizza salami
🍕|Tiefkühlpizza|gericht|240|9|28|10|350|1 Pizza|pizza|Frozen pizza
🥙|Döner|gericht|215|11|20|10|400|1 Stück|döner kebab,kebab|Doner kebab
🥙|Dürüm|gericht|210|11|22|9|400|1 Stück|dürüm döner|Durum
🍔|Burger|gericht|250|13|24|11|220|1 Stück|hamburger,cheeseburger|Burger
🍔|Big Mac|gericht|250|12|20|13|215|1 Stück|mcdonalds|Big Mac
🍗|Chicken Nuggets|gericht|270|15|16|17|110|6 Stück|nuggets|Chicken nuggets
🌭|Currywurst mit Soße|gericht|270|11|10|21|200|1 Portion|currywurst|Currywurst with sauce
🍝|Spaghetti Bolognese|gericht|140|7|17|4.5|400|1 Teller|bolognese,nudeln mit soße|Spaghetti Bolognese
🍝|Spaghetti Carbonara|gericht|210|8|22|10|400|1 Teller|carbonara|Spaghetti Carbonara
🍝|Lasagne|gericht|150|8|12|8|350|1 Portion||Lasagna
🍛|Chili con Carne|gericht|110|8|9|4.5|400|1 Teller|chili|Chili con carne
🍛|Curry mit Reis|gericht|150|7|19|5|400|1 Teller|hähnchencurry,curry|Curry with rice
🍜|Gebratene Nudeln|gericht|170|6|23|6|350|1 Box|asia nudeln,chow mein|Fried noodles
🍛|Gebratener Reis|gericht|170|5|25|6|350|1 Box|fried rice,nasi goreng|Fried rice
🥗|Caesar Salad|gericht|130|7|6|9|300|1 Schale|salat mit hähnchen|Caesar salad
🥗|Bowl (Reis, Hähnchen, Gemüse)|gericht|140|10|16|4|450|1 Bowl|poke,buddha bowl|Bowl (rice, chicken, veg)
🥪|Sandwich|gericht|240|11|28|9|180|1 Stück|belegtes brot,stulle|Sandwich
🌯|Burrito|gericht|190|9|23|7|300|1 Stück||Burrito
🌮|Taco|gericht|220|9|20|11|100|1 Stück||Taco
🍳|Omelett|gericht|155|11|1|12|150|1 Stück|omelette|Omelette
🍖|Schnitzel paniert|gericht|240|18|12|13|180|1 Stück|wiener schnitzel,schnitzel|Breaded schnitzel
🥟|Maultaschen|gericht|190|8|25|6|200|3 Stück||Maultaschen
🧀|Käsespätzle|gericht|230|9|25|10|350|1 Portion|spätzle|Cheese spaetzle
🥘|Gulasch|gericht|115|12|4|5.5|300|1 Portion|gulasch|Goulash
🍲|Linseneintopf|gericht|90|5.5|12|2|400|1 Teller|eintopf|Lentil stew
🍲|Tomatensuppe|gericht|45|1|7|1.5|300|1 Teller|suppe|Tomato soup
🍜|Ramen|gericht|90|4|12|3|500|1 Schale|instant nudeln|Ramen
🍟|Pommes mit Ketchup|gericht|260|3|37|11|200|1 Portion||Fries with ketchup
🥞|Kaiserschmarrn|gericht|230|7|30|9|300|1 Portion||Kaiserschmarrn
💪|Whey Protein|sport|380|80|6|6|30|1 Scoop|protein,eiweißpulver,proteinpulver,whey|Whey protein
💪|Casein Protein|sport|360|78|6|2|30|1 Scoop|casein|Casein protein
💪|Veganes Protein|sport|370|75|7|6|30|1 Scoop|vegan protein,erbsenprotein|Vegan protein
💪|Proteinriegel|sport|360|33|35|11|60|1 Riegel|protein bar,eiweißriegel|Protein bar
🥛|Proteinshake (fertig)|sport|60|10|4|0.8|330|1 Flasche|shake,protein drink|Protein shake (ready to drink)
💪|Kreatin|sport|0|0|0|0|5|1 Portion|creatine,kreatin|Creatine
💪|Weight Gainer|sport|380|20|65|5|100|1 Portion|gainer|Weight gainer
🍚|Cream of Rice|sport|370|6|83|0.6|50|1 Portion|reismehl|Cream of rice
🥣|Proteinmüsli|sport|380|30|40|9|50|1 Portion||Protein muesli
🥛|High-Protein-Joghurt|sport|65|10|4|0.3|200|1 Becher|protein joghurt|High-protein yogurt
🥛|Protein-Milchdrink|sport|60|8|5|0.5|500|1 Flasche|ehrmann drink,milbona|Protein milk drink
🍫|Protein-Cookie|sport|420|25|45|16|75|1 Stück||Protein cookie
🧊|Beef Jerky|sport|280|45|10|5|25|1 Packung|trockenfleisch|Beef jerky
🍔|Cheeseburger|gericht|263|13|26|12|120|1 Stück|cheeseburger mcdonalds|Cheeseburger
🍔|Hamburger (Fast Food)|gericht|250|12|30|9|105|1 Stück|hamburger mcdonalds|Hamburger (fast food)
🍔|Hamburger Royal TS|gericht|240|13|17|13|240|1 Stück|royal ts mcdonalds quarter pounder|Quarter Pounder with cheese
🍔|Double Cheeseburger|gericht|270|16|19|14|165|1 Stück|doppelter cheeseburger|Double cheeseburger
🍔|McChicken|gericht|240|10|25|11|170|1 Stück|mcchicken mcdonalds chickenburger|McChicken
🍔|Whopper|gericht|230|10|18|13|270|1 Stück|burger king whopper|Whopper
🍔|Chickenburger|gericht|245|12|24|11|180|1 Stück|chicken burger hähnchenburger|Chicken burger
🍔|Veggie-Burger|gericht|220|9|26|9|200|1 Stück|vegan burger|Veggie burger
🍔|Smashburger|gericht|280|15|17|17|250|1 Stück|smash burger|Smash burger
🍟|Pommes (Fast Food, mittel)|gericht|320|3.4|41|15|115|1 mittlere Portion|mcdonalds pommes fries|Fries (fast food, medium)
🍟|Süßkartoffelpommes|beilage|220|2|30|10|150|1 Portion|sweet potato fries|Sweet potato fries
🍗|Chicken Wings|gericht|290|20|8|20|200|1 Portion|wings hähnchenflügel kfc|Chicken wings
🍗|Hot Wings|gericht|280|21|9|18|160|6 Stück|kfc hot wings|Hot wings
🍗|Crispy Chicken Strips|gericht|270|17|17|15|150|1 Portion|tenders strips kfc|Chicken tenders
🍗|Brathähnchen halbes|gericht|200|24|0|11|450|1 halbes|grillhähnchen hendl|Half roast chicken
🌯|Wrap mit Hähnchen|gericht|210|12|21|8|250|1 Stück|chicken wrap|Chicken wrap
🌮|Tacos|gericht|220|10|20|11|170|2 Stück|taco|Tacos
🌮|Nachos mit Käse|gericht|340|8|36|19|150|1 Portion|nachos|Nachos with cheese
🥙|Döner Box|gericht|230|12|22|11|450|1 Box|dönerbox pommes döner|Doner box
🥙|Lahmacun|gericht|200|9|28|6|230|1 Stück|türkische pizza|Lahmacun
🥙|Falafel-Dürüm|gericht|220|7|29|9|400|1 Stück|falafel wrap|Falafel wrap
🧆|Falafel|gericht|330|13|32|18|100|5 Stück|falafel|Falafel
🥙|Gyros-Teller|gericht|190|11|14|10|500|1 Teller|gyros pommes|Gyros plate
🍕|Pizza Tonno|gericht|240|12|28|9|350|1 Pizza|thunfisch pizza|Tuna pizza
🍕|Pizza Hawaii|gericht|230|10|30|8|350|1 Pizza|hawaii|Pizza Hawaii
🍕|Pizza Funghi|gericht|230|10|29|8|350|1 Pizza|pilz pizza|Mushroom pizza
🍕|Pizza Diavolo|gericht|270|11|28|13|350|1 Pizza|scharfe salami|Pizza diavola
🍕|Pizzastück|gericht|265|11|30|11|150|1 Stück|pizza slice|Pizza slice
🍕|Flammkuchen|gericht|260|8|27|13|300|1 Stück|flammkuchen|Tarte flambée
🥟|Gyoza|gericht|200|8|24|8|150|6 Stück|dumplings teigtaschen|Gyoza
🍣|Sushi Maki|gericht|150|5|28|1.5|180|6 Stück|sushi maki|Sushi maki
🍣|Sushi Nigiri|gericht|160|8|26|2|160|4 Stück|nigiri|Sushi nigiri
🍣|Inside-Out-Rolle|gericht|180|6|26|6|200|8 Stück|california roll|Inside-out roll
🍜|Pad Thai|gericht|170|7|23|6|400|1 Portion|pad thai|Pad Thai
🍜|Gebratene Nudeln mit Hähnchen|gericht|160|8|21|5|400|1 Portion|asia nudeln bami goreng|Fried noodles with chicken
🍚|Gebratener Reis mit Ei|gericht|170|5|26|5|350|1 Portion|nasi goreng fried rice|Egg fried rice
🍛|Butter Chicken mit Reis|gericht|150|8|16|6|450|1 Portion|butter chicken curry|Butter chicken with rice
🍛|Chicken Curry mit Reis|gericht|140|8|17|4|450|1 Portion|curry hähnchen|Chicken curry with rice
🍝|Nudeln mit Tomatensoße|gericht|130|4|24|2|400|1 Teller|pasta tomate|Pasta with tomato sauce
🥩|Currywurst|gericht|240|10|10|18|180|1 Portion|curry wurst|Currywurst
🌭|Hot Dog|gericht|250|9|24|13|150|1 Stück|hotdog|Hot dog
🥖|Leberkässemmel|gericht|270|11|26|14|180|1 Stück|leberkäse semmel fleischkäse|Leberkäse roll
🥪|Belegtes Brötchen Käse|gericht|250|11|30|9|120|1 Stück|käsebrötchen|Cheese roll
🥪|Belegtes Brötchen Salami|gericht|280|11|29|13|120|1 Stück|salamibrötchen|Salami roll
🥪|Sub Sandwich Hähnchen|gericht|190|12|25|4|230|1 Stück (15 cm)|subway sandwich|Chicken sub (6 inch)
🥪|Toast Hawaii|gericht|220|12|20|10|150|1 Stück|toast|Toast Hawaii
🥪|Club Sandwich|gericht|240|12|22|11|250|1 Stück|clubsandwich|Club sandwich
🥨|Brezel mit Butter|brot|330|8|52|10|110|1 Stück|butterbreze laugenbrezel|Pretzel with butter
🥐|Schokocroissant|brot|420|7|45|23|75|1 Stück|pain au chocolat|Chocolate croissant
🥯|Bagel|brot|250|10|49|1.5|90|1 Stück|bagel|Bagel
🍞|Toastbrot|brot|260|8|48|3.5|25|1 Scheibe|toast weißbrot|White toast
🫓|Tortilla Wrap|brot|300|8|50|7|60|1 Stück|wrap fladen|Tortilla wrap
🥞|Pancakes|brot|230|6|30|9|150|3 Stück|pfannkuchen|Pancakes
🧇|Waffel|suess|330|6|40|16|70|1 Stück|waffeln|Waffle
🥤|Proteinshake mit Milch|sport|75|9|6|1.6|330|1 Shake|shake whey milch|Protein shake with milk
🍦|Protein-Eis|sport|90|8|11|2|250|1 Becher|protein ice cream|Protein ice cream
🥛|Proteinjoghurt|sport|60|10|4|0.2|200|1 Becher|high protein joghurt|Protein yogurt
🍫|Schokoriegel (Snickers)|suess|490|8.5|59|24|50|1 Riegel|snickers|Snickers bar
🍫|Mars|suess|450|4|70|17|51|1 Riegel|mars riegel|Mars bar
🍫|Twix|suess|495|4.5|65|24|50|1 Packung|twix|Twix
🍫|KitKat|suess|520|6|60|27|42|1 Riegel|kitkat|KitKat
🍫|Kinder Bueno|suess|570|9|50|37|43|1 Packung|bueno|Kinder Bueno
🍫|Milchschokolade|suess|540|7|56|31|25|1 Reihe|schokolade|Milk chocolate
🍫|Zartbitterschokolade 70 %|suess|580|8|33|43|25|1 Reihe|dunkle schokolade|Dark chocolate 70%
🍪|Cookie|suess|490|5|63|24|60|1 Stück|cookie|Cookie
🧁|Muffin|suess|400|5|50|20|100|1 Stück|muffin|Muffin
🍰|Apfelkuchen|suess|240|3|33|11|120|1 Stück|apfelstrudel|Apple pie
🍰|Schokokuchen|suess|400|5|50|20|100|1 Stück|brownie|Chocolate cake
🍨|Speiseeis|suess|210|3.5|25|11|100|2 Kugeln|eis eiscreme|Ice cream
🍦|Softeis|suess|160|4|24|5|150|1 Waffel|mcflurry eis|Soft serve
🍿|Popcorn süß|suess|480|5|75|18|50|1 kleine Tüte|popcorn|Sweet popcorn
🍿|Popcorn gesalzen|suess|420|9|55|20|30|1 Schale|popcorn salz|Salted popcorn
🥔|Kartoffelchips|suess|540|6|50|34|30|1 Handvoll|chips crisps|Potato chips
🥜|Erdnüsse gesalzen|nuss|610|25|13|50|30|1 Handvoll|erdnüsse geröstet|Salted peanuts
🥜|Studentenfutter|nuss|470|13|38|30|30|1 Handvoll|trail mix|Trail mix
🥤|Fanta|getr|38|0|9.3|0|330|1 Dose|limo orangenlimonade|Fanta
🥤|Eistee|getr|28|0|6.8|0|500|1 Flasche|ice tea|Iced tea
☕|Frappuccino|getr|90|1.5|15|3|350|1 Becher|starbucks frappe|Frappuccino
🥗|Bowl mit Hähnchen|gericht|140|10|15|4.5|450|1 Bowl|poke bowl buddha bowl|Chicken bowl
🥗|Poke Bowl Lachs|gericht|150|8|18|5|450|1 Bowl|poke lachs|Salmon poke bowl
🥗|Griechischer Salat|gericht|110|4|5|8|300|1 Schüssel|feta salat|Greek salad
🍲|Gulaschsuppe|gericht|80|6|6|4|400|1 Teller|gulasch|Goulash soup
🍲|Linsensuppe|gericht|80|5|11|1.5|400|1 Teller|linseneintopf|Lentil soup
🍲|Kartoffelsuppe|gericht|70|2|9|3|400|1 Teller|kartoffel suppe|Potato soup
🥓|Putenaufschnitt|fleisch|105|20|1|2|30|2 Scheiben|putenbrust aufschnitt|Turkey slices
🐟|Backfisch|fisch|220|13|15|12|200|1 Stück|fish and chips|Battered fish
🥛|Griechischer Joghurt 10 %|milch|125|4|4|10|150|1 Portion|greek yogurt|Greek yogurt 10%
🥛|Hafermilch|getr|45|1|6.5|1.5|250|1 Glas|haferdrink oat milk|Oat milk
🥛|Sojamilch|getr|40|3.3|2.5|1.8|250|1 Glas|sojadrink|Soy milk
🥔|Kroketten|beilage|200|3|25|10|120|6 Stück|kroketten|Croquettes
🌽|Mais|gemuese|86|3.3|19|1.4|140|1 kleine Dose|maiskolben|Sweetcorn
🥑|Guacamole|fett|160|2|8|14|50|1 Portion|guacamole|Guacamole
🥫|Grillsoße|fett|150|1|35|0.5|20|1 EL|bbq sauce|BBQ sauce
🥫|Knoblauchsoße|fett|400|1.5|6|41|30|1 Portion|döner soße|Garlic sauce
🍇|Trauben|obst|69|0.7|18|0.2|150|1 Schale|weintrauben|Grapes`;
/* ---------- 2.7 Essen hinzufügen ---------- */
const FCAT=[['obst','🍎','Obst'],['gemuese','🥦','Gemüse'],['fleisch','🥩','Fleisch & Wurst'],['fisch','🐟','Fisch'],['milch','🥛','Milch & Joghurt'],['kaese','🧀','Käse & Eier'],['brot','🍞','Brot & Frühstück'],['beilage','🍚','Reis, Nudeln, Kartoffeln'],['huelse','🫘','Hülsenfrüchte & Tofu'],['nuss','🥜','Nüsse & Samen'],['fett','🧈','Öle & Aufstriche'],['suess','🍫','Süßes & Snacks'],['getr','🥤','Getränke'],['gericht','🍕','Gerichte & Fast Food'],['sport','💪','Protein & Sport']];
const fnorm=s=>String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
/* Datenbank erst beim ersten Gebrauch aufbauen (spart Zeit beim Start) */
let FDBC=null,FDBN=null;
function fdb(){return FDBC||(FDBC=FDB_RAW.split('\n').map(l=>{const a=l.split('|');const it={ico:a[0],name:a[1],cat:a[2],kcal:+a[3],p:+a[4],c:+a[5],f:+a[6],pg:+a[7],pl:a[8],en:a[10]};it.keys=[fnorm(a[1]),fnorm(a[10])].concat((a[9]||'').split(',').filter(Boolean).map(fnorm));return it}))}
function fdbN(){return FDBN||(FDBN=new Set(fdb().flatMap(x=>[fnorm(x.name),fnorm(x.en)])))}
const OLD_FOODS=new Set(FOODS.map(x=>x[0]));
const FPOP=['Hähnchenbrust','Reis gekocht','Haferflocken','Ei','Skyr','Magerquark','Banane','Apfel','Whey Protein','Nudeln gekocht','Kartoffeln','Brokkoli','Vollkornbrot','Brötchen','Lachs','Thunfisch (Dose, im Saft)','Rinderhack mager (5 %)','Milch 1,5 %','Hüttenkäse','Erdnussbutter','Mandeln','Griechischer Joghurt (10 %)','Proteinriegel','Döner','Pizza Margherita'];
const PL_EN={'Stück':'piece','Scheibe':'slice','Scheiben':'slices','Becher':'cup','Glas':'glass','Tasse':'cup','Portion':'serving','Handvoll':'handful','EL':'tbsp','TL':'tsp','Schale':'bowl','Dose':'can','Dose klein':'small can','Flasche':'bottle','Filet':'fillet','Steak':'steak','Kugel':'ball','Kugeln':'scoops','Riegel':'bar','Scoop':'scoop','Zehe':'clove','Teller':'plate','Box':'box','Bowl':'bowl','Pizza':'pizza','Eier':'eggs','Stücke':'pieces','Packung':'pack'};
const fName=it=>LANG==='en'&&it.en?it.en:it.name;
const fAdd=pl=>LANG==='en'?'Add '+fPl(pl):fPl(pl)+' hinzufügen';
const fPl=pl=>{if(LANG!=='en')return pl;const m=/^([\d½]+)\s+(.+)$/.exec(pl||'');if(!m||!PL_EN[m[2]])return pl;let w=PL_EN[m[2]];if(+m[1]>1&&!/s$|tbsp|tsp/.test(w))w=/(ss|x|ch)$/.test(w)?w+'es':w+'s';return m[1]+' '+w};
function fLev1(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
function fScore(keys,q){
  let best=0;
  keys.forEach((h,ki)=>{
    const kb=ki===0?4:0;
    if(h===q){best=Math.max(best,100+kb);return}
    if(h.startsWith(q)){best=Math.max(best,85+kb);return}
    h.split(' ').forEach((w,wi)=>{const wb=wi===0?8:0;
      if(w.startsWith(q))best=Math.max(best,70+kb+wb);
      else if(q.length>=4&&(fLev1(w.slice(0,q.length),q)||fLev1(w,q)))best=Math.max(best,30+kb+wb)});
    if(h.includes(q))best=Math.max(best,50+kb);
  });
  return best;
}
/* eigene Lebensmittel (ohne die früher automatisch angelegten Grundwerte) */
function myFoods(){return state.foods.filter(f=>!(OLD_FOODS.has(f.name)||fdbN().has(fnorm(f.name)))).map(f=>({ico:'⭐',name:f.name,cat:'mine',kcal:f.kcal,p:f.p,c:f.c,f:f.f,fi:f.fi,su:f.su,sa:f.sa,pg:f.pg||100,pl:f.pl||'100 g',id:f.id,keys:[fnorm(f.name)]}))}
function fAll(){return myFoods().concat(fdb())}
function fFavs(){return state.settings.ffav||(state.settings.ffav=[])}
function fBase(it){return Object.assign({kcal:it.kcal,p:it.p,c:it.c,f:it.f},micro(it))}
function fRecent(){const seen={},out=[];for(let i=state.meals.length-1;i>=0&&out.length<12;i--){const m=state.meals[i];if(m.demo)continue;const k=m.name.toLowerCase();if(!seen[k]){seen[k]=1;out.push(m)}}return out}
function fFind(name){const n=fnorm(name);return fAll().find(x=>x.keys[0]===n||fnorm(x.en)===n)}
/* Draft-Werte: liefert die Nährwerte, die gespeichert würden */
function fdVals(d){
  if(d.v==='item'&&d.it){const g=num(d.g),b=d.it.base,k=g/100,o={kcal:Math.round(b.kcal*k),p:r1(b.p*k),c:r1(b.c*k),f:r1(b.f*k),g:g};['fi','su','sa'].forEach(x=>{if(b[x]>0)o[x]=r1(b[x]*k)});return o}
  const k=d.mode==='100'?num(d.g)/100:1,p=num(d.p)*k,c=num(d.c)*k,f=num(d.f)*k,kc=(num(d.kcal)||Math.round(4*num(d.p)+4*num(d.c)+9*num(d.f)))*k;
  const o={kcal:Math.round(kc),p:r1(p),c:r1(c),f:r1(f)};if(d.mode==='100'&&num(d.g)>0)o.g=num(d.g);['fi','su','sa'].forEach(x=>{const v=num(d[x])*k;if(v>0)o[x]=r1(v)});return o;
}
function fdLeft(){const t=dayMeals(ui.foodDay).reduce((a,m)=>{a.kcal+=m.kcal;a.p+=m.p;a.c+=m.c;a.f+=m.f;return a},{kcal:0,p:0,c:0,f:0}),g=state.goals;return{kcal:(g.kcal||2000)-t.kcal,p:(g.p||0)-t.p,c:(g.c||0)-t.c,f:(g.f||0)-t.f}}
function fdLive(d){
  const v=fdVals(d),g=state.goals,L=fdLeft();
  const box=(k,lab,cls,goal)=>'<div class="fdm '+cls+'"><b>'+fmt(v[k],1)+' g</b><span>'+lab+'</span><i style="width:'+(goal>0?clamp(v[k]/goal*100,0,100):0)+'%"></i></div>';
  const after=L.kcal-v.kcal;
  return'<div class="fdk"><b>'+fmt(v.kcal)+'</b> kcal<small>'+(after>=0?'danach noch '+fmt(after)+' kcal frei':fmt(-after)+' kcal über deinem Ziel')+'</small></div>'+
    '<div class="fdms">'+box('p','Protein','p',g.p)+box('c','Kohlenhydrate','c',g.c)+box('f','Fett','f',g.f)+'</div>'+
    (g.p>0&&v.p>0?'<p class="small muted" style="margin:0;text-align:center">Das sind '+Math.round(v.p/g.p*100)+' % deines Proteinziels.</p>':'');
}
function fdTypes(d){return'<div class="chips mtypes scrollx">'+mealTypes().map(t=>'<button class="chip sm" data-act="fd-mtype" data-v="'+t+'" aria-pressed="'+(t===d.type)+'"><span>'+mtIco(t)+'</span> '+t+'</button>').join('')+'</div>'}
function fdRow(it,i,src){
  const fav=fFavs().includes(it.name),g=it.pg||100,k=g/100;
  return'<div class="fdr"><button class="fdr-m" data-act="fd-pick" data-s="'+src+'" data-i="'+i+'"><span class="fdi">'+it.ico+'</span><span class="grow" data-notr><b>'+esc(fName(it))+(fav?' <em class="fstar">★</em>':'')+'</b><small>'+esc(it.pl&&it.pl!=='100 g'?fPl(it.pl)+' · '+fmt(g)+' g':'100 g')+' · <span class="fpg">'+fmt(it.p*k,1)+' g Protein</span></small></span><span class="fdk"><b>'+fmt(it.kcal*k)+'</b><small>kcal</small></span></button>'+
    '<button class="fdr-add" data-act="fd-quick" data-s="'+src+'" data-i="'+i+'" data-notr aria-label="'+esc(fAdd(it.pl))+'">+</button></div>';
}
function fdList(d){
  const q=fnorm(d.q);ui.fdl=[];let h='';
  const put=(arr,src)=>arr.map(it=>{ui.fdl.push(it);return fdRow(it,ui.fdl.length-1,src)}).join('');
  if(q){
    const r=fAll().map(it=>({it:it,s:fScore(it.keys,q)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.it.name.length-b.it.name.length).slice(0,40).map(x=>x.it);
    h+=r.length?'<div class="card fdl">'+put(r,'l')+'</div>':'<p class="empty">„'+esc(d.q)+'“ ist nicht in der Liste.</p>';
    const O=d.on||{};
    if(q.length>=3){
      if(O.q===d.q&&O.res&&O.res.length)h+='<div class="label">Online gefunden</div><div class="card fdl">'+put(O.res,'o')+'</div>';
      else if(O.q===d.q&&O.loading)h+='<p class="small muted">Suche online …</p>';
      else if(O.q===d.q&&O.msg)h+='<p class="small muted">'+esc(O.msg)+'</p>';
      else h+='<button class="btn sm" data-act="fd-online">🔎 Produkte und Marken online suchen</button>';
    }
    if(q.length>=3){const E=d.est||{};
      if(E.q===d.q&&E.res&&E.res.length)h+='<div class="label">🤖 KI-Schätzung</div><div class="card fdl">'+put(E.res,'o')+'</div><p class="small muted" style="margin:0">Geschätzte Werte, kurz prüfen.</p>';
      else if(E.q===d.q&&E.loading)h+='<p class="small muted"><span class="aispin" aria-hidden="true"></span> KI schätzt die Nährwerte …</p>';
      else if(E.q===d.q&&E.msg)h+='<p class="small muted">'+esc(E.msg)+'</p>';
      else h+='<button class="btn sm" data-act="fd-est">🤖 „'+esc(d.q.trim())+'“ mit KI schätzen</button>';
    }
    h+='<button class="btn sm ghost" data-act="fd-own">✏️ „'+esc(d.q.trim())+'“ selbst eintragen</button>';
    return h;
  }
  let c=d.cat||(fRecent().length?'recent':'fav');
  if(c==='all'){const n={};fdb().forEach(x=>n[x.cat]=(n[x.cat]||0)+1);return'<div class="label">Kategorien</div><div class="card fdl">'+[['pop','🔥','Beliebt']].concat(FCAT).map(t=>'<button class="fdcat" data-act="fd-cat" data-v="'+t[0]+'"><span class="fdi">'+t[1]+'</span><b class="grow">'+t[2]+'</b><small>'+(t[0]==='pop'?FPOP.length:n[t[0]]||0)+'</small><i aria-hidden="true">›</i></button>').join('')+'</div>'}
  if(FCAT.some(x=>x[0]===c)||c==='pop')h+='<button class="link small fdcb" data-act="fd-cat" data-v="all">‹ Alle Kategorien</button>';
  if(c==='pop'){const r=FPOP.map(n=>fdb().find(x=>x.name===n)).filter(Boolean);h+='<div class="card fdl">'+put(r,'l')+'</div>'}
  else if(c==='recent'){const r=fRecent();h+=r.length?'<div class="card fdl">'+r.map(m=>{ui.fdl.push(m);const i=ui.fdl.length-1,ic=(fFind(m.name)||{}).ico||'🍽️';
      return'<div class="fdr"><button class="fdr-m" data-act="fd-pick" data-s="r" data-i="'+i+'"><span class="fdi">'+ic+'</span><span class="grow"><b data-notr>'+esc(m.name)+(fFavs().includes(m.name)?' <em class="fstar">★</em>':'')+'</b><small>'+(m.g?fmt(m.g)+' g · ':'')+'<span class="fpg">'+fmt(m.p,1)+' g Protein</span></small></span><span class="fdk"><b>'+fmt(m.kcal)+'</b><small>kcal</small></span></button><button class="fdr-add" data-act="fd-quick" data-s="r" data-i="'+i+'" aria-label="Nochmal hinzufügen">+</button></div>'}).join('')+'</div>':'<p class="empty">Noch nichts gegessen.</p>'}
  else if(c==='fav'){const f=fFavs(),r=fAll().filter(x=>f.includes(x.name));h+=r.length?'<div class="card fdl">'+put(r,'l')+'</div>':'<p class="empty">Öffne ein Lebensmittel und tippe auf ☆, dann steht es hier.</p>'}
  else if(c==='mine'){const r=myFoods();h+=(r.length?'<div class="card fdl">'+put(r,'l')+'</div>':'<p class="empty">Noch keine eigenen Lebensmittel. Lege eins über „Selbst eintragen“ an und setze den Haken „merken“.</p>')}
  else if(c){const r=fdb().filter(x=>x.cat===c);h+='<div class="card fdl">'+put(r,'l')+'</div>'}
  return h;
}
/* 2.17: Kopf mit Mahlzeit-Auswahl, KI-Leiste, Reiter Zuletzt/Favoriten/Meine/Alle */
function fdHead(d,title,back){
  return'<div class="fdh">'+(back?'<button class="x fdh-b" data-act="'+back+'" aria-label="Zurück">‹</button>':'')+(title?'<h3 class="grow">'+title+'</h3>':'<button class="fdh-t grow" data-act="fd-mdd" aria-expanded="'+!!d.mdd+'"><span aria-hidden="true">'+mtIco(d.type)+'</span> '+esc(d.type)+' <i aria-hidden="true">'+(d.mdd?'▴':'▾')+'</i></button>')+'<button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div>'+
    (d.mdd&&!title?'<div class="fdmdd">'+mealTypes().map(t=>'<button data-act="fd-mtype" data-v="'+esc(t)+'" aria-pressed="'+(t===d.type)+'"><span>'+mtIco(t)+'</span> '+esc(t)+(t===d.type?' <i>✓</i>':'')+'</button>').join('')+'</div>':'');
}
function fdBrowse(d){
  let c=d.cat||(fRecent().length?'recent':'fav');if(c==='pop')c='all';
  const T=[['recent','Zuletzt'],['fav','Favoriten'],['mine','Meine'],['all','Alle']],inAll=c==='all'||FCAT.some(x=>x[0]===c);
  return fdHead(d)+
    '<div class="fds"><span aria-hidden="true">🔍</span><input class="grow" id="fdq" type="search" data-d="q" autocomplete="off" placeholder="Suchen …" value="'+esc(d.q||'')+'" aria-label="Lebensmittel suchen"><button class="fds-b" data-act="fd-ai" aria-label="Foto erkennen">📷</button><button class="fds-b" data-act="scan-open" aria-label="Barcode scannen">▥</button></div>'+
    '<button class="fdai"'+(d.q?' hidden':'')+' data-act="fd-desc"><span class="fdai-i" aria-hidden="true">✨</span><span class="grow"><b>Beschreib, was du gegessen hast</b><small>Tippen oder sprechen, die KI rechnet</small></span><i aria-hidden="true">›</i></button>'+
    '<div class="fdtabs"'+(d.q?' hidden':'')+'>'+T.map(t=>'<button data-act="fd-cat" data-v="'+t[0]+'" aria-pressed="'+(t[0]==='all'?inAll:c===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+
    '<div id="fdlist">'+fdList(d)+'</div>'+
    ('<div class="row fdfoot"'+(d.q?' hidden':'')+'><button class="btn sm grow" data-act="fd-own">✏️ Selbst eintragen</button><button class="btn sm grow" data-act="fd-tplpick" data-type="'+esc(d.type)+'">🍲 Rezept / Vorlage</button></div>');
}
const DESC_EX=['2 Eier und eine Scheibe Toast','Döner mit allem','Große Portion Spaghetti Bolognese','Skyr mit Beeren und Haferflocken'];
function fdDescSheet(d){
  const sr=window.SpeechRecognition||window.webkitSpeechRecognition,left=ui.aiLeft!=null?ui.aiLeft:null;
  return fdHead(d,'✨ Beschreiben','fd-back')+
    '<div class="fddq">'+(hamOn()?'<span class="fddq-h">'+hamSvg(hamStage(xpInfo().lv),'happy','',hamOpts())+'</span>':'')+'<p>Erzähl mir, was du gegessen hast. So genau wie du magst, Mengen helfen.</p></div>'+
    '<div class="fddt"><textarea id="fddesc" data-d="desc" rows="4" maxlength="500" placeholder="z. B. 2 Rühreier, eine Scheibe Vollkorntoast mit Butter und ein großer Cappuccino" aria-label="Was hast du gegessen?">'+esc(d.desc||'')+'</textarea>'+
    '<div class="fddt-b"><button class="fds-b" data-act="fd-ai" aria-label="Foto">📷</button>'+(sr?'<button class="fds-b mic'+(ui.micOn?' on':'')+'" data-act="fd-mic" aria-label="Sprechen">🎙️</button>':'')+'</div></div>'+
    '<div class="chips wrap">'+DESC_EX.map(x=>'<button class="chip sm" data-act="fd-dex" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
    '<button class="btn primary wide" data-act="fd-dgo">✨ Ausrechnen</button>'+
    '<p class="small muted" style="text-align:center;margin:0">Zählt als 1 KI-Anfrage'+(left!=null?' · noch '+left+' heute':'')+'</p>';
}
function fdMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
  if(ui.mic){try{ui.mic.stop()}catch(e){}return}
  const r=new SR();r.lang=LANG==='en'?'en-US':'de-DE';r.interimResults=true;r.continuous=false;ui.mic=r;ui.micOn=true;renderSheets();
  const d=ui.sheet&&ui.sheet.draft,base=(d&&d.desc?d.desc.trim()+' ':'');
  r.onresult=e=>{const t=[...e.results].map(x=>x[0].transcript).join('');if(d){d.desc=base+t;const a=$('#fddesc');if(a)a.value=d.desc}};
  r.onend=r.onerror=()=>{ui.mic=null;ui.micOn=false;if(ui.sheet&&ui.sheet.draft===d)renderSheets()};
  try{r.start()}catch(e){ui.mic=null;ui.micOn=false;renderSheets()}
}
async function fdDescGo(d){
  const q=(d.desc||'').trim();if(q.length<3){toast('Schreib kurz, was du gegessen hast');return}
  if(aiNeedLogin())return;
  d.v='ai';d.ai={src:'desc',text:q,loading:true,items:[]};delete d.photoUrl;delete d.photoBlob;renderSheets();
  try{const o=await aiCall('describe',{q:q});
    d.ai.items=(o.items||[]).filter(x=>x&&x.name&&x.grams>0).slice(0,10).map(x=>{
      const F=fFind(x.name),base=F?fBase(F):{kcal:Math.max(0,Math.round(x.kcal100)),p:r1(Math.max(0,x.protein100)),c:r1(Math.max(0,x.carbs100)),f:r1(Math.max(0,x.fat100))};
      let ico=F?F.ico:'🍽️';if(!F){const n=fnorm(x.name);let bs=0;fdb().forEach(it=>{const v=fScore(it.keys,n);if(v>bs){bs=v;ico=v>=70?it.ico:ico}})}
      return{name:F?F.name:String(x.name).slice(0,60),ico:ico,g:String(Math.round(x.grams)),amt:String(x.amount||'').slice(0,40),guess:!!x.guess,base:base,on:true}});
    if(!d.ai.items.length)d.ai.err='Daraus konnte ich kein Essen erkennen. Beschreib es etwas genauer.';
  }catch(e){d.ai.err=aiErrTxt(e)}
  d.ai.loading=false;if(ui.sheet&&ui.sheet.draft===d)renderSheets();
}
function fdPortions(it){
  const out=[],m=/^1\s+(.+)$/.exec(it.pl||'');
  if(it.pl&&it.pl!=='100 g'){
    if(m){out.push(['½ '+m[1],it.pg/2]);out.push([it.pl,it.pg]);out.push(['2 '+m[1],it.pg*2])}
    else out.push([it.pl,it.pg]);
  }
  out.push(['100 g',100]);
  return out;
}
function fdItem(d){
  const it=d.it,g=num(d.g);
  return hdr(d.id?'Eintrag bearbeiten':'Zu '+d.type+' hinzufügen')+fdTypes(d)+
    '<div class="fdhead"><span class="fdi big">'+(it.ico||'🍽️')+'</span><div class="grow"><b data-notr>'+esc(fName(it))+'</b><small>je 100 g: '+fmt(it.base.kcal)+' kcal · P '+fmt(it.base.p,1)+' · K '+fmt(it.base.c,1)+' · F '+fmt(it.base.f,1)+(it.src?' · '+esc(it.src):'')+'</small></div>'+(fFind(it.name)?'<button class="x star'+(fFavs().includes(it.name)?' on':'')+'" data-act="fd-fav" data-n="'+esc(it.name)+'" aria-pressed="'+fFavs().includes(it.name)+'" aria-label="Favorit">'+(fFavs().includes(it.name)?'★':'☆')+'</button>':'')+(d.id?'':'<button class="btn sm ghost" data-act="fd-back">Ändern</button>')+'</div>'+
    '<div class="label">Wie viel?</div><div class="chips wrap">'+fdPortions(it).map(p=>'<button class="chip" data-act="fd-por" data-g="'+p[1]+'" aria-pressed="'+(Math.abs(g-p[1])<0.01)+'" data-notr>'+esc(fPl(p[0]))+(p[0]!=='100 g'?' <small>'+fmt(p[1])+' g</small>':'')+'</button>').join('')+'</div>'+
    '<div class="fdg"><button class="btn sm" data-act="fd-gstep" data-v="-10" aria-label="10 g weniger">−</button><label class="fdunit"><input class="in l" id="fdg" inputmode="decimal" data-d="g" value="'+esc(d.g)+'" aria-label="Menge in Gramm"><span>g</span></label><button class="btn sm" data-act="fd-gstep" data-v="10" aria-label="10 g mehr">+</button></div>'+
    '<div id="fdlive" class="fdlive">'+fdLive(d)+'</div>'+fdPhoto(d)+
    (d.id?'<div class="row"><button class="btn primary grow" data-act="meal-save">Speichern</button><button class="btn danger" data-act="food-del" data-id="'+esc(d.id)+'">Löschen</button></div>':'<button class="btn primary" data-act="meal-save">Hinzufügen</button>');
}
function fdPhoto(d){const u=d.photoDel?'':d.photoUrl||(d.id&&ui.mph[d.id]);return'<div class="mph-row">'+(u?'<img class="mph-big" src="'+u+'" alt="Foto der Mahlzeit"><button class="btn sm ghost" data-act="fd-photo-rm">Foto entfernen</button>':'<button class="link small" data-act="pick" data-k="meal">📷 Foto zur Mahlzeit anhängen</button>')+'</div>'}
function fdUnit(key,lab,unit,ph){return'<label class="field fdf"><span>'+lab+'</span><span class="fdunit"><input class="in l" inputmode="decimal" data-d="'+key+'" id="fd_'+key+'" value="'+esc(ui.sheet.draft[key]||'')+'" placeholder="'+ph+'"><span>'+unit+'</span></span></label>'}
function fdOwn(d){
  const per=d.mode==='100',calc=Math.round(4*num(d.p)+4*num(d.c)+9*num(d.f));
  return hdr(d.id?'Eintrag bearbeiten':'Selbst eintragen')+fdTypes(d)+
    (d.id?'':'<button class="btn block" data-act="fd-label"'+(d.lab==='load'?' disabled':'')+'>'+(d.lab==='load'?'<span class="aispin" aria-hidden="true"></span> Ich lese die Tabelle …':d.lab==='ok'?'📷 Andere Tabelle scannen':'📷 Nährwerttabelle abfotografieren')+'</button>')+
    '<label class="field"><span>Was hast du gegessen?</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Omas Lasagne"></label>'+
    '<div class="label">Die Werte stehen für …</div><div class="seg" role="group"><button data-act="fd-mode" data-v="por" aria-pressed="'+!per+'">die ganze Portion</button><button data-act="fd-mode" data-v="100" aria-pressed="'+per+'">100 g (Packung)</button></div>'+
    (per?fdUnit('g','Wie viel hast du gegessen?','g','z. B. 250'):'')+
    '<div class="fdgrid">'+fdUnit('kcal','Kalorien','kcal',calc>0?String(calc):(per?'z. B. 120':'z. B. 450'))+fdUnit('p','Protein','g',per?'z. B. 12':'z. B. 30')+fdUnit('c','Kohlenhydrate','g',per?'z. B. 15':'z. B. 40')+fdUnit('f','Fett','g',per?'z. B. 3':'z. B. 15')+'</div>'+
    '<p class="small muted fdhint" id="fdhint">'+(calc>0&&!num(d.kcal)?'Kalorien leer lassen = '+fmt(calc)+' kcal aus den Makros':'')+'</p>'+
    (d.more?'<div class="fdgrid">'+fdUnit('fi','Ballaststoffe','g','')+fdUnit('su','Zucker','g','')+fdUnit('sa','Salz','g','')+'</div>':'<button class="link small" data-act="fd-more">+ Ballaststoffe, Zucker, Salz</button>')+
    (per?'<label class="row small"><input type="checkbox" data-d-check="saveFood"'+(d.saveFood?' checked':'')+'> Als eigenes Lebensmittel merken</label>':'')+
    '<div id="fdlive" class="fdlive">'+fdLive(d)+'</div>'+fdPhoto(d)+
    (d.id?'<div class="row"><button class="btn primary grow" data-act="meal-save">Speichern</button><button class="btn danger" data-act="food-del" data-id="'+esc(d.id)+'">Löschen</button></div>':'<div class="row"><button class="btn ghost" data-act="fd-back">‹ Zurück</button><button class="btn primary grow" data-act="meal-save">Hinzufügen</button></div>');
}
function fdSheet(d){return d.v==='item'?fdItem(d):d.v==='own'?fdOwn(d):d.v==='ai'?fdAiSheet(d):d.v==='desc'?fdDescSheet(d):fdBrowse(d)}
function fdSel(d,it,g){d.v='item';d.it={ico:it.ico||'🍽️',name:it.name,en:it.en,base:it.base||fBase(it),pg:it.pg||100,pl:it.pl||'100 g',src:it.src};d.name=it.name;d.g=String(g!=null?g:(it.pg||100));d.saveFood=!!it.save}
function fdAddNow(it,g,type){
  const b=it.base||fBase(it),k=g/100,ml={id:uid(),day:ui.foodDay,type:type,name:it.name,kcal:Math.round(b.kcal*k),p:r1(b.p*k),c:r1(b.c*k),f:r1(b.f*k),g:g};
  ['fi','su','sa'].forEach(x=>{if(b[x]>0)ml[x]=r1(b[x]*k)});state.meals.push(ml);return ml;
}
async function fdOnline(d){
  const q=d.q,O=d.on={q:q,loading:true,res:[]};fdListPaint();
  try{
    const r=await fetch('https://de.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=20&lc=de&cc=de&fields=product_name,product_name_de,brands,nutriments,serving_quantity&search_terms='+encodeURIComponent(q));
    const j=await r.json();
    (j.products||[]).forEach(p=>{const n=p.nutriments||{},nm=p.product_name_de||p.product_name;if(!nm)return;
      const kcal=n['energy-kcal_100g']!=null?n['energy-kcal_100g']:(n['energy_100g']?n['energy_100g']/4.184:0);if(!(kcal>0))return;
      const sq=+p.serving_quantity;
      O.res.push({ico:'🏷️',name:nm+(p.brands?' ('+String(p.brands).split(',')[0].trim()+')':''),kcal:Math.round(kcal),p:r1(n.proteins_100g||0),c:r1(n.carbohydrates_100g||0),f:r1(n.fat_100g||0),fi:r1(n.fiber_100g||0),su:r1(n.sugars_100g||0),sa:r1(n.salt_100g||0),pg:sq>0&&sq<2000?sq:100,pl:sq>0&&sq<2000?'1 Portion':'100 g',src:'Open Food Facts',save:true});
    });
    if(!O.res.length)O.msg='Online nichts gefunden. Trag es einfach selbst ein.';
  }catch(e){O.msg='Keine Verbindung. Online-Suche geht nur mit Internet.'}
  O.loading=false;if(ui.sheet&&ui.sheet.draft===d)fdListPaint();
}
async function fdEst(d){
  if(aiNeedLogin())return;const q=d.q,E=d.est={q:q,loading:true,res:[]};fdListPaint();
  try{const o=await aiCall('estimate',{q:q.trim()});
    (o.items||[]).forEach(x=>{const kc=Math.round(+x.kcal100||0);if(!(kc>0)||!x.name)return;const pg=+x.portionG>0&&+x.portionG<3000?Math.round(+x.portionG):100;
      E.res.push({ico:'🤖',name:String(x.name).slice(0,60),kcal:kc,p:r1(+x.protein100||0),c:r1(+x.carbs100||0),f:r1(+x.fat100||0),pg:pg,pl:pg===100&&!x.portion?'100 g':String(x.portion||'1 Portion').slice(0,30),src:'KI-Schätzung',save:true})});
    if(!E.res.length)E.msg='Dazu konnte die KI nichts schätzen. Trag es selbst ein.';
  }catch(e){E.msg=aiErrTxt(e)}
  E.loading=false;if(ui.sheet&&ui.sheet.draft===d)fdListPaint();
}
function fdListPaint(){const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft,l=$('#fdlist');if(d&&l)l.innerHTML=fdList(d)}
function fdLivePaint(){const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft,l=$('#fdlive');if(d&&l)l.innerHTML=fdLive(d);
  const h=$('#fdhint');if(d&&h){const calc=Math.round(4*num(d.p)+4*num(d.c)+9*num(d.f));h.textContent=calc>0&&!num(d.kcal)?'Kalorien leer lassen = '+fmt(calc)+' kcal aus den Makros':'';const k=$('#fd_kcal');if(k)k.placeholder=calc>0?String(calc):(d.mode==='100'?'z. B. 120':'z. B. 450')}
  document.querySelectorAll('[data-act="fd-por"]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(num(d.g)-+b.dataset.g)<0.01)))}
function fdAct(act,el){
  const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft;
  switch(act){
    case'fd-cat':if(d){d.cat=el.dataset.v;renderSheets();const b=document.querySelector('.fdc[aria-pressed="true"]');if(b&&b.scrollIntoView)b.scrollIntoView({inline:'center',block:'nearest'})}return true;
    case'fd-fav':{const f=fFavs(),n=el.dataset.n,i=f.indexOf(n);if(i>=0)f.splice(i,1);else f.push(n);save();if(d&&d.v==='item')renderSheets();else if(d)fdListPaint();return true}
    case'fd-pick':{if(!d)return true;const it=ui.fdl[+el.dataset.i];if(!it)return true;
      if(el.dataset.s==='r'){const b=baseOf(it);if(b){fdSel(d,Object.assign({},fFind(it.name)||{},{name:it.name,base:b}),it.g)}else{Object.assign(d,{v:'own',mode:'por',name:it.name,p:String(it.p),c:String(it.c),f:String(it.f),kcal:String(it.kcal)})}}
      else fdSel(d,it);renderSheets();return true}
    case'fd-quick':{if(!d)return true;const it=ui.fdl[+el.dataset.i];if(!it)return true;let ml;
      if(el.dataset.s==='r'){ml=Object.assign({},it,{id:uid(),day:ui.foodDay,type:d.type});delete ml.demo;delete ml.ph;state.meals.push(ml)}
      else ml=fdAddNow(it,it.pg||100,d.type);
      save();render();renderSheets();buzz(15);toast('„'+ml.name+'“ zu '+d.type+' hinzugefügt');return true}
    case'fd-mdd':if(d){d.mdd=!d.mdd;renderSheets()}return true;
    case'fd-desc':if(d){d.v='desc';d.mdd=false;renderSheets();setTimeout(()=>{const a=$('#fddesc');if(a&&!RM()&&!d.desc)a.focus()},60)}return true;
    case'fd-dex':if(d){d.desc=el.dataset.v;renderSheets()}return true;
    case'fd-dgo':if(d){const a=$('#fddesc');if(a)d.desc=a.value;fdDescGo(d)}return true;
    case'fd-mic':fdMic();return true;
    case'fd-back':if(d){d.v='browse';renderSheets();setTimeout(()=>{const q=$('#fdq');if(q&&!RM())q.focus()},50)}return true;
    case'fd-own':if(d){const n=(d.q||'').trim();Object.assign(d,{v:'own',mode:d.mode||'por',name:d.name&&d.v!=='browse'?d.name:n||''});delete d.it;renderSheets()}return true;
    case'fd-mode':if(d){d.mode=el.dataset.v;renderSheets()}return true;
    case'fd-more':if(d){d.more=true;renderSheets()}return true;
    case'fd-por':if(d){d.g=el.dataset.g;const i=$('#fdg');if(i)i.value=d.g;fdLivePaint()}return true;
    case'fd-gstep':if(d){d.g=String(Math.max(0,Math.round(num(d.g)+ +el.dataset.v)));const i=$('#fdg');if(i)i.value=d.g;fdLivePaint()}return true;
    case'fd-online':if(d)fdOnline(d);return true;
    case'fd-est':if(d)fdEst(d);return true;
    case'fd-ai':if(d)aiStart();return true;
    case'fd-label':if(d)aiLabelStart();return true;
  }
  return false;
}
/* KI über den eigenen Cloudflare-Worker (gym-tracker-app/worker): prüft die Anmeldung, zählt pro Tag, fragt Gemini.
   Der Gemini-Schlüssel und die Anweisungen an die KI liegen nur im Worker. */
const AI_URL='https://upcurve-ai.toni-ammersee.workers.dev/ai';
function aiNeedLogin(){
  if(!syncCfg()){toast('Für die KI fehlt die Firebase-Verbindung');return true}
  if(!SY.auth){ui.sheet={type:'sync',draft:{}};renderSheets();toast('Melde dich an, dann kann die KI loslegen');return true}
  return false;
}
function aiStart(){if(!aiNeedLogin())filePick('aifood')}
async function aiImg(file){
  const bmp=await imgDecode(file),M=1024,k=Math.min(1,M/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');
  c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.8));
  const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});
  return{blob:blob,b64:b64};
}
async function aiCall(task,payload){
  if(!SY.auth){const x=new Error('auth');x.auth=true;throw x}
  let tk;try{tk=await fbToken()}catch(e){const x=new Error('auth');x.auth=true;throw x}
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),50000);let r;
  try{r=await fetch(AI_URL,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify(Object.assign({task:task,lang:LANG},payload))})}
  catch(e){if(e&&e.name==='AbortError')throw new Error('Die KI hat zu lange gebraucht. Versuch es nochmal.');const x=new Error('offline');x.offline=true;throw x}finally{clearTimeout(to)}
  const j=await r.json().catch(()=>({}));
  if(j&&j.left!=null){ui.aiLeft=j.left;ui.aiLimit=j.limit||ui.aiLimit}
  if(r.ok&&j.data)return j.data;
  if(r.status===401){if(typeof a0==='function')a0();const x=new Error('auth');x.auth=true;throw x}
  if(r.status===429)throw new Error('Für heute sind deine '+(j.limit||40)+' KI-Anfragen aufgebraucht. Morgen geht’s weiter.');
  if(j.error==='busy')throw new Error('Die KI ist gerade ausgelastet. Versuch es in einer Minute nochmal.');
  throw new Error('Die KI hat gerade nicht geantwortet ('+String(j.error||r.status).slice(0,40)+').');
}
function aiErrTxt(e){return e&&e.auth?'Melde dich neu an, dann klappt es wieder.':e&&e.offline?'Keine Verbindung. Die KI braucht Internet.':String(e&&e.message||e)}
async function aiAsk(b64){return aiCall('food',{img:b64})}
/* Nährwerttabelle abfotografieren: füllt „Selbst eintragen“ mit Werten je 100 g */
function aiLabelStart(){if(!aiNeedLogin())filePick('ailabel')}
async function aiLabel(file){
  const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft;if(!file||!d)return;
  let img;try{img=await aiImg(file)}catch(e){toast('Das Foto konnte nicht geladen werden');return}
  d.lab='load';renderSheets();
  try{const o=await aiCall('label',{img:img.b64});
    if(!o.ok){d.lab='';toast('Ich kann auf dem Foto keine Nährwerttabelle lesen. Versuch es näher und gerade von vorn.');}
    else{const v=x=>String(r1(Math.max(0,+x||0))).replace('.',LANG==='en'?'.':',');
      Object.assign(d,{mode:'100',kcal:String(Math.round(Math.max(0,+o.kcal100||0))),p:v(o.protein100),c:v(o.carbs100),f:v(o.fat100),saveFood:true,lab:'ok'});
      if(!(d.name||'').trim()&&o.name)d.name=String(o.name).slice(0,60);
      if(+o.portionG>0&&!num(d.g))d.g=String(Math.round(+o.portionG));
      buzz(15);toast('Werte je 100 g übernommen. Kurz prüfen und Menge eintragen.')}
  }catch(e){d.lab='';toast(aiErrTxt(e))}
  if(ui.sheet&&ui.sheet.draft===d)renderSheets();
}
async function aiRun(file){
  const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft;if(!file||!d)return;
  let img;try{img=await aiImg(file)}catch(e){toast('Das Foto konnte nicht geladen werden');return}
  if(d.photoUrl)URL.revokeObjectURL(d.photoUrl);
  d.v='ai';d.photoBlob=img.blob;d.photoUrl=URL.createObjectURL(img.blob);d.photoDel=false;d.ai={loading:true,items:[]};renderSheets();
  try{
    const o=await aiAsk(img.b64);
    d.ai.items=(o.items||[]).filter(x=>x&&x.name&&x.grams>0).slice(0,8).map(x=>{
      const F=fFind(x.name),base=F?fBase(F):{kcal:Math.max(0,Math.round(x.kcal100)),p:r1(Math.max(0,x.protein100)),c:r1(Math.max(0,x.carbs100)),f:r1(Math.max(0,x.fat100))};
      let ico=F?F.ico:'🍽️';if(!F){const q=fnorm(x.name);let bs=0;fdb().forEach(it=>{const v=fScore(it.keys,q);if(v>bs){bs=v;ico=v>=70?it.ico:ico}})}
      return{name:F?F.name:String(x.name).slice(0,60),ico:ico,g:String(Math.round(x.grams)),base:base,on:true}});
    if(!d.ai.items.length)d.ai.err=o.food===false?'Auf dem Foto erkenne ich kein Essen.':'Ich konnte nichts Genaues erkennen.';
  }catch(e){d.ai.err=aiErrTxt(e)}
  d.ai.loading=false;if(ui.sheet&&ui.sheet.draft===d)renderSheets();
}
function aiKcal(x){return Math.round(x.base.kcal*num(x.g)/100)}
function aiTot(d){const l=d.ai.items.filter(x=>x.on),s=l.reduce((a,x)=>{const k=num(x.g)/100;a.kcal+=x.base.kcal*k;a.p+=x.base.p*k;a.c+=x.base.c*k;a.f+=x.base.f*k;return a},{kcal:0,p:0,c:0,f:0});
  return'<div><b>'+fmt(Math.round(s.kcal))+'</b><small>kcal</small></div><div class="p"><b>'+fmt(s.p,0)+' g</b><small>Protein</small></div><div><b>'+fmt(s.c,0)+' g</b><small>Kohlenh.</small></div><div><b>'+fmt(s.f,0)+' g</b><small>Fett</small></div>'}
function fdAiSheet(d){
  const A=d.ai||{},D=A.src==='desc';
  let h=fdHead(d,D?(A.items&&A.items.length&&!A.loading?A.items.length+' '+(A.items.length===1?'Sache':'Sachen')+' erkannt':'✨ Beschreiben'):'📷 Foto erkennen',D?'fd-desc':'fd-back')+(d.photoUrl&&!D?'<img class="aiimg" src="'+d.photoUrl+'" alt="Dein Foto">':'')+(D?'<p class="fdquote">„'+esc(A.text)+'“</p>':'');
  if(A.loading)return h+'<div class="aiload"><span class="aispin" aria-hidden="true"></span>'+(D?'Ich rechne das für dich aus …':'Ich schaue mir dein Essen an …')+'</div>';
  if(A.err)return h+'<p class="empty">'+esc(A.err)+'</p><div class="row">'+(D?'<button class="btn grow" data-act="fd-desc">✏️ Ändern</button>':'<button class="btn grow" data-act="fd-ai">📷 Neues Foto</button>')+'<button class="btn grow" data-act="fd-back">Zur Suche</button></div>';
  h+='<div class="card fdl">'+A.items.map((x,i)=>'<div class="fdr ai'+(x.on?'':' off')+'"><button class="aick" data-act="ai-tog" data-i="'+i+'" aria-pressed="'+x.on+'" aria-label="'+esc(x.name)+' übernehmen">'+(x.on?'✓':'')+'</button><span class="fdi">'+x.ico+'</span><span class="grow"><b data-notr>'+esc(x.name)+(x.guess?' <em class="fguess">geschätzt</em>':'')+'</b><small>'+(x.amt?esc(x.amt)+' · ':'')+'<span id="aik'+i+'">'+fmt(aiKcal(x))+' kcal</span> · <span class="fpg">'+fmt(x.base.p*num(x.g)/100,1)+' g P</span></small></span>'+
    '<div class="aistp"><button data-act="ai-step" data-i="'+i+'" data-v="-1" aria-label="Weniger">−</button><label class="fdunit sm"><input class="in" inputmode="decimal" data-ai="'+i+'" value="'+esc(x.g)+'" aria-label="Gramm '+esc(x.name)+'"><span>g</span></label><button data-act="ai-step" data-i="'+i+'" data-v="1" aria-label="Mehr">+</button></div></div>').join('')+'</div>'+
    '<div class="aitot2" id="aitot">'+aiTot(d)+'</div>'+
    (D?'':'<p class="small muted" style="margin:0">Das ist eine Schätzung. Mengen auf dem Foto sind schwer zu sehen, also lieber kurz nachkorrigieren.</p>')+
    '<div class="row"><button class="btn" data-act="'+(D?'fd-desc':'fd-back')+'">'+(D?'Ändern':'‹ Zurück')+'</button><button class="btn primary grow" data-act="ai-save">'+(A.items.filter(x=>x.on).length>1?'Alle '+A.items.filter(x=>x.on).length+' hinzufügen':'Hinzufügen')+'</button></div>';
  return h;
}
function aiAct(act,el){
  const d=ui.sheet&&ui.sheet.type==='meal'&&ui.sheet.draft;if(!d||!d.ai)return false;
  if(act==='ai-step'){const x=d.ai.items[+el.dataset.i];if(x){const g=num(x.g)||0,st=g>=200?25:g>=60?10:5;x.g=String(Math.max(0,Math.round((g+st*+el.dataset.v)/st)*st));renderSheets()}return true}
  if(act==='ai-tog'){const x=d.ai.items[+el.dataset.i];if(x){x.on=!x.on;renderSheets()}return true}
  if(act==='ai-save'){const l=d.ai.items.filter(x=>x.on&&num(x.g)>0);if(!l.length){toast('Wähle mindestens einen Bestandteil');return true}
    const ms=l.map(x=>fdAddNow({name:x.name,base:x.base},num(x.g),d.type));
    if(d.photoBlob){ms[0].ph=1;mealPhotoSave(ms[0].id,ms[0].day,d.photoBlob)}
    save();ui.sheet=null;render();toast(ms.length===1?ms[0].name+' zu '+d.type+' hinzugefügt':ms.length+' Sachen zu '+d.type+' hinzugefügt');return true}
  return false;
}

/* ---------- Online-Suche ---------- */
async function onlineSearch(q){
  const R=ui.picker;if(!R||R.target!=='online')return;
  R.loading=true;R.msg='';R.res=[];renderSheets();
  const res=[],tj=async u=>{const r=await fetch(u);return r.json()};
  const off=async()=>{
    const j=await tj('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments&search_terms='+encodeURIComponent(q));
    (j.products||[]).forEach(p=>{
      const n=p.nutriments||{};if(!p.product_name)return;
      const kcal=n['energy-kcal_100g']!=null?n['energy-kcal_100g']:(n['energy_100g']?n['energy_100g']/4.184:0);
      if(!(kcal>0))return;
      res.push({n:p.product_name+(p.brands?' ('+String(p.brands).split(',')[0].trim()+')':''),src:'Open Food Facts',b:{kcal:Math.round(kcal),p:r1(n.proteins_100g||0),c:r1(n.carbohydrates_100g||0),f:r1(n.fat_100g||0),fi:r1(n.fiber_100g||0),su:r1(n.sugars_100g||0),sa:r1(n.salt_100g||0)}});
    });
  };
  const usda=async()=>{
    const j=await tj('https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&pageSize=8&dataType=Foundation,SR%20Legacy&query='+encodeURIComponent(q));
    (j.foods||[]).forEach(x=>{
      const m={};(x.foodNutrients||[]).forEach(a=>{m[String(a.nutrientNumber)]=a.value});
      if(!(m['208']>0))return;
      res.push({n:x.description,src:'USDA',b:{kcal:Math.round(m['208']),p:r1(m['203']||0),c:r1(m['205']||0),f:r1(m['204']||0),fi:r1(m['291']||0),su:r1(m['269']||0),sa:r1((m['307']||0)*2.5/1000)}});
    });
  };
  const rs=await Promise.allSettled([off(),usda()]);
  if(ui.picker!==R)return;
  R.loading=false;R.res=res;
  if(!res.length)R.msg=rs.every(x=>x.status==='rejected')?'Keine Verbindung. Das klappt nur in der installierten App mit Internet.':'Nichts gefunden. Probier einen anderen Suchbegriff.';
  renderSheets();
}
function onlineHtml(){
  const R=ui.picker;
  return'<div class="scrim p2" data-act="close-picker"></div><section class="sheet p2" role="dialog" aria-modal="true"><div class="sheet-h"><h3>Online suchen</h3><button class="x" data-act="close-picker" aria-label="Schließen">×</button></div>'+
    '<div class="row"><input class="in l grow" id="oq" type="search" placeholder="z. B. Magerquark" value="'+esc(R.q||'')+'"><button class="btn primary" data-act="online-go">Suchen</button></div>'+
    (R.loading?'<p class="small muted">Suche läuft …</p>':(R.msg?'<p class="small muted">'+esc(R.msg)+'</p>':''))+
    (R.res&&R.res.length?'<div class="card">'+R.res.map((x,i)=>'<button class="meal" style="width:100%;text-align:left;background:none;border:0;color:inherit" data-act="online-pick" data-i="'+i+'"><div class="grow"><b>'+esc(x.n)+'</b><small>'+x.src+' · P '+fmt(x.b.p,1)+' · K '+fmt(x.b.c,1)+' · F '+fmt(x.b.f,1)+'</small></div><div class="r"><b>'+x.b.kcal+'</b><small>kcal/100 g</small></div></button>').join('')+'</div>':'')+
    '<p class="small muted" style="margin:0">Werte pro 100 g aus Open Food Facts und der US-Datenbank USDA (englische Namen). Prüfe sie bei wichtigen Einträgen.</p></section>';
}

