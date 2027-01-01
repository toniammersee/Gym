/* Web-Push ohne Bibliothek (nur WebCrypto):
   - VAPID (RFC 8292): JWT mit ES256, Schlüsselpaar wird einmal erzeugt und im Durable Object gespeichert
   - Verschlüsselung aes128gcm (RFC 8291/8188): ECDH mit dem Schlüssel des Abos, HKDF, AES-GCM */
const te = new TextEncoder();
export const b64uEnc = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const b64uDec = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of xs) { o.set(x, i); i += x.length; } return o; };

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}

/* Neues VAPID-Schlüsselpaar: {pub: base64url (65 Byte, unkomprimiert), jwk: privater Schlüssel} */
export async function vapidNew() {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { pub: b64uEnc(await crypto.subtle.exportKey('raw', kp.publicKey)), jwk: await crypto.subtle.exportKey('jwk', kp.privateKey) };
}

export async function vapidAuth(endpoint, vapid, sub, now = Date.now()) {
  const key = await crypto.subtle.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64uEnc(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const c = b64uEnc(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(h + '.' + c));
  return 'vapid t=' + h + '.' + c + '.' + b64uEnc(sig) + ', k=' + vapid.pub;
}

/* Nachricht für ein Abo verschlüsseln (ein Datensatz, rs 4096) */
export async function encrypt(text, p256dh, auth) {
  const ua = b64uDec(p256dh), au = b64uDec(auth);
  if (ua.length !== 65 || au.length < 16) throw new Error('bad_keys');
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(au, shared, cat(te.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, k, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), asPub, ct);
}

/* Erlaubte Push-Dienste (kein Versand an beliebige Adressen) */
const HOSTS = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export function endpointOk(ep, testHost) {
  let u; try { u = new URL(ep); } catch { return false; }
  if (testHost && u.host === testHost) return true;
  return u.protocol === 'https:' && HOSTS.some(r => r.test(u.hostname)) && ep.length < 1000;
}

/* Senden: liefert den HTTP-Status (0 = Netzfehler) */
export async function send(sub, payload, vapid, subject, opt = {}) {
  const body = await encrypt(JSON.stringify(payload), sub.p256, sub.auth);
  try {
    const r = await fetch(sub.ep, {
      method: 'POST', body,
      headers: { Authorization: await vapidAuth(sub.ep, vapid, subject), TTL: String(opt.ttl || 86400), Urgency: opt.urgency || 'normal', 'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm', ...(opt.topic ? { Topic: opt.topic } : {}) },
    });
    return r.status;
  } catch { return 0; }
}
