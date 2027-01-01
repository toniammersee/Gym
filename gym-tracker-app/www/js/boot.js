/* Upcurve-Lader: lädt die App-Dateien in fester Reihenfolge.
   In der Android-App (Capacitor) kann eine neuere Web-Version von der PWA-Adresse geladen werden,
   ohne neue APK. Sie liegt in IndexedDB und gilt ab dem nächsten Start. Gleicher Ursprung, also
   bleiben localStorage und alle Daten unverändert. Startet eine geladene Version nicht sauber,
   wird sie gesperrt und die eingebaute benutzt.
   ota.json (neben index.html): {v: Web-Version, min: kleinste APK-Version, die sie braucht, files: [...]} */
(function(){
  var BUNDLED='2.17.0';/* Version dieser Dateien (= APK-Version), bei jedem Release anheben */
  var FILES=['lang-en.js','firebase-config.js','css/app.css','js/core.js','js/home.js','js/training.js','js/food.js','js/sheets.js','js/social.js','js/app.js'];
  var REMOTE='https://toniammersee.github.io/Gym/';
  var C=window.Capacitor,NATIVE=!!(C&&(C.isNativePlatform?C.isNativePlatform():C.platform&&C.platform!=='web'));
  function vcmp(a,b){a=String(a||'0').split('.');b=String(b||'0').split('.');for(var i=0;i<3;i++){var d=(+a[i]||0)-(+b[i]||0);if(d)return d}return 0}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
  function db(){return new Promise(function(res,rej){var r=indexedDB.open('upcurve-ota',1);r.onupgradeneeded=function(){r.result.createObjectStore('f')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
  function get(d,k){return new Promise(function(res,rej){var q=d.transaction('f').objectStore('f').get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})}
  function putAll(d,o){return new Promise(function(res,rej){var t=d.transaction('f','readwrite'),s=t.objectStore('f');Object.keys(o).forEach(function(k){s.put(o[k],k)});t.oncomplete=function(){res()};t.onerror=t.onabort=function(){rej(t.error)}})}
  function bundled(){
    window.UPC_WEB={v:BUNDLED,src:'app'};
    FILES.forEach(function(f){
      if(/\.css$/.test(f))return;/* steht schon fest in index.html */
      var s=document.createElement('script');s.src=f;s.async=false;document.body.appendChild(s);
    });
  }
  function cached(m,files){
    window.UPC_WEB={v:m.v,src:'update'};
    m.files.forEach(function(f){
      var t=files[f];
      if(/\.css$/.test(f)){var old=document.querySelector('link[href="'+f+'"]');if(old)old.remove();var st=document.createElement('style');st.textContent=t;document.head.appendChild(st);return}
      var s=document.createElement('script');s.textContent=t+'\n//# sourceURL=ota/'+f;document.body.appendChild(s);
    });
  }
  /* Nach erfolgreichem Start (die App hat gezeichnet) gilt die Version als gut */
  function markOk(){setTimeout(function(){var m=document.getElementById('main');if(m&&!/Lade deine Daten/.test(m.textContent))ls('upc.otaOk',window.UPC_WEB.v)},4000)}
  function start(){
    if(!NATIVE||!window.indexedDB){bundled();return}
    db().then(function(d){return get(d,'meta').then(function(m){
      if(!m||!m.files||vcmp(m.v,BUNDLED)<=0||vcmp(m.min,BUNDLED)>0||ls('upc.otaBad')===m.v)return null;
      /* Letzter Start mit dieser Version kam nicht bis zum Ende: sperren */
      if(ls('upc.otaTry')===m.v&&ls('upc.otaOk')!==m.v){ls('upc.otaBad',m.v);return null}
      return Promise.all(m.files.map(function(f){return get(d,'f:'+m.v+':'+f)})).then(function(t){
        var o={};for(var i=0;i<t.length;i++){if(typeof t[i]!=='string')return null;o[m.files[i]]=t[i]}return{m:m,files:o};
      });
    })}).catch(function(){return null}).then(function(x){
      if(x){ls('upc.otaTry',x.m.v);cached(x.m,x.files)}else bundled();
      markOk();
    });
  }
  /* Im Hintergrund nach einer neueren Version schauen und sie für den nächsten Start ablegen */
  var busy=false,lastCheck=0;
  function check(force){
    if(!NATIVE||busy||!window.fetch||!window.indexedDB)return;
    if(!force&&Date.now()-lastCheck<3600000)return;lastCheck=Date.now();busy=true;
    var cur=(window.UPC_WEB&&window.UPC_WEB.v)||BUNDLED;
    fetch(REMOTE+'ota.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(m){
      if(!m||!m.v||!Array.isArray(m.files)||!m.files.length)return;
      if(vcmp(m.v,cur)<=0||vcmp(m.min,BUNDLED)>0||ls('upc.otaBad')===m.v)return;
      if(m.files.some(function(f){return typeof f!=='string'||!/^[a-z0-9\-\/]+\.(js|css)$/i.test(f)||f.indexOf('..')>=0}))return;
      return db().then(function(d){return get(d,'meta').then(function(old){
        if(old&&old.v===m.v)return;/* schon da */
        return Promise.all(m.files.map(function(f){return fetch(REMOTE+f+'?v='+encodeURIComponent(m.v),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(f);return r.text()})})).then(function(t){
          var o={};m.files.forEach(function(f,i){o['f:'+m.v+':'+f]=t[i]});o.meta={v:m.v,min:m.min||'0',files:m.files,at:Date.now()};
          return putAll(d,o).then(function(){
            if(old&&old.files&&old.v!==m.v){try{var t2=d.transaction('f','readwrite'),s2=t2.objectStore('f');old.files.forEach(function(f){s2.delete('f:'+old.v+':'+f)})}catch(e){}}
            if(typeof window.otaReady==='function')window.otaReady(m.v);
          });
        });
      })});
    }).catch(function(){}).then(function(){busy=false});
  }
  window.otaCheck=check;
  start();
  if(NATIVE){
    setTimeout(function(){check(true)},8000);
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check(false)});
  }
})();
