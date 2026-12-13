// Builds the client portal: encrypts each draft in drafts/<id>/index.html with that client's
// passcode, and copies the draft's other files (images, scripts) next to it.
//
//   npm run portal
//
// Passcodes live in portal.codes.json (not committed). Client names live in drafts/clients.json.
// Output goes to public/portal/ and IS committed, so the site can be deployed without the codes.
//
// What's protected: the draft pages themselves (encrypted, AES-GCM with a key from the passcode).
// What isn't: images and helper scripts, which are copied as normal files under a random-looking
// folder name. Client names aren't listed anywhere; the portal only stores hashes of them.

import { webcrypto as crypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DRAFTS = path.join(ROOT, 'drafts');
const OUT = path.join(ROOT, 'public', 'portal');
const ITER = 250000;

const clients = JSON.parse(fs.readFileSync(path.join(DRAFTS, 'clients.json'), 'utf8'));
const codesFile = path.join(ROOT, 'portal.codes.json');
if (!fs.existsSync(codesFile)) { console.error('portal.codes.json is missing. Copy portal.codes.example.json and fill in the codes.'); process.exit(1); }
const codes = JSON.parse(fs.readFileSync(codesFile, 'utf8'));

// must match src/scripts/portal.ts
const normName = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const normCode = s => s.toLowerCase().replace(/\s+/g, '');
const hex = buf => Buffer.from(buf).toString('hex');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

const enc = new TextEncoder();
async function encrypt(text, code) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  return Buffer.concat([Buffer.from(salt), Buffer.from(iv), Buffer.from(ct)]);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const index = {};
for (const c of clients) {
  const code = codes[c.id];
  if (!code) { console.error(`no passcode for ${c.id} in portal.codes.json`); process.exit(1); }
  const dir = path.join(DRAFTS, c.id);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const fid = (await sha('lw-portal-dir:' + c.id)).slice(0, 16);
  fs.writeFileSync(path.join(OUT, fid + '.bin'), await encrypt(JSON.stringify({ name: c.name, html }), code));
  for (const f of fs.readdirSync(dir)) if (f !== 'index.html') fs.cpSync(path.join(dir, f), path.join(OUT, fid, f), { recursive: true });
  for (const a of new Set([c.name, ...c.aliases])) index[await sha('lw-portal:' + normName(a))] = fid;
  console.log(`${c.name}: ok`);
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ iter: ITER, clients: index }));
