#!/usr/bin/env node
// Publie une nouvelle version d'Adminia : construit l'application, la signe et prépare les fichiers de mise à jour.
// Usage : node outils/publier.mjs <version> "<notes de version>" <fichier-de-la-cle-secrete> [--build N]
// La clé secrète ne doit jamais être ajoutée à ce dépôt.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const [version, notes, cle] = args;
if (!version || !cle) {
  console.error('Usage : node outils/publier.mjs <version> "<notes>" <fichier-cle-secrete> [--build N]');
  process.exit(1);
}

const norm = s => s.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
const pub = fs.readFileSync(path.join(R, 'cle-publique.txt'), 'utf8').trim();
const texte = fs.readFileSync(cle, 'utf8');
const trouve = texte.match(/[A-Za-z0-9+/_-]{150,}={0,2}/);
if (!trouve) throw new Error('Clé secrète introuvable dans ' + cle);
const prv = crypto.createPrivateKey({ key: Buffer.from(norm(trouve[0]), 'base64'), format: 'der', type: 'pkcs8' });
const pubDeLaCle = crypto.createPublicKey(prv).export({ type: 'spki', format: 'der' }).toString('base64');
if (norm(pubDeLaCle) !== norm(pub)) throw new Error("Cette clé secrète ne correspond pas à la clé publique d'Adminia.");

let avant = {};
try { avant = JSON.parse(fs.readFileSync(path.join(R, 'maj/latest.json'), 'utf8')); } catch {}
const jour = new Date().toISOString().slice(0, 10);
let b = Number(jour.replace(/-/g, '') + '01');
if (avant.b >= b) b = avant.b + 1;
const iB = args.indexOf('--build');
if (iB >= 0) b = Number(args[iB + 1]);
if (avant.b && b <= avant.b) throw new Error('Le numéro de version doit dépasser ' + avant.b);

const src = fs.readFileSync(path.join(R, 'source/Adminia.src.html'), 'utf8');
const html = src.split('__PUBKEY__').join(pub).split('__BUILD__').join(String(b)).split('__VERSION__').join(version);
if (/__(PUBKEY|BUILD|VERSION)__/.test(html)) throw new Error('Un emplacement réservé n\'a pas été remplacé.');
const sig = crypto.sign('sha256', Buffer.from('ADMUPD1\n' + b + '\n' + html, 'utf8'), { key: prv, dsaEncoding: 'ieee-p1363' }).toString('base64url');

fs.mkdirSync(path.join(R, 'maj/versions'), { recursive: true });
fs.mkdirSync(path.join(R, 'dist'), { recursive: true });
fs.writeFileSync(path.join(R, 'index.html'), html);
fs.writeFileSync(path.join(R, 'dist/Adminia.html'), html);
fs.writeFileSync(path.join(R, 'maj/versions/Adminia-' + b + '.html'), html);
fs.writeFileSync(path.join(R, 'maj/latest.json'), JSON.stringify({ b, v: version, date: jour, notes: notes || '', file: 'versions/Adminia-' + b + '.html', sig }, null, 1) + '\n');
fs.writeFileSync(path.join(R, 'sw.js'), fs.readFileSync(path.join(R, 'source/sw.src.js'), 'utf8').split('__BUILD__').join(String(b)));
console.log('Adminia ' + version + ' (n° ' + b + ') prête : index.html, dist/Adminia.html, maj/latest.json, sw.js');
console.log('Ensuite : git add -A && git commit && git push, puis gh release create v' + version + ' dist/Adminia.html');
