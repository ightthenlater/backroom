/* NECRO.app — card art in "graphic realism".
   Product-render objects on neutral grounds, limited materials (shell, graphite, glass), one signal
   colour per card for colour identity, functional detail (vents, screws, panel lines), registration
   marks and halftone in place of words. No faces: people are helmets, animals are specimens.
   Signal colour by card colour: W ivory · U cyan · B violet · R signal red · G acid lime · multi pink · colourless steel.
   Seeded by name, so a card always draws the same. Replaces sprite(), portrait(), matCSS(). */
{
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (r, a) => a[(r() * a.length) | 0];
const url = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const f1 = n => Math.round(n * 10) / 10;

const SIGNAL = { W:'#F4F1E6', U:'#19B8FF', B:'#7A3CFF', R:'#FF3D1F', G:'#C2FE0C', M:'#FF3EA5', C:'#B8BBBF' };
const GROUND = { light:['#DEDCD5','#C9C7C0','#F2F1EC'], mid:['#9C9EA1','#7E8084','#B4B5B7'], dark:['#1C1D20','#121315','#2A2C30'] };
const SHELL = { white:{b:'#F2F1EC',s:'#C4C3BC',l:'#FFFFFF',k:'#0D0E10'}, graphite:{b:'#2E3034',s:'#17181A',l:'#5A5E64',k:'#0D0E10'} };
const GLASS = '#0D0E10';
let uid = 0; const id = p => p + (++uid);

/* ---------- drawing helpers (object space 0..100) ---------- */
// a box with a shadow plane on the right and bottom and a light edge on top
const box = (x, y, w, h, M, o = {}) => { const c = o.ch || 0, sh = o.sh ?? .24;
  const p = c ? `M${x+c} ${y}L${x+w-c} ${y}L${x+w} ${y+c}L${x+w} ${y+h-c}L${x+w-c} ${y+h}L${x+c} ${y+h}L${x} ${y+h-c}L${x} ${y+c}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
  return `<path d="${p}" fill="${M.b}"/><path d="M${x+w*(1-sh)} ${y+c}L${x+w} ${y+c}L${x+w} ${y+h-c}L${x+w-c} ${y+h}L${x+w*(1-sh)} ${y+h}Z" fill="${M.s}"/><path d="M${x+c} ${y+.6}L${x+w*(1-sh)} ${y+.6}" stroke="${M.l}" stroke-width="1.2"/>`; };
const vents = (x, y, n, w, gap, col, hgt = 1.6) => Array.from({length:n}, (_, i) => `<rect x="${x}" y="${f1(y + i*gap)}" width="${w}" height="${hgt}" fill="${col}"/>`).join('');
const screw = (x, y, M) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${M.s}"/><path d="M${x-1} ${y}h2" stroke="${M.l}" stroke-width=".5"/>`;
const glint = (x1, y1, x2, y2, w = 2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-opacity=".55" stroke-width="${w}" stroke-linecap="round"/>`;
const ring = (cx, cy, rr, col, w = 1, dash = '') => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

/* ---------- people: helmets, never faces ---------- */
function helmet(r, M, S, o = {}){
  const c = id('hc'), visor = o.visor || pick(r, ['wrap','slit','grille','plate']);
  const dome = 'M16 72C12 34 34 10 60 10C82 10 95 28 93 52L91 70L76 80L32 82Z';
  let s = `<defs><clipPath id="${c}"><path d="${dome}"/></clipPath></defs><path d="${dome}" fill="${M.b}"/>`
    + `<g clip-path="url(#${c})"><path d="M0 60Q40 74 100 58L100 100L0 100Z" fill="${M.s}"/><path d="M20 26Q44 6 76 14" stroke="${M.l}" stroke-width="2.4" fill="none"/>`;
  if (o.stripe ?? r() < .55) s += `<path d="M44 0L56 0L46 100L34 100Z" fill="${S}"/>`;
  s += `</g>`;
  if (visor === 'wrap') s += `<path d="M50 32L95 32L93 54L56 58Q46 46 50 32Z" fill="${GLASS}"/>` + glint(60, 37, 86, 36) + `<path d="M56 58L93 54" stroke="${S}" stroke-width="1.6"/>`;
  if (visor === 'slit') s += `<path d="M52 38L95 38L94 46L54 48Z" fill="${GLASS}"/><path d="M60 42L88 41" stroke="${S}" stroke-width="2"/>`;
  if (visor === 'grille') s += `<path d="M52 30L94 30L93 58L54 58Z" fill="${GLASS}"/>` + Array.from({length:7}, (_, i) => `<rect x="${56 + i*5.4}" y="32" width="2.2" height="24" fill="${i === 3 ? S : '#3A3D43'}"/>`).join('');
  if (visor === 'plate') s += `<path d="M48 28L95 28L93 60L52 62Q44 46 48 28Z" fill="${S}"/><path d="M48 28L95 28L94 36L49 37Z" fill="#fff" fill-opacity=".35"/><path d="M58 50L90 48" stroke="${GLASS}" stroke-width="2.4"/>`;
  s += box(22, 42, 20, 26, M, {ch:4, sh:.3}) + vents(26, 47, 4, 10, 4.6, M.s, 1.6) + `<rect x="36" y="62" width="3" height="3" fill="${S}"/>`;
  s += box(32, 80, 42, 18, SHELL.graphite) + vents(38, 84, 4, 24, 3.4, '#0D0E10', 1.4);
  const top = o.top || pick(r, ['none','fins','antenna','crest','rebreather']);
  if (top === 'fins') s += `<path d="M58 10L66 -6L70 -6L66 12Z" fill="${S}"/><path d="M48 12L52 0L55 0L54 13Z" fill="${M.s}"/>`;
  if (top === 'antenna') s += `<rect x="40" y="-8" width="1.6" height="22" fill="${M.k}"/><circle cx="40.8" cy="-8" r="2.4" fill="${S}"/>`;
  if (top === 'crest') s += `<path d="M30 20Q56 -6 88 18L84 22Q56 4 34 24Z" fill="${S}"/>`;
  if (top === 'rebreather') s += box(70, 60, 22, 16, SHELL.graphite, {ch:3}) + vents(74, 64, 3, 14, 3.4, S, 1.2);
  if (o.crack) s += `<path d="M62 34L70 46L64 52L74 60" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M80 32L86 40" stroke="#fff" stroke-width="1"/>`;
  return s;
}
function mech(r, M, S){
  return box(22, 20, 56, 50, M, {ch:6}) + `<rect x="30" y="30" width="40" height="16" fill="${GLASS}"/><rect x="${pick(r,[34,44,54])}" y="36" width="14" height="4" fill="${S}"/>` + glint(34, 33, 46, 33, 1.4)
    + vents(32, 52, 4, 36, 3.6, M.s, 1.4) + screw(26, 24, M) + screw(74, 24, M) + screw(26, 66, M) + screw(74, 66, M)
    + box(10, 30, 10, 30, SHELL.graphite) + box(80, 30, 10, 30, SHELL.graphite) + box(34, 70, 32, 26, SHELL.graphite) + `<rect x="34" y="78" width="32" height="3" fill="${S}"/>`
    + `<rect x="49" y="6" width="2" height="14" fill="${M.k}"/><rect x="46" y="4" width="8" height="3" fill="${S}"/>`;
}
function squad(r, M, S){
  return [[14, .46, 30], [40, .52, 26], [68, .46, 30]].map(([x, k, y]) => `<g transform="translate(${x} ${y}) scale(${k})">${helmet(r, M, S, {top:'none', stripe:true, visor:'slit'})}</g>`).join('')
    + `<rect x="0" y="86" width="100" height="2" fill="${S}"/>` + vents(6, 90, 1, 88, 0, M.s, 1);
}

/* ---------- creatures: specimens, drones, gliders ---------- */
const SIL = {
  quad: '<path d="M18 58L30 46L62 44L74 34L86 36L84 46L76 50L74 64L70 80L64 80L64 66L40 66L36 80L30 80L30 66L20 66Z"/>',
  wing: '<path d="M50 60L12 30L30 58L8 64L40 66L46 80L54 80L60 66L92 64L70 58L88 30Z"/>',
  coil: '<path d="M30 78C14 70 16 50 34 50C52 50 50 70 66 68C84 66 82 40 64 34C52 30 56 18 70 18" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M68 12L80 16L70 24Z"/>',
  form: '<path d="M50 20C62 20 66 30 64 40L72 56L66 78L56 82L50 70L44 82L34 78L28 56L36 40C34 30 38 20 50 20Z"/>',
  tendril: '<path d="M50 24C66 24 74 38 70 52C78 60 84 74 76 82M50 56C52 70 46 80 40 84M36 50C28 60 20 66 18 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="40" r="16"/>'
};
function pod(r, M, S, kind){
  const c = id('pc'), g = id('pg'), sil = SIL[kind] || SIL[pick(r, Object.keys(SIL))];
  return `<defs><clipPath id="${c}"><rect x="24" y="14" width="52" height="68" rx="2"/></clipPath><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${S}" stop-opacity=".55"/><stop offset=".5" stop-color="${S}" stop-opacity=".22"/><stop offset="1" stop-color="${S}" stop-opacity=".5"/></linearGradient></defs>`
    + `<rect x="24" y="14" width="52" height="68" fill="${GLASS}"/><rect x="24" y="14" width="52" height="68" fill="url(#${g})"/>`
    + `<g clip-path="url(#${c})"><g transform="translate(28 18) scale(.44)" fill="${GLASS}" color="${GLASS}" opacity=".9">${sil}</g>`
    + Array.from({length:7}, () => `<circle cx="${f1(30 + r()*40)}" cy="${f1(20 + r()*58)}" r="${f1(.8 + r()*1.6)}" fill="#fff" fill-opacity=".5"/>`).join('')
    + `<path d="M24 26L76 26" stroke="${S}" stroke-width=".6"/><path d="M24 70L76 70" stroke="${S}" stroke-width=".6"/></g>`
    + glint(30, 20, 30, 76, 2.4) + glint(70, 22, 70, 40, 1)
    + box(18, 4, 64, 12, M, {ch:2}) + box(16, 80, 68, 16, SHELL.graphite, {ch:2}) + vents(22, 84, 3, 30, 3.4, '#0D0E10', 1.3)
    + `<rect x="60" y="85" width="16" height="3" fill="${S}"/>` + screw(22, 10, M) + screw(78, 10, M);
}
function drone(r, M, S){
  let s = ''; for (const [x, y] of [[20,22],[80,22],[20,78],[80,78]]) s += `<path d="M50 50L${x} ${y}" stroke="${SHELL.graphite.b}" stroke-width="7"/>`;
  for (const [x, y] of [[20,22],[80,22],[20,78],[80,78]]) s += `<circle cx="${x}" cy="${y}" r="15" fill="${M.s}" fill-opacity=".35"/>` + ring(x, y, 15, M.k, .8) + `<rect x="${x-14}" y="${y-1}" width="28" height="2" fill="${M.k}" transform="rotate(${(r()*180)|0} ${x} ${y})"/><circle cx="${x}" cy="${y}" r="3" fill="${M.k}"/>`;
  return s + box(36, 38, 28, 24, M, {ch:5}) + `<circle cx="50" cy="50" r="5" fill="${GLASS}"/><circle cx="50" cy="50" r="2" fill="${S}"/><rect x="40" y="58" width="20" height="2" fill="${S}"/>`;
}
function glider(r, M, S){
  return `<path d="M4 64L62 30L96 40L62 52Z" fill="${M.b}"/><path d="M4 64L62 52L96 40L70 62Z" fill="${M.s}"/><path d="M62 30L96 40" stroke="${M.l}" stroke-width="1.2"/>`
    + `<path d="M40 44L52 22L58 24L52 44Z" fill="${S}"/><path d="M66 42L82 40L80 44Z" fill="${GLASS}"/>` + glint(70, 41, 78, 40.5, 1)
    + `<path d="M8 66L-6 70" stroke="${S}" stroke-width="2" stroke-dasharray="3 2"/>` + vents(30, 54, 3, 16, 2.6, M.k, .9);
}
function core(r, M, S){
  const g = id('cg');
  return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${S}"/><stop offset="1" stop-color="${S}" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="50" cy="50" r="40" fill="url(#${g})"/>` + ring(50, 50, 30, M.k, 1) + ring(50, 50, 38, M.k, .6, '2 3') + ring(50, 50, 22, S, 2)
    + box(4, 36, 14, 28, SHELL.graphite, {ch:2}) + box(82, 36, 14, 28, SHELL.graphite, {ch:2}) + `<rect x="18" y="48" width="10" height="4" fill="${SHELL.graphite.s}"/><rect x="72" y="48" width="10" height="4" fill="${SHELL.graphite.s}"/>`;
}

/* ---------- hardware for spells and artifacts ---------- */
function round(r, M, S){
  return `<g transform="rotate(-30 50 50)">` + box(30, 40, 40, 20, M) + `<path d="M70 40L84 40Q96 50 84 60L70 60Z" fill="${S}"/><path d="M70 40L84 40" stroke="#fff" stroke-opacity=".6"/>`
    + `<rect x="24" y="38" width="6" height="24" fill="${SHELL.graphite.b}"/><rect x="36" y="44" width="2" height="12" fill="${M.s}"/></g>`
    + [0,1,2,3].map(i => `<path d="M${6 + i*4} ${70 + i*7}L${28 + i*4} ${58 + i*7}" stroke="${S}" stroke-width="${1.6 - i*.3}"/>`).join('');
}
function impact(r, M, S){
  let p = ''; const n = 14; for (let i = 0; i < n*2; i++){ const a = i*Math.PI/n + .2, rr = i % 2 ? 16 + r()*6 : 40 + r()*8; p += `${f1(50 + Math.cos(a)*rr)},${f1(50 + Math.sin(a)*rr)} `; }
  return `<polygon points="${p}" fill="${S}"/><circle cx="50" cy="50" r="13" fill="#fff"/>` + ring(50, 50, 20, M.k, .8) + ring(50, 50, 46, M.k, .5, '1 3');
}
function reticle(r, M, S){
  return `<g opacity=".9" transform="translate(28 26) scale(.44)">${helmet(r, M, S, {top:'none', stripe:false})}</g>` + ring(50, 50, 32, S, 3) + ring(50, 50, 20, S, 1)
    + [[50,4,50,24],[50,76,50,96],[4,50,24,50],[76,50,96,50]].map(([a,b,c,d]) => `<path d="M${a} ${b}L${c} ${d}" stroke="${S}" stroke-width="2.4"/>`).join('')
    + Array.from({length:24}, (_, i) => `<path d="M50 14L50 ${i % 6 ? 16 : 19}" stroke="${M.k}" stroke-width=".6" transform="rotate(${i*15} 50 50)"/>`).join('') + `<circle cx="50" cy="50" r="1.6" fill="${S}"/>`;
}
function blocked(r, M, S){
  return `<circle cx="50" cy="52" r="38" fill="${M.s}"/><circle cx="50" cy="50" r="38" fill="${M.b}"/><path d="M20 26Q50 4 80 26" stroke="${M.l}" stroke-width="2" fill="none"/>`
    + `<circle cx="50" cy="50" r="24" fill="${GLASS}"/><rect x="22" y="45" width="56" height="10" fill="${S}" transform="rotate(-45 50 50)"/>` + ring(50, 50, 30, M.k, .6, '2 2')
    + `<rect x="14" y="2" width="2" height="22" fill="${M.k}"/><rect x="84" y="2" width="2" height="22" fill="${M.k}"/><circle cx="15" cy="2" r="2.4" fill="${S}"/><circle cx="85" cy="2" r="2.4" fill="${S}"/>`;
}
function voided(r, M, S){
  return `<g transform="translate(14 8) scale(.72)" fill="none" stroke="${S}" stroke-width="1.4" stroke-dasharray="3 2"><path d="M16 72C12 34 34 10 60 10C82 10 95 28 93 52L91 70L76 80L32 82Z"/><path d="M50 32L95 32L93 54L56 58Q46 46 50 32Z"/></g>`
    + [[6,6,1,1],[94,6,-1,1],[6,94,1,-1],[94,94,-1,-1]].map(([x,y,dx,dy]) => `<path d="M${x} ${y+dy*12}L${x} ${y}L${x+dx*12} ${y}" fill="none" stroke="${M.k}" stroke-width="2"/>`).join('')
    + Array.from({length:10}, () => `<rect x="${f1(20 + r()*60)}" y="${f1(10 + r()*80)}" width="${f1(2 + r()*8)}" height="1.4" fill="${S}"/>`).join('');
}
function cartridges(r, M, S){
  return [0,1,2].map(i => `<g transform="translate(${8 + i*14} ${44 - i*14}) rotate(-8 30 20)">` + box(0, 0, 48, 34, i === 2 ? M : SHELL.graphite, {ch:3})
    + vents(6, 26, 1, 36, 0, S, 3) + Array.from({length:6}, (_, j) => `<rect x="${8 + j*5}" y="30" width="3" height="4" fill="${i === 2 ? M.s : '#5A5E64'}"/>`).join('') + `<rect x="6" y="6" width="16" height="6" fill="${i === 2 ? GLASS : '#5A5E64'}"/></g>`).join('');
}
function scanner(r, M, S){
  const g = id('sg');
  return `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${S}" stop-opacity="0"/><stop offset="1" stop-color="${S}" stop-opacity=".85"/></linearGradient></defs>`
    + `<circle cx="50" cy="50" r="44" fill="${GLASS}"/>` + [36, 26, 14].map(rr => ring(50, 50, rr, S, .5)).join('') + `<path d="M50 6V94M6 50H94" stroke="${S}" stroke-width=".4"/>`
    + `<path d="M50 50L50 6A44 44 0 0 1 88 28Z" fill="url(#${g})"/>` + Array.from({length:4}, () => `<circle cx="${f1(24 + r()*52)}" cy="${f1(24 + r()*52)}" r="2" fill="${S}"/>`).join('') + ring(50, 50, 44, M.b, 4);
}
function cell(r, M, S){
  const n = 3 + (r()*3|0);
  return box(30, 14, 40, 76, M, {ch:4}) + `<rect x="40" y="6" width="20" height="8" fill="${SHELL.graphite.b}"/><rect x="36" y="24" width="28" height="56" fill="${GLASS}"/>`
    + Array.from({length:6}, (_, i) => `<rect x="40" y="${70 - i*9}" width="20" height="6" fill="${i < n ? S : '#2A2C30'}"/>`).join('') + glint(38, 26, 38, 78, 1.2) + screw(34, 86, M) + screw(66, 86, M);
}
function crystal(r, M, S){
  return box(8, 76, 84, 16, SHELL.graphite, {ch:3}) + `<path d="M50 4L68 30L60 82L40 82L32 30Z" fill="${S}"/><path d="M50 4L68 30L60 82L50 30Z" fill="#000" fill-opacity=".22"/><path d="M50 4L50 30L32 30" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1"/>`
    + box(22, 40, 10, 34, M) + box(68, 40, 10, 34, M) + `<rect x="32" y="52" width="6" height="3" fill="${M.k}"/><rect x="62" y="52" width="6" height="3" fill="${M.k}"/>` + vents(16, 82, 2, 30, 4, S, 1.2);
}
function crate(r, M, S){
  const p = id('hz');
  return `<defs><pattern id="${p}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="${S}"/><rect x="4" width="4" height="8" fill="${GLASS}"/></pattern></defs>`
    + box(10, 30, 80, 60, M, {ch:3}) + `<rect x="10" y="44" width="80" height="10" fill="url(#${p})"/>` + `<path d="M14 64h60M14 70h60M14 76h60" stroke="${M.s}" stroke-width="1.4"/>`
    + [[14,34],[80,34],[14,84],[80,84]].map(([x,y]) => `<rect x="${x}" y="${y}" width="6" height="2" fill="${M.k}"/>`).join('') + box(22, 16, 56, 14, SHELL.graphite, {ch:2}) + `<rect x="44" y="20" width="12" height="4" fill="${S}"/>`;
}
function injector(r, M, S){
  return `<g transform="rotate(-38 50 50)">` + box(20, 40, 52, 20, M, {ch:3}) + `<rect x="34" y="44" width="22" height="12" fill="${GLASS}"/><rect x="36" y="46" width="14" height="8" fill="${S}"/>`
    + box(8, 44, 12, 12, SHELL.graphite) + `<rect x="2" y="47" width="6" height="6" fill="${M.k}"/><path d="M72 50L92 50" stroke="${M.k}" stroke-width="1.6"/><rect x="72" y="45" width="6" height="10" fill="${SHELL.graphite.b}"/></g>`
    + `<rect x="68" y="66" width="20" height="6" fill="${S}"/><rect x="75" y="59" width="6" height="20" fill="${S}"/>`;
}
function loop(r, M, S){
  return `<path d="M24 70A28 28 0 1 1 76 56" fill="none" stroke="${M.b}" stroke-width="14"/><path d="M24 70A28 28 0 1 1 76 56" fill="none" stroke="${M.s}" stroke-width="4" transform="translate(2 3)" opacity=".6"/>`
    + `<path d="M64 50L90 50L80 74Z" fill="${S}"/>` + `<path d="M24 70A28 28 0 0 1 34 24" fill="none" stroke="${M.l}" stroke-width="1.4"/>`;
}
function device(r, M, S){
  return box(18, 10, 64, 82, M, {ch:6}) + `<rect x="26" y="18" width="48" height="38" fill="${GLASS}"/>`
    + Array.from({length:4}, (_, i) => `<rect x="30" y="${24 + i*7}" width="${f1(10 + r()*28)}" height="3" fill="${i ? '#3A3D43' : S}"/>`).join('') + glint(28, 20, 44, 20, 1)
    + `<circle cx="38" cy="72" r="7" fill="${M.s}"/><circle cx="38" cy="71" r="6" fill="${S}"/><rect x="54" y="66" width="18" height="4" fill="${M.s}"/><rect x="54" y="74" width="18" height="4" fill="${M.s}"/>` + screw(24, 86, M) + screw(76, 86, M);
}
function blade(r, M, S){
  return `<g transform="rotate(${pick(r,[-34,-46])} 50 50)"><path d="M46 -8L56 -2L56 62L44 62L44 0Z" fill="${M.b}"/><path d="M50 -6L56 -2L56 62L50 62Z" fill="${M.s}"/><path d="M45 2L45 60" stroke="${M.l}" stroke-width="1"/>`
    + `<rect x="47" y="10" width="2" height="40" fill="${S}"/>` + box(32, 62, 36, 8, SHELL.graphite, {ch:2}) + box(45, 70, 10, 26, SHELL.graphite) + vents(46, 74, 5, 8, 4, S, 1.4) + `</g>`;
}
function machinedRing(r, M, S){
  return `<ellipse cx="50" cy="56" rx="36" ry="30" fill="${M.s}"/><ellipse cx="50" cy="52" rx="36" ry="30" fill="${M.b}"/><ellipse cx="50" cy="52" rx="22" ry="18" fill="${GLASS}"/><ellipse cx="50" cy="55" rx="22" ry="17" fill="${M.s}" opacity=".5"/>`
    + `<path d="M20 40A36 30 0 0 1 60 22" fill="none" stroke="${M.l}" stroke-width="2"/><ellipse cx="50" cy="52" rx="29" ry="24" fill="none" stroke="${S}" stroke-width="2"/>` + box(44, 18, 12, 8, SHELL.graphite);
}
function emitter(r, M, S){
  return ring(50, 40, 40, S, .8, '2 3') + ring(50, 40, 28, S, 1.4) + `<path d="M50 40L50 4" stroke="${S}" stroke-width="3"/>`
    + `<path d="M20 50Q50 70 80 50L74 58Q50 74 26 58Z" fill="${M.b}"/><path d="M20 50Q50 70 80 50" stroke="${M.l}" fill="none"/><circle cx="50" cy="40" r="4" fill="${S}"/>`
    + `<path d="M50 62L50 80" stroke="${SHELL.graphite.b}" stroke-width="6"/>` + box(28, 80, 44, 14, SHELL.graphite, {ch:2}) + vents(34, 84, 2, 20, 4, S, 1.2);
}
function slate(r, M, S){
  return `<g transform="rotate(-10 50 50)">` + box(20, 8, 60, 84, M, {ch:4}) + `<rect x="26" y="14" width="48" height="66" fill="${GLASS}"/>`
    + Array.from({length:8}, (_, i) => `<rect x="30" y="${20 + i*7}" width="${f1(14 + r()*24)}" height="2" fill="${i === 2 ? S : '#5A5E64'}"/>`).join('') + `<rect x="44" y="84" width="12" height="3" fill="${M.s}"/></g>`;
}
function gear(r, M, S){
  let t = ''; for (let i = 0; i < 12; i++) t += `<rect x="45" y="6" width="10" height="14" fill="${M.s}" transform="rotate(${i*30} 50 50)"/>`;
  return t + `<circle cx="50" cy="50" r="33" fill="${M.b}"/><path d="M26 30A33 33 0 0 1 60 18" stroke="${M.l}" stroke-width="2" fill="none"/><circle cx="50" cy="50" r="17" fill="${GLASS}"/>` + ring(50, 50, 24, M.s, 1) + `<circle cx="50" cy="50" r="6" fill="${S}"/>`;
}
function thruster(r, M, S){
  const g = id('tg');
  return `<defs><linearGradient id="${g}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${S}"/><stop offset="1" stop-color="${S}" stop-opacity="0"/></linearGradient></defs>`
    + `<path d="M34 46L66 46L80 104L20 104Z" fill="url(#${g})"/>` + [58, 72, 86].map(y => `<path d="M${50 - (y-40)*.18} ${y}L50 ${y-6}L${50 + (y-40)*.18} ${y}L50 ${y+6}Z" fill="#fff" fill-opacity=".7"/>`).join('')
    + `<path d="M30 30L70 30L64 48L36 48Z" fill="${SHELL.graphite.b}"/><path d="M58 30L70 30L64 48L56 48Z" fill="${SHELL.graphite.s}"/>` + box(26, 8, 48, 22, M, {ch:3}) + vents(32, 14, 3, 36, 4, M.s, 1.4);
}
function planet(r, M, S){
  const c = id('pl');
  return `<defs><clipPath id="${c}"><circle cx="50" cy="50" r="32"/></clipPath></defs><ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke="${S}" stroke-width="3" transform="rotate(-18 50 50)"/>`
    + `<circle cx="50" cy="50" r="32" fill="${M.b}"/><g clip-path="url(#${c})"><circle cx="66" cy="60" r="34" fill="${M.s}"/>${Array.from({length:5}, (_, i) => `<rect x="0" y="${30 + i*8}" width="100" height="1.2" fill="${M.s}"/>`).join('')}</g>`
    + `<path d="M2 66A48 12 -18 0 0 98 34" fill="none" stroke="${S}" stroke-width="3" transform="rotate(-18 50 50)"/>`;
}
function hatch(r, M, S){
  const p = id('hz');
  return `<defs><pattern id="${p}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="${S}"/><rect x="4" width="4" height="8" fill="${GLASS}"/></pattern></defs>`
    + `<rect x="8" y="4" width="84" height="94" fill="url(#${p})"/>` + box(16, 12, 68, 86, M) + `<rect x="22" y="18" width="56" height="74" fill="${GLASS}"/>`
    + `<rect x="22" y="18" width="27" height="74" fill="${SHELL.graphite.b}"/><rect x="51" y="18" width="27" height="74" fill="${SHELL.graphite.b}"/><rect x="49" y="18" width="2" height="74" fill="${S}"/>`
    + vents(26, 30, 6, 18, 6, SHELL.graphite.s, 2) + vents(56, 30, 6, 18, 6, SHELL.graphite.s, 2);
}

/* ---------- places ---------- */
function terrain(r, M, S, kind, dark){
  const ink = dark ? '#0A0B0C' : '#1C1D20', far = dark ? '#2A2C30' : '#A9AAA6', mid = dark ? '#1E1F22' : '#7E8084';
  const sun = `<circle cx="${pick(r,[30,70,78])}" cy="${pick(r,[26,32])}" r="${pick(r,[10,14])}" fill="${S}"/>`;
  let s = sun;
  if (kind === 'forest') s += `<path d="M-4 70L100 62L104 104L-4 104Z" fill="${far}"/>` + Array.from({length:11}, (_, i) => { const x = i*10 - 2 + r()*4, h = 26 + r()*30; return `<path d="M${f1(x)} ${f1(80-h)}L${f1(x+4)} 84L${f1(x-4)} 84Z" fill="${ink}"/>`; }).join('') + `<rect x="-4" y="82" width="108" height="22" fill="${ink}"/><path d="M60 82A14 14 0 0 1 88 82Z" fill="${M.b}"/><path d="M60 82A14 14 0 0 1 88 82" fill="none" stroke="${S}"/>`;
  if (kind === 'island') s += Array.from({length:12}, (_, i) => `<rect x="-4" y="${60 + i*3.4}" width="108" height="${f1(.5 + i*.12)}" fill="${ink}"/>`).join('') + `<rect x="-4" y="58" width="108" height="1" fill="${ink}"/>`
    + `<rect x="58" y="44" width="26" height="8" fill="${ink}"/>` + [60, 70, 80].map(x => `<rect x="${x}" y="52" width="2" height="20" fill="${ink}"/>`).join('') + `<rect x="66" y="28" width="2" height="16" fill="${ink}"/><circle cx="67" cy="28" r="1.6" fill="${S}"/>`;
  if (kind === 'mountain') s += `<path d="M-4 74L18 46L34 60L56 28L76 52L90 40L104 56L104 104L-4 104Z" fill="${far}"/><path d="M-4 86L26 62L44 78L70 54L104 80L104 104L-4 104Z" fill="${mid}"/><path d="M-4 96L40 82L104 92L104 104L-4 104Z" fill="${ink}"/><rect x="55" y="12" width="1.4" height="18" fill="${ink}"/><circle cx="55.7" cy="12" r="1.6" fill="${S}"/>`;
  if (kind === 'swamp') s += `<rect x="-4" y="70" width="108" height="34" fill="${ink}"/>` + Array.from({length:16}, () => { const x = r()*100; return `<path d="M${f1(x)} 72L${f1(x + r()*4 - 2)} ${f1(46 + r()*18)}" stroke="${ink}" stroke-width="1.2"/>`; }).join('')
    + `<rect x="-4" y="76" width="70" height="5" fill="${mid}"/><rect x="62" y="64" width="5" height="17" fill="${mid}"/>` + Array.from({length:5}, (_, i) => `<rect x="-4" y="${84 + i*3}" width="108" height=".8" fill="${S}" opacity=".35"/>`).join('');
  if (kind === 'plains') s += `<rect x="-4" y="66" width="108" height="38" fill="${far}"/>` + Array.from({length:9}, (_, i) => `<rect x="-4" y="${70 + i*3.6}" width="108" height=".7" fill="${ink}" opacity=".5"/>`).join('')
    + [[22, 1], [58, .7], [86, .5]].map(([x, k]) => `<g transform="translate(${x} 66) scale(${k})"><path d="M0 0L-6 -40L6 -40Z" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="-10" y="-38" width="20" height="2" fill="${ink}"/><rect x="-8" y="-30" width="16" height="2" fill="${ink}"/></g>`).join('')
    + `<path d="M22 30Q40 36 58 38Q74 40 86 42" fill="none" stroke="${ink}" stroke-width=".6"/>`;
  if (kind === 'city') s += [[0,40,18],[16,24,14],[28,48,16],[42,14,18],[58,36,12],[68,22,20],[86,44,16]].map(([x,y,w]) => `<rect x="${x}" y="${y}" width="${w}" height="${100-y}" fill="${ink}"/>` + Array.from({length:Math.floor((80-y)/7)}, (_, j) => r() < .32 ? `<rect x="${x+3}" y="${y+5+j*7}" width="${w-6}" height="2" fill="${r() < .3 ? S : mid}"/>` : '').join('')).join('')
    + `<rect x="50" y="0" width="1.4" height="14" fill="${ink}"/><circle cx="50.7" cy="2" r="1.6" fill="${S}"/>`;
  return s;
}

/* ---------- reading a card ---------- */
const has = (arr, re) => (arr || []).some(s => re.test(s));
function readCard(c){
  let name = '', d = {};
  try { name = typeof cname === 'function' ? cname(c) : (c && c.name) || String(c); } catch(_){ name = (c && c.name) || ''; }
  try { d = (typeof DEF === 'function' && DEF(name)) || {}; } catch(_){ d = {}; }
  const types = d.types || [], sub = d.sub || [], sup = d.super || [], text = String(d.text || '').toLowerCase();
  let cols = []; try { cols = (typeof colorsOf === 'function' ? colorsOf(c) : d.colors) || []; } catch(_){ cols = d.colors || []; }
  return {name, types, sub, sup, text, cols};
}
function landKind(n, sub, text){
  const s = (n + ' ' + sub.join(' ') + ' ' + text).toLowerCase();
  if (/forest|grove|wood|jungle|verdant|wild/.test(s)) return ['forest','G'];
  if (/island|sea|bay|tide|cove|reef|lagoon|harbor/.test(s)) return ['island','U'];
  if (/mountain|peak|crag|volcan|cinder|ridge|summit/.test(s)) return ['mountain','R'];
  if (/swamp|bog|fen|marsh|mire|crypt|grave|catacomb/.test(s)) return ['swamp','B'];
  if (/plains|field|meadow|prairie|savannah|sunlit/.test(s)) return ['plains','W'];
  return ['city','C'];
}


/* name words steer the picture when they point somewhere clear */
const NAME_PIC = [
  [/sword|blade|dagger|knife|katana|saber|edge\b|scythe/, blade], [/\bring\b|signet|band\b|loop|talisman/, machinedRing], [/tower|spire|citadel|keep\b|fortress|vault|gate|door|portal/, hatch],
  [/fire|flame|burn|blaze|pyre|inferno|ember|scorch|cinder|rocket/, thruster], [/crystal|gem|diamond|jewel|lotus|petal|shard|prism|mox\b|stone/, crystal],
  [/potion|elixir|brew|vial|tonic|flask|cure|heal|mend/, injector], [/shield|ward|aegis|bulwark|guard|protect/, blocked],
  [/treasure|gold|coin|tithe|tax|wealth|hoard|cache|crate|supply/, crate], [/gear|engine|forge|machine|clock|cog|contraption|reactor/, gear], [/moon|night|lunar|eclipse|planet|star|celestial|void/, planet],
  [/\bbook|tome|study|scroll|library|lore|archive|codex|memory|record/, slate], [/\beye\b|oracle|sight|vision|seer|scry|watcher|scan/, scanner],
  [/storm|lightning|bolt|thunder|spark|surge|charge/, cell], [/vortex|spiral|rift|twist|maelstrom|return|recall/, loop], [/explo|blast|bomb|boom|shatter|rupture|impact/, impact]
];
function picture(info, r, M, S, dark){
  const {types, sub, text, name} = info, n = name.toLowerCase(), Sb = sub.join(' ');
  if (types.includes('Land')) return {land:true, svg: terrain(r, M, S, landKind(name, sub, text)[0], dark)};
  const P = fn => fn(r, M, S);
  if (!types.includes('Creature') && !types.includes('Planeswalker')){ const hit = NAME_PIC.find(([re]) => re.test(n)); if (hit) return {svg: P(hit[1])}; }
  if (types.includes('Planeswalker')) return {svg: helmet(r, M, S, {top: pick(r, ['crest','fins','antenna']), visor: pick(r, ['plate','grille'])}), big:true};
  if (types.includes('Creature')){
    if (/Construct|Golem|Myr|Thopter|Robot|Servo|Phyrexian|Assembly|Drone|Gnome/.test(Sb) || types.includes('Artifact')) return {svg: P(pick(r, [mech, drone]))};
    if (/Bird|Bat|Angel|Phoenix|Faerie|Griffin|Sphinx|Drake/.test(Sb)) return {svg: pick(r, [() => P(glider), () => pod(r, M, S, 'wing')])()};
    if (/Dragon|Wurm|Hydra|Dinosaur/.test(Sb)) return {svg: pod(r, M, S, pick(r, ['wing','quad']))};
    if (/Serpent|Snake|Leviathan|Kraken|Fish|Octopus|Squid|Eel|Whale|Worm/.test(Sb)) return {svg: pod(r, M, S, 'coil')};
    if (/Beast|Cat|Dog|Wolf|Elk|Bear|Ox|Elephant|Hound|Boar|Rat|Horse|Rhino|Lizard|Ape|Badger|Fox|Mole|Otter|Raccoon|Squirrel|Frog|Spider|Insect|Scorpion|Hamster/.test(Sb)) return {svg: pod(r, M, S, 'quad')};
    if (/Spirit|Elemental|Avatar|Illusion|Specter|Shade|Wraith|Eldrazi|Horror|Ooze|Fungus|Plant|Treefolk/.test(Sb)) return {svg: pick(r, [() => P(core), () => pod(r, M, S, pick(r, ['tendril','form']))])()};
    if (/create .*token/.test(text)) return {svg: P(squad)};
    const top = /Wizard|Shaman|Cleric|Druid|Warlock|Monk|Advisor/.test(Sb) ? pick(r, ['antenna','crest']) : /Warrior|Knight|Soldier|Samurai|Pilot|Mercenary/.test(Sb) ? pick(r, ['fins','rebreather']) : /Demon|Devil|Vampire|Minotaur/.test(Sb) ? 'fins' : undefined;
    return {svg: helmet(r, M, S, {top, crack: /Zombie|Skeleton|Spirit/.test(Sb) || /dies|sacrifice/.test(text)}), big:true};
  }
  if (/counter target/.test(text)) return {svg: P(pick(r, [blocked, voided]))};
  if (/add \{|mana of any/.test(text)) return {svg: P(pick(r, types.includes('Artifact') ? [cell, crystal, gear] : [cell, crystal]))};
  if (/exile (target|all|each)/.test(text)) return {svg: P(voided)};
  if (/destroy (target|all|each)|-\d+\/-\d+|(each opponent|target player) sacrifices/.test(text)) return {svg: P(pick(r, [reticle, reticle, impact]))};
  if (/damage/.test(text)) return {svg: P(pick(r, [round, impact, thruster]))};
  if (/search your library/.test(text)) return {svg: P(pick(r, [scanner, slate]))};
  if (/draw (a|two|three|x|\w+) cards?|draws? (a|\w+) cards?/.test(text)) return {svg: P(pick(r, [cartridges, slate]))};
  if (/create .*token/.test(text)) return {svg: P(squad)};
  if (/gain .*life|lifelink/.test(text)) return {svg: P(injector)};
  if (/return .* to (its|their) owner'?s? hand/.test(text)) return {svg: P(loop)};
  if (types.includes('Artifact')) return {svg: P(/equip/.test(text) ? blade : pick(r, [device, gear, crate, machinedRing]))};
  if (types.includes('Enchantment')) return {svg: P(pick(r, [emitter, core, planet]))};
  if (/dies|graveyard|return target creature card/.test(text)) return {svg: helmet(r, M, S, {crack:true, top:'none'}), big:true};
  return {svg: P(pick(r, [device, cartridges, core]))};
}
function keysOf(info){
  if (info.types.includes('Land')){ if (info.cols.length > 1) return info.cols.slice(0,2); return [info.cols[0] || landKind(info.name, info.sub, info.text)[1]]; }
  if (info.cols.length === 2) return info.cols.slice();
  if (info.cols.length > 2) return ['M'];
  return [info.cols[0] || 'C'];
}

/* ---------- the scene ---------- */
function poster(info){
  uid = 0;
  const r = rnd(hash(info.name)), keys = keysOf(info), S = SIGNAL[keys[0]] || SIGNAL.C, S2 = keys[1] ? SIGNAL[keys[1]] : null;
  const land = info.types.includes('Land');
  let tone = land ? pick(r, ['light','light','dark']) : pick(r, ['light','light','dark','dark','mid']);
  if (keys[0] === 'W' && tone === 'light') tone = 'dark';                 // ivory needs a dark ground
  if (keys[0] === 'C' && tone === 'mid') tone = 'dark';
  const ground = pick(r, GROUND[tone]), dark = tone === 'dark';
  const M = dark ? SHELL.white : pick(r, [SHELL.graphite, SHELL.white, SHELL.graphite]);
  const W = 120, H = 100, line = dark ? '#FFFFFF' : '#0D0E10';
  const hp = id('ht');
  let back = `<defs><pattern id="${hp}" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="${line}"/></pattern></defs><rect width="${W}" height="${H}" fill="${ground}"/>`;
  // one colour statement behind the object
  const st = land ? 'none' : pick(r, ['disc','bar','wedge','block','frame','half']);
  if (st === 'disc') back += `<circle cx="${pick(r,[44,60,76])}" cy="${pick(r,[40,50])}" r="${pick(r,[30,38])}" fill="${S}"/>`;
  if (st === 'bar') back += r() < .5 ? `<rect x="${pick(r,[14,70,88])}" y="0" width="${pick(r,[12,20])}" height="${H}" fill="${S}"/>` : `<rect x="0" y="${pick(r,[60,70])}" width="${W}" height="${pick(r,[10,16])}" fill="${S}"/>`;
  if (st === 'wedge') back += `<path d="M${W} 0L${W} ${H}L${pick(r,[40,60])} ${H}Z" fill="${S}"/>`;
  if (st === 'block') back += `<rect x="${pick(r,[6,58])}" y="${pick(r,[6,40])}" width="56" height="54" fill="${S}"/>`;
  if (st === 'frame') back += `<rect x="14" y="10" width="92" height="80" fill="none" stroke="${S}" stroke-width="6"/>`;
  if (st === 'half') back += `<rect x="${W/2}" y="0" width="${W/2}" height="${H}" fill="${S}" fill-opacity="${dark ? .9 : 1}"/>`;
  if (S2) back += `<rect x="${pick(r,[0,96])}" y="0" width="24" height="${H}" fill="${S2}"/>`;
  // halftone falloff
  back += `<path d="M0 ${H}L0 ${pick(r,[56,70])}L${pick(r,[40,60])} ${H}Z" fill="url(#${hp})" opacity="${dark ? .18 : .22}"/>`;
  const pic = picture(info, r, M, S, dark);
  const flip = r() < .5 && !land;
  const s = land ? 1 : pic.big ? pick(r, [1.04, 1.16]) : pick(r, [.86, .94, 1]), dx = land ? 0 : pick(r, [-8, 0, 6]), dy = land ? 0 : pick(r, [-2, 2, 6]);
  const place = land ? `scale(${W/100} 1)` : `translate(${10 + dx + 50 - 50*s} ${dy + 50 - 50*s}) scale(${s})` + (flip ? ' translate(100 0) scale(-1 1)' : '');
  // technical overlay: registration marks, ruler, barcode, hairline
  const o = dark ? .38 : .5;
  let over = '';
  const reg = (x, y) => `<path d="M${x-3} ${y}H${x+3}M${x} ${y-3}V${y+3}" stroke="${line}" stroke-width=".5" opacity="${o}"/>` + ring(x, y, 1.6, line, .4).replace('/>', ` opacity="${o}"/>`);
  over += reg(6, 6) + reg(W - 6, H - 6);
  if (r() < .6) over += Array.from({length:12}, (_, i) => `<rect x="${W - 3.4}" y="${14 + i*6}" width="${i % 4 ? 1.6 : 3}" height=".5" fill="${line}" opacity="${o}"/>`).join('');
  if (r() < .5) over += Array.from({length:14}, (_, i) => `<rect x="${6 + i*1.6 + (i*7 % 3)}" y="${H - 9}" width="${(i*5 % 3) * .4 + .5}" height="4" fill="${line}" opacity="${o}"/>`).join('');
  if (r() < .4) over += `<path d="M${pick(r,[18,30])} ${pick(r,[14,20])}H${pick(r,[44,56])}L${pick(r,[52,64])} ${pick(r,[26,34])}" fill="none" stroke="${line}" stroke-width=".4" opacity="${o}"/><circle cx="${pick(r,[52,64])}" cy="${pick(r,[26,34])}" r="1" fill="${S}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${back}<g transform="${place}">${pic.svg}</g>${over}</svg>`;
}
const CACHE = new Map();
function cardArt(c){
  const info = readCard(c); const k = 'c:' + info.name; if (CACHE.has(k)) return CACHE.get(k);
  let u = ''; try { u = url(poster(info)); } catch(e){ console.warn('necro-art', info.name, e); }
  CACHE.set(k, u); return u;
}
/* portraits: a helmet, square, on a ground with one signal colour */
function portraitArt(id_){
  const k = 'p:' + id_; if (CACHE.has(k)) return CACHE.get(k);
  uid = 0;
  const r = rnd(hash('p' + id_)), S = SIGNAL[pick(r, ['U','G','R','B','M','W'])], dark = r() < .5, M = dark ? SHELL.white : SHELL.graphite;
  const g = pick(r, GROUND[dark ? 'dark' : 'light']);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${g}"/><rect x="${pick(r,[0,64])}" width="36" height="100" fill="${S}"/>`
    + `<g transform="translate(-4 6) scale(1.02)">${helmet(r, M, S, {top: pick(r, ['none','fins','antenna','crest','rebreather']), visor: pick(r, ['wrap','slit','grille','plate'])})}</g></svg>`;
  const u = url(svg); CACHE.set(k, u); return u;
}

/* ---------- hook into the game ---------- */
const install = () => {
  let ok = 0;
  try { if (typeof sprite === 'function'){ sprite = cardArt; ok++; } } catch(_){}
  try { if (typeof portrait === 'function'){ portrait = portraitArt; ok++; } } catch(_){}
  try { if (typeof matCSS === 'function'){ matCSS = () => ''; ok++; } } catch(_){}
  // drop pictures the old painter already cached, then redraw what is on screen
  try { if (typeof ART === 'object') for (const k in ART) delete ART[k]; } catch(_){}
  try { if (typeof IMG === 'object') for (const k in IMG) delete IMG[k]; } catch(_){}
  try { if (typeof DS_DECKS !== 'undefined') for (const d of DS_DECKS) if (d && d.portrait && /^data:image\/png/.test(d.portrait)) d._oldPortrait = d.portrait; } catch(_){}
  try { if (typeof dsRender === 'function' && !(typeof W !== 'undefined' && W.mode === 'duel')) dsRender(); } catch(_){}
  try { document.querySelectorAll('.field[style]').forEach(f => { f.style.backgroundImage = ''; f.style.removeProperty('--matimg'); }); } catch(_){}
  return ok;
};
window.NXART = {cardArt, portraitArt, poster, readCard, install};
install();
}
