/* Rundgang durch die App in headless Chromium (390×844, Deutsch) mit Beispieldaten.
   Scheitert bei jedem Seitenfehler (pageerror) oder wenn ein Schritt wirft.
   Start: Server in www/ auf Port 8765, dann  node smoke.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8765/';
const skipOnb = () => { const o = new MutationObserver(() => { const b = document.querySelector('[data-act="onb-skip"]'); if (b) { o.disconnect(); b.click(); } }); o.observe(document, { childList: true, subtree: true }); setTimeout(() => o.disconnect(), 8000); };

const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE' });
await c.addInitScript(skipOnb);
/* Nichts nach außen: Firebase, Google und der Worker sind gesperrt */
await c.route(/googleapis\.com|firebaseio|gstatic|workers\.dev|openfoodfacts/, r => r.abort());
const p = await c.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message));
const step = async (s, wait = 300) => { try { const v = await p.evaluate(s); await p.waitForTimeout(wait); return v; } catch (e) { errs.push('Schritt „' + s.slice(0, 80) + '“: ' + e.message); } };
const click = sel => step(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(e)e.click();return !!e})()`);

await p.goto(BASE + 'index.html?demo=1');
await p.waitForFunction(() => typeof state !== 'undefined' && state && document.querySelector('#main').children.length > 0, null, { timeout: 15000 });
await p.waitForTimeout(800);

const views = ["location.hash='#home'", "location.hash='#food'", "location.hash='#train'", "ui.trainTab='verlauf';render()", "ui.trainTab='fort';render()",
  "location.hash='#recovery'", "location.hash='#profile'", "ui.profTab='ach';render()", "ui.achTab='ranks';render()", "ui.achTab='badges';render()",
  "ui.profTab='friends';render()", "ui.profTab='goals';render()", "ui.profTab='over';render()"];
for (const v of views) await step(v);
await step("spindOpen()"); await step("spindClose()");
await step("ui.sheet={type:'settings'};ui.setPage='';renderSheets()");
for (const pg of ['ich', 'ziele', 'training', 'hinweise', 'app', 'konto', 'daten', 'sprache']) await step(`ui.setPage='${pg}';renderSheets()`);
await step("ui.sheet=null;renderSheets()");

/* Essen hinzufügen: Suche */
await step("location.hash='#food'");
await step("openMeal({})");
await step("(()=>{const i=document.querySelector('#sheet input[type=search],#sheet input[data-d=q]');if(i){i.value='hähnchen';i.dispatchEvent(new Event('input',{bubbles:true}))}})()", 500);
await step("ui.sheet=null;renderSheets()");

/* Training: Vorlage starten, Satz abhaken, beenden */
await step("location.hash='#train';ui.trainTab='start';render()");
await click('[data-act=start-tpl]');
const started = await step("!!state.active", 500);
if (!started) errs.push('Training ließ sich nicht starten');
else {
  const before = await step("state.active.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0)");
  await click('[data-act=toggle-set]');
  await p.waitForTimeout(400);
  const after = await step("state.active.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0)");
  if (!(after > before)) errs.push('Satz abhaken hat nichts geändert');
}

/* Rezept anlegen und 400 g davon eintragen */
await step("ui.sheet=null;location.hash='#food';ui.foodTab='vorlagen';render()");
await click('[data-act=fd-tplnew]');
await step("const d=ui.sheet.draft;d.name='Test-Chili';d.portions='5';d.cw='3000';d.items.push(tplItem({kcal:250,p:26,c:0,f:16},'Hack',1000),tplItem({kcal:350,p:7,c:78,f:1},'Reis',500))");
await click('[data-act=fd-tplsave]');
await step("document.querySelector('[data-act=mtpl-use][data-id=\"'+state.mealTpls.find(t=>t.name==='Test-Chili').id+'\"]').click()");
await p.fill('[data-ug]', '400').catch(e => errs.push('Gramm-Feld fehlt'));
await click('[data-act=fd-ulog]');
const rm = await step("JSON.stringify(state.meals[state.meals.length-1])");
if (!rm || !rm.includes('Test-Chili (400 g)') || !rm.includes('"kcal":567')) errs.push('Rezept falsch eingetragen: ' + rm);

/* Feedback-Fenster */
await step("ui.sheet={type:'feedback',draft:{}};renderSheets()");
if (!(await step("!!document.querySelector('[data-act=fbk-send]')"))) errs.push('Feedback-Fenster fehlt');
await step("ui.sheet=null;renderSheets()");

/* Speicher: nach Neuladen sind Änderungen noch da (localStorage + IndexedDB) */
await step("state.settings.name='Testlauf';save()", 900);
await p.reload();
await p.waitForFunction(() => typeof state !== 'undefined' && state, null, { timeout: 15000 });
await p.waitForTimeout(600);
const nm = await step("state.settings.name");
if (nm !== 'Testlauf') errs.push('Nach dem Neuladen fehlt die Änderung (Name: ' + nm + ')');
const idb = await step("sdbGet('state').then(t=>!!t&&t.includes('Testlauf'))");
if (!idb) errs.push('Kopie in IndexedDB fehlt');

await b.close();
if (errs.length) { console.error('Fehler:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('Rundgang ohne Fehler ✔');
