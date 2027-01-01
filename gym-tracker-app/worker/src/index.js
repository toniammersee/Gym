/* Upcurve KI-Worker
   POST /ai  {task:'food'|'label'|'chat', ...}  mit  Authorization: Bearer <Firebase-ID-Token>
   GET  /health
   - Nur angemeldete Nutzer des Firebase-Projekts (Token wird mit Googles öffentlichen Schlüsseln geprüft)
   - Tageslimit pro Nutzer über ein Durable Object (Limiter)
   - Der Gemini-Schlüssel und alle Anweisungen an die KI bleiben hier, nie in der App */

const ORIGINS = [/^https:\/\/toniammersee\.github\.io$/, /^https?:\/\/localhost(:\d+)?$/, /^capacitor:\/\/localhost$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_IMG = 1_500_000; // Base64-Zeichen (~1,1 MB Bild)

function cors(req) {
  const o = req.headers.get('Origin') || '';
  const h = { 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  if (ORIGINS.some(r => r.test(o))) h['Access-Control-Allow-Origin'] = o;
  return h;
}
const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req) } });

/* ---------- Firebase-ID-Token prüfen ---------- */
let keyCache = { at: 0, keys: {} };
async function googleKeys(env) {
  if (Date.now() - keyCache.at < 3600_000 && Object.keys(keyCache.keys).length) return keyCache.keys;
  const r = await fetch(env.JWKS_URL || JWKS);
  if (!r.ok) throw new Error('jwks');
  const j = await r.json(), keys = {};
  for (const k of j.keys || []) keys[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  keyCache = { at: Date.now(), keys };
  return keys;
}
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
export async function verifyToken(tok, env, now = Date.now() / 1000) {
  const p = String(tok || '').split('.');
  if (p.length !== 3) return null;
  let h, c;
  try { h = JSON.parse(new TextDecoder().decode(b64u(p[0]))); c = JSON.parse(new TextDecoder().decode(b64u(p[1]))); } catch { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  const key = (await googleKeys(env))[h.kid];
  if (!key) return null;
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  if (!ok) return null;
  const pid = env.PROJECT_ID;
  if (c.aud !== pid || c.iss !== 'https://securetoken.google.com/' + pid) return null;
  if (!(c.exp > now) || !(c.iat <= now + 300) || !(c.auth_time <= now + 300)) return null;
  if (typeof c.sub !== 'string' || !c.sub || c.sub.length > 128) return null;
  return c.sub;
}

/* ---------- Tageslimit ---------- */
export class Limiter {
  constructor(state) { this.st = state.storage; }
  async fetch(req) {
    const { day, limit } = await req.json();
    const cur = (await this.st.get('d')) === day ? (await this.st.get('n')) || 0 : 0;
    if (cur >= limit) return Response.json({ ok: false, left: 0 });
    await this.st.put({ d: day, n: cur + 1 });
    return Response.json({ ok: true, left: limit - cur - 1 });
  }
}
async function take(env, uid) {
  const limit = Math.max(1, parseInt(env.DAILY_LIMIT, 10) || 40);
  const stub = env.LIMITER.get(env.LIMITER.idFromName(uid));
  const r = await stub.fetch('https://limiter/', { method: 'POST', body: JSON.stringify({ day: new Date().toISOString().slice(0, 10), limit }) });
  return Object.assign(await r.json(), { limit });
}

/* ---------- Aufgaben ---------- */
const langLine = l => (l === 'en' ? 'Answer in English. ' : 'Antworte auf Deutsch. ');
const num = { type: 'number' };
const TASKS = {
  food: {
    img: true,
    prompt: b => langLine(b.lang) + 'Du bist Ernährungsberater. Erkenne auf dem Foto alle Bestandteile der Mahlzeit (z. B. Reis, Hähnchen, Soße, Getränk). Schätze für jeden Bestandteil realistisch die sichtbare Menge in Gramm und die Nährwerte je 100 g (kcal, Eiweiß, Kohlenhydrate, Fett). Verwende kurze, alltägliche Namen. Ist eine Verpackung mit Nährwerttabelle zu sehen, nimm deren Werte. Ist kein Essen zu sehen, setze food auf false und gib eine leere Liste zurück.',
    schema: { type: 'object', properties: { items: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, grams: num, kcal100: num, protein100: num, carbs100: num, fat100: num }, required: ['name', 'grams', 'kcal100', 'protein100', 'carbs100', 'fat100'] } }, food: { type: 'boolean' } }, required: ['items', 'food'] },
  },
  label: {
    img: true,
    prompt: b => langLine(b.lang) + 'Auf dem Foto ist eine Verpackung oder Nährwerttabelle. Lies die Werte je 100 g (bzw. 100 ml) ab: kcal, Eiweiß, Kohlenhydrate, Fett. Steht nur kJ da, rechne in kcal um (geteilt durch 4,184). Gib den Produktnamen kurz an, falls lesbar, und die Portionsgröße in Gramm, falls angegeben (sonst 0). Ist keine Nährwerttabelle lesbar, setze ok auf false.',
    schema: { type: 'object', properties: { ok: { type: 'boolean' }, name: { type: 'string' }, kcal100: num, protein100: num, carbs100: num, fat100: num, portionG: num }, required: ['ok', 'name', 'kcal100', 'protein100', 'carbs100', 'fat100', 'portionG'] },
  },
  estimate: {
    text: true,
    prompt: b => langLine(b.lang) + 'Schätze die Nährwerte für dieses Essen oder Getränk: „' + b.q + '“. Das kann ein Gericht, ein Fast-Food-Produkt (z. B. von McDonald’s, Burger King, KFC, Subway), ein Markenprodukt oder ein Lebensmittel sein. ' +
      'Gib 1 bis 3 passende Varianten zurück (die wahrscheinlichste zuerst), jeweils mit kurzem Namen, Werten je 100 g (kcal, Eiweiß, Kohlenhydrate, Fett), einer typischen Portion in Gramm und deren Bezeichnung (z. B. „1 Stück“, „1 Portion“, „1 Becher“). ' +
      'Nutze bekannte offizielle Angaben, wenn du sie kennst, sonst realistische Durchschnittswerte. Ist es kein Essen oder Getränk, gib eine leere Liste zurück.',
    schema: { type: 'object', properties: { items: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, kcal100: num, protein100: num, carbs100: num, fat100: num, portionG: num, portion: { type: 'string' } }, required: ['name', 'kcal100', 'protein100', 'carbs100', 'fat100', 'portionG', 'portion'] } } }, required: ['items'] },
  },
  describe: {
    text: true, max: 500, items: 10,
    prompt: b => langLine(b.lang) + 'Du bist Ernährungsberater. Der Nutzer beschreibt, was er gegessen oder getrunken hat: „' + b.q + '“. ' +
      'Zerlege das in einzelne Lebensmittel oder Gerichte (höchstens 10). Nutze Mengen aus dem Text (z. B. „2 Eier“, „großer Cappuccino“, „300 g Reis“); fehlt eine Menge, nimm eine typische Portion und setze guess auf true. ' +
      'Gib je Bestandteil einen kurzen, alltäglichen Namen, die Menge in Gramm (Getränke in ml wie Gramm), eine kurze Mengenangabe in Worten (z. B. „2 Eier“, „1 Scheibe“, „groß, 350 ml“) und die Nährwerte je 100 g (kcal, Eiweiß, Kohlenhydrate, Fett). ' +
      'Nutze bekannte offizielle Angaben für Marken und Fast Food, sonst realistische Durchschnittswerte. Ist es kein Essen oder Getränk, gib eine leere Liste zurück.',
    schema: { type: 'object', properties: { items: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, grams: num, amount: { type: 'string' }, guess: { type: 'boolean' }, kcal100: num, protein100: num, carbs100: num, fat100: num }, required: ['name', 'grams', 'amount', 'kcal100', 'protein100', 'carbs100', 'fat100'] } } }, required: ['items'] },
  },
  chat: {
    system: b => langLine(b.lang) + 'Du bist ' + String(b.ham || 'Hamsti').slice(0, 20) + ', der Trainings-Hamster in der Fitness-App Upcurve, und ein ehrlicher, direkter Coach für Krafttraining, Ernährung und Erholung. ' +
      'Antworte kurz und praktisch (meist 2 bis 6 Sätze oder eine kurze Liste), mit konkreten Zahlen aus den Daten, wenn sie passen. Sei ehrlich, auch wenn etwas nicht gut läuft, aber freundlich. ' +
      'Erfinde keine Daten: Wenn etwas in den Daten fehlt, sag das. Bei Schmerzen, Verletzungen oder Krankheit rate zu einer Ärztin oder einem Arzt bzw. Physiotherapie und gib keine Diagnosen. ' +
      'Kein Markdown außer einfachen Aufzählungen mit „- “.\n\nDaten des Nutzers (aus der App):\n' + String(b.ctx || '').slice(0, 14000),
  },
};

/* Schnelles Modell zuerst; bei Überlast (429/503), Fehler oder Zeitüberschreitung das nächste aus MODEL_FALLBACK */
function models(env) { return [env.MODEL, ...String(env.MODEL_FALLBACK || '').split(',')].map(m => m.trim()).filter((m, i, a) => m && a.indexOf(m) === i); }
async function gemini(env, body) {
  const L = models(env), t0 = Date.now();let last;
  for (let k = 0; k < L.length; k++) {
    const left = 45000 - (Date.now() - t0);if (left < 3000) break;
    let r, j;
    try {
      r = await fetch(GEMINI + encodeURIComponent(L[k]) + ':generateContent', { method: 'POST', signal: AbortSignal.timeout(Math.min(k ? 15000 : 20000, left)), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: JSON.stringify(body) });
      j = await r.json().catch(() => ({}));
    } catch (e) { last = Object.assign(new Error('timeout ' + L[k]), { status: 504 }); continue; }
    if (!r.ok) {
      last = Object.assign(new Error(String(j?.error?.message || r.status).slice(0, 200)), { status: r.status });
      if ([404, 429, 500, 502, 503, 504].includes(r.status)) continue;
      throw last;
    }
    const c = (j.candidates || [])[0];
    const text = ((c && c.content && c.content.parts) || []).map(p => p.text || '').join('');
    if (text) return text;
    last = Object.assign(new Error(c?.finishReason || 'leer'), { status: 502 });
    if (c?.finishReason === 'SAFETY') throw last;
  }
  throw last || Object.assign(new Error('kein Modell'), { status: 503 });
}

async function runTask(b, env) {
  const T = TASKS[b.task];
  if (T.img) {
    if (typeof b.img !== 'string' || !b.img || b.img.length > MAX_IMG || !/^[A-Za-z0-9+/=]+$/.test(b.img)) return { bad: 'img' };
    const text = await gemini(env, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: b.img } }, { text: T.prompt(b) }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: T.schema } });
    return { data: JSON.parse(text) };
  }
  if (T.text) {
    const q = String(b.q || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, T.max || 120);
    if (q.length < 2) return { bad: 'q' };
    const text = await gemini(env, { contents: [{ role: 'user', parts: [{ text: T.prompt(Object.assign({}, b, { q })) }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: T.schema } });
    const d = JSON.parse(text);
    d.items = (Array.isArray(d.items) ? d.items : []).slice(0, T.items || 3);
    return { data: d };
  }
  const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-12).filter(m => m && (m.r === 'u' || m.r === 'a') && typeof m.t === 'string' && m.t.trim());
  if (!msgs.length || msgs[msgs.length - 1].r !== 'u') return { bad: 'messages' };
  const contents = msgs.map(m => ({ role: m.r === 'u' ? 'user' : 'model', parts: [{ text: m.t.slice(0, 2000) }] }));
  const text = await gemini(env, { systemInstruction: { parts: [{ text: T.system(b) }] }, contents });
  return { data: { text: text.trim().slice(0, 4000) } };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    if (url.pathname === '/health') return json(req, { ok: true, model: env.MODEL, models: models(env), key: !!env.GEMINI_API_KEY });
    if (url.pathname !== '/ai' || req.method !== 'POST') return json(req, { error: 'not_found' }, 404);
    const auth = req.headers.get('Authorization') || '';
    let uid = null;
    try { uid = await verifyToken(auth.replace(/^Bearer\s+/i, ''), env); } catch { return json(req, { error: 'auth_unavailable' }, 503); }
    if (!uid) return json(req, { error: 'auth' }, 401);
    if ((+req.headers.get('Content-Length') || 0) > MAX_IMG + 20000) return json(req, { error: 'too_big' }, 413);
    let b;
    try { b = JSON.parse(await req.text()); } catch { return json(req, { error: 'bad_json' }, 400); }
    if (!b || !TASKS[b.task]) return json(req, { error: 'bad_task' }, 400);
    if (!env.GEMINI_API_KEY) return json(req, { error: 'no_key' }, 503);
    const L = await take(env, uid);
    if (!L.ok) return json(req, { error: 'limit', limit: L.limit, left: 0 }, 429);
    try {
      const out = await runTask(b, env);
      if (out.bad) return json(req, { error: 'bad_' + out.bad }, 400);
      return json(req, { ...out, left: L.left, limit: L.limit });
    } catch (e) {
      const busy = [429, 503, 504].includes(e.status), s = busy ? 503 : 502;
      return json(req, { error: busy ? 'busy' : 'upstream', msg: String(e.message || e).slice(0, 200), left: L.left }, s);
    }
  },
};
