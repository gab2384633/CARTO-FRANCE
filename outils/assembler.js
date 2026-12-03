#!/usr/bin/env node
// Assemble la carte complète : code (carte.html) + données de la veille (radicaux.json).
// Usage : node outils/assembler.js carte.html radicaux.json sortie.html
'use strict';
const fs = require('fs'), path = require('path');
const [carte, donnees, out] = process.argv.slice(2);
if (!carte || !donnees || !out) { console.error('Usage : node outils/assembler.js carte.html radicaux.json sortie.html'); process.exit(1); }
const h = fs.readFileSync(carte, 'utf8');
const d = JSON.parse(fs.readFileSync(donnees, 'utf8'));
if (!Array.isArray(d.groupes) || !Array.isArray(d.evenements)) { console.error('radicaux.json invalide'); process.exit(2); }
const i = h.indexOf('\nconst RAD_BASE = '), j = i < 0 ? -1 : h.indexOf('\n', i + 1);
if (i < 0 || j < 0) { console.error('emplacement RAD_BASE introuvable dans carte.html'); process.exit(2); }
const js = JSON.stringify({ maj: d.maj, groupes: d.groupes, evenements: d.evenements }).replace(/<\//g, '<\\/');
let page = h.slice(0, i + 1) + 'const RAD_BASE = ' + js + ';' + h.slice(j);
// bulletin journalier (veille/bulletin.json, à côté des données), s'il existe
const fb = path.join(path.dirname(path.resolve(donnees)), 'veille', 'bulletin.json');
const k = page.indexOf('\nconst BULLETIN_BASE = null;');
if (k >= 0 && fs.existsSync(fb)) {
  const b = JSON.stringify(JSON.parse(fs.readFileSync(fb, 'utf8'))).replace(/<\//g, '<\\/');
  page = page.slice(0, k + 1) + 'const BULLETIN_BASE = ' + b + ';' + page.slice(k + '\nconst BULLETIN_BASE = null;'.length);
}
fs.writeFileSync(out, page);
console.log('OK', out, d.maj, d.groupes.length + ' groupes', d.evenements.length + ' événements');
