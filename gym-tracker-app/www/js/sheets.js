/* Upcurve: Bottom-Sheets, alter Planer-Rest, Synchronisierung über Firebase.
   Klassisches Skript ohne Build: alle Dateien teilen sich den globalen Bereich, Reihenfolge siehe index.html. */
'use strict';
/* ---------- Sheets ---------- */
const hdr=t=>'<div class="sheet-h"><h3>'+t+'</h3><button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div>';
function sheetMore(s){
  const d=s.draft;
  if(s.type==='report')return reportHtml(d);
  if(s.type==='year')return yearHtml(d);
  if(s.type==='swap')return swapHtml(d);
  if(s.type==='left')return leftHtml();
  if(s.type==='prepnew')return prepNewHtml(d);
  if(s.type==='bf')return bfHtml(d);
  if(s.type==='caff')return caffSheet(d);
  if(s.type==='ham')return hamSheet(d);
  if(s.type==='gear'){const g=state.settings.gear||EQS.slice();return hdr('Mein Equipment')+'<label class="swrow"><div><b>Nur meine Geräte zeigen</b><small class="muted" style="display:block">Übungsauswahl und Austausch zeigen dann nur Übungen mit deinem Equipment.</small></div><input type="checkbox" class="chkbox" data-gear-on="1"'+(state.settings.gearOn?' checked':'')+'></label><div class="label">Das habe ich</div><div class="chips wrap">'+EQS.map(e=>'<button class="chip" data-act="gear-toggle" data-k="'+esc(e)+'" aria-pressed="'+g.includes(e)+'">'+esc(e)+'</button>').join('')+'</div>'}
  if(s.type==='music')return hdr('Musik-Link')+'<p class="small muted" style="margin:0">Hinterlege einen Link zu deiner Trainings-Playlist. Im Training erscheint ein Knopf, der ihn öffnet.</p><label class="field"><span>Link (https://…)</span><input class="in l" type="url" data-d="url" value="'+esc(d.url)+'" placeholder="https://open.spotify.com/playlist/…"></label><div class="row"><button class="btn primary grow" data-act="music-save">Speichern</button><button class="btn" data-act="music-clear">Entfernen</button></div>';
  if(s.type==='tplshare'){const t=state.templates.find(x=>x.id===d.id);if(!t)return hdr('Plan teilen')+'<p class="empty">Speichere die Vorlage zuerst.</p>';const u=planUrl(t);return hdr('Plan teilen')+'<div class="qrbox">'+QR.svg(u,'qr')+'<b data-notr>'+esc(t.name)+'</b><small>'+t.exercises.length+' Übungen</small></div><p class="small muted" style="margin:0">Dein Freund scannt den Code mit der Handy-Kamera oder in Upcurve unter Training → Vorlagen → Plan einlesen. Die Vorlage landet dann bei ihm.</p><div class="row"><button class="btn primary grow" data-act="plan-link">Link teilen</button><button class="btn grow" data-act="tplcode-copy">Code kopieren</button></div>'}
  if(s.type==='tplimp'){if(d.prev){const o=d.prev;return hdr('Plan übernehmen')+'<div class="card stack"><b data-notr>'+esc(o.n||'Plan')+'</b>'+o.e.map(r=>'<div class="row"><span class="grow" data-notr>'+esc(r[0])+'</span><small class="muted">'+(+r[3]||3)+' × '+(+r[4]||10)+'</small></div>').join('')+'</div><button class="btn primary" data-act="tplimp-prev">Als Vorlage speichern</button>'}
    return hdr('Plan einlesen')+'<button class="btn primary" data-act="qr-scan">📷 QR-Code scannen</button><video id="qrvid" class="qrvid" playsinline muted hidden></video><label class="field"><span>Oder Code bzw. Link einfügen</span><textarea class="in ta" data-d="code" placeholder="GP1.… oder Link" aria-label="Plan-Code">'+esc(d.code)+'</textarea></label><button class="btn" data-act="tplimp-do">Plan einlesen</button>'}
  if(s.type==='mealcfg')return mealCfgSheet(s.draft||{list:[]});
  if(s.type==='hamsh')return hamSheet(s.draft||{});
  if(s.type==='aichat')return chatSheet(s.draft||{});
  if(s.type==='pause')return hdr('Pause einlegen')+'<p class="small muted" style="margin:0">Deine Wochenserie bleibt in dieser Zeit geschützt, und die Trainingserinnerungen pausieren.</p><div class="seg" role="group" aria-label="Art">'+['Urlaub','Krank'].map(k=>'<button data-act="pause-kind" data-v="'+k+'" aria-pressed="'+(d.kind===k)+'">'+k+'</button>').join('')+'</div><div class="g2"><label class="field"><span>Von</span><input class="in l" type="date" data-d="from" value="'+esc(d.from)+'"></label><label class="field"><span>Bis</span><input class="in l" type="date" data-d="to" value="'+esc(d.to)+'"></label></div><button class="btn primary" data-act="pause-save">Pause starten</button>';
  if(s.type==='cardio')return hdr('Cardio eintragen')+'<label class="field"><span>Datum</span><input class="in l" type="date" data-d="day" value="'+esc(d.day)+'"></label><label class="field"><span>Art</span><select class="sel" data-d="type">'+CARDIO.map(c=>'<option'+(c===d.type?' selected':'')+'>'+c+'</option>').join('')+'</select></label><div class="g2"><label class="field"><span>Dauer (Minuten)</span><input class="in l" inputmode="numeric" data-d="min" value="'+esc(d.min)+'"></label><label class="field"><span>Strecke (km, optional)</span><input class="in l" inputmode="decimal" data-d="km" value="'+esc(d.km)+'"></label></div><button class="btn primary" data-act="cardio-save">Speichern</button>';
  if(s.type==='whatsnew')return hdr('Was ist neu')+NEWS.map((n,i)=>'<section><div class="label">'+(i?'':'Neu · ')+'Version '+n[0]+'</div><div class="card stack">'+n[1].map(x=>'<div class="wn"><span aria-hidden="true">'+x[0]+'</span><span>'+x[1]+'</span></div>').join('')+'</div></section>').join('');
  if(s.type==='avcrop')return cropSheet();
  if(s.type==='profedit'){const st=SET();
    return hdr('Profil bearbeiten')+'<div class="pe-av">'+avatarHtml('big')+'<div class="stack" style="gap:8px"><button class="btn sm" data-act="pick" data-k="av">'+(st.avatar?'Neues Bild':'Bild wählen')+'</button>'+(st.avatar?'<button class="btn sm" data-act="crop-re">Ausschnitt ändern</button><button class="btn sm ghost" data-act="av-rm">Entfernen</button>':'')+'</div></div>'+
      '<label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" maxlength="24" placeholder="So sehen dich deine Freunde"></label>'+
      '<button class="setlrow card" data-act="cos-go" data-v="title"><span class="grow"><b>Titel</b><small>'+esc(myTitle())+'</small></span><i aria-hidden="true">›</i></button>'+
      '<button class="setlrow card" data-act="cos-go" data-v="frame"><span class="grow"><b>Rahmen, Banner und Effekte</b><small>Im Spind</small></span><i aria-hidden="true">›</i></button>'+
      '<button class="btn primary" data-act="prof-save">Fertig</button>'}
  if(s.type==='stepslink')return hdr('Schritte automatisch')+'<p style="margin:0">Upcurve holt deine Schritte über <b>Health Connect</b>. Das ist Androids Sammelstelle für Gesundheitsdaten. Dort landen die Schritte von:</p>'+
    '<div class="chips wrap"><span class="pill">Google Fit</span><span class="pill">Samsung Health</span><span class="pill">Fitbit</span><span class="pill">Garmin Connect</span><span class="pill">Mi Fitness / Zepp</span><span class="pill">Pixel Watch</span></div>'+
    '<div class="card stack"><b>So geht’s</b><ol class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px"><li>Tippe unten auf „Verbinden“ und erlaube <b>Schritte</b> (gern auch Schlaf, Gewicht, Ruhepuls).</li><li>Bei <b>Google Fit</b>: In Fit unter Profil → Einstellungen → „Mit Health Connect synchronisieren“ einschalten.</li><li>Fertig. Die Schritte kommen beim Öffnen der App von selbst.</li></ol></div>'+
    '<button class="btn primary block" data-act="steps-link-go">Verbinden</button><button class="btn ghost block" data-act="steps-open">Lieber von Hand eintragen</button>';
  if(s.type==='steps')return hdr('Schritte eintragen')+'<label class="field"><span>Datum</span><input class="in l" type="date" data-d="day" value="'+esc(d.day)+'"></label><label class="field"><span>Schritte (Gesamt für den Tag)</span><input class="in l" inputmode="numeric" data-d="n" value="'+esc(d.n)+'"></label><div class="chips">'+[1000,2000,5000].map(v=>'<button class="chip sm" data-act="steps-add" data-v="'+v+'">+'+fmt(v)+'</button>').join('')+'</div>'+(hcOn()?'':'<p class="small muted" style="margin:0">Tipp: Mit Health Connect (Einstellungen) kommen die Schritte automatisch aus deiner Uhr oder Schritt-App.</p>')+'<label class="field"><span>Tagesziel</span><input class="in l" inputmode="numeric" data-d="goal" value="'+esc(d.goal)+'"></label><button class="btn primary" data-act="steps-save">Speichern</button>';
  if(s.type==='lib')return hdr('Übungsbibliothek')+'<input class="in l" type="search" data-d="q" placeholder="Übung oder Muskel suchen" aria-label="Bibliothek durchsuchen" value="'+esc(d.q)+'"><div class="card" id="liblist">'+libListHtml(d.q)+'</div>';
  if(s.type==='exinfo')return infoSheet(d);
  if(s.type==='mtpl'||s.type==='mtpluse'||s.type==='mtplpick'||s.type==='recshare'||s.type==='recimp')return foodSheet2(s);
  if(s.type==='extimp')return impSheet(d);
  if(s.type==='feedback')return fbkSheet(d);
  if(s.type==='bw')return hdr('Körpergewicht')+'<label class="field"><span>Datum</span><input class="in l" type="date" data-d="day" value="'+esc(d.day)+'"></label><label class="field"><span>Gewicht (kg)</span><input class="in l" inputmode="decimal" data-d="kg" value="'+esc(d.kg)+'" placeholder="z. B. 78,5"></label><label class="field"><span>Zielgewicht (kg, optional)</span><input class="in l" inputmode="decimal" data-d="goal" value="'+esc(d.goal)+'"></label><button class="btn primary" data-act="bw-save">Speichern</button>'+(allKg().length?'<div class="label">Letzte Einträge</div><div class="card">'+allKg().slice(-5).reverse().map(x=>'<div class="meal"><div class="grow"><b>'+dayLabel(x.day)+'</b></div><div class="r"><b>'+fmt(x.kg,1)+' kg</b></div>'+(state.bw.some(b=>b.day===x.day)?'<button class="x" data-act="bw-del" data-day="'+esc(x.day)+'" aria-label="Eintrag löschen">×</button>':'')+'</div>').join('')+'</div>':'');
  if(s.type==='records'){
    return hdr('Alle Bestwerte')+'<div class="seg" role="group" aria-label="Sortierung">'+[['date','Neueste'],['orm','Stärkste'],['name','A bis Z']].map(m=>'<button data-act="rec-sort" data-v="'+m[0]+'" aria-pressed="'+(d.sort===m[0])+'">'+m[1]+'</button>').join('')+'</div><input class="in l" type="search" data-d="q" placeholder="Suchen (Übung oder Muskel)" aria-label="Bestwerte suchen" value="'+esc(d.q)+'"><div class="card" id="recl">'+recordsHtml(d.q,d.sort)+'</div><p class="small muted" style="margin:0">Pro Übung der Training mit dem höchsten geschätzten 1RM.</p>';
  }
  if(s.type==='plan'){
    const ok=!!LN();
    return hdr('Wochenplan')+'<p class="small muted" style="margin:0">Lege fest, welche Vorlage an welchem Tag dran ist.</p>'+
      [1,2,3,4,5,6,0].map(dow=>'<label class="field"><span>'+WDF[dow]+'</span><select class="sel" data-pl="'+dow+'"><option value="">Ruhetag</option>'+state.templates.map(t=>'<option value="'+esc(t.id)+'"'+(d.plan[dow]===t.id?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select></label>').join('')+
      '<div class="card" style="display:flex;flex-direction:column;gap:10px"><b>Erinnerung</b>'+(ok?'<label class="row"><input type="checkbox" data-d-check="on"'+(d.on?' checked':'')+'> Am Trainingstag erinnern</label><label class="field"><span>Uhrzeit</span><input class="in l" type="time" data-d="time" value="'+esc(d.time)+'"></label>'+REM.map(r=>{const x=d.extra[r[0]]||{};return'<div class="swrow"><label class="row" style="flex:1"><input type="checkbox" data-xc="'+r[0]+'"'+(x.on?' checked':'')+'> '+r[1]+'</label><input class="in l" style="width:110px" type="time" data-xt="'+r[0]+'" value="'+esc(x.t||r[2])+'" aria-label="Uhrzeit '+r[1]+'"></div>'}).join(''):'<p class="small muted" style="margin:0">Erinnerungen funktionieren nur in der installierten Android-App, nicht in dieser Web-Ansicht.</p>')+'</div>'+
      '<button class="btn primary" data-act="plan-save">Speichern</button>';
  }
  if(s.type==='calc'){
    return hdr('Rechner')+'<div class="seg" role="group"><button data-act="calc-tab" data-v="plates" aria-pressed="'+(d.tab==='plates')+'">Hantelscheiben</button><button data-act="calc-tab" data-v="orm" aria-pressed="'+(d.tab==='orm')+'">1RM</button></div>'+
      (d.tab==='plates'?'<div class="g2"><label class="field"><span>Zielgewicht (kg)</span><input class="in l" inputmode="decimal" data-d="target" value="'+esc(d.target)+'"></label><label class="field"><span>Stange (kg)</span><input class="in l" inputmode="decimal" data-d="bar" value="'+esc(d.bar)+'"></label></div>':
      '<div class="g2"><label class="field"><span>Gewicht (kg)</span><input class="in l" inputmode="decimal" data-d="kg" value="'+esc(d.kg)+'"></label><label class="field"><span>Wiederholungen</span><input class="in l" inputmode="numeric" data-d="reps" value="'+esc(d.reps)+'"></label></div>')+
      '<div id="calcout">'+calcOut(d)+'</div>';
  }
  if(s.type==='backups'){
    const im=ui.importData;
    return hdr('Ältere Stände')+importCard(im)+
      (s.err?'<p class="empty">Der Ordner Dokumente/GymTracker/Verlauf ist nicht lesbar.</p>':!s.list?'<p class="empty">Lädt…</p>':!s.list.length?'<p class="empty">Noch keine älteren Stände. Die App legt jeden Tag einen an.</p>':
      '<div class="card">'+s.list.map(f=>'<div class="meal"><div class="grow"><b>'+dayLabel(f.day)+'</b><small>'+(f.size>=1024?fmt(f.size/1024,0)+' KB':'')+'</small></div><button class="btn sm" data-act="backup-load" data-n="'+esc(f.name)+'">Ansehen</button></div>').join('')+'</div>')+
      '<p class="small muted" style="margin:0">Die App speichert jeden Tag einen Stand im Ordner Dokumente/GymTracker/Verlauf und hebt die letzten '+BK_KEEP+' Tage auf.</p>';
  }
  if(s.type==='settings'){
    const demo=state.workouts.some(w=>w.demo)||state.meals.some(m=>m.demo)||state.recovery.some(r=>r.demo)||state.measures.some(m=>m.demo);
    const im=ui.importData,F=CAP()&&CAP().Filesystem,st=SET();
    const sw=(k,l,sub)=>'<div class="swrow"><div><b>'+l+'</b>'+(sub?'<small class="muted" style="display:block">'+sub+'</small>':'')+'</div><button class="switch" role="switch" data-act="flag" data-k="'+k+'" aria-checked="'+(st[k]!==false)+'" aria-label="'+l+'"></button></div>';
    const PAUSEN='<section><div class="label">Pausen</div><div class="card stack"><div><b>Standard-Pause</b><small class="muted" style="display:block">Gilt für alle Übungen ohne eigene Pause.</small></div>'+restPicker(state.rest,'global')+
        '<button class="btn sm" data-act="rest-all">Auf alle Übungen anwenden</button>'+sw('remember','Pause pro Übung merken','Eine geänderte Pause gilt beim nächsten Mal wieder.')+'</div></section>'+
      '<section><div class="label">Signal bei Pausenende</div><div class="card stack"><div class="seg" role="group" aria-label="Ton">'+SOUNDS.map(m=>'<button data-act="set-sound" data-v="'+m[0]+'" aria-pressed="'+(st.sound===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+
        '<button class="btn sm" data-act="snd-test">Ton testen</button>'+sw('vib','Vibration')+sw('notify','Benachrichtigung',LN()?'Meldet sich auch bei gesperrtem Bildschirm oder wenn die App im Hintergrund ist.':'Funktioniert nur in der installierten Android-App.')+(GN()?sw('lockTimer','Timer im Sperrbildschirm','Zeigt die laufende Pause mit Countdown in den Benachrichtigungen und auf dem Sperrbildschirm.'):'')+'</div></section>';
    const SPRACHE='<section><div class="label">Sprache</div><div class="seg" role="group" aria-label="Sprache">'+[['de','Deutsch'],['en','English']].map(m=>'<button data-act="set-lang" data-v="'+m[0]+'" aria-pressed="'+(LANG===m[0])+'" data-notr="1">'+m[1]+'</button>').join('')+'</div></section>';
    const LOOK='<section><div class="label">Aussehen</div><div class="seg" role="group" aria-label="Darstellung">'+[['system','System'],['light','Hell'],['dark','Dunkel']].map(m=>'<button data-act="set-mode" data-v="'+m[0]+'" aria-pressed="'+((st.mode||'system')===m[0])+'">'+m[1]+'</button>').join('')+'</div><div class="row" role="group" aria-label="Farbe">'+ACCENTS.map(a=>{const need=a[3]||1,lk=need>xpInfo().lv;return'<button class="sw'+(lk?' lk':'')+'" data-act="set-accent" data-v="'+a[0]+'" style="background:'+a[2]+'" aria-label="'+a[1]+(lk?' (ab Level '+need+')':'')+'" aria-pressed="'+((st.accent||'lav')===a[0])+'">'+(lk?LOCK:'')+'</button>'}).join('')+'</div></section>';
    const DATEN='<section><div class="label">Daten sichern</div><div class="row"><button class="btn grow" data-act="export" data-k="json">Backup speichern</button></div><div class="row"><button class="btn grow" data-act="export" data-k="csv">Trainings (CSV)</button><button class="btn grow" data-act="export" data-k="meals">Essen (CSV)</button></div><div class="row"><button class="btn grow" data-act="export" data-k="body">Körper (CSV)</button><button class="btn grow" data-act="export" data-k="bests">Bestwerte (CSV)</button></div>'+
      '<label class="btn block" for="impfile" style="text-align:center">Backup einlesen</label><input type="file" id="impfile" accept=".json,application/json" hidden>'+
      '<button class="btn block" data-act="imp-open">📥 Aus Strong, Hevy oder Liftoff importieren</button>'+
      (F?'<p class="small muted" style="margin:0">Auto-Backup: '+(ui.autoErr?'nicht möglich, der Zugriff auf Dokumente fehlt. Nutze „Backup speichern“.':(ui.lastAuto?'zuletzt um '+new Date(ui.lastAuto).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' Uhr im Ordner Dokumente/GymTracker.':'Die App legt nach jeder Änderung eine Datei im Ordner Dokumente/GymTracker ab.'))+' Zusätzlich hebt sie den Stand der letzten '+BK_KEEP+' Tage auf.</p><div class="row"><button class="btn grow" data-act="auto-restore">Auto-Backup einlesen</button><button class="btn grow" data-act="backups-open">Ältere Stände</button></div>':'')+
      '<p class="small muted" style="margin:0">'+(st.lastExport?'Letzte Sicherung außerhalb der App: '+agoTxt(st.lastExport)+'.':'Noch keine Sicherung außerhalb der App.')+' Tippe auf „Backup speichern“ und wähle Google Drive, dann sind deine Daten auch sicher, wenn das Handy verloren geht.</p>'+
      importCard(im)+
      '<p class="small muted" style="margin:0">Alle Eingaben werden sofort automatisch gespeichert. Ein Backup schützt zusätzlich, wenn die App deinstalliert wird. Fotos sind nicht im Backup.</p></section>';
    let pg=ui.setPage;const back='<button class="link setback" data-act="set-page" data-v="">‹ Einstellungen</button>';
    const PAGES=[['ich','🙂','Über dich','#7c6cff'],['ziele','🎯','Ziele','#ff5c7a'],['training','🏋️','Training','#33c27f'],['hinweise','🔔','Benachrichtigungen','#f5b83d'],['app','🎨','Aussehen & Ton','#4aa3ff'],
      ['hc','❤️','Health Connect','#ff6a3d'],['konto','☁️','Konto','#8a7dff'],['daten','💾','Backup & Import','#7a8799'],['sprache','🌍','Sprache','#2bb3c0'],['friends','👥','Freunde','#a05cff'],['feedback','💬','Feedback senden','#33c27f'],['meldungen','📬','Meldungen','#ff5c7a']];
    if(pg==='profil'||pg==='essen')ui.setPage='ziele';if(pg==='erinnerung')ui.setPage='hinweise';if(pg==='look')ui.setPage='app';if(pg==='mehr')ui.setPage='daten';
    const pg2=ui.setPage;
    if(!pg2){const S=st,kg=allKg().length?bwKg(today()):0,gl=(ONB_G.find(g=>g[0]===state.goal)||[])[1]||'',G=state.goals||{};
      const non=['notify','hamNotify','weekRecap'].filter(k=>st[k]!==false).length+(st.suppTime?1:0)+(GN()&&st.lockTimer!==false?1:0)+(GN()&&st.widget!==false?1:0);
      const row=(id,sub,kw,act,x,r)=>{const P=PAGES.find(p=>p[0]===id)||[id,'',''];return'<button class="setlrow" data-act="'+(act||'set-page')+'" data-v="'+id+'" data-kw="'+esc((P[2]+' '+kw).toLowerCase())+'"'+(x||'')+'><span class="seti" style="--ic:'+P[3]+'" aria-hidden="true">'+P[1]+'</span><span class="grow"><b>'+P[2]+'</b><small>'+sub+'</small></span>'+(r||'')+'<i aria-hidden="true">›</i></button>'};
      const grp=(t,h)=>'<div class="label setg">'+t+'</div><div class="card setlist">'+h+'</div>';
      const fl=FRL().length;
      return hdr('Einstellungen')+
        '<button class="hero2 setacc" data-act="set-page" data-v="konto">'+avatarHtml('')+'<span class="grow"><b>'+esc(S.name||'Dein Name')+'</b><small>'+(syncOn()?(sy.err?'⚠ Sicherung fehlgeschlagen':'☁ Synchronisiert'+(SY.last?' · '+relTime(SY.last):'')):'Nur auf diesem Handy · Konto einrichten')+'</small></span><i aria-hidden="true">›</i></button>'+
        '<label class="setq"><span aria-hidden="true">🔍</span><input id="setq" placeholder="Einstellung suchen" autocomplete="off"></label>'+
        grp('Du',row('ich',(kg?fmt(kg,1)+' kg · ':'')+(S.height?S.height+' cm · ':'')+gl,'name geburtstag größe gewicht geschlecht erfahrung')+row('ziele',fmt(G.kcal||0)+' kcal · '+fmt(G.p||0)+' g Protein · '+(state.weeklyGoal||3)+'× Training','kalorien protein wasser schritte schlaf mahlzeiten wochenziel lebensmittel supplements'))+
        grp('App',row('training','Pausen, Übungen, Equipment','pause timer ton vibration übungen equipment pläne')+row('hinweise',non+' an','erinnerung benachrichtigung hamster wochenrückblick widget supplement')+row('app',({system:'System',light:'Hell',dark:'Dunkel'})[st.mode||'system']+' · Ton '+(st.sfx||'leise'),'aussehen farbe dunkel hell sound ton hamster ki fazit version'))+
        grp('Verbindungen',(CAP()?row('hc','Schritte, Schlaf, Gewicht','health connect schritte','set-page','',hcOn()?'<em class="seton">an</em>':''):'')+row('friends',syncOn()?(fl+' Freunde'+(SY.fcode?' · Code '+SY.fcode:'')):'Braucht ein Konto','freunde code','friends-open'))+
        grp('Daten',row('daten',st.lastExport?'Letzte Sicherung '+agoTxt(st.lastExport):'Noch keine Sicherung','backup export csv import strong hevy liftoff plan einlesen musik')+row('sprache',LANG==='en'?'English':'Deutsch','sprache language englisch'))+
        grp('Hilfe',row('feedback','Idee, Fehler, Wunsch','feedback fehler bug idee wunsch kontakt hilfe','fbk-open')+(VIP?row('meldungen','Fehler und Feedback aus der App','meldungen admin fehler','adm-open'):''))+
        (demo?'<section><button class="btn danger block" data-act="demo-remove" data-confirm="1">Beispieldaten entfernen</button></section>':'')+
        '<button class="link small" data-act="whatsnew" style="align-self:center">Upcurve '+APP_VER+' · Was ist neu?</button>'+otaLine();}
    const P=PAGES.find(x=>x[0]===pg2)||PAGES[0];
    const stp=(act,v,lab,dn,up)=>'<span class="row" style="flex-wrap:nowrap;align-items:center"><button class="btn sm" data-act="'+act+'" data-n="-1" aria-label="'+dn+'">−</button><b style="min-width:64px;text-align:center">'+lab+'</b><button class="btn sm" data-act="'+act+'" data-n="1" aria-label="'+up+'">+</button></span>';
    let body='';
    if(pg2==='ich'){const S=SET(),kg=allKg().length?bwKg(today()):0,age=myAge(),r=goalCalc({kg:kg,h:S.height,age:age,sex:S.sex,goal:state.goal,days:state.weeklyGoal});
      const ch=(k,v,t,cur)=>'<button class="chip" data-act="me-set" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(cur===v)+'">'+t+'</button>';
      body='<section><div class="card stack">'+
        '<label class="field"><span>Name</span><input class="in l" data-me="name" value="'+esc(S.name||'')+'" maxlength="24" placeholder="Dein Name"></label>'+
        '<div class="field"><span>Geschlecht</span><div class="chips wrap">'+ch('sex','m','Mann',S.sex)+ch('sex','w','Frau',S.sex)+ch('sex','x','Keine Angabe',S.sex)+'</div></div>'+
        '<label class="field"><span>Geburtstag'+(age?' · '+age+' Jahre':'')+'</span><input class="in l" type="date" data-me="bday" value="'+esc(S.bday||'')+'" max="'+today()+'" min="1920-01-01"></label>'+
        '<div class="onb2"><label class="field"><span>Größe</span><span class="unitin"><input class="in l" data-me="height" inputmode="numeric" value="'+esc(S.height||'')+'" placeholder="180"><i>cm</i></span></label>'+
        '<label class="field"><span>Gewicht heute</span><span class="unitin"><input class="in l" data-me="kg" inputmode="decimal" value="'+(kg?fmt(kg,1):'')+'" placeholder="75"><i>kg</i></span></label></div>'+
        '<div class="field"><span>Dein Ziel</span><div class="chips wrap">'+ONB_G.map(g=>ch('goal',g[0],g[3]+' '+g[1],state.goal)).join('')+'</div></div>'+
        '<div class="field"><span>Erfahrung</span><div class="chips wrap">'+ONB_X.map(g=>ch('exp',g[0],g[1],S.exp)).join('')+'</div></div></div></section>'+
        (r?'<section><div class="label">Empfohlen für dich</div><div class="card stack"><div class="onbres"><div><b>'+fmt(r.kcal)+'</b><small>kcal</small></div><div><b>'+r.p+' g</b><small>Protein</small></div><div><b>'+r.f+' g</b><small>Fett</small></div><div><b>'+r.c+' g</b><small>Kohlenh.</small></div></div>'+
          '<p class="small muted" style="margin:0">Aktuell eingestellt: '+fmt(state.goals.kcal||0)+' kcal · '+fmt(state.goals.p||0)+' g Protein. '+(num(S.height)>100&&age?'Berechnet aus Größe, Gewicht, Alter und '+(state.weeklyGoal||3)+' Trainings pro Woche.':'Mit Größe und Geburtstag wird die Rechnung genauer.')+'</p>'+
          '<button class="btn primary block" data-act="me-apply">Übernehmen</button></div></section>':'<p class="small muted">Trag dein Gewicht ein, dann rechne ich dir passende Ziele aus.</p>')+
        '<section><button class="btn block ghost" data-act="onb-open">Einrichtung mit '+esc(hamName())+' neu durchgehen</button></section>';
    }
    else if(pg2==='ziele'){const S=SET(),G=state.goals||{},kg=allKg().length?bwKg(today()):0,r=goalCalc({kg:kg,h:S.height,age:myAge(),sex:S.sex,goal:state.goal,days:state.weeklyGoal});
      const sr=(l,sub,act,k,val,u)=>'<div class="gsr"><div class="grow"><b>'+l+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><button class="gsb" data-act="'+act+'" data-k="'+k+'" data-n="-1" aria-label="'+l+' weniger">−</button><span class="gsv"><b>'+val+'</b> <small>'+u+'</small></span><button class="gsb" data-act="'+act+'" data-k="'+k+'" data-n="1" aria-label="'+l+' mehr">+</button></div>';
      body='<div class="hero2 gz"><small class="gz-l">DEIN ZIEL</small><div class="seg" role="group">'+[['ab','Abnehmen'],['auf','Muskelaufbau'],['halten','Halten']].map(g=>'<button data-act="me-set" data-k="goal" data-v="'+g[0]+'" aria-pressed="'+(state.goal===g[0])+'">'+g[1]+'</button>').join('')+'</div>'+
        (r?'<div class="gz-t"><span class="gz-h">'+hamSvg(hamStage(xpInfo().lv),'happy','sm',hamOpts())+'</span><span>Bei '+fmt(kg,1)+' kg und '+(state.weeklyGoal||3)+' Trainings pro Woche empfehle ich '+fmt(r.kcal)+' kcal und '+r.p+' g Protein.</span></div>'+((G.kcal===r.kcal&&G.p===r.p)?'<p class="small muted" style="margin:8px 0 0;text-align:center">✓ Übernommen</p>':'<button class="btn primary block" data-act="me-apply">Empfehlung übernehmen</button>'):'<p class="small muted" style="margin:8px 0 0">Trag unter „Über dich“ dein Gewicht ein, dann rechne ich dir Ziele aus.</p>')+'</div>'+
        '<div class="label setg">Ernährung</div><div class="card gsl">'+sr('Kalorien','','gstep','kcal',fmt(G.kcal||0),'kcal')+sr('Protein',kg?fmt((G.p||0)/kg,1)+' g pro kg':'','gstep','p',fmt(G.p||0),'g')+sr('Wasser','','gstep','water',fmt((G.water||3000)/1000,G.water%1000?2:0),'L')+'</div>'+
        '<div class="label setg">Alltag</div><div class="card gsl">'+sr('Trainings pro Woche','','wgoal','',String(state.weeklyGoal||3),'×')+sr('Schritte','für die Ruhetag-Streak','step-goal','',fmt(stepGoal()),'')+sr('Schlaf','','gstep','sleep',fmt(sleepGoal(),1),'h')+'</div>'+
        '<div class="row"><button class="btn grow" data-act="goals-open">Makros genau</button><button class="btn grow" data-act="mc-open">Mahlzeiten '+mealCfg().map(m=>m.ic).join('')+'</button></div>'+
        '<div class="row"><button class="btn grow" data-act="foods-open">Lebensmittel</button><button class="btn grow" data-act="supps-open">Supplements</button></div>';
    }
    else if(pg2==='training')body=PAUSEN+'<section><div class="label">Listen und Pläne</div><div class="row"><button class="btn grow" data-act="exlist-open">Übungen</button><button class="btn grow" data-act="gear-open">Equipment</button></div><div class="row"><button class="btn grow" data-act="plans-open">Fertige Pläne</button><button class="btn grow" data-act="tplimp-open">Plan einlesen</button></div><button class="btn block" data-act="music-open">🎵 Musik-Link</button></section>';
    else if(pg2==='daten')body=DATEN;
    else if(pg2==='meldungen')body=admHtml();
    else if(pg2==='sprache')body=SPRACHE;
    else if(pg2==='hc')body=hcSection(sw);
    else if(pg2==='hinweise'){
      const nr=(ic,c,k,l,sub,extra,on,act)=>'<div class="nrow"><span class="seti" style="--ic:'+c+'">'+ic+'</span><div class="grow"><b>'+l+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(extra||'')+'<button class="switch" role="switch" data-act="'+(act||'flag')+'" data-k="'+k+'" aria-checked="'+(on!=null?on:st[k]!==false)+'" aria-label="'+l+'"></button></div>';
      body=wpCard()+'<div class="label setg">Training</div><div class="card nlist">'+nr('⏱','#33c27f','notify','Pause vorbei','Mit nächster Übung und Gewicht')+(GN()?nr('🔒','#33c27f','lockTimer','Timer im Sperrbildschirm'):'')+
          '<button class="nrow" data-act="plan-open"><span class="seti" style="--ic:#33c27f">💪</span><div class="grow"><b>Erinnerung am Trainingstag</b><small>Wochenplan festlegen</small></div><i aria-hidden="true">›</i></button></div>'+
        (LN()?'<div class="label setg">Essen</div><div class="card nlist">'+nr('💊','#f5b83d','supp','Supplements','Nur wenn noch etwas offen ist',st.suppTime?'<button class="tchip" data-act="supp-cyc">'+st.suppTime+'</button>':'',!!st.suppTime,'supp-tog')+'</div>':'')+
        '<div class="label setg">Hamster</div><div class="card nlist">'+nr('🐹','#ff7a3d','hamNotify','Hamster meldet sich','Trainingstag, Streak in Gefahr, Comeback')+nr('📊','#4aa3ff','weekRecap','Wochenrückblick','Sonntag','<span class="tchip off">19:00</span>')+'</div>'+
        (GN()?'<div class="label setg">Widget</div><div class="card nlist">'+nr('📱','#7a8799','widget','Startbildschirm-Widget','Hamster, Streak, Tagesziele')+'</div>':'')+
        (LN()?'':'<p class="small muted">'+(CAP()?'Benachrichtigungen sind auf diesem Gerät nicht verfügbar.':'Schalte oben die Benachrichtigungen ein, damit sich Upcurve meldet.')+'</p>');
    }
    else if(pg2==='konto')body='<section>'+backupLine()+'<button class="btn block" data-act="sync-open">'+(syncOn()?'Konto: '+esc(SY.auth.email||''):'Konto einrichten oder anmelden')+'</button><button class="btn block" data-act="prof-edit">Profil bearbeiten</button></section>'+(syncOn()?'<section><div class="card stack">'+sw('feed','Freunde-Aktivität zeigen','Unter der Rangliste, wer zuletzt trainiert hat.')+'</div></section>':'');
    else body=LOOK+'<section><div class="label">Soundeffekte</div><div class="seg" role="group" aria-label="Soundeffekte">'+[['aus','Aus'],['leise','Leise'],['normal','Normal']].map(m=>'<button data-act="set-sfx" data-v="'+m[0]+'" aria-pressed="'+((st.sfx||'leise')===m[0])+'">'+m[1]+'</button>').join('')+'</div></section><section><div class="card stack">'+sw('ham','Hamster anzeigen','Dein Begleiter auf Heute und klein am Rand. Er wächst mit deinem Level.')+sw('aiSum','KI-Fazit nach dem Training','Ein ehrlicher Satz zu jedem Training. Braucht ein Konto und zählt als eine KI-Anfrage.')+'</div></section><section><button class="btn block" data-act="whatsnew">Was ist neu in '+APP_VER+'?</button></section>';
    return hdr(P[2])+back+body;
  }
  if(s.type==='rank'){
    const f=state.friends||[];
    return hdr('Level und Vergleich')+
      '<label class="field"><span>Dein Name in der Rangliste</span><div class="row" style="flex-wrap:nowrap"><input class="in l grow" data-d="name" value="'+esc(d.name)+'" maxlength="20" placeholder="z. B. Toni"><button class="btn" data-act="rank-name">Speichern</button></div></label>'+
      '<div class="field"><span>Dein Code (an Freunde schicken)</span><textarea class="in ta" readonly aria-label="Dein Code">'+esc(myCode())+'</textarea><button class="btn sm" data-act="rank-copy">Code kopieren</button></div>'+
      '<div class="field"><span>Code von einem Freund einfügen</span><textarea class="in ta" data-d="code" placeholder="GT1.…" aria-label="Code eines Freundes">'+esc(d.code)+'</textarea><button class="btn primary" data-act="rank-add">Zur Rangliste hinzufügen</button></div>'+
      (f.length?'<div class="label">Freunde</div><div class="card">'+f.map((x,i)=>'<div class="meal"><div class="grow"><b>'+esc(x.n)+'</b><small>Level '+x.lv+' · '+fmt(x.xp)+' Punkte · Stand '+shortDay(x.d||today())+'</small></div><button class="btn sm" data-act="duel-start" data-i="'+i+'">Duell</button><button class="x" data-act="friend-del" data-i="'+i+'" aria-label="Entfernen">×</button></div>').join('')+'</div>':'')+
      '<p class="small muted" style="margin:0">Der Code enthält nur Name, Level, Punkte und Serie. Er ist eine Momentaufnahme: Bittet euch gegenseitig ab und zu um einen neuen Code, dann aktualisiert sich der Stand.</p>';
  }
  if(s.type==='exlist'){
    return hdr('Übungen')+'<button class="btn primary" data-act="ex-new">+ Neue Übung</button><input class="in l" type="search" data-d="q" placeholder="Suchen (Name, Muskel, Gerät)" aria-label="Übungen suchen" value="'+esc(d.q)+'"><div id="exlist">'+exListHtml(d.q)+'</div>';
  }
  if(s.type==='exedit'){
    const used=d.id&&exUsed(d.id);d.sec=d.sec||[];
    return hdr(d.id?'Übung bearbeiten':'Neue Übung')+'<label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Schrägbankdrücken Maschine"></label>'+
      '<div class="g2"><label class="field"><span>Hauptmuskel</span><select class="sel" data-d="muscle">'+MUSCLES.map(m=>'<option'+(m===d.muscle?' selected':'')+'>'+m+'</option>').join('')+'</select></label><label class="field"><span>Gerät</span><select class="sel" data-d="eq">'+EQS.map(m=>'<option'+(m===d.eq?' selected':'')+'>'+m+'</option>').join('')+'</select></label></div>'+
      '<div class="field"><span>Arbeitet nebenbei mit (Nebenmuskeln)</span><div class="chips wrap">'+MUSCLES.filter(m=>m!==d.muscle).map(m=>'<button class="chip" data-act="sec-toggle" data-m="'+m+'" aria-pressed="'+d.sec.includes(m)+'">'+m+'</button>').join('')+'</div></div>'+
      '<label class="swrow"><div><b>Einseitige Übung</b><small class="muted" style="display:block">Du trägst Wiederholungen für links und rechts getrennt ein.</small></div><input type="checkbox" class="chkbox" data-d-check="uni"'+(d.uni?' checked':'')+'></label>'+
      (d.eq==='Körpergewicht'?'<p class="small muted" style="margin:0">Bei Körpergewichts-Übungen trägst du das Zusatzgewicht ein, 0 für ohne. Volumen und 1RM rechnen dein Körpergewicht aus dem Erholungs-Check-in mit ein.</p>':'')+
      '<div class="row"><button class="btn primary grow" data-act="ex-save">Speichern</button>'+(d.id&&!used?'<button class="btn danger" data-act="ex-del" data-confirm="1">Löschen</button>':'')+'</div>'+
      (d.id&&used?'<p class="small muted" style="margin:0">Diese Übung ist in Trainings, Vorlagen oder Zielen im Einsatz und lässt sich deshalb nicht löschen.</p>':'');
  }
  if(s.type==='goal')return goalSheet(d);
  if(s.type==='bodygoal')return bodyGoalSheet(d);
  if(s.type==='wktime')return wkTimeSheet(d);
  if(s.type==='shareimg')return shareImgSheet(d);
  if(s.type==='partner')return partnerSheet(d);
  if(s.type==='photoview'){
    const ph=ui.photoSel.map(id=>ui.photos.find(p=>p.id===id)).filter(Boolean).sort((a,b)=>a.ts-b.ts);
    const gap=ph.length>1?Math.round((parseDay(ph[1].day)-parseDay(ph[0].day))/864e5):0;
    if(ph.length>1&&ui.pvMode!=='side'){const x=ui.pvX==null?50:ui.pvX;return hdr('Vorher / Nachher')+'<div class="seg" role="group"><button data-act="pv-mode" data-v="slide" aria-pressed="true">Schieber</button><button data-act="pv-mode" data-v="side" aria-pressed="false">Nebeneinander</button></div>'+
      '<div class="cmpv" style="--x:'+x+'%"><img src="'+ph[0].url+'" alt="Vorher, '+dayLabel(ph[0].day)+'"><img class="cmpb" src="'+ph[1].url+'" alt="Nachher, '+dayLabel(ph[1].day)+'"><span class="cmpl">'+shortDay(ph[0].day)+'</span><span class="cmpr">'+shortDay(ph[1].day)+'</span><i class="cmpk"></i></div>'+
      '<input type="range" id="cmprng" min="0" max="100" value="'+x+'" aria-label="Vorher und Nachher verschieben" class="cmprng"><p class="small muted" style="margin:0">'+gap+' Tage dazwischen. Zieh den Regler, um zwischen vorher und nachher zu wechseln.</p>'}
    return hdr(ph.length>1?'Vergleich':'Foto')+(ph.length>1?'<div class="seg" role="group"><button data-act="pv-mode" data-v="slide" aria-pressed="false">Schieber</button><button data-act="pv-mode" data-v="side" aria-pressed="true">Nebeneinander</button></div>':'')+'<div class="pv">'+ph.map(p=>'<figure style="margin:0"><img src="'+p.url+'" alt="Foto vom '+dayLabel(p.day)+'"><figcaption>'+dayLabel(p.day)+'</figcaption></figure>').join('')+'</div>'+(ph.length>1?'<p class="small muted" style="margin:0">'+gap+' Tage dazwischen.</p>':'');
  }
  if(s.type==='measure'){
    const recent=[...state.measures].sort((a,b)=>a.day<b.day?1:-1).slice(0,5);
    return hdr('Körpermaße messen')+'<label class="field"><span>Datum</span><input class="in l" type="date" data-d="day" value="'+esc(d.day)+'"></label>'+
      '<div class="g2">'+MEAS.map(m=>'<label class="field"><span>'+m[1]+' (cm)</span><input class="in l" inputmode="decimal" data-d="'+m[0]+'" value="'+esc(d[m[0]])+'"></label>').join('')+'</div>'+
      '<p class="small muted" style="margin:0">Lass leer, was du nicht gemessen hast.</p><button class="btn primary" data-act="meas-save">Speichern</button>'+
      (recent.length?'<div class="label">Letzte Messungen</div><div class="card">'+recent.map(x=>'<div class="meal"><div><b>'+dayLabel(x.day)+'</b><small>'+MEAS.filter(m=>x[m[0]]>0).map(m=>m[1]+' '+fmt(x[m[0]],1)).join(' · ')+'</small></div><button class="x" data-act="meas-del" data-id="'+esc(x.id)+'" aria-label="Messung löschen">×</button></div>').join('')+'</div>':'');
  }
  if(s.type==='supps'){
    return hdr('Supplements')+(state.supps.length?'<div class="card">'+state.supps.map(x=>'<div class="meal"><div><b>'+esc(x.name)+'</b><small>'+esc(x.dose||'')+'</small></div><button class="x" data-act="supp-del" data-id="'+esc(x.id)+'" aria-label="Löschen">×</button></div>').join('')+'</div>':'<p class="empty">Noch keine Supplements.</p>')+
      '<div class="g2"><label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Magnesium"></label><label class="field"><span>Dosis</span><input class="in l" data-d="dose" value="'+esc(d.dose)+'" placeholder="z. B. 300 mg"></label></div><button class="btn primary" data-act="supp-add">Hinzufügen</button>';
  }
  if(s.type==='foods'){
    return hdr('Lebensmittel')+'<p class="small muted" style="margin:0">Werte pro 100 g. Beim Eintragen gibst du nur noch die Menge an.</p>'+
      '<div class="card" style="display:flex;flex-direction:column;gap:10px"><label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Hüttenkäse"></label><div class="g4"><label class="field"><span>kcal</span><input class="in l" inputmode="decimal" data-d="kcal" value="'+esc(d.kcal)+'"></label><label class="field"><span>Prot.</span><input class="in l" inputmode="decimal" data-d="p" value="'+esc(d.p)+'"></label><label class="field"><span>Kohl.</span><input class="in l" inputmode="decimal" data-d="c" value="'+esc(d.c)+'"></label><label class="field"><span>Fett</span><input class="in l" inputmode="decimal" data-d="f" value="'+esc(d.f)+'"></label></div><button class="btn primary" data-act="foods-add">Speichern</button></div>'+
      '<input class="in l" type="search" data-d="q" placeholder="Suchen" aria-label="Lebensmittel suchen" value="'+esc(d.q)+'"><div id="foodlist">'+foodsListHtml(d.q)+'</div>';
  }
  return'';
}
function sheetHtml(){
  const s=ui.sheet;if(!s)return'';
  let b='';
  if(s.type==='tpl'){
    const d=s.draft;
    b='<div class="sheet-h"><h3>'+(d.id?'Vorlage bearbeiten':'Neue Vorlage')+'</h3><button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div>'+
      '<label class="field"><span>Name</span><input class="in l" data-d="name" value="'+esc(d.name)+'" placeholder="z. B. Oberkörper A"></label>'+
      d.exercises.map((e,i)=>'<div class="card tx" data-tx="'+i+'"><div class="tx-h"><span class="txdrag" title="Ziehen zum Verschieben" aria-hidden="true">⠿</span><b class="nm">'+esc(exById(e.exId).name)+'</b><div class="ex-ctl"><button class="ib" data-act="tpl-up" data-i="'+i+'" aria-label="Nach oben"'+(i?'':' disabled')+'>'+UP+'</button><button class="ib" data-act="tpl-down" data-i="'+i+'" aria-label="Nach unten"'+(i<d.exercises.length-1?'':' disabled')+'>'+DN+'</button><button class="ib" data-act="tpl-rm-ex" data-i="'+i+'" aria-label="Übung entfernen">×</button></div></div><div class="g2"><label class="field"><span>Sätze</span><input class="in l" inputmode="numeric" data-di="'+i+'" data-df="sets" value="'+esc(e.sets)+'"></label><label class="field"><span>Wiederholungen</span><input class="in l" inputmode="numeric" data-di="'+i+'" data-df="reps" value="'+esc(e.reps)+'"></label></div></div>').join('')+
      (d.exercises.length>1?'<p class="small muted" style="margin:0">Zum Umsortieren eine Übung am ⠿ ziehen.</p>':'')+
      '<button class="btn" data-act="tpl-add-ex">+ Übung hinzufügen</button>'+
      '<div class="row"><button class="btn primary grow" data-act="tpl-save">Speichern</button>'+(d.id?'<button class="btn" data-act="tplshare-open">Teilen</button><button class="btn danger" data-act="del-tpl" data-confirm="1">Löschen</button>':'')+'</div>';
  }else if(s.type==='meal'){
    b=fdSheet(s.draft);
  }else if(s.type==='goals'){
    const d=s.draft;
    b='<div class="sheet-h"><h3>Tagesziele</h3><button class="x" data-act="close-sheet" aria-label="Schließen">×</button></div>'+
      '<div class="g2"><label class="field"><span>Kalorien (kcal)</span><input class="in l" inputmode="numeric" data-d="kcal" value="'+esc(d.kcal)+'"></label><label class="field"><span>Protein (g)</span><input class="in l" inputmode="numeric" data-d="p" value="'+esc(d.p)+'"></label><label class="field"><span>Kohlenhydrate (g)</span><input class="in l" inputmode="numeric" data-d="c" value="'+esc(d.c)+'"></label><label class="field"><span>Fett (g)</span><input class="in l" inputmode="numeric" data-d="f" value="'+esc(d.f)+'"></label><label class="field"><span>Wasser (ml)</span><input class="in l" inputmode="numeric" data-d="water" value="'+esc(d.water)+'"></label></div>'+
      '<p class="small muted" style="margin:0" id="goalcal">Die Makros ergeben '+fmt(4*num(d.p)+4*num(d.c)+9*num(d.f))+' kcal.</p><button class="btn primary" data-act="goals-save">Speichern</button>';
  }else if(s.type==='summary'){
    b=summaryHtml(s);
  }
  if(!b)b=(s.type==='exmenu'?exMenuSheet(s.draft):s.type==='onb'?onbSheet(s.draft):s.type==='plans'?plansSheet():s.type==='friends'?friendsSheet(s.draft):s.type==='friend'?friendSheet(s.draft):s.type==='ptinv'?ptInvSheet(s.draft):s.type==='suppday'?suppDaySheet():s.type==='trmenu'?trMenuSheet():s.type==='rkx'?rankSheet(s.draft):s.type==='vit'?vitSheet():s.type==='achinfo'?achInfoSheet(s.draft):s.type==='peek'?peekSheet():'')||(s.type==='sync'?syncSheet(s):'')||sheetMore(s);
  if(s.back!=null)b=b.replace('</div>','</div><button class="link setback" data-act="close-sheet">‹ Einstellungen</button>');
  return'<div class="scrim" data-act="close-sheet"></div><section class="sheet" role="dialog" aria-modal="true">'+b+'</section>';
}
function pickerList(){
  const q=(ui.picker.q||'').trim().toLowerCase();
  const list=state.exercises.filter(e=>gearOk(e)&&(!q||nmHit(e.name,q)));
  const exact=state.exercises.some(e=>e.name.toLowerCase()===q);
  const byName=(a,b)=>tl(a.name).localeCompare(tl(b.name),LANG);
  const item=e=>'<div class="pitem2"><button class="pbtn" data-act="pick-ex" data-id="'+esc(e.id)+'"><span>'+esc(e.name)+'</span><small>'+esc(e.eq||'')+'</small></button><button class="x star'+(e.fav?' on':'')+'" data-act="fav" data-id="'+esc(e.id)+'" aria-pressed="'+!!e.fav+'" aria-label="Favorit">'+(e.fav?'★':'☆')+'</button></div>';
  let h='';
  if(!q){const f=list.filter(e=>e.fav);if(f.length)h+='<div class="pgroup"><div class="label">Favoriten</div>'+f.sort(byName).map(item).join('')+'</div>'}
  MUSCLES.concat(['']).forEach(m=>{
    const l=list.filter(e=>(e.muscle||'')===m);if(!l.length)return;
    h+='<div class="pgroup"><div class="label">'+(m||'Sonstige')+'</div>'+l.sort(byName).map(item).join('')+'</div>';
  });
  if(q&&!exact)h+='<div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"><b>„'+esc(ui.picker.q.trim())+'“ neu anlegen</b><div class="g2"><select class="sel" id="newMuscle" aria-label="Muskelgruppe">'+MUSCLES.map(m=>'<option>'+m+'</option>').join('')+'</select><select class="sel" id="newEq" aria-label="Gerätetyp">'+EQS.map(m=>'<option>'+m+'</option>').join('')+'</select></div><button class="btn primary" data-act="pick-create">Übung anlegen</button></div>';
  return h||'<p class="empty">Keine Treffer.</p>';
}
function foodPickerList(){
  const q=(ui.picker.q||'').trim().toLowerCase();
  const l=state.foods.filter(f=>!q||nmHit(f.name,q)).sort((a,b)=>tl(a.name).localeCompare(tl(b.name),LANG));
  return l.length?l.map(f=>'<button class="pitem" data-act="pick-food" data-id="'+esc(f.id)+'"><span>'+esc(f.name)+'</span><small>'+fmt(f.kcal)+' kcal / 100 g</small></button>').join(''):'<p class="empty">Nichts gefunden. Lege das Lebensmittel unter „Lebensmittel“ an oder scanne den Barcode.</p>';
}
function pickerHtml(){
  if(!ui.picker)return'';
  const t=ui.picker.target;
  if(t==='scan')return'<div class="scrim p2" data-act="close-picker"></div><section class="sheet p2" role="dialog" aria-modal="true"><div class="sheet-h"><h3>Barcode scannen</h3><button class="x" data-act="close-picker" aria-label="Schließen">×</button></div>'+
    '<video id="scanvid" class="scanvid" playsinline muted hidden></video><button class="btn primary" data-act="scan-start">Mit Kamera scannen</button>'+
    '<label class="field"><span>Oder Nummer unter dem Strichcode eintippen</span><div class="row"><input class="in l grow" id="ean" inputmode="numeric" placeholder="z. B. 4008400402222"><button class="btn" data-act="scan-lookup">Suchen</button></div></label>'+
    '<p class="small muted" id="scanmsg" style="margin:0">Die Produktsuche nutzt Open Food Facts und braucht Internet.</p></section>';
  if(t==='online')return onlineHtml();
  const food=t==='food';
  return'<div class="scrim p2" data-act="close-picker"></div><section class="sheet p2" role="dialog" aria-modal="true"><div class="sheet-h"><h3>'+(food?'Lebensmittel wählen':'Übung wählen')+'</h3><button class="x" data-act="close-picker" aria-label="Schließen">×</button></div><input class="in l" id="pq" type="search" placeholder="'+(food?'Suchen':'Suchen oder neue Übung eintippen')+'" value="'+esc(ui.picker.q||'')+'" autocomplete="off"><div id="plist">'+(food?foodPickerList():pickerList())+'</div></section>';
}

/* ---------- Planer: Heute, Kalender, Aufgaben (Schule, Arbeit, Volleyball, Gym, Privat) ---------- */
const opt=(list,cur)=>list.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+esc(o[1])+'</option>').join('');
function evOn(day){
  const dow=parseDay(day).getDay();
  return(state.events||[]).filter(e=>{
    if(!e.day||e.day>day)return false;
    if(e.until&&day>e.until)return false;
    if((e.skip||[]).includes(day))return false;
    if(e.rep==='daily')return true;
    if(e.rep==='weekly')return parseDay(e.day).getDay()===dow;
    return e.day===day;
  }).sort((a,b)=>(a.time||'')<(b.time||'')?-1:(a.time||'')>(b.time||'')?1:0);
}
function pausedOn(day){return(state.pauses||[]).some(p=>p.from<=day&&p.to>=day)}
function plannedTpl(day){
  if(day<today()||pausedOn(day)||state.workouts.some(w=>w.day===day))return null;
  return state.templates.find(x=>x.id===state.plan[parseDay(day).getDay()])||null;
}
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
function iosHint(){
  if(!IOS||STANDALONE()||window.Capacitor||localStorage.getItem('gt.iosHint'))return'';
  return'<div class="card ioshint"><div class="row" style="justify-content:space-between;align-items:flex-start"><b>Als App installieren</b><button class="x" data-act="ios-hint-off" aria-label="Schließen">×</button></div><p class="small" style="margin:4px 0 0">Tippe unten in Safari auf <b>Teilen</b> <span aria-hidden="true">⬆︎</span> und dann auf <b>„Zum Home-Bildschirm“</b>. Dann läuft Upcurve im Vollbild, auch ohne Internet, und deine Daten bleiben sicher gespeichert.</p></div>';
}
/* 2.11 Aktiver Hamster: meldet sich von selbst (nur Sprechblasen und Benachrichtigungen, kein Ton).
   Alles wird aus den Daten berechnet; gespeichert wird nur settings.wkTalk (beantwortete Wochenbesprechung). */
function gapDays(){const last=state.workouts.filter(dOk).reduce((a,w)=>w.day>a?w.day:a,'');return last?Math.round((parseDay(today())-parseDay(last))/864e5):99}
function hamSleepT(){const t=today(),r=state.recovery.find(x=>x.day===t&&!x.demo),hs=(state.hcData&&state.hcData.sleep||{})[t];return num(r&&r.sleep)||num(hs)||0}
/* Was heute noch fehlt (ohne Training), als kurzer Text */
function hamOpenTxt(){
  const q=dayQuests(today()).filter(x=>!x.done&&x.id!=='train'),out=[];
  q.forEach(x=>{const l=x.max-x.cur;if(x.id==='prot')out.push(fmt(l)+' g Protein');else if(x.id==='water')out.push(fmt(l/1000,1)+' l Wasser');else if(x.id==='steps'&&x.max>0)out.push(fmt(l)+' Schritte');else if(x.id==='supp')out.push(l+' '+(l===1?'Supplement':'Supplements'))});
  return out;
}
/* Mini-Training nach einer Pause: 3 häufige Übungen aus verschiedenen Muskeln, 2 Sätze, ca. 90 % */
function miniTpl(){
  const from=addDays(today(),-120),cnt={};
  state.workouts.filter(w=>dOk(w)&&w.day>=from).forEach(w=>w.exercises.forEach(e=>{if(work(e.sets).length&&exById(e.exId))cnt[e.exId]=(cnt[e.exId]||0)+1}));
  const ids=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]),mu=new Set(),pick=[];
  ids.forEach(id=>{const m=exById(id).muscle;if(pick.length<3&&!mu.has(m)){mu.add(m);pick.push(id)}});
  ids.forEach(id=>{if(pick.length<3&&!pick.includes(id))pick.push(id)});
  return pick.length?{name:'Comeback-Mini',exercises:pick.map(id=>({exId:id,sets:2,reps:10}))}:null;
}
function comebackCard(){
  const g=gapDays();if(g<4||g>=99||pauseNow()||state.active)return'';
  const T=miniTpl();if(!T)return'';
  return'<section class="card cbcard"><div class="row" style="gap:10px;align-items:center"><span class="cb-ham">'+hamSvg(hamStage(xpInfo().lv),'sad','',hamOpts())+'</span><div class="grow"><b>Comeback in 25 Minuten</b><small class="muted" style="display:block">'+g+' Tage ohne Training. Kein Plan nötig, nur 3 Übungen mit 2 leichten Sätzen.</small></div></div>'+
    '<div class="chips wrap">'+T.exercises.map(e=>'<span class="chip">'+esc(exById(e.exId).name)+'</span>').join('')+'</div><button class="btn primary" data-act="ah-mini">Mini-Training starten</button></section>';
}
/* Wochenbesprechung: Sonntag (diese Woche) und Montag (letzte Woche), bis sie beantwortet ist */
function wkTalkInfo(){
  const t=today(),dow=parseDay(t).getDay();if(dow!==0&&dow!==1)return null;
  const wk=weekStart(dow===1?addDays(t,-1):t);if(SET().wkTalk===wk)return null;
  const all=state.workouts.filter(dOk);if(all.length<3)return null;
  const end=addDays(wk,6),n=all.filter(w=>w.day>=wk&&w.day<=end).length,g=state.weeklyGoal||3,I=dayIdx(),pg=pGoal();
  let pd=0,dn=0;for(let i=0;i<7;i++){const d=addDays(wk,i);if(d>t)break;dn++;if(pg>0&&(I.prot[d]||0)>=pg)pd++}
  const sug=n>=g&&g<6?1:n>=g-1?0:-1;
  return{wk:wk,n:n,g:g,pd:pd,dn:dn,sug:sug};
}
function wkTalkCard(){
  const W=wkTalkInfo();if(!W)return'';
  const say=W.sug>0?'Starke Woche! '+W.n+' von '+W.g+' Trainings. Nächste Woche eins mehr?':W.sug===0?W.n+' von '+W.g+' Trainings. Fast! Halten wir das Ziel und knacken es nächste Woche?':'Nur '+W.n+' von '+W.g+' Trainings. Kein Drama. Lieber ein Ziel, das wir sicher schaffen?';
  const b=(v,l)=>'<button class="btn sm'+(v===W.sug?' primary':'')+'" data-act="ah-wk" data-v="'+v+'">'+l+'</button>';
  return'<section class="card coach"><div class="coach-h"><span class="coach-ham">'+hamSvg(hamStage(xpInfo().lv),W.sug<0?'sad':'happy','',hamOpts())+'</span><div class="grow"><small>Wochenbesprechung</small><b>'+W.n+'/'+W.g+' Trainings'+(pGoal()>0?' · Protein an '+W.pd+' von '+W.dn+' Tagen':'')+'</b></div></div>'+
    '<div class="hamb">'+esc(say)+'</div><div class="row wrap">'+(W.g<7?b(1,'Eins mehr ('+(W.g+1)+')'):'')+b(0,'Halten ('+W.g+')')+(W.g>1?b(-1,'Eins weniger ('+(W.g-1)+')'):'')+'</div></section>';
}
/* Stillstand: in den letzten 3 Wochen kein besseres 1RM als in den 6 Wochen davor */
let STK=null;
function stuckList(){
  const key=state.workouts.length+'|'+today();if(STK&&STK.k===key)return STK.v;
  const t=Date.now(),a=t-21*864e5,b=t-63*864e5,out=[],seen=new Set();
  state.workouts.forEach(w=>w.exercises.forEach(e=>seen.add(e.exId)));
  seen.forEach(id=>{const ex=exById(id);if(!ex||isTimed(id)||isBW(id))return;
    const ses=sessionsFor(id).filter(x=>dOk(x.w)),rec=ses.filter(x=>x.t>=a),old=ses.filter(x=>x.t>=b&&x.t<a);
    if(rec.length<3||old.length<2)return;const br=Math.max(...rec.map(x=>x.e1)),bo=Math.max(...old.map(x=>x.e1));
    if(br<=bo*1.005)out.push({id:id,ex:ex,best:Math.max(br,bo),n:rec.length})});
  out.sort((x,y)=>y.n-x.n);STK={k:key,v:out};return out;
}
function deloadKg(st){const ex=st.ex,step=+ex.mstep||(st.best<40?1:2.5);return Math.max(step,Math.round(st.best*0.7/step)*step)}
/* Erinnerung: vor einem Jahr / halben Jahr */
function hamMemory(){
  const top=(e,day)=>{const ss=effSets(e.exId,e.sets,day).filter(x=>x.kg>0);if(!ss.length)return null;return ss.reduce((m,x)=>x.kg>m.kg||(x.kg===m.kg&&x.reps>m.reps)?x:m)};
  for(const [off,lbl] of [[365,'Vor einem Jahr'],[182,'Vor einem halben Jahr']]){
    const tg=addDays(today(),-off),lo=addDays(tg,-3),hi=addDays(tg,3),old=state.workouts.filter(w=>dOk(w)&&w.day>=lo&&w.day<=hi);
    let best=null;
    old.forEach(w=>w.exercises.forEach(e=>{if(isTimed(e.exId)||isBW(e.exId))return;const o=top(e,w.day);if(!o)return;
      let nw=null;for(let i=state.workouts.length-1;i>=0;i--){const x=state.workouts[i];if(!dOk(x)||x.day<=hi)break;const ee=x.exercises.find(y=>y.exId===e.exId);if(ee){nw=top(ee,x.day);if(nw)break}}
      if(!nw)return;const g=e1(nw.kg,nw.reps)/e1(o.kg,o.reps);if(g>=1.05&&(!best||g>best.g))best={g:g,ex:exById(e.exId),o:o,n:nw}}));
    if(best&&best.ex)return lbl+': '+best.ex.name+' '+fmt(best.o.kg,1)+' kg × '+best.o.reps+'. Heute: '+fmt(best.n.kg,1)+' kg × '+best.n.reps+'. Was für ein Weg! 💪';
  }
  return null;
}
/* Sprechblasen mit Vorrang: Morgen, Comeback, Streak in Gefahr, Trainingstag, Abend, Stillstand, Erinnerung */
function hamPri(){
  const t=today(),h=new Date().getHours(),s=dailyStreak(),out=[],g=gapDays(),pz=pauseNow();
  if(h>=5&&h<11){const sl=hamSleepT();
    out.push(sl?(sl<6.5?'Guten Morgen! Nur '+fmt(sl,1)+' Std. Schlaf. Heute lieber RPE 7 statt Rekordjagd. 😴':sl>=7.5?'Guten Morgen! '+fmt(sl,1)+' Std. geschlafen. Perfekte Basis für Rekorde! ☀️':'Guten Morgen! '+fmt(sl,1)+' Std. Schlaf, solide. Auf geht’s! ☀️'):'Guten Morgen! ☀️ Wie hast du geschlafen? Trag es unter Erholung ein, dann plane ich den Tag mit dir.')}
  if(g>=4&&g<99&&!pz)out.push(g+' Tage ohne Training … Ich hab dir ein Mini-Training gebaut: 3 Übungen, 25 Minuten. 💪');
  if(h>=18&&!s.todayOk&&s.cur>0&&!pz)out.push('⚠️ Unsere Streak ('+s.cur+' '+(s.cur===1?'Tag':'Tage')+') reißt heute um Mitternacht! Training eintragen oder Protein- und Schrittziel schaffen.');
  const tp=plannedTpl(t);if(tp&&h<21){const cg=state.targets.find(x=>!goalInfo(x).done&&tp.exercises.some(e=>e.exId===x.exId));let v='';if(cg){const c=coachInfo(cg);if(c.pres.kg)v=' Vorgabe '+c.ex.name+': '+c.pres.sets+' × '+c.pres.reps+' mit '+fmt(c.pres.kg,1)+' kg.'}
    out.push('Heute ist '+tp.name+'-Tag! Ich hab die Hanteln schon geschleppt. 🏋️'+v)}
  if(h>=19){const o=hamOpenTxt();if(o.length)out.push('Noch offen: '+o.join(', ')+'. Dann ist der Tag gesichert 🔥'+(o.some(x=>x.includes('Protein'))?' Tipp: 250 g Magerquark = 30 g Protein.':''))}
  const st=stuckList()[0];if(st)out.push(st.ex.name+' steckt seit 3 Wochen fest. Vorschlag: eine Woche 3 × 8 mit '+fmt(deloadKg(st),1)+' kg, dann neu angreifen.');
  const m=hamMemory();if(m)out.push(m);
  if(g>=4&&g<99)out.push('Mein Zimmer verstaubt schon … 🕸️ Ein Training und ich putze sofort.');
  return out;
}
/* Ansage vor dem nächsten Satz im Training */
function hamNext(ei){
  const A=state.active,e=A&&A.exercises[ei];if(!e)return null;
  const j=e.sets.findIndex(x=>!x.done);if(j<0)return null;
  const s=e.sets[j],left=e.sets.filter(x=>!x.done).length,prev=lastSets(e.exId,A.start),p=prev?(prev[j]||prev[prev.length-1]):null;
  const TM=isTimed(e.exId),kg=num(s.kg)||(p?num(p.kg):0);let txt=left===1?'Letzter Satz! ':'';
  if(p&&!TM)txt+='Letztes Mal '+fmt(p.kg,1)+' × '+(p.l!=null?p.l:p.reps)+'. ';
  let need=0;
  if(!TM&&!isBW(e.exId)&&kg>0&&s.t!=='w'){
    const ses=sessionsFor(e.exId);let best=ses.length?Math.max(...ses.map(x=>x.e1)):0;
    e.sets.forEach(x=>{if(x.done&&num(x.reps)>0)best=Math.max(best,e1(num(x.kg),num(x.reps)))});
    if(best>0)for(let r=1;r<=30;r++)if(e1(kg,r)>best+0.01){need=r;break}
  }
  const base=p?(p.l!=null?p.l:p.reps):num(s.reps);
  if(need&&need<=base+2)txt+='Heute '+need+' Wdh. = Rekord! 🏆';
  else if(p&&!TM&&s.t!=='w'&&A.name!=='Comeback-Mini')txt+='Schaffst du '+(base+1)+'?';
  else txt+=left===1?'':'Sauber und kontrolliert. 💪';
  if(left===1&&!need)txt+=' Alles rein! 🔥';
  return txt.trim();
}
function hamNextRest(R){
  const A=state.active;if(!A)return null;
  let i=A.exercises.findIndex(x=>x.exId===R.exId&&x.sets.some(s=>!s.done));
  if(i<0){i=A.exercises.findIndex(x=>x.sets.some(s=>!s.done));if(i<0)return null;const t=hamNext(i);return'Nächste Übung: '+exById(A.exercises[i].exId).name+'. '+(t||'')}
  return hamNext(i);
}
/* Ehrliches Urteil nach dem Training */
function hamVerdict(w,prs){
  const out=[],prev=[...state.workouts].reverse().find(x=>x.id!==w.id&&x.start<w.start&&(w.templateId?x.templateId===w.templateId:x.name===w.name));
  if(prs.length){const n=[...new Set(prs.map(p=>exById(p.exId)?exById(p.exId).name:''))].filter(Boolean);if(n.length)out.push('Rekord bei '+n.slice(0,2).join(' und ')+'! 🏆')}
  if(prev){const a=wkVol(w),b=wkVol(prev);if(b>0){const d=Math.round((a/b-1)*100);out.push(d>=3?'Volumen +'+d+' % gegenüber dem letzten '+w.name+'. Stark!':d<=-15?'Volumen '+d+' % gegenüber letztem Mal. Check Schlaf und Essen.':'Volumen wie beim letzten '+w.name+' ('+(d>0?'+':'')+d+' %).')}}
  const dow=parseDay(w.day).getDay();
  if(dow===0||dow>=4){const wk=weekStart(w.day),G={Beine:['Quadrizeps','Beinbeuger','Gesäß','Waden'],Rücken:['Rücken'],Brust:['Brust'],Schultern:['Schultern']},c={};
    state.workouts.filter(x=>dOk(x)&&x.day>=wk&&x.day<=w.day).concat(state.workouts.includes(w)?[]:[w]).forEach(x=>x.exercises.forEach(e=>{const ex=exById(e.exId);if(!ex)return;Object.keys(G).forEach(k=>{if(G[k].includes(ex.muscle))c[k]=(c[k]||0)+work(e.sets).length})}));
    const miss=Object.keys(G).filter(k=>!c[k]);if(miss.length&&miss.length<4)out.push(miss.join(' und ')+' kamen diese Woche zu kurz.')}
  return out;
}
function ahAct(act,el){
  if(act==='ah-mini'){const T=miniTpl();if(!T)return true;if(location.hash!=='#train')location.hash='#train';ui.tab='train';startWorkout(T);const A=state.active;if(A){A.exercises.forEach(e=>{const ex=exById(e.exId),st=+ex.mstep||2.5;e.sets.forEach(x=>{const k=num(x.kg);if(k>0)x.kg=Math.max(st,Math.round(k*0.9/st)*st)})});save();render();setTimeout(()=>hamTrSay('Schön, dass du wieder da bist! Heute zählt nur, dass du hier bist. 💚','hop',5000),500)}return true}
  if(act==='ah-wk'){const W=wkTalkInfo(),v=+el.dataset.v;if(W){state.weeklyGoal=clamp((state.weeklyGoal||3)+v,1,7);state.settings.wkTalk=W.wk;save();render();toast(v>0?'Neues Wochenziel: '+state.weeklyGoal+' Trainings. Wir schaffen das!':v<0?'Wochenziel: '+state.weeklyGoal+' Trainings':'Wochenziel bleibt bei '+state.weeklyGoal)}return true}
  if(act==='ah-deload'){const A=state.active,i=+el.dataset.i,e=A&&A.exercises[i];if(!e)return true;const st=stuckList().find(x=>x.id===e.exId);if(!st)return true;const kg=deloadKg(st);
    e.sets=e.sets.filter(x=>x.t==='w').concat([0,1,2].map(()=>({kg:kg,reps:8,repsR:8,done:false})));e.deload=1;save();render();hamTrSay('Leichte Woche: 3 × 8 mit '+fmt(kg,1)+' kg. Sauber bewegen, nächste Woche greifen wir neu an. 💪','hop',5000);return true}
  return false;
}
/* Benachrichtigungen vom Hamster (nur Android-App), werden beim Verlassen der App mit aktuellen Zahlen neu geplant */
const HAMN_ID=2960;
async function scheduleHam(L,ask){
  if(SET().hamNotify===false||!hamOn())return;
  let perm=L.checkPermissions?await L.checkPermissions():null;
  if(!perm||perm.display!=='granted'){if(!ask)return;perm=await L.requestPermissions();if(!perm||perm.display!=='granted')return}
  const now=new Date(),t=today(),N=[],title='🐹 '+hamName(),at=(day,hh,mm)=>{const d=parseDay(day);d.setHours(hh,mm||0,0,0);return d};
  const add=(id,d,body)=>{if(d>now)N.push({id:HAMN_ID+id,title:title,body:tl(body),schedule:{at:d,allowWhileIdle:true}})};
  /* 1 Trainingstag */
  {let day=t,tp=plannedTpl(t);if(!tp||at(t,17)<=now){day=addDays(t,1);tp=plannedTpl(day)}
   if(tp)add(0,at(day,17),'Heute ist '+tp.name+'-Tag! Ich hab die Hanteln schon geschleppt. 🏋️ Tippen und los!')}
  if(!pauseNow()){
    /* 2 Abend: was fehlt */
    const o=hamOpenTxt();if(o.length)add(1,at(t,20),'Noch offen: '+o.join(', ')+'. Dann ist der Tag gesichert 🔥');
    /* 3 Streak in Gefahr */
    const s=dailyStreak();if(!s.todayOk&&s.cur>0)add(2,at(t,21,30),'Unsere Streak ('+s.cur+' '+(s.cur===1?'Tag':'Tage')+') reißt heute um Mitternacht! Schnell noch retten. ⚠️');
    /* 5 Comeback */
    const last=state.workouts.filter(dOk).reduce((a,w)=>w.day>a?w.day:a,'');
    if(last){let d=addDays(last,4);if(d<t)d=t;let x=at(d,18);if(x<=now){d=addDays(d,1);x=at(d,18)}const g=Math.round((parseDay(d)-parseDay(last))/864e5);
      add(3,x,g+' Tage ohne Training … Ich hab dir ein Mini-Training gebaut: 3 Übungen, 25 Minuten. 💪')}
  }
  if(N.length)await L.schedule({notifications:N});
}
/* Wochenrückblick: Sonntag 19 Uhr als lokale Benachrichtigung (nur App). Wird beim Verlassen der App
   mit den aktuellen Zahlen neu geplant. Alte Termin-Erinnerungen (3000+) werden entfernt. */
const RECAP_ID=2900,SUPP_ID=2950;
/* Supplement-Erinnerung: nächste Uhrzeit, an der noch etwas offen ist (heute oder morgen) */
async function scheduleSupp(L,ask){
  const tm=SET().suppTime;if(!tm||!state.supps.length)return;
  const p=tm.split(':'),now=new Date(),at=new Date(now);at.setHours(+p[0]||8,+p[1]||0,0,0);
  const log=(state.suppLog||{})[today()]||[],open=state.supps.filter(x=>!log.includes(x.id));
  let list=open;if(at<=now||!open.length){at.setDate(at.getDate()+1);list=state.supps}
  let perm=L.checkPermissions?await L.checkPermissions():null;
  if(!perm||perm.display!=='granted'){if(!ask)return;perm=await L.requestPermissions();if(!perm||perm.display!=='granted')return}
  await L.schedule({notifications:[{id:SUPP_ID,title:tl('Supplements nicht vergessen'),body:list.map(x=>x.name+(x.dose?' ('+x.dose+')':'')).join(', '),schedule:{at:at,allowWhileIdle:true}}]});
}
function recapText(){
  const t=today(),wk=weekStart(t),ws=state.workouts.filter(w=>!w.demo&&w.day>=wk),g=state.weeklyGoal||3,x=xpInfo(),I=dayIdx();
  let ps=0,pn=0;for(let i=0;i<7;i++){const d=addDays(wk,i);if(d>t)break;const v=(I[d]||{}).prot;if(v){ps+=v;pn++}}
  const vol=ws.reduce((a,w)=>a+wkVol(w),0);
  return(ws.length>=g?'Wochenziel geschafft: ':'')+ws.length+'/'+g+' Trainings · '+fmt(vol/1000,1)+' t bewegt · Streak '+x.dstreak.cur+' Tage'+(pn?' · Ø '+Math.round(ps/pn)+' g Protein':'');
}
async function scheduleLife(ask){
  const L=LN();if(!L||!state)return;
  try{
    await L.cancel({notifications:Array.from({length:150},(_,i)=>({id:3000+i})).concat([{id:RECAP_ID},{id:SUPP_ID}],[0,1,2,3].map(i=>({id:HAMN_ID+i})))});
    await scheduleSupp(L,ask);
    try{await scheduleHam(L,ask)}catch(e){}
    if(SET().weekRecap===false)return;
    const now=new Date(),at=new Date(now);at.setDate(now.getDate()+((7-now.getDay())%7));at.setHours(19,0,0,0);
    if(at<=now)at.setDate(at.getDate()+7);
    let perm=L.checkPermissions?await L.checkPermissions():null;
    if(!perm||perm.display!=='granted'){if(!ask)return;perm=await L.requestPermissions();if(!perm||perm.display!=='granted')return}
    await L.schedule({notifications:[{id:RECAP_ID,title:tl('Deine Woche bei Upcurve'),body:recapText(),schedule:{at:at,allowWhileIdle:true}}]});
  }catch(e){}
}

/* ---------- 2.18 Feedback, Meldungen (nur Admin-Konto) und Web-Push ---------- */
function fbkSheet(d){
  return hdr('Feedback')+'<p class="small muted" style="margin:0">Was nervt, was fehlt, was ist kaputt? Geht direkt an den Entwickler. Deine Trainingsdaten werden nicht mitgeschickt.</p>'+
    '<textarea class="in l fbkta" rows="6" data-d="text" maxlength="3000" placeholder="z. B. Beim Abhaken springt die Seite nach oben" aria-label="Dein Feedback">'+esc(d.text||'')+'</textarea>'+
    (d.img?'<div class="fbkimg"><img src="'+esc(d.img)+'" alt="Angehängtes Bild"><button class="btn sm" data-act="fbk-imgx">Bild entfernen</button></div>':'<button class="btn block" data-act="fbk-img">📷 Screenshot anhängen</button>')+
    (syncOn()?'<label class="row"><input type="checkbox" data-d-check="anon"'+(d.anon?' checked':'')+'> Ohne meinen Namen senden</label>':'')+
    '<button class="btn primary" data-act="fbk-send"'+(d.busy?' disabled':'')+'>'+(d.busy?'Wird gesendet …':'Absenden')+'</button>';
}
async function fbkImg(f){
  const s=ui.sheet;if(!f||!s||s.type!=='feedback')return;
  try{const b=await shrinkBlob(f,1000,.7);const u=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
    if(u.length>580000){toast('Das Bild ist zu groß');return}s.draft.img=u;renderSheets()}catch(e){toast('Das Bild ließ sich nicht lesen')}
}
async function authHdr(h){h=h||{};if(SY.auth){try{h.Authorization='Bearer '+await fbToken()}catch(e){}}return h}
async function fbkSend(){
  const s=ui.sheet,d=s&&s.draft;if(!d||d.busy)return;
  const text=String(d.text||'').trim();if(text.length<3){toast('Schreib kurz, worum es geht');return}
  d.busy=true;renderSheets();
  try{
    const r=await fetch(RP_URL+'/feedback',{method:'POST',headers:await authHdr({'Content-Type':'application/json'}),body:JSON.stringify({text:text,img:d.img||'',v:APP_VER,p:platName(),dev:devId(),name:syncOn()&&!d.anon?(SET().name||''):''})});
    if(!r.ok)throw new Error(r.status===429?'limit':'x');
    if(ui.sheet===s){ui.sheet=null;renderSheets()}toast('Danke! Ist angekommen 🐹');
  }catch(e){d.busy=false;renderSheets();toast(e.message==='limit'?'Für heute reicht’s mit Feedback 🙂':'Senden hat nicht geklappt. Bist du online?')}
}
async function admLoad(){
  ui.adm={busy:true};renderSheets();
  try{const r=await fetch(RP_URL+'/admin/list',{headers:await authHdr()});const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(r.status===403?'Nur für das Admin-Konto':r.status===401?'Bitte neu anmelden':'Fehler '+r.status);ui.adm={data:j}}
  catch(e){ui.adm={err:e.message==='Failed to fetch'?'Keine Verbindung':e.message||'Keine Verbindung'}}
  renderSheets();
}
async function admDone(el){
  const D=ui.adm&&ui.adm.data;if(!D)return;const k=el.dataset.k,id=el.dataset.v,del=!!el.dataset.del,undo=!!el.dataset.u;
  try{const r=await fetch(RP_URL+'/admin/done',{method:'POST',headers:await authHdr({'Content-Type':'application/json'}),body:JSON.stringify({kind:k,id:id,del:del,undo:undo})});if(!r.ok)throw 0}catch(e){toast('Hat nicht geklappt');return}
  if(k==='err'){const x=D.errors.find(x=>x.sig===id);if(x)x.done=undo?0:1}
  else{if(del)D.feedback=D.feedback.filter(x=>String(x.id)!==id);else{const x=D.feedback.find(x=>String(x.id)===id);if(x)x.done=1}}
  renderSheets();
}
function admHtml(){
  const a=ui.adm||{};
  if(a.busy||(!a.data&&!a.err))return'<p class="empty">Lädt …</p>';
  if(a.err)return'<p class="empty">'+esc(a.err)+'</p><button class="btn block" data-act="adm-load">Nochmal versuchen</button>';
  const D=a.data,tab=ui.admTab||'err',E=D.errors||[],F=D.feedback||[],oe=E.filter(x=>!x.done).length,of=F.filter(x=>!x.done).length;
  let h='<div class="seg" role="group" aria-label="Meldungen"><button data-act="adm-tab" data-v="err" aria-pressed="'+(tab==='err')+'">Fehler ('+oe+')</button><button data-act="adm-tab" data-v="fb" aria-pressed="'+(tab==='fb')+'">Feedback ('+of+')</button></div>';
  if(tab==='err')h+=E.length?E.map(x=>'<div class="card stack admc'+(x.done?' done':'')+'"><b class="admm">'+esc(x.m)+'</b><small class="muted">'+x.n+'× · '+x.devs+' '+(x.devs===1?'Gerät':'Geräte')+' · v'+esc(x.v)+' · '+esc(x.p)+(x.route?' · '+esc(x.route):'')+' · '+relTime(x.last)+'</small>'+
      '<details><summary class="small">Details</summary><pre class="admpre">'+esc(x.s)+'</pre></details><div class="row">'+
      (x.issue&&D.repo?'<a class="btn sm" href="https://github.com/'+esc(D.repo)+'/issues/'+(+x.issue)+'" target="_blank" rel="noopener">Issue #'+(+x.issue)+'</a>':'')+
      '<button class="btn sm" data-act="adm-done" data-k="err" data-v="'+esc(x.sig)+'"'+(x.done?' data-u="1"':'')+'>'+(x.done?'Wieder öffnen':'✓ Erledigt')+'</button></div></div>').join(''):'<p class="empty">Keine Fehler gemeldet 🎉</p>';
  else h+=F.length?F.map(x=>'<div class="card stack admc'+(x.done?' done':'')+'"><small class="muted">'+(x.name?esc(x.name)+' · ':'')+'v'+esc(x.v)+' · '+esc(x.p)+' · '+relTime(x.at)+'</small><p class="admt">'+esc(x.text)+'</p>'+
      (x.img?'<img class="admimg" src="'+esc(x.img)+'" alt="Screenshot" loading="lazy">':'')+'<div class="row">'+(x.done?'':'<button class="btn sm" data-act="adm-done" data-k="fb" data-v="'+(+x.id)+'">✓ Erledigt</button>')+
      '<button class="btn sm danger" data-act="adm-done" data-k="fb" data-v="'+(+x.id)+'" data-del="1">Löschen</button></div></div>').join(''):'<p class="empty">Noch kein Feedback.</p>';
  return h+'<p class="small muted" style="margin:0">'+(D.subs||0)+' Geräte mit Web-Push · GitHub-Issues: '+(D.issues?'an':'aus (Secret GH_ISSUES_TOKEN fehlt)')+'</p><button class="btn block" data-act="adm-load">Aktualisieren</button>';
}

/* Web-Push (PWA, v. a. iPhone): Die App plant Benachrichtigungen wie auf Android über LN(). Im Browser sammelt WPN() sie
   (localStorage upc.wpq) und schickt die nächsten 8 Tage an den Worker, der sie zur richtigen Zeit per Web-Push zustellt. Braucht ein Konto. */
const WP_LS='upc.wpq';
let WPQ=null,wpT=null;
const wpIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const wpStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||!!navigator.standalone}catch(e){return false}};
function wpOk(){return!CAP()&&'serviceWorker' in navigator&&'PushManager' in window&&typeof Notification!=='undefined'}
function wpOn(){return wpOk()&&!!state&&SET().webPush===true&&syncOn()&&Notification.permission==='granted'}
function wpq(){if(!WPQ){try{WPQ=JSON.parse(localStorage.getItem(WP_LS))||{}}catch(e){WPQ={}}}return WPQ}
function wpStore(){try{localStorage.setItem(WP_LS,JSON.stringify(WPQ||{}))}catch(e){}clearTimeout(wpT);wpT=setTimeout(wpSync,document.hidden?60:700)}
const WPN_API={
  requestPermissions:async()=>({display:Notification.permission==='granted'?'granted':'denied'}),
  checkPermissions:async()=>({display:Notification.permission==='granted'?'granted':'denied'}),
  cancel:async o=>{const q=wpq();((o&&o.notifications)||[]).forEach(n=>{delete q[n.id]});wpStore()},
  schedule:async o=>{const q=wpq();((o&&o.notifications)||[]).forEach(n=>{const sc=n.schedule||{};q[n.id]={t:n.title||'Upcurve',b:n.body||'',at:sc.at?+new Date(sc.at):0,on:sc.on||null}});wpStore()},
};
function WPN(){return wpOn()?WPN_API:null}
function wpExpand(now){
  now=now||Date.now();const q=wpq(),end=now+8*864e5,out=[];
  Object.keys(q).forEach(id=>{const x=q[id];
    if(x.at){if(x.at<=now-30000){delete q[id];return}if(x.at<end)out.push({id:String(id),at:x.at,title:x.t,body:x.b,urgent:+id===200,tag:+id===200?'rest':''});return}
    if(x.on)for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);d.setHours(x.on.hour||0,x.on.minute||0,0,0);
      if(x.on.weekday&&d.getDay()+1!==x.on.weekday)continue;if(+d<=now)continue;out.push({id:id+'-'+i,at:+d,title:x.t,body:x.b,tag:String(id)})}});
  return out.sort((a,b)=>a.at-b.at).slice(0,80);
}
async function wpPost(path,body){return fetch(RP_URL+path,{method:'POST',keepalive:true,headers:await authHdr({'Content-Type':'application/json'}),body:JSON.stringify(body||{})})}
async function wpSync(again){
  if(!wpOn())return;
  try{const r=await wpPost('/push/sched',{items:wpExpand()});if(r.status===409&&!again){await wpSubscribe();return wpSync(true)}if(r.ok)ui.wpLast=Date.now()}catch(e){}
}
const b64uU8=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function wpSubscribe(){
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub){const k=await (await fetch(RP_URL+'/push/key')).json();sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uU8(k.key)})}
  const r=await wpPost('/push/sub',{sub:sub.toJSON()});if(!r.ok)throw new Error('sub');
}
function wpResched(){WPQ={};try{localStorage.removeItem(WP_LS)}catch(e){}
  scheduleLife(false);if(state.remind&&(state.remind.on||REM.some(q=>((state.remind.extra||{})[q[0]]||{}).on)))scheduleReminders();
  if(ui.rest&&!ui.rest.done&&ui.rest.end>Date.now())restNotify(ui.rest.end);if(state.fast&&state.fast.start&&typeof fastNotify==='function')fastNotify(true);
  wpStore();
}
async function wpToggle(){
  const st=SET();
  if(st.webPush===true){st.webPush=false;save();renderSheets();
    try{await fetch(RP_URL+'/push/off',{method:'POST',headers:await authHdr({'Content-Type':'application/json'}),body:'{}'})}catch(e){}
    try{const reg=await navigator.serviceWorker.ready,x=await reg.pushManager.getSubscription();if(x)await x.unsubscribe()}catch(e){}
    toast('Benachrichtigungen aus');return}
  if(wpIos()&&!wpStandalone()){toast('Auf dem iPhone erst „Zum Home-Bildschirm“ hinzufügen und Upcurve von dort öffnen');return}
  if(!wpOk()){toast('Dieser Browser kann keine Benachrichtigungen');return}
  if(!syncOn()){toast('Dafür brauchst du ein Konto');ui.sheet={type:'sync',draft:{}};renderSheets();return}
  let p=Notification.permission;if(p!=='granted'){try{p=await Notification.requestPermission()}catch(e){}}
  if(p!=='granted'){toast(p==='denied'?'Benachrichtigungen sind blockiert. Erlaube sie in den Einstellungen des Handys.':'Benachrichtigungen sind nicht erlaubt');return}
  ui.wpBusy=true;renderSheets();
  try{await wpSubscribe();st.webPush=true;save();wpResched();toast('Benachrichtigungen an 🔔')}
  catch(e){toast('Einrichten hat nicht geklappt. Bist du online?')}
  ui.wpBusy=false;renderSheets();
}
async function wpTest(){try{const r=await wpPost('/push/test',{title:'Upcurve 🐹',body:tl('Benachrichtigungen funktionieren. Bis gleich im Gym!')});const j=await r.json().catch(()=>({}));toast(r.ok&&j.ok?'Test gesendet':'Test hat nicht geklappt')}catch(e){toast('Keine Verbindung')}}
function wpCard(){
  if(CAP())return'';
  const on=wpOn(),ios=wpIos(),sa=wpStandalone();
  const sub=on?'Kommen auch, wenn die App zu ist':ios&&!sa?'Erst über Teilen → „Zum Home-Bildschirm“ installieren':!wpOk()?'Dieser Browser kann das nicht':!syncOn()?'Braucht ein Konto':'Pause vorbei, Trainingstag, Supplements, Hamster';
  return'<div class="label setg">Dieses Gerät</div><div class="card nlist"><div class="nrow"><span class="seti" style="--ic:#7c6cff">🔔</span><div class="grow"><b>Benachrichtigungen</b><small>'+sub+'</small></div>'+
    (on?'<button class="tchip" data-act="wp-test">Test</button>':'')+'<button class="switch" role="switch" data-act="wp-tog" aria-checked="'+on+'" aria-label="Benachrichtigungen"'+(ui.wpBusy?' disabled':'')+'></button></div></div>';
}

/* ---------- Synchronisierung über Firebase (Anmeldung + Firestore per REST) ----------
   Jeder Eintrag (Training, Mahlzeit, Termin, Aufgabe …) ist ein eigener Datensatz mit Prüfsumme.
   Abgleich als Drei-Wege-Vergleich gegen den Stand des letzten Abgleichs: geändert wird nur,
   was sich seitdem auf einer Seite geändert hat. Gelöschtes bleibt als Grabstein (d) stehen. */
const SYNC_LS='satzbuch.sync';
let SY=(()=>{try{return JSON.parse(localStorage.getItem(SYNC_LS))||{}}catch(e){return{}}})();
const sy={busy:false,again:false,timer:null,err:'',state:'',ask:false};
const syncSave=()=>{try{localStorage.setItem(SYNC_LS,JSON.stringify(SY))}catch(e){}};
const syncCfg=()=>{if(SY.cfg)return SY.cfg;const g=window.GT_FIREBASE;return g&&g.apiKey&&g.projectId?{apiKey:g.apiKey,projectId:g.projectId}:null};
const syncOn=()=>!!(syncCfg()&&SY.auth&&SY.auth.uid);
let SYNC_ITEMS=null;
function syncItems(){if(!SYNC_ITEMS){const d=defaultState();SYNC_ITEMS=new Set(Object.keys(d).filter(k=>Array.isArray(d[k])))}return SYNC_ITEMS}
const syncKeys=()=>CORE_KEYS.filter(k=>k!=='meta').concat(['workouts','meals','recovery']);
function hs(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+'.'+s.length.toString(36)}
function itemId(k,x){
  if(x.id!=null)return'i'+x.id;
  if(k==='friends'&&x.n)return'n'+String(x.n).toLowerCase();
  if(x.day&&(k==='recovery'||k==='bw'))return'd'+x.day;
  return'h'+hs(JSON.stringify(x));
}
const chunkOf=(k,x)=>(k==='workouts'||k==='meals')&&x&&typeof x.day==='string'?k+'_'+x.day.slice(0,7):k;
function arrIds(k,arr){const seen={};return arr.map(x=>{if(!x||typeof x!=='object')return null;let id=itemId(k,x);seen[id]=(seen[id]||0)+1;if(seen[id]>1)id+='#'+seen[id];return id})}
function localRecs(){
  const R={},items=syncItems();
  syncKeys().forEach(k=>{
    const v=state[k];if(v===undefined)return;
    if(items.has(k)){
      if(!Array.isArray(v))return;
      const ids=arrIds(k,v);
      v.forEach((x,i)=>{if(!ids[i]||x.demo)return;const s=JSON.stringify(x);R[k+'/'+ids[i]]={k:k,f:ids[i],c:chunkOf(k,x),s:s,h:hs(s)}});
    }else{const s=JSON.stringify(v);R[k]={k:k,f:k,c:'core',s:s,h:hs(s)}}
  });
  return R;
}
/* REST-Zugriff */
const authUrl=(c,p)=>(c.emu?c.emu.auth+'/identitytoolkit.googleapis.com':'https://identitytoolkit.googleapis.com')+'/v1/'+p+'?key='+encodeURIComponent(c.apiKey);
const tokUrl=c=>(c.emu?c.emu.auth+'/securetoken.googleapis.com':'https://securetoken.googleapis.com')+'/v1/token?key='+encodeURIComponent(c.apiKey);
const fsRoot=c=>'projects/'+c.projectId+'/databases/(default)/documents';
const fsUrl=(c,p)=>(c.emu?c.emu.fs:'https://firestore.googleapis.com')+'/v1/'+fsRoot(c)+p;
const AUTH_ERR={EMAIL_EXISTS:'Zu dieser E-Mail gibt es schon ein Konto. Tippe auf „Anmelden“.',EMAIL_NOT_FOUND:'E-Mail oder Passwort stimmt nicht.',INVALID_PASSWORD:'E-Mail oder Passwort stimmt nicht.',INVALID_LOGIN_CREDENTIALS:'E-Mail oder Passwort stimmt nicht.',
  INVALID_EMAIL:'Die E-Mail-Adresse ist ungültig.',WEAK_PASSWORD:'Das Passwort braucht mindestens 6 Zeichen.',MISSING_PASSWORD:'Gib ein Passwort ein.',OPERATION_NOT_ALLOWED:'In Firebase ist die Anmeldung mit E-Mail/Passwort noch nicht aktiviert (Authentication → Sign-in method).',
  CONFIGURATION_NOT_FOUND:'In Firebase ist Authentication noch nicht eingerichtet (Authentication → Get started).',TOO_MANY_ATTEMPTS_TRY_LATER:'Zu viele Versuche. Warte ein paar Minuten.',USER_DISABLED:'Dieses Konto ist gesperrt.'};
function authMsg(j){const m=String(j&&j.error&&j.error.message||'');const k=Object.keys(AUTH_ERR).find(x=>m.startsWith(x));if(k)return AUTH_ERR[k];if(/API key not valid|API_KEY_INVALID/i.test(m))return'Der API-Schlüssel stimmt nicht. Prüfe die Firebase-Daten.';return m||'Anmeldung fehlgeschlagen'}
async function fbAuth(mode,email,pw){
  const c=syncCfg();let r;
  try{r=await fetch(authUrl(c,'accounts:'+(mode==='up'?'signUp':'signInWithPassword')),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email,password:pw,returnSecureToken:true})})}catch(e){throw new Error('Keine Internetverbindung')}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(authMsg(j));
  authSet(j);
}
function authSet(j){
  SY.auth={uid:j.localId,email:j.email,idToken:j.idToken,refresh:j.refreshToken,exp:Date.now()+((+j.expiresIn||3600)-120)*1000};setTimeout(()=>{if(typeof vipCheck==='function')vipCheck()},0);
  SY.base={};SY.revs={};SY.first=true;syncSave();
}
/* Mit Google anmelden: Android nativ (Credential Manager), Web über Google Identity Services. Firebase per signInWithIdp */
const G_CID='45977942325-4uaml2rrbrj3ufnh10n1j3q3i0u8atv2.apps.googleusercontent.com';
let gisP=null;
function gisLoad(){
  if(window.google&&google.accounts&&google.accounts.oauth2)return Promise.resolve();
  if(!gisP)gisP=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=()=>res();sc.onerror=()=>{gisP=null;rej(new Error('Google lädt nicht. Prüfe die Internetverbindung.'))};document.head.appendChild(sc)});
  return gisP;
}
async function fbIdp(post){
  const c=syncCfg();let r;
  try{r=await fetch(authUrl(c,'accounts:signInWithIdp'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postBody:post+'&providerId=google.com',requestUri:/^https?:/.test(location.origin)?location.origin:'http://localhost',returnSecureToken:true,returnIdpCredential:true})})}catch(e){throw new Error('Keine Internetverbindung.')}
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const m=String(j&&j.error&&j.error.message||'');if(m.startsWith('OPERATION_NOT_ALLOWED'))throw new Error('In Firebase ist die Anmeldung mit Google noch nicht aktiviert (Authentication → Anmeldemethode → Google).');throw new Error(authMsg(j))}
  if(j.needConfirmation)throw new Error('Zu dieser E-Mail gibt es schon ein Konto mit Passwort. Melde dich unten mit E-Mail und Passwort an.');
  authSet(j);
}
function googleWeb(){
  return new Promise((res,rej)=>{
    if(!(window.google&&google.accounts&&google.accounts.oauth2)){gisLoad().catch(()=>{});rej(new Error('Google lädt noch. Tippe gleich nochmal.'));return}
    const tc=google.accounts.oauth2.initTokenClient({client_id:G_CID,scope:'openid email profile',
      callback:t=>{if(!t||t.error||!t.access_token){rej(new Error(t&&t.error==='access_denied'?'cancel':'Google-Anmeldung fehlgeschlagen'+(t&&t.error?' ('+t.error+')':'')+'.'));return}fbIdp('access_token='+encodeURIComponent(t.access_token)).then(res,rej)},
      error_callback:e=>rej(new Error(e&&e.type==='popup_closed'?'cancel':e&&e.type==='popup_failed_to_open'?'Das Google-Fenster wurde blockiert. Erlaube Pop-ups für diese Seite.':'Google-Anmeldung fehlgeschlagen.'))});
    tc.requestAccessToken({prompt:'select_account'});
  });
}
async function googleSignIn(){
  const G=GN();
  if(G){
    if(typeof G.googleSignIn!=='function')throw new Error('Dafür brauchst du die neueste App-Version.');
    let r;try{r=await G.googleSignIn({clientId:G_CID})}catch(e){const code=e&&e.code;if(code==='CANCEL')throw new Error('cancel');if(code==='NONE')throw new Error('Auf dem Handy ist kein Google-Konto eingerichtet.');throw new Error('Google-Anmeldung fehlgeschlagen: '+String(e&&e.message||e).slice(0,120))}
    await fbIdp('id_token='+encodeURIComponent(r.idToken));
  }else await googleWeb();
}
/* Updates ohne neue APK (siehe js/boot.js) */
function otaLine(){
  if(typeof window.otaCheck!=='function'||!window.Capacitor)return'';
  return ui.otaNew?'<button class="btn primary block" data-act="ota-reload">⬇️ Update '+esc(ui.otaNew)+' ist geladen · Jetzt neu starten</button>':
    '<button class="link small" data-act="ota-check" style="align-self:center">Nach Updates suchen</button>';
}
window.otaReady=function(v){ui.otaNew=v;toast('Update '+v+' geladen. Es gilt beim nächsten Start.');if(ui.sheet&&ui.sheet.type==='settings')renderSheets()};
async function fbToken(){
  const a=SY.auth,c=syncCfg();if(!a)throw Object.assign(new Error('Nicht angemeldet'),{auth:true});
  if(a.idToken&&Date.now()<a.exp)return a.idToken;
  let r;try{r=await fetch(tokUrl(c),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.refresh)})}catch(e){throw Object.assign(new Error('offline'),{offline:true})}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error('Anmeldung abgelaufen. Bitte neu anmelden.'),{auth:r.status===400||r.status===401||r.status===403});
  a.idToken=j.id_token;a.refresh=j.refresh_token||a.refresh;a.exp=Date.now()+((+j.expires_in||3600)-120)*1000;syncSave();return a.idToken;
}
async function fsReq(path,opt){
  const c=syncCfg(),tk=await fbToken();opt=opt||{};let r;
  try{r=await fetch(path.startsWith(':')?(c.emu?c.emu.fs:'https://firestore.googleapis.com')+'/v1/'+fsRoot(c)+path:fsUrl(c,path),Object.assign({},opt,{headers:{'Authorization':'Bearer '+tk,'Content-Type':'application/json'}}))}catch(e){throw Object.assign(new Error('offline'),{offline:true})}
  if(r.status===404&&!opt.method)return null;
  const j=await r.json().catch(()=>({}));
  if(!r.ok){
    const m=String(j&&j.error&&j.error.message||r.status);
    if(r.status===401){a0();throw Object.assign(new Error('Anmeldung abgelaufen. Bitte neu anmelden.'),{auth:true})}
    if(r.status===403&&/rules|permission/i.test(m)&&!/has not been used|disabled/i.test(m))throw new Error('Keine Berechtigung. Prüfe die Firestore-Regeln (siehe Anleitung).');
    if(/has not been used|disabled|does not exist|NOT_FOUND/i.test(m))throw new Error('Die Firestore-Datenbank fehlt. Lege sie in Firebase an (Firestore Database → Create database).');
    throw new Error('Firebase: '+m.slice(0,160));
  }
  return j;
}
function a0(){if(SY.auth){SY.auth.idToken='';SY.auth.exp=0;syncSave()}}
const q=s=>'`'+String(s).replace(/\\/g,'\\\\').replace(/`/g,'\\`')+'`';
/* Abgleich */
function scheduleSync(ms){if(!syncOn())return;clearTimeout(sy.timer);sy.timer=setTimeout(syncNow,ms==null?4000:ms)}
function syncShow(){
  if(!syncOn())return;
  if(sy.busy)setSync('pending');else if(sy.state==='offline')setSync('offline');else if(sy.err)setSync('error');else if(sy.state==='ok')setSync('synced');
}
async function syncNow(choice){
  if(!syncOn()||!state)return;
  if(sy.busy){sy.again=true;return}
  sy.busy=true;sy.again=false;syncShow();
  try{
    const c=syncCfg(),uid=SY.auth.uid,dir='/users/'+uid+'/gt/',docName=id=>fsRoot(c)+dir+id;
    const head=await fsReq(dir+'head');
    const hf=head&&head.fields&&head.fields.chunks&&head.fields.chunks.mapValue&&head.fields.chunks.mapValue.fields||{};
    const hc={};Object.keys(hf).forEach(k=>{hc[k]=hf[k].stringValue||''});
    const remoteHas=Object.keys(hc).length>0;
    if(!remoteHas&&SY.base&&Object.keys(SY.base).length){SY.base={};SY.revs={}}
    const base=SY.base||(SY.base={}),revs=SY.revs||(SY.revs={});
    const first=!!SY.first;
    if(first&&remoteHas&&choice!=='cloud'&&choice!=='merge'){sy.busy=false;sy.ask=true;sy.state='ok';syncShow();if(!ui.sheet||ui.sheet.type!=='sync'){ui.sheet={type:'sync',draft:{}};}renderSheets();return}
    const R={},need=Object.keys(hc).filter(k=>revs[k]!==hc[k]);
    for(let i=0;i<need.length;i+=8){
      await Promise.all(need.slice(i,i+8).map(async ch=>{
        const doc=await fsReq(dir+'c_'+ch),key=ch==='core'?null:ch.split('_')[0];
        const rf=doc&&doc.fields&&doc.fields.r&&doc.fields.r.mapValue&&doc.fields.r.mapValue.fields||{};
        Object.keys(rf).forEach(f=>{const m=rf[f].mapValue&&rf[f].mapValue.fields||{};const k=key||f,rk=key?k+'/'+f:f;
          R[rk]={k:k,f:f,c:ch,s:m.v?m.v.stringValue:null,h:m.d&&m.d.booleanValue?'x':(m.h?m.h.stringValue:'x')}});
      }));
    }
    const L=localRecs(),all=new Set(Object.keys(L).concat(Object.keys(R),Object.keys(base)));
    const pulls={},push={};let nPull=0,nPush=0;
    all.forEach(rk=>{
      const l=L[rk],b=base[rk],r=R[rk];
      const lh=l?l.h:'x';
      const rh=r?r.h:(b?b.h:'x');
      const bh=b?b.h:null;
      const chunk=(l&&l.c)||(r&&r.c)||(b&&b.c);
      const k=(l||r||{}).k||(rk.includes('/')?rk.split('/')[0]:rk),f=(l||r||{}).f||(rk.includes('/')?rk.slice(rk.indexOf('/')+1):rk);
      let act='';
      if(lh===rh)act='same';
      else if(bh!==null&&bh===rh)act='push';
      else if(bh!==null&&bh===lh)act='pull';
      else if(bh===null)act=rh!=='x'?'pull':(choice==='cloud'&&first)?'pull':'push';
      else act='push';
      if(act==='same'){if(lh==='x'&&!r)delete base[rk];else base[rk]={h:lh,c:chunk}}
      else if(act==='push'){
        if(lh==='x'&&!r&&!b)return;
        const ch=lh==='x'?((b&&b.c)||(r&&r.c)||chunk):l.c;
        (push[ch]=push[ch]||{})[f]=lh==='x'?{d:true}:{v:l.s,h:l.h};
        // Eintrag in anderen Monat verschoben: alten Platz als gelöscht markieren
        if(l&&b&&b.c&&b.c!==l.c&&b.h!=='x')(push[b.c]=push[b.c]||{})[f]={d:true};
        base[rk]={h:lh,c:ch};nPush++;
      }else{
        (pulls[k]=pulls[k]||{})[f]=rh==='x'?null:(r?r.s:null);
        base[rk]={h:rh,c:(r&&r.c)||chunk};nPull++;
      }
    });
    /* Ankommende Änderungen einspielen */
    if(nPull){
      const items=syncItems();
      Object.keys(pulls).forEach(k=>{
        const ch=pulls[k];
        if(!items.has(k)){const v=ch[k];if(v!=null){try{state[k]=JSON.parse(v)}catch(e){}}return}
        const arr=Array.isArray(state[k])?state[k]:(state[k]=[]),ids=arrIds(k,arr),out=[],done={};
        arr.forEach((x,i)=>{const id=ids[i];if(id&&id in ch){done[id]=1;const v=ch[id];if(v!=null){try{out.push(JSON.parse(v))}catch(e){out.push(x)}}}else out.push(x)});
        Object.keys(ch).forEach(id=>{if(!done[id]&&ch[id]!=null){try{out.push(JSON.parse(ch[id]))}catch(e){}}});
        if(k==='workouts')out.sort((a,b)=>(a.start||0)-(b.start||0));
        state[k]=out;
      });
      state.meta.updated=Date.now();
      dirty=true;persistNow();
      scheduleAuto();ui.recDraft=null;
      const ae=document.activeElement;
      if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&!(ui.sheet&&ui.sheet.type==='sync'))sy.dirty=true;else{render();if(ui.sheet&&ui.sheet.type==='sync')renderSheets()}
      if(typeof scheduleLife==='function')scheduleLife(false);
    }
    /* Eigene Änderungen hochladen (ein Commit, atomar) */
    const chs=Object.keys(push);
    if(chs.length){
      const rev=uid.slice(0,4)+Date.now().toString(36)+Math.random().toString(36).slice(2,6),writes=[];
      chs.forEach(ch=>{
        const F={},P=[];
        Object.keys(push[ch]).forEach(f=>{const x=push[ch][f];F[f]={mapValue:{fields:x.d?{d:{booleanValue:true}}:{v:{stringValue:x.v},h:{stringValue:x.h},d:{booleanValue:false}}}};P.push('r.'+q(f))});
        writes.push({update:{name:docName('c_'+ch),fields:{r:{mapValue:{fields:F}},rev:{stringValue:rev}}},updateMask:{fieldPaths:P.concat(['rev'])}});
      });
      const HF={};chs.forEach(ch=>{HF[ch]={stringValue:rev}});
      writes.push({update:{name:docName('head'),fields:{chunks:{mapValue:{fields:HF}},by:{stringValue:uid}}},updateMask:{fieldPaths:chs.map(ch=>'chunks.'+q(ch)).concat(['by'])}});
      for(let i=0;i<writes.length;i+=400){await fsReq(':commit',{method:'POST',body:JSON.stringify({writes:writes.slice(i,i+400)})})}
    }
    need.forEach(ch=>{revs[ch]=hc[ch]});chs.forEach(ch=>{revs[ch]=null});
    SY.first=false;SY.last=Date.now();sy.err='';sy.state='ok';sy.ask=false;syncSave();
    if(choice)toast(nPull||nPush?'Abgeglichen: '+nPull+' empfangen, '+nPush+' gesendet':'Alles auf dem gleichen Stand');
  }catch(e){
    if(e.offline){sy.state='offline';sy.err=''}
    else{sy.state='err';sy.err=e.message||String(e)}
  }
  sy.busy=false;syncShow();
  if(ui.sheet&&ui.sheet.type==='sync'&&!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))renderSheets();
  if(sy.again)scheduleSync(500);
}
document.addEventListener('focusout',()=>{if(sy.dirty){setTimeout(()=>{const ae=document.activeElement;if(sy.dirty&&!(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))){sy.dirty=false;render()}},300)}});
setInterval(()=>{if(!document.hidden&&syncOn())syncNow()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&syncOn())scheduleSync(300);if(document.hidden&&syncOn()&&state)scheduleSync(0)});
window.addEventListener('online',()=>{if(syncOn())scheduleSync(300)});
function parseCfg(t){
  t=String(t||'').trim();if(!t)return null;
  try{const j=JSON.parse(t);if(j&&j.apiKey&&j.projectId)return{apiKey:j.apiKey,projectId:j.projectId,emu:j.emu||undefined}}catch(e){}
  const g=k=>{const m=t.match(new RegExp(k+'\\s*["\']?\\s*[:=]\\s*["\']([^"\']+)["\']'));return m?m[1].trim():''};
  const a=g('apiKey'),p=g('projectId');return a&&p?{apiKey:a,projectId:p}:null;
}
function syncSheet(s){
  const d=s.draft||(s.draft={}),c=syncCfg(),a=SY.auth;
  let h=hdr('Synchronisierung');
  if(!c){
    return h+'<p class="small" style="margin:0">Damit Handy und Tablet dieselben Daten haben, speichert die App zusätzlich in deinem eigenen, kostenlosen Firebase-Projekt. Einmal einrichten, dann auf jedem Gerät hier einfügen.</p>'+
      '<ol class="small muted steps"><li>console.firebase.google.com öffnen, Projekt hinzufügen.</li><li>Authentication → Get started → Sign-in method → E-Mail/Passwort aktivieren.</li><li>Firestore Database → Create database. Unter „Regeln“ die Regeln aus der Anleitung (README) einfügen.</li><li>Projekteinstellungen → „Meine Apps“ → Web-App (&lt;/&gt;) hinzufügen und den Block <b>firebaseConfig</b> kopieren.</li></ol>'+
      '<label class="field"><span>firebaseConfig hier einfügen</span><textarea class="in l ta" data-d="cfg" rows="6" placeholder="const firebaseConfig = { apiKey: &quot;…&quot;, projectId: &quot;…&quot;, … };">'+esc(d.cfg||'')+'</textarea></label>'+
      '<button class="btn primary" data-act="sync-cfg">Übernehmen</button>';
  }
  if(!a){
    if(!GN())gisLoad().catch(()=>{});
    return h+'<p class="small" style="margin:0">Melde dich auf allen Geräten mit <b>demselben</b> Konto an.</p>'+
      '<button class="btn gbtn" data-act="sync-google"'+(d.busy?' disabled':'')+'><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Mit Google anmelden</button>'+
      '<div class="ordiv"><span>oder mit E-Mail</span></div>'+
      '<label class="field"><span>E-Mail</span><input class="in l" type="email" autocomplete="username" data-d="email" value="'+esc(d.email||'')+'"></label>'+
      '<label class="field"><span>Passwort (mind. 6 Zeichen)</span><input class="in l" type="password" autocomplete="current-password" data-d="pw" value="'+esc(d.pw||'')+'"></label>'+
      (d.err?'<p class="small bad-t" style="margin:0">'+esc(d.err)+'</p>':'')+
      '<div class="row"><button class="btn primary grow" data-act="sync-in"'+(d.busy?' disabled':'')+'>Anmelden</button><button class="btn grow" data-act="sync-up"'+(d.busy?' disabled':'')+'>Konto erstellen</button></div>'+
      (SY.cfg?'<button class="link" data-act="sync-reset" data-confirm="1">Anderes Firebase-Projekt verwenden</button>':'');
  }
  if(sy.ask)return h+'<p style="margin:0"><b>In der Cloud liegen schon Daten.</b></p><p class="small muted" style="margin:0">Hast du die App vorher auf einem anderen Gerät genutzt? Dann übernimm die Cloud-Daten. Einträge, die nur auf diesem Gerät existieren, gehen dabei verloren (Beispieldaten und Standardlisten).</p>'+
    '<button class="btn primary" data-act="sync-choice" data-v="cloud">Cloud-Daten übernehmen (empfohlen)</button>'+
    '<button class="btn" data-act="sync-choice" data-v="merge">Zusammenführen</button><p class="small muted" style="margin:0">Zusammenführen behält zusätzlich alles, was nur auf diesem Gerät ist, und lädt es hoch. Bei Unterschieden gewinnt die Cloud.</p>';
  const st=sy.busy?'Gleicht ab…':sy.state==='offline'?'Offline. Die App gleicht automatisch ab, sobald Internet da ist.':sy.err?'Fehler: '+sy.err:SY.last?'Zuletzt abgeglichen '+agoTxt(SY.last)+'.':'Noch nicht abgeglichen.';
  return h+'<div class="card stack"><div><b>Angemeldet</b><small class="muted" style="display:block">'+esc(a.email||'')+' · Projekt '+esc(c.projectId)+'</small></div><p class="small'+(sy.err?' bad-t':' muted')+'" style="margin:0">'+esc(st)+'</p>'+
    '<button class="btn primary" data-act="sync-now"'+(sy.busy?' disabled':'')+'>Jetzt abgleichen</button></div>'+
    '<p class="small muted" style="margin:0">Jede Änderung wird nach wenigen Sekunden hochgeladen. Andere Geräte holen sie beim Öffnen der App und jede Minute. Fotos werden nicht abgeglichen.</p>'+
    '<div class="row"><button class="btn grow" data-act="sync-out" data-confirm="1">Abmelden</button></div>';
}
async function syncAct(act,el){
  const S=ui.sheet,d=S&&S.draft;
  switch(act){
    case'sync-open':ui.sheet={type:'sync',draft:{}};renderSheets();return true;
    case'sync-cfg':{const c=parseCfg(d.cfg);if(!c){toast('Darin finde ich keinen apiKey und keine projectId');return true}SY.cfg=c;syncSave();ui.sheet.draft={};renderSheets();return true}
    case'sync-reset':SY={};syncSave();ui.sheet.draft={};setSync('local');renderSheets();return true;
    case'sync-in':case'sync-up':{
      if(!d.email||!d.pw){d.err='Gib E-Mail und Passwort ein.';renderSheets();return true}
      d.busy=true;d.err='';renderSheets();
      try{await fbAuth(act==='sync-up'?'up':'in',String(d.email).trim(),d.pw);ui.sheet.draft={};renderSheets();toast(act==='sync-up'?'Konto erstellt':'Angemeldet');await syncNow();frStart()}
      catch(e){d.busy=false;d.err=e.message;renderSheets()}
      return true}
    case'sync-google':{
      if(d.busy)return true;d.busy=true;d.err='';renderSheets();
      try{await googleSignIn();ui.sheet&&(ui.sheet.draft={});renderSheets();toast('Angemeldet');await syncNow();frStart()}
      catch(e){d.busy=false;d.err=e.message==='cancel'?'':e.message;renderSheets()}
      return true}
    case'sync-choice':sy.ask=false;if(el.dataset.v==='cloud')syncKeys().forEach(k=>{if(Array.isArray(state[k]))state[k]=state[k].filter(x=>!(x&&x.demo))});renderSheets();await syncNow(el.dataset.v);renderSheets();return true;
    case'sync-now':syncNow('manual');renderSheets();return true;
    case'sync-out':clearInterval(FR.timer);FR.pub={};FR.inv=[];SY={cfg:SY.cfg};syncSave();sy.err='';sy.state='';sy.ask=false;setSync('local');renderSheets();toast('Abgemeldet. Die Daten bleiben auf diesem Gerät.');return true;
  }
  return false;
}

