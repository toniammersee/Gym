// Prüft, dass alle Versionsangaben zusammenpassen (package.json, APP_VER, sw.js, boot.js, ota.json)
// und dass ota.json nur vorhandene Dateien nennt. Aufruf: node scripts/check-version.js
const fs = require('fs'), path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const v = JSON.parse(R('package.json')).version;
const ota = JSON.parse(R('www/ota.json'));
const got = {
  'package.json': v,
  'APP_VER (js/home.js)': (R('www/js/home.js').match(/const APP_VER='([^']+)'/) || [])[1],
  'sw.js Cache': (R('www/sw.js').match(/gt-v([\d.]+)/) || [])[1],
  'BUNDLED (js/boot.js)': (R('www/js/boot.js').match(/var BUNDLED='([^']+)'/) || [])[1],
  'ota.json v': ota.v,
};
let bad = Object.entries(got).filter(([, x]) => x !== v);
const boot = JSON.parse(R('www/js/boot.js').match(/var FILES=(\[[^\]]+\])/)[1].replace(/'/g, '"'));
if (JSON.stringify(boot) !== JSON.stringify(ota.files)) bad.push(['ota.json files', 'weicht von FILES in boot.js ab']);
ota.files.forEach(f => { if (!fs.existsSync(path.join(__dirname, '..', 'www', f))) bad.push([f, 'fehlt']); });
if (bad.length) { bad.forEach(([k, x]) => console.error('::error::' + k + ': ' + x + ' (erwartet ' + v + ')')); process.exit(1); }
console.log('Version ' + v + ' passt überall, ota.json min ' + ota.min);
