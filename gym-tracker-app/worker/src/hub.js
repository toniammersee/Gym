/* Hub: ein Durable Object (SQLite) für
   - Fehlermeldungen aus der App (gruppiert nach Signatur) und Feedback
   - Web-Push: VAPID-Schlüssel, Abos pro Nutzer und eine Warteschlange geplanter Nachrichten (Alarm zum frühesten Zeitpunkt)
   Der Worker prüft Anmeldung und Admin-Recht; hier kommen nur schon geprüfte Anfragen an. */
import { vapidNew, send, endpointOk } from './push.js';

const DAY = () => new Date().toISOString().slice(0, 10);
const cut = (s, n) => String(s == null ? '' : s).slice(0, n);
const SUBJECT = 'https://toniammersee.github.io/Gym/';

export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rep(sig TEXT PRIMARY KEY, m TEXT, s TEXT, v TEXT, p TEXT, route TEXT, first INTEGER, last INTEGER, n INTEGER, devs TEXT, done INTEGER DEFAULT 0, issue INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS fb(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, text TEXT, img TEXT, v TEXT, p TEXT, name TEXT, done INTEGER DEFAULT 0)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sub(uid TEXT PRIMARY KEY, ep TEXT, p256 TEXT, auth TEXT, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS q(uid TEXT, id TEXT, at INTEGER, pl TEXT, PRIMARY KEY(uid, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rl(k TEXT PRIMARY KEY, day TEXT, n INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)`);
  }
  one(q, ...a) { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  kvGet(k) { const r = this.one('SELECT v FROM kv WHERE k=?', k); return r ? r.v : null; }
  kvSet(k, v) { this.sql.exec('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v); }
  /* Zähler pro Tag; true, solange das Limit nicht erreicht ist */
  rate(k, max) {
    const d = DAY(), r = this.one('SELECT day,n FROM rl WHERE k=?', k), n = r && r.day === d ? r.n : 0;
    if (n >= max) return false;
    this.sql.exec('INSERT INTO rl(k,day,n) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET day=excluded.day,n=excluded.n', k, d, n + 1);
    if (Math.random() < 0.02) this.sql.exec('DELETE FROM rl WHERE day<>?', d);
    return true;
  }

  async fetch(req) {
    const url = new URL(req.url), b = req.method === 'POST' ? await req.json() : {};
    const out = await this.route(url.pathname, b);
    return Response.json(out.body || {}, { status: out.status || 200 });
  }
  async route(p, b) {
    switch (p) {
      case '/report': return this.report(b);
      case '/feedback': return this.feedback(b);
      case '/admin/list': return { body: this.list() };
      case '/admin/done': {
        if (b.kind === 'err') this.sql.exec('UPDATE rep SET done=? WHERE sig=?', b.undo ? 0 : 1, cut(b.id, 64));
        else if (b.kind === 'fb') this.sql.exec(b.del ? 'DELETE FROM fb WHERE id=?' : 'UPDATE fb SET done=1 WHERE id=?', +b.id || 0);
        return { body: { ok: true } };
      }
      case '/push/key': return { body: { key: (await this.vapid()).pub } };
      case '/push/sub': return this.pushSub(b);
      case '/push/sched': return this.pushSched(b);
      case '/push/off':
        this.sql.exec('DELETE FROM sub WHERE uid=?', b.uid); this.sql.exec('DELETE FROM q WHERE uid=?', b.uid);
        return { body: { ok: true } };
      case '/push/test': return this.pushTest(b);
      case '/stats': return { body: { subs: this.one('SELECT COUNT(*) AS n FROM sub').n, queued: this.one('SELECT COUNT(*) AS n FROM q').n, errors: this.one('SELECT COUNT(*) AS n FROM rep WHERE done=0').n, feedback: this.one('SELECT COUNT(*) AS n FROM fb WHERE done=0').n } };
    }
    return { status: 404, body: { error: 'not_found' } };
  }

  /* ---------- Fehlermeldungen ---------- */
  async report(b) {
    if (!this.rate('r:' + b.dev, 30) || !this.rate('ip:' + b.ip, 60) || !this.rate('all', 3000)) return { status: 429, body: { error: 'limit' } };
    const sig = cut(b.sig, 64), now = Date.now(), r = this.one('SELECT n,devs,done,issue FROM rep WHERE sig=?', sig);
    if (r) {
      let devs = []; try { devs = JSON.parse(r.devs || '[]'); } catch {}
      if (!devs.includes(b.dev) && devs.length < 200) devs.push(b.dev);
      /* Kommt ein erledigter Fehler in einer neueren Version wieder, ist er wieder offen */
      this.sql.exec('UPDATE rep SET n=n+1,last=?,devs=?,v=?,p=?,route=?,done=CASE WHEN done=1 AND v<>? THEN 0 ELSE done END WHERE sig=?', now, JSON.stringify(devs), cut(b.v, 20), cut(b.p, 20), cut(b.route, 40), cut(b.v, 20), sig);
      if (!r.issue && b.ours && (b.auth || devs.length >= 3)) await this.issue(sig);
      return { body: { ok: true } };
    }
    if (this.one('SELECT COUNT(*) AS n FROM rep').n >= 400) this.sql.exec('DELETE FROM rep WHERE sig IN (SELECT sig FROM rep ORDER BY done DESC, last ASC LIMIT 20)');
    this.sql.exec('INSERT INTO rep(sig,m,s,v,p,route,first,last,n,devs) VALUES(?,?,?,?,?,?,?,?,1,?)', sig, cut(b.m, 400), cut(b.s, 2000), cut(b.v, 20), cut(b.p, 20), cut(b.route, 40), now, now, JSON.stringify([b.dev]));
    /* Issue nur für Fehler aus unseren Dateien und von angemeldeten Nutzern (sonst erst ab 3 Geräten): schützt das öffentliche Repo vor Spam */
    if (b.ours && b.auth) await this.issue(sig);
    return { body: { ok: true } };
  }
  /* Neuer Fehler → GitHub-Issue (nur mit Token, höchstens 5 am Tag). Nur technische Angaben, kein Feedback-Text. */
  async issue(sig) {
    const tok = this.env.GH_ISSUES_TOKEN, repo = this.env.GH_REPO;
    if (!tok || !repo || !this.rate('issues', 5)) return;
    const r = this.one('SELECT * FROM rep WHERE sig=?', sig); if (!r || r.issue) return;
    const clean = t => String(t || '').replace(/`/g, "'").replace(/@/g, '＠');
    r.m = clean(r.m); r.s = clean(r.s);
    const body = '**Automatische Fehlermeldung aus der App**\n\n' +
      '- Version: ' + r.v + '\n- Gerät: ' + r.p + '\n- Ansicht: ' + (r.route || '–') + '\n- Signatur: `' + sig + '`\n\n' +
      '```\n' + r.m + '\n\n' + r.s + '\n```\n\nWeitere Meldungen zählen in der App unter Einstellungen → Meldungen mit.\n\n---\n_Gesendet vom Upcurve-Worker_';
    try {
      const res = await fetch('https://api.github.com/repos/' + repo + '/issues', {
        method: 'POST', headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'User-Agent': 'upcurve-worker', 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Fehler: ' + cut(r.m.replace(/\s+/g, ' '), 90), body }),
      });
      if (res.ok) { const j = await res.json(); this.sql.exec('UPDATE rep SET issue=? WHERE sig=?', j.number || 0, sig); }
    } catch {}
  }
  feedback(b) {
    if (!this.rate('f:' + b.dev, 6) || !this.rate('fip:' + b.ip, 12)) return { status: 429, body: { error: 'limit' } };
    const text = cut(b.text, 3000).trim(); if (!text) return { status: 400, body: { error: 'empty' } };
    const img = typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.img) && b.img.length < 600000 ? b.img : '';
    if (this.one('SELECT COUNT(*) AS n FROM fb').n >= 500) this.sql.exec('DELETE FROM fb WHERE id IN (SELECT id FROM fb ORDER BY done DESC, at ASC LIMIT 20)');
    this.sql.exec('INSERT INTO fb(at,text,img,v,p,name) VALUES(?,?,?,?,?,?)', Date.now(), text, img, cut(b.v, 20), cut(b.p, 20), cut(b.name, 60));
    return { body: { ok: true } };
  }
  list() {
    const errs = this.all('SELECT sig,m,s,v,p,route,first,last,n,devs,done,issue FROM rep ORDER BY done ASC, last DESC LIMIT 150').map(r => { let d = 0; try { d = JSON.parse(r.devs || '[]').length; } catch {} return { ...r, devs: d }; });
    const fbs = this.all('SELECT id,at,text,img,v,p,name,done FROM fb ORDER BY done ASC, at DESC LIMIT 100');
    const subs = this.one('SELECT COUNT(*) AS n FROM sub').n;
    return { errors: errs, feedback: fbs, subs, repo: this.env.GH_REPO || '', issues: !!this.env.GH_ISSUES_TOKEN };
  }

  /* ---------- Web-Push ---------- */
  async vapid() {
    let v = this.kvGet('vapid');
    if (!v) { v = JSON.stringify(await vapidNew()); this.kvSet('vapid', v); }
    return JSON.parse(v);
  }
  pushSub(b) {
    const s = b.sub || {}, k = s.keys || {};
    if (!endpointOk(s.endpoint, this.env.PUSH_TEST_HOST) || typeof k.p256dh !== 'string' || typeof k.auth !== 'string' || k.p256dh.length > 200 || k.auth.length > 100) return { status: 400, body: { error: 'bad_sub' } };
    this.sql.exec('INSERT INTO sub(uid,ep,p256,auth,at) VALUES(?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ep=excluded.ep,p256=excluded.p256,auth=excluded.auth,at=excluded.at', b.uid, s.endpoint, k.p256dh, k.auth, Date.now());
    return { body: { ok: true } };
  }
  async pushSched(b) {
    if (!this.one('SELECT uid FROM sub WHERE uid=?', b.uid)) return { status: 409, body: { error: 'no_sub' } };
    const now = Date.now(), items = (Array.isArray(b.items) ? b.items : []).filter(x => x && x.id && +x.at > now - 60000 && +x.at < now + 9 * 864e5).slice(0, 80);
    this.sql.exec('DELETE FROM q WHERE uid=?', b.uid);
    for (const x of items) {
      const pl = JSON.stringify({ title: cut(x.title, 80), body: cut(x.body, 240), tag: cut(x.tag || x.id, 40), url: cut(x.url || '', 80), u: x.urgent ? 1 : 0 });
      this.sql.exec('INSERT OR REPLACE INTO q(uid,id,at,pl) VALUES(?,?,?,?)', b.uid, cut(x.id, 40), Math.round(+x.at), pl);
    }
    await this.arm();
    return { body: { ok: true, n: items.length } };
  }
  async pushTest(b) {
    const s = this.one('SELECT * FROM sub WHERE uid=?', b.uid); if (!s) return { status: 409, body: { error: 'no_sub' } };
    const st = await send(s, { title: cut(b.title || 'Upcurve', 80), body: cut(b.body || 'Benachrichtigungen funktionieren 💪', 240), tag: 'test' }, await this.vapid(), SUBJECT, { ttl: 600, urgency: 'high' });
    if (st === 404 || st === 410) this.sql.exec('DELETE FROM sub WHERE uid=?', b.uid);
    return { body: { ok: st >= 200 && st < 300, status: st } };
  }
  /* Alarm auf die früheste geplante Nachricht stellen */
  async arm() {
    const r = this.one('SELECT MIN(at) AS at FROM q');
    if (!r || r.at == null) { await this.ctx.storage.deleteAlarm(); return; }
    const cur = await this.ctx.storage.getAlarm(), at = Math.max(Date.now() + 500, r.at);
    if (cur == null || cur > at || cur < Date.now() - 60000) await this.ctx.storage.setAlarm(at);
  }
  async alarm() {
    const now = Date.now(), due = this.all('SELECT uid,id,at,pl FROM q WHERE at<=? ORDER BY at LIMIT 300', now + 3000);
    if (due.length) {
      const vapid = await this.vapid(), subs = {};
      await Promise.all(due.map(async d => {
        this.sql.exec('DELETE FROM q WHERE uid=? AND id=?', d.uid, d.id);
        if (now - d.at > 6 * 3600000) return; /* viel zu spät (z. B. nach Ausfall): nicht mehr senden */
        const s = subs[d.uid] !== undefined ? subs[d.uid] : (subs[d.uid] = this.one('SELECT * FROM sub WHERE uid=?', d.uid));
        if (!s) return;
        let pl; try { pl = JSON.parse(d.pl); } catch { return; }
        const st = await send(s, pl, vapid, SUBJECT, { ttl: pl.u ? 300 : 6 * 3600, urgency: pl.u ? 'high' : 'normal' });
        if (st === 404 || st === 410) { this.sql.exec('DELETE FROM sub WHERE uid=?', d.uid); this.sql.exec('DELETE FROM q WHERE uid=?', d.uid); subs[d.uid] = null; }
      }));
    }
    await this.arm();
  }
}
