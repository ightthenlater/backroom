/* Client portal: a client types their name and passcode and sees their current draft.
   Drafts are encrypted by scripts/portal.mjs; this decrypts one in the browser.
   The name and code rules below must match scripts/portal.mjs. */
import { $, open, wins } from './os';

const normName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const normCode = (s: string) => s.toLowerCase().replace(/\s+/g, '');
const enc = new TextEncoder();
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function unlock(name: string, code: string) {
  const idx = await fetch('/portal/index.json').then(r => { if (!r.ok) throw new Error('offline'); return r.json(); });
  const fid: string | undefined = idx.clients[await sha('lw-portal:' + normName(name))];
  if (!fid) return null;
  const buf = new Uint8Array(await fetch(`/portal/${fid}.bin`).then(r => r.arrayBuffer()));
  const salt = buf.slice(0, 16), iv = buf.slice(16, 28), ct = buf.slice(28);
  const base = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: idx.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return { fid, ...(JSON.parse(new TextDecoder().decode(plain)) as { name: string; html: string }) };
  } catch { return null; }
}

let url = '';
function show(d: { fid: string; name: string; html: string }) {
  const base = `<base href="${location.origin}/portal/${d.fid}/">`;
  const html = /<head[^>]*>/i.test(d.html) ? d.html.replace(/<head[^>]*>/i, m => m + base) : base + d.html;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const w = wins.draft;
  w.querySelector('h2')!.textContent = d.name;
  w.querySelector<HTMLAnchorElement>('.pop-out')!.href = url;
  w.querySelector('iframe')?.remove();
  w.classList.remove('ready');
  const f = document.createElement('iframe');
  f.title = d.name + ' draft';
  f.addEventListener('load', () => w.classList.add('ready'));
  f.src = url;
  w.querySelector('.body')!.appendChild(f);
  open('draft');
}

const form = $<HTMLFormElement>('#portalf');
if (form) {
  const name = $<HTMLInputElement>('#p-name')!, code = $<HTMLInputElement>('#p-code')!, msg = $('#p-msg')!, go = $<HTMLButtonElement>('#p-go')!;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    go.disabled = true; msg.textContent = 'Checking…';
    try {
      const d = await unlock(name.value, code.value);
      if (!d) { msg.textContent = 'That name and passcode don\'t match.'; return; }
      msg.textContent = ''; code.value = '';
      show(d);
    } catch {
      msg.textContent = 'Couldn\'t reach the drafts. Try again in a minute.';
    } finally { go.disabled = false; }
  });
}
