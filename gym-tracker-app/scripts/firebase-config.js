// Schreibt www/firebase-config.js aus google-services.json (Android-App in Firebase).
// Aufruf im Ordner gym-tracker-app:  node scripts/firebase-config.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'google-services.json');
if (!fs.existsSync(src)) { console.log('google-services.json fehlt, nichts zu tun'); process.exit(0); }
const g = JSON.parse(fs.readFileSync(src, 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'capacitor.config.json'), 'utf8')).appId;
const client = (g.client || []).find(c => c.client_info && c.client_info.android_client_info && c.client_info.android_client_info.package_name === pkg) || (g.client || [])[0];
const cfg = { projectId: g.project_info.project_id, apiKey: client.api_key[0].current_key, appId: client.client_info.mobilesdk_app_id };
fs.writeFileSync(path.join(root, 'www/firebase-config.js'),
  '/* Firebase-Projekt der App. Der apiKey ist kein Geheimnis, geschützt wird über firestore.rules.\n   Wird von scripts/firebase-config.js aus google-services.json erzeugt. */\nwindow.GT_FIREBASE=' + JSON.stringify(cfg) + ';\n');
console.log('www/firebase-config.js für ' + cfg.projectId + ' geschrieben');
