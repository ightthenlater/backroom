/* N.E.C.R.O overhaul layer: frame textures, painted card art, centre-stage response prompt,
   deck upload with review, visual card browser. Loaded after the game's own scripts. */
(function(){
'use strict';
const OV = window.OV = {};
const safe = (fn, d) => { try { return fn(); } catch(_){ return d; } };
function rnd(seed){ let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h>>>15, 1|h); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
const hx = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };

/* ================= frame textures ================= */
function tex(c){
  const W = 200, H = 280, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), r = rnd('tex'+c);
  const base = {B:['#08070c','#34313f'], U:['#07224a','#2f7fc4'], R:['#1a0906','#4a1a10'], G:['#0e220d','#35602c'], W:['#b9b2a0','#ece6d6'], C:['#3c3d46','#7d7f8c'], M:['#4a3408','#c79a34'], L:['#2a231a','#6b5a44']}[c];
  const A = hx(base[0]), B = hx(base[1]), G = []; for (let i=0;i<1600;i++) G.push(r());
  const n = (u, v) => { const xi = u|0, yi = v|0, fx = u-xi, fy = v-yi, g = (a,b)=>G[(a%40)+(b%40)*40], s = t=>t*t*(3-2*t); return g(xi,yi)*(1-s(fx))*(1-s(fy)) + g(xi+1,yi)*s(fx)*(1-s(fy)) + g(xi,yi+1)*(1-s(fx))*s(fy) + g(xi+1,yi+1)*s(fx)*s(fy); };
  const d = x.createImageData(W, H);
  for (let Y=0;Y<H;Y++) for (let X=0;X<W;X++){ let v = n(X/26,Y/26)*.55 + n(X/9,Y/9)*.3 + n(X/3,Y/3)*.15; if (c==='U') v = .5 + .5*Math.sin(v*11 + X/24 + Y/40); if (c==='C') v = .35 + n(X/60,Y/1.5)*.5; if (c==='M') v = .3 + .7*Math.abs(Math.sin(v*14)); const i = (Y*W+X)*4; for (let k=0;k<3;k++) d.data[i+k] = A[k] + (B[k]-A[k])*v; d.data[i+3] = 255; }
  x.putImageData(d, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round';
  const walk = (cnt, len, draw) => { for (let k=0;k<cnt;k++){ let X = r()*W, Y = r()*H, a = r()*6.28; x.beginPath(); x.moveTo(X, Y); for (let i=0;i<len;i++){ a += (r()-.5)*1.3; X += Math.cos(a)*6; Y += Math.sin(a)*6; x.lineTo(X, Y); if (r()<.08){ draw(); x.beginPath(); x.moveTo(X, Y); a += r()<.5 ? 1 : -1; } } draw(); } };
  if (c==='B' || c==='L'){ walk(c==='B'?26:12, 28, ()=>{ x.strokeStyle = '#000d'; x.lineWidth = 3; x.stroke(); x.save(); x.translate(1.2,1.4); x.strokeStyle = c==='B' ? '#8a86a6cc' : '#b9a27a88'; x.lineWidth = .9; x.stroke(); x.restore(); }); for (let i=0;i<70;i++){ const X = r()*W, Y = r()*H, s = 1+r()*5; x.fillStyle = '#000a'; x.beginPath(); x.ellipse(X,Y,s,s*.8,r()*3,0,7); x.fill(); x.fillStyle = c==='B' ? '#9a96b666' : '#cbb48a55'; x.beginPath(); x.ellipse(X-.7,Y-.9,s*.5,s*.3,0,0,7); x.fill(); } }
  if (c==='R'){ x.shadowColor = '#ff5a1e'; x.shadowBlur = 9; walk(14, 24, ()=>{ x.strokeStyle = '#ff7a2a'; x.lineWidth = 3.2; x.stroke(); x.strokeStyle = '#ffe08a'; x.lineWidth = 1; x.stroke(); }); x.shadowBlur = 0; for (let i=0;i<70;i++){ x.fillStyle = '#0b040399'; const s = 3+r()*9; x.beginPath(); x.ellipse(r()*W,r()*H,s,s*.7,r()*3,0,7); x.fill(); } }
  if (c==='U'){ for (let k=0;k<34;k++){ const X = r()*W, Y = r()*H, m = 10+r()*30, dir = r()<.5 ? 1 : -1; x.beginPath(); for (let t=0;t<5.8;t+=.15){ const rad = m*(1-t/6.6); x.lineTo(X+Math.cos(t*dir)*rad, Y+Math.sin(t*dir)*rad*.8); } x.strokeStyle = r()<.55 ? '#d6eeffaa' : '#031a40bb'; x.lineWidth = 1.2+r()*2.8; x.stroke(); } for (let i=0;i<50;i++){ x.fillStyle = '#e6f6ff77'; x.beginPath(); x.arc(r()*W,r()*H,r()*1.7,0,7); x.fill(); } }
  if (c==='G'){ walk(12, 30, ()=>{ x.strokeStyle = '#0a1a08cc'; x.lineWidth = 3; x.stroke(); x.strokeStyle = '#6fa85466'; x.lineWidth = 1; x.stroke(); }); for (let i=0;i<60;i++){ x.fillStyle = r()<.5 ? '#5d9a4688' : '#1c3a1699'; x.beginPath(); x.ellipse(r()*W,r()*H,5,2.2,r()*3,0,7); x.fill(); } }
  if (c==='W') walk(10, 34, ()=>{ x.strokeStyle = '#8d867666'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = '#fff8'; x.lineWidth = .6; x.stroke(); });
  if (c==='C') for (let i=0;i<30;i++){ x.fillStyle = '#ffffff22'; x.fillRect(0, r()*H, W, .6); }
  if (c==='M') for (let i=0;i<120;i++){ x.fillStyle = r()<.5 ? '#fff3b055' : '#2a1c0455'; x.beginPath(); x.arc(r()*W,r()*H,1+r()*3,0,7); x.fill(); }
  const g = x.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75); g.addColorStop(0,'transparent'); g.addColorStop(1,'#0008'); x.fillStyle = g; x.fillRect(0,0,W,H);
  return cv.toDataURL('image/jpeg', .8);
}
for (const c of 'WUBRGCML') safe(()=>document.documentElement.style.setProperty('--tex'+c, `url(${tex(c)})`));

/* ================= painted card art ================= */
const PAL3 = {W:['#3d3626','#b9a56a','#fff6d0'], U:['#07182f','#1f5f9a','#bfe6ff'], B:['#140c24','#4b2a6b','#c9a6ff'], R:['#260a08','#a8371c','#ffc27a'], G:['#0a1f10','#2f7a3c','#e2f7a0'], C:['#1a1b24','#5c5e72','#f0eefc'], L:['#161c26','#51606e','#f3e7c4']};
const RECIPE = {"Necropotence":'skull', "Ad Nauseam":'skull', "Dark Ritual":'ritual', "Cabal Ritual":'ritual', "Thassa's Oracle":'eye', "Demonic Consultation":'book', "Tainted Pact":'book', "Underworld Breach":'rift', "Yawgmoth's Will":'rift', "Lion's Eye Diamond":'gem', "Sol Ring":'amulet', "The One Ring":'amulet', "Walking Ballista":'construct', "Agatha's Soul Cauldron":'relic', "All Will Be One":'sigil', "Brain Freeze":'swirl', "Reanimate":'rise', "Animate Dead":'rise', "Rhystic Study":'book', "Mystic Remora":'serpent', "Bolas's Citadel":'tower', "Command Tower":'tower', "Grapeshot":'fire', "Mana Vault":'relic', "Mana Crypt":'relic', "Smothering Tithe":'gem', "Force of Will":'swirl', "Demonic Tutor":'book', "Vampiric Tutor":'book', "Imperial Seal":'sigil'};
function sprite3(c){
  const name = cname(c), key = 'a3'+name; if (IMG[key]) return IMG[key];
  const W = 200, H = 160, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), r = rnd('a3'+name);
  const cols = safe(()=>colorsOf(c), []), land = safe(()=>isT(c,'Land'), false);
  const P1 = PAL3[land ? 'L' : cols[0] || 'C'], P2 = PAL3[cols[1] || (land ? 'L' : cols[0] || 'C')];
  const dk = P1[0], mid = P2[1], hi = mixc(P1[2], P2[2], .5), ink = '#07060c';
  const kind = RECIPE[name] || safe(()=>art2Kind(c), 'rune');
  const sub = safe(()=>subOf(c).join(' ').toLowerCase(), ''), nm = name.toLowerCase();
  const legend = safe(()=>(defOf(c).super||[]).includes('Legendary') && isT(c,'Creature'), false);
  /* sky, light, clouds, far ridges */
  let g = x.createLinearGradient(0,0,0,H); g.addColorStop(0, dk); g.addColorStop(.58, mid); g.addColorStop(1, ink); x.fillStyle = g; x.fillRect(0,0,W,H);
  const lx = W*(.2+r()*.6), ly = H*(.16+r()*.16);
  const glow = (X, Y, R, col, a=1) => { const q = x.createRadialGradient(X,Y,0,X,Y,R); q.addColorStop(0, col); q.addColorStop(.12, col+'cc'); q.addColorStop(.4, col+'33'); q.addColorStop(1, 'transparent'); x.globalAlpha = a; x.fillStyle = q; x.fillRect(X-R,Y-R,R*2,R*2); x.globalAlpha = 1; };
  glow(lx, ly, W*.62, hi, .9);
  for (let i=0;i<50;i++){ x.fillStyle = hi + (r()<.3 ? 'bb' : '44'); x.fillRect(r()*W, r()*H*.5, 1.3, 1.3); }
  for (let i=0;i<7;i++){ x.fillStyle = mixc(mid, hi, .3) + '22'; x.beginPath(); x.ellipse(r()*W, H*(.12+r()*.36), 30+r()*50, 4+r()*7, 0, 0, 7); x.fill(); }
  const horizon = H*(land ? .52 : .6), style = Math.floor(r()*3);
  for (let L=0;L<3;L++){ const y0 = horizon + L*H*.1, col = L===2 ? mixc(ink, dk, .35) : mixc(dk, mid, L ? .25 : .6), ph = r()*9; x.fillStyle = col; x.beginPath(); x.moveTo(0,H);
    for (let X=0; X<=W; X+=4){ let y = y0 - Math.sin(X/W*(4+L*3)+ph)*H*.05; if (style===0) y -= Math.abs(Math.sin(X/W*13+ph))*H*.07*(2.4-L); else if (style===1) y -= ((Math.sin(X*.9+ph)>.2) ? H*.06*(2.2-L) : 0); else y -= (Math.sin(X/W*40+ph)>.86 ? H*.14*(2-L) : 0); x.lineTo(X, y); }
    x.lineTo(W,H); x.fill(); x.fillStyle = hi+'10'; x.fillRect(0, y0+2, W, H*.05); }
  /* subject */
  const by = H*.94, s = H/104; x.save(); x.translate(W/2 + (r()-.5)*10, by); x.scale(s, s);
  const body = () => { const q = x.createLinearGradient(lx < W/2 ? -34 : 34, -92, lx < W/2 ? 30 : -30, 0); q.addColorStop(0, mixc(mid, hi, .35)); q.addColorStop(.35, mixc(mid, ink, .55)); q.addColorStop(1, ink); return q; };
  const S = (path, fill) => { x.beginPath(); path(); x.fillStyle = fill || body(); x.fill(); x.strokeStyle = hi; x.globalAlpha = .45; x.lineWidth = .9; x.stroke(); x.globalAlpha = 1; };
  const Ln = (a, b, c2, d2, w, col) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d2); x.strokeStyle = col || mixc(ink, mid, .3); x.lineWidth = w; x.lineCap = 'round'; x.stroke(); };
  const orb = (X, Y, R, col) => { x.save(); x.shadowColor = col || hi; x.shadowBlur = 14; x.fillStyle = col || hi; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.restore(); };
  const eyes = (X, Y, d, col) => { orb(X-d, Y, 1.5, col); orb(X+d, Y, 1.5, col); };
  const eyec = r() < .5 ? '#ffd24a' : (cols[0]==='B' ? '#ff5a7a' : '#eafcff');
  const wings = (bat) => { for (const d of [-1,1]) S(()=>{ x.moveTo(d*6,-58); x.bezierCurveTo(d*26,-108,d*64,-96,d*70,-50); if (bat){ x.lineTo(d*56,-58); x.lineTo(d*50,-36); x.lineTo(d*38,-50); x.lineTo(d*30,-28); x.lineTo(d*20,-44); } else { x.bezierCurveTo(d*56,-56,d*46,-40,d*40,-26); x.bezierCurveTo(d*30,-42,d*18,-38,d*8,-34); } x.closePath(); }, bat ? undefined : mixc(hi, mid, .35)); };
  const fig = o => { const k = o.big ? 1.2 : 1; x.save(); x.scale(k, k);
    if (o.rays){ x.save(); x.globalAlpha = .22; x.fillStyle = hi; for (let i=0;i<9;i++){ const a = -Math.PI + i/8*Math.PI; x.beginPath(); x.moveTo(0,-62); x.lineTo(Math.cos(a-.06)*120, -62+Math.sin(a-.06)*120); x.lineTo(Math.cos(a+.06)*120, -62+Math.sin(a+.06)*120); x.fill(); } x.restore(); }
    if (o.wings) wings(o.wings==='bat');
    if (o.cape) S(()=>{ x.moveTo(-10,-60); x.bezierCurveTo(-36,-40,-30,-12,-38,0); x.lineTo(36,0); x.bezierCurveTo(30,-14,34,-40,10,-60); }, mixc(ink, P1[1], .35));
    if (o.robe) S(()=>{ x.moveTo(-11,-62); x.quadraticCurveTo(-20,-20,-21,0); x.lineTo(21,0); x.quadraticCurveTo(20,-20,11,-62); });
    else S(()=>{ x.moveTo(-12,-62); x.lineTo(-13,-30); x.lineTo(-11,0); x.lineTo(-3,0); x.lineTo(0,-26); x.lineTo(3,0); x.lineTo(11,0); x.lineTo(13,-30); x.lineTo(12,-62); });
    Ln(-12,-58,-22,-34,5); Ln(12,-58,24,-42,5);
    S(()=>x.arc(0,-72,9,0,7));
    if (o.hood) S(()=>{ x.moveTo(-13,-64); x.quadraticCurveTo(0,-98,13,-64); x.quadraticCurveTo(0,-76,-13,-64); });
    if (o.horns){ Ln(-6,-79,-15,-93,2.6); Ln(6,-79,15,-93,2.6); }
    if (o.crown){ x.fillStyle = '#f0c45a'; for (let i=-1;i<=1;i++){ x.beginPath(); x.moveTo(i*5-3,-80); x.lineTo(i*5,-88); x.lineTo(i*5+3,-80); x.fill(); } }
    if (o.halo){ x.save(); x.shadowColor = hi; x.shadowBlur = 10; x.strokeStyle = hi; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0,-86,10,3,0,0,7); x.stroke(); x.restore(); }
    eyes(0,-73,3.2,eyec);
    if (o.prop==='staff'){ Ln(25,0,25,-94,2.2,'#3a2a1c'); orb(25,-97,4.5); }
    if (o.prop==='sword'){ Ln(24,-42,42,-90,3,'#dfe3ee'); Ln(20,-48,30,-40,3,'#8a6a3a'); }
    if (o.prop==='bow'){ x.strokeStyle = '#8a6a3a'; x.lineWidth = 2; x.beginPath(); x.arc(22,-44,22,-1.2,1.2); x.stroke(); Ln(30,-64,30,-24,.7,'#eee'); }
    if (o.prop==='blades'){ Ln(24,-42,34,-62,2,'#dfe3ee'); Ln(-22,-34,-32,-54,2,'#dfe3ee'); }
    if (o.shield) S(()=>{ x.moveTo(-32,-50); x.lineTo(-14,-50); x.lineTo(-14,-34); x.quadraticCurveTo(-23,-20,-32,-34); x.closePath(); }, mixc(mid, hi, .25));
    x.restore(); };
  const has = (...k) => k.some(w => sub.includes(w));
  switch (kind){
    case 'humanoid': case 'walker': case 'zombie': case 'vampire': case 'giant': {
      const o = {big: kind==='giant' || legend, rays: legend || kind==='walker'};
      if (has('wizard','shaman','warlock','druid','cleric','advisor','sorcerer','scientist','artificer') || kind==='walker'){ o.robe = 1; o.prop = 'staff'; o.hood = r()<.6; }
      else if (has('knight','soldier','warrior','berserker','samurai','barbarian','astartes')){ o.prop = 'sword'; o.shield = r()<.6; }
      else if (has('archer','ranger','scout')) o.prop = 'bow';
      else if (has('rogue','assassin','ninja','pirate')){ o.prop = 'blades'; o.hood = 1; }
      else if (r()<.5){ o.robe = 1; o.hood = r()<.5; }
      if (kind==='vampire'){ o.cape = 1; } if (has('cleric','angel')) o.halo = 1; if (has('devil','tiefling','minotaur')) o.horns = 1; if (legend && r()<.5) o.crown = 1; if (legend) o.cape = 1;
      if (kind==='zombie'){ x.rotate(-.08); }
      fig(o); break; }
    case 'winged': fig({big:1, wings: /demon|devil/.test(sub) ? 'bat' : 'bird', horns: /demon|devil/.test(sub), halo: /angel|archon/.test(sub), prop: /angel/.test(sub) ? 'sword' : null, rays: 1, robe: 1}); break;
    case 'dragon': case 'hydra': {
      wings(true);
      S(()=>{ x.moveTo(-34,0); x.bezierCurveTo(-44,-30,-20,-50,4,-46); x.bezierCurveTo(28,-44,34,-20,30,0); });
      const heads = kind==='hydra' ? 3 + Math.floor(r()*2) : 1;
      for (let h=0;h<heads;h++){ const ox = heads>1 ? -24+h*14 : 14, top = -84 - (h%2)*10; S(()=>{ x.moveTo(ox-5,-40); x.quadraticCurveTo(ox-8,top+16,ox+2,top); x.lineTo(ox+18,top+6); x.lineTo(ox+6,top+12); x.quadraticCurveTo(ox+6,-50,ox+8,-40); }); orb(ox+6,top+5,1.5,eyec); if (kind==='dragon'){ Ln(ox+2,top,ox-6,top-10,2); x.save(); x.globalAlpha = .8; glow(ox+30,top+12,22,'#ffb04a',.8); x.restore(); } }
      x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.moveTo(-32,-8); x.quadraticCurveTo(-58,-10,-62,-30); x.stroke(); break; }
    case 'beast': {
      S(()=>{ x.moveTo(-34,-14); x.bezierCurveTo(-36,-44,-6,-48,12,-42); x.lineTo(24,-52); x.lineTo(38,-46); x.lineTo(40,-32); x.lineTo(26,-26); x.lineTo(22,0); x.lineTo(14,0); x.lineTo(12,-18); x.lineTo(-18,-18); x.lineTo(-22,0); x.lineTo(-30,0); x.closePath(); });
      Ln(26,-52,22,-62,3); Ln(34,-50,36,-60,3); orb(33,-42,1.5,eyec); x.strokeStyle = ink; x.lineWidth = 4; x.beginPath(); x.moveTo(-34,-30); x.quadraticCurveTo(-50,-40,-48,-56); x.stroke(); break; }
    case 'serpent': { x.lineCap = 'round'; x.strokeStyle = mixc(mid, ink, .5); x.lineWidth = 11; x.beginPath(); x.moveTo(-50,-4); x.bezierCurveTo(-20,-40,-10,10,10,-20); x.bezierCurveTo(26,-44,6,-64,24,-78); x.stroke(); x.strokeStyle = hi; x.globalAlpha = .35; x.lineWidth = 1.4; x.stroke(); x.globalAlpha = 1; S(()=>x.ellipse(27,-82,9,6,-.5,0,7)); orb(30,-84,1.5,eyec); break; }
    case 'flyer': { x.translate(0,-36); for (const d of [-1,1]) S(()=>{ x.moveTo(0,-20); x.quadraticCurveTo(d*30,-52,d*58,-28); x.quadraticCurveTo(d*34,-30,d*8,-10); x.closePath(); }); S(()=>x.ellipse(0,-16,7,11,0,0,7)); S(()=>x.arc(0,-30,5,0,7)); orb(2,-31,1.2,eyec); break; }
    case 'insect': { S(()=>x.ellipse(-6,-22,22,13,0,0,7)); S(()=>x.ellipse(20,-28,9,8,0,0,7)); for (let i=0;i<4;i++){ Ln(-20+i*10,-18,-30+i*12,0,2); Ln(-20+i*10,-18,-26+i*14,-40,1.6); } eyes(22,-30,3,eyec); break; }
    case 'horror': { S(()=>{ x.moveTo(-26,0); x.bezierCurveTo(-36,-40,-18,-64,-6,-68); x.lineTo(-16,-88); x.lineTo(-2,-74); x.lineTo(6,-92); x.lineTo(9,-72); x.bezierCurveTo(28,-62,36,-36,28,0); });
      const ne = 2 + Math.floor(r()*3); for (let i=0;i<ne;i++) orb(-10+i*20/(ne-1||1), -56 - (i%2)*6, 1.8, eyec);
      x.strokeStyle = ink; x.lineWidth = 4; x.lineCap = 'round'; for (let i=0;i<5;i++){ x.beginPath(); x.moveTo(-20+i*10,-22); x.quadraticCurveTo(-52+i*26,-34,-60+i*30,-8-r()*26); x.stroke(); } break; }
    case 'spirit': { x.globalAlpha = .85; S(()=>{ x.moveTo(-16,-70); x.quadraticCurveTo(0,-98,16,-70); x.bezierCurveTo(22,-40,10,-20,18,0); x.quadraticCurveTo(6,-10,0,0); x.quadraticCurveTo(-6,-10,-18,0); x.bezierCurveTo(-10,-20,-22,-40,-16,-70); }, mixc(hi, mid, .5)); x.globalAlpha = 1; x.fillStyle = ink; x.beginPath(); x.ellipse(-5,-70,3,4.5,0,0,7); x.ellipse(5,-70,3,4.5,0,0,7); x.fill(); glow(0,-50,50,hi,.35); break; }
    case 'construct': { S(()=>x.rect(-18,-58,36,36)); S(()=>x.rect(-10,-78,20,18)); S(()=>x.rect(-30,-56,10,30)); S(()=>x.rect(20,-56,10,30)); S(()=>x.rect(-14,-22,10,22)); S(()=>x.rect(4,-22,10,22)); eyes(0,-70,4,eyec); orb(0,-40,4); break; }
    case 'plant': { S(()=>{ x.moveTo(-8,0); x.quadraticCurveTo(-4,-30,-10,-50); x.lineTo(10,-50); x.quadraticCurveTo(4,-30,8,0); }, mixc('#3a2414', ink, .3)); for (let i=0;i<7;i++){ const a = -2.8 + i*.42, R2 = 20+r()*10; S(()=>x.ellipse(Math.cos(a)*24, -62+Math.sin(a)*14, R2, R2*.7, a, 0, 7), mixc(PAL3.G[1], ink, .25+r()*.4)); } eyes(0,-34,4,eyec); break; }
    case 'skull': { S(()=>{ x.ellipse(0,-50,25,25,0,0,7); }, mixc('#e9dfc8', mid, .35)); S(()=>x.rect(-14,-30,28,14), mixc('#e9dfc8', mid, .45)); x.fillStyle = ink; x.beginPath(); x.ellipse(-9,-50,6,8,0,0,7); x.ellipse(9,-50,6,8,0,0,7); x.fill(); orb(-9,-49,2.4,hi); orb(9,-49,2.4,hi); x.fillStyle = ink; x.beginPath(); x.moveTo(0,-40); x.lineTo(-3,-33); x.lineTo(3,-33); x.fill(); for (let i=-9;i<=9;i+=6) x.fillRect(i-1,-24,2,7);
      for (const cx of [-48,-34,34,48]){ x.fillStyle = '#d9cfb4'; x.fillRect(cx-2,-20+Math.abs(cx)/6,4,22); orb(cx,-25+Math.abs(cx)/6,2.6,'#ffd27a'); } break; }
    case 'eye': { S(()=>{ x.moveTo(-44,-46); x.quadraticCurveTo(0,-84,44,-46); x.quadraticCurveTo(0,-8,-44,-46); }, '#e9e2d0'); S(()=>x.arc(0,-46,15,0,7), mixc(mid, hi, .3)); x.fillStyle = ink; x.beginPath(); x.arc(0,-46,7,0,7); x.fill(); orb(-4,-51,2,'#fff'); for (let i=-3;i<=3;i++) Ln(i*12,-74-Math.abs(i)*-3,i*15,-90+Math.abs(i)*4,1.2,hi); break; }
    case 'fire': { for (let k=0;k<6;k++){ const fx = -34+k*14, h = 40+r()*50; for (const [col, sc] of [['#e04a2a',1],['#ff8a3a',.7],['#ffe08a',.4]]){ x.fillStyle = col; x.beginPath(); x.moveTo(fx-9*sc,0); x.quadraticCurveTo(fx-12*sc,-h*sc*.5,fx+(r()-.5)*8,-h*sc); x.quadraticCurveTo(fx+12*sc,-h*sc*.5,fx+9*sc,0); x.fill(); } } glow(0,-30,70,'#ff8a3a',.5); break; }
    case 'swirl': { x.lineCap = 'round'; for (let k=0;k<3;k++){ x.beginPath(); for (let t=0;t<16;t+=.2){ const rad = 3+t*2.6; x.lineTo(Math.cos(t+k*2.1)*rad, -48+Math.sin(t+k*2.1)*rad*.8); } x.strokeStyle = k ? hi : mixc(mid, hi, .5); x.globalAlpha = .75; x.lineWidth = 2.6-k*.6; x.stroke(); } x.globalAlpha = 1; orb(0,-48,5); break; }
    case 'grow': { for (let k=0;k<4;k++){ let X = -24+k*16, Y = 0; x.strokeStyle = '#3f8f3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X,Y); for (let i=0;i<14+k*3;i++){ Y -= 5; X += Math.sin(i*.7+k)*3; x.lineTo(X,Y); if (i%3===1){ x.fillStyle = '#82d66d'; x.fillRect(X+2,Y,6,3); x.fillRect(X-8,Y+2,6,3); } } x.stroke(); orb(X,Y-3,3.5,PAL3.G[2]); } break; }
    case 'rise': { S(()=>x.ellipse(0,-2,46,10,0,0,7), mixc(ink,'#3a2a1c',.5)); S(()=>{ x.moveTo(-8,-6); x.lineTo(-7,-52); x.lineTo(-12,-74); x.lineTo(-7,-76); x.lineTo(-3,-58); x.lineTo(-1,-80); x.lineTo(4,-80); x.lineTo(4,-58); x.lineTo(9,-76); x.lineTo(13,-74); x.lineTo(9,-52); x.lineTo(16,-60); x.lineTo(19,-56); x.lineTo(10,-40); x.lineTo(9,-6); x.closePath(); }, mixc('#c9d4b8', mid, .4)); glow(0,-6,54,hi,.5); break; }
    case 'ritual': { x.save(); x.shadowColor = hi; x.shadowBlur = 16; x.strokeStyle = hi; x.lineWidth = 2; x.beginPath(); x.ellipse(0,-14,50,13,0,0,7); x.stroke(); for (let i=0;i<5;i++){ const a = i/5*6.283-1.57, b = (i+2)/5*6.283-1.57; x.beginPath(); x.moveTo(Math.cos(a)*50,-14+Math.sin(a)*13); x.lineTo(Math.cos(b)*50,-14+Math.sin(b)*13); x.stroke(); } x.restore(); const q = x.createLinearGradient(0,-96,0,-14); q.addColorStop(0,'transparent'); q.addColorStop(1,hi+'aa'); x.fillStyle = q; x.beginPath(); x.moveTo(-9,-96); x.lineTo(9,-96); x.lineTo(36,-14); x.lineTo(-36,-14); x.fill(); for (const cx of [-50,50]){ x.fillStyle = '#d9cfb4'; x.fillRect(cx-2,-30,4,18); orb(cx,-34,2.4,'#ffd27a'); } break; }
    case 'rift': { x.save(); x.shadowColor = '#ffb04a'; x.shadowBlur = 22; x.fillStyle = '#ffe08a'; x.beginPath(); x.moveTo(-6,0); x.lineTo(-14,-30); x.lineTo(-2,-50); x.lineTo(-10,-84); x.lineTo(8,-52); x.lineTo(0,-32); x.lineTo(12,0); x.fill(); x.restore(); glow(0,-40,70,'#ff7a2a',.55); for (let i=0;i<10;i++){ S(()=>{ const X = (r()-.5)*90, Y = -r()*80; x.rect(X,Y,3+r()*6,3+r()*6); }); } break; }
    case 'gem': { const q = x.createLinearGradient(-24,-80,24,-10); q.addColorStop(0,hi); q.addColorStop(.5,mid); q.addColorStop(1,ink); S(()=>{ x.moveTo(0,-82); x.lineTo(26,-52); x.lineTo(0,-10); x.lineTo(-26,-52); x.closePath(); }, q); x.fillStyle = '#ffffff66'; x.beginPath(); x.moveTo(0,-82); x.lineTo(-26,-52); x.lineTo(0,-46); x.fill(); Ln(-26,-52,26,-52,.8,hi); glow(0,-50,56,hi,.4); break; }
    case 'amulet': { x.save(); x.shadowColor = '#ffd27a'; x.shadowBlur = 14; x.strokeStyle = '#e8b84a'; x.lineWidth = 7; x.beginPath(); x.ellipse(0,-44,24,26,0,0,7); x.stroke(); x.strokeStyle = '#fff3b0'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(-2,-46,24,26,0,3.4,5.2); x.stroke(); x.restore(); orb(0,-70,5,hi); break; }
    case 'weapon': { Ln(-28,-6,30,-88,5,'#dfe3ee'); Ln(-26,-4,32,-86,1.4,'#fff'); Ln(-36,-26,-12,-8,4,'#8a6a3a'); orb(-32,-2,4,mid); glow(30,-88,24,hi,.6); break; }
    case 'armor': case 'boots': { S(()=>{ x.moveTo(-30,-78); x.lineTo(30,-78); x.lineTo(30,-40); x.quadraticCurveTo(0,-4,-30,-40); x.closePath(); }, mixc(mid, hi, .2)); S(()=>{ x.moveTo(0,-70); x.lineTo(8,-54); x.lineTo(0,-26); x.lineTo(-8,-54); x.closePath(); }, hi); break; }
    case 'book': { S(()=>{ x.moveTo(-40,-24); x.quadraticCurveTo(-20,-34,0,-24); x.quadraticCurveTo(20,-34,40,-24); x.lineTo(40,-62); x.quadraticCurveTo(20,-72,0,-62); x.quadraticCurveTo(-20,-72,-40,-62); x.closePath(); }, '#e6dcc6'); Ln(0,-62,0,-24,1.2,'#6b5230'); for (let y=-56;y<-30;y+=5){ Ln(-34,y,-6,y-2,.7,'#7a6a52'); Ln(6,y-2,34,y,.7,'#7a6a52'); } glow(0,-70,50,hi,.5); for (let i=0;i<6;i++) orb((r()-.5)*60,-70-r()*24,1.2,hi); break; }
    case 'relic': { S(()=>{ x.moveTo(-22,-70); x.lineTo(22,-70); x.quadraticCurveTo(20,-40,4,-34); x.lineTo(4,-12); x.lineTo(16,-4); x.lineTo(-16,-4); x.lineTo(-4,-12); x.lineTo(-4,-34); x.quadraticCurveTo(-20,-40,-22,-70); }, mixc('#c79a34', ink, .3)); x.fillStyle = hi; x.beginPath(); x.ellipse(0,-70,22,5,0,0,7); x.fill(); glow(0,-74,40,hi,.6); break; }
    case 'banner': { Ln(-20,0,-20,-94,3,'#8a6a3a'); S(()=>{ x.moveTo(-20,-90); x.lineTo(30,-86); x.lineTo(30,-34); x.lineTo(5,-44); x.lineTo(-20,-34); x.closePath(); }, mixc(mid, hi, .15)); orb(5,-66,6); break; }
    case 'tower': { S(()=>{ x.moveTo(-16,0); x.lineTo(-11,-72); x.lineTo(-18,-78); x.lineTo(0,-102); x.lineTo(18,-78); x.lineTo(11,-72); x.lineTo(16,0); }); for (const y of [-62,-40,-20]) orb(0,y,2.4,'#ffd27a'); break; }
    case 'land': {
      const t = ['Plains','Island','Swamp','Mountain','Forest'].find(q => safe(()=>subOf(c).includes(q), false)) || (/tower|spire|citadel|temple|castle|keep|vault|shrine|sanctum|tomb|city/.test(nm) ? 'Tower' : /cave|cavern|crypt|grave|catacomb|pit|mine/.test(nm) ? 'Cave' : /sea|shore|bay|river|lake|reef|delta|strand|falls|pool|mere|flood|fountain/.test(nm) ? 'Island' : /marsh|fen|bog|mire|swamp/.test(nm) ? 'Swamp' : /wood|grove|garden|thicket|glade|jungle|forest|orchard/.test(nm) ? 'Forest' : /mesa|peak|mount|foothill|furnace|badland|plateau|tarn|springs/.test(nm) ? 'Mountain' : /heath|field|prairie|plain|steppe/.test(nm) ? 'Plains' : 'Ruins');
      if (t==='Mountain') for (let k=0;k<3;k++){ const px = -54+k*50+(r()-.5)*14, h = 60+r()*34; S(()=>{ x.moveTo(px-42,0); x.lineTo(px,-h); x.lineTo(px+42,0); }); x.fillStyle = '#f2ece0'; x.beginPath(); x.moveTo(px,-h); x.lineTo(px-8,-h+12); x.lineTo(px+2,-h+8); x.lineTo(px+9,-h+13); x.fill(); }
      if (t==='Forest') for (let k=0;k<9;k++){ const px = -84+k*21+(r()-.5)*8, h = 44+r()*44; S(()=>{ x.moveTo(px,-h); x.lineTo(px+13,-h*.45); x.lineTo(px+7,-h*.45); x.lineTo(px+16,0); x.lineTo(px-16,0); x.lineTo(px-7,-h*.45); x.lineTo(px-13,-h*.45); x.closePath(); }, mixc(PAL3.G[1], ink, .35+r()*.4)); }
      if (t==='Island'){ const q = x.createLinearGradient(0,-40,0,6); q.addColorStop(0, mixc(PAL3.U[1], hi, .25)); q.addColorStop(1, PAL3.U[0]); x.fillStyle = q; x.fillRect(-110,-40,220,50); for (let i=0;i<26;i++){ x.fillStyle = hi+'55'; x.fillRect(-100+r()*200,-38+r()*40,6+r()*16,1); } S(()=>x.ellipse(18,-40,34,9,0,3.14,6.28)); Ln(18,-48,18,-70,2); S(()=>x.ellipse(18,-72,12,6,0,0,7), mixc(PAL3.G[1], ink, .3)); }
      if (t==='Swamp'){ x.fillStyle = mixc('#1c2418', ink, .2); x.fillRect(-110,-22,220,30); for (let k=0;k<3;k++){ const px = -50+k*46+(r()-.5)*16; Ln(px,0,px,-70-r()*20,4); Ln(px,-44,px-18,-62,2.4); Ln(px,-56,px+16,-76,2.4); } for (let i=0;i<5;i++){ x.fillStyle = hi+'18'; x.beginPath(); x.ellipse(-80+r()*160,-18-r()*16,40,5,0,0,7); x.fill(); } }
      if (t==='Plains'){ for (let y=-34;y<6;y+=4){ x.fillStyle = mixc('#e6cf7a', '#8a6a2a', (y+34)/40) + 'cc'; x.fillRect(-110,y,220,3); } glow(lx/s-W/2/s, -84, 50, '#fff0b0', .8); }
      if (t==='Tower'){ S(()=>{ x.moveTo(-16,0); x.lineTo(-11,-72); x.lineTo(-18,-78); x.lineTo(0,-102); x.lineTo(18,-78); x.lineTo(11,-72); x.lineTo(16,0); }); for (const y of [-62,-40,-20]) orb(0,y,2.4,'#ffd27a'); S(()=>x.rect(-46,-34,18,34)); S(()=>x.rect(30,-26,16,26)); }
      if (t==='Cave'){ S(()=>{ x.moveTo(-60,0); x.quadraticCurveTo(-50,-80,0,-84); x.quadraticCurveTo(50,-80,60,0); }); x.fillStyle = '#020204'; x.beginPath(); x.moveTo(-28,0); x.quadraticCurveTo(-24,-52,0,-54); x.quadraticCurveTo(24,-52,28,0); x.fill(); glow(0,-16,34,hi,.35); }
      if (t==='Ruins') for (let k=0;k<5;k++){ const px = -60+k*30, h = 30+r()*50; S(()=>x.rect(px-6,-h,12,h)); S(()=>x.rect(px-9,-h-4,18,5)); }
      break; }
    default: { x.save(); x.shadowColor = hi; x.shadowBlur = 14; x.strokeStyle = hi; x.lineWidth = 1.8; x.beginPath(); x.arc(0,-48,30,0,7); x.stroke(); x.beginPath(); x.arc(0,-48,22,0,7); x.stroke(); for (let i=0;i<3;i++){ const a = i/3*6.283-1.57; x.beginPath(); x.moveTo(Math.cos(a)*30,-48+Math.sin(a)*30); x.lineTo(Math.cos(a+2.09)*30,-48+Math.sin(a+2.09)*30); x.stroke(); } x.restore(); orb(0,-48,5); }
  }
  x.restore();
  /* motes, vignette, grain */
  const ember = cols.includes('R') ? '#ffb04a' : hi;
  for (let i=0;i<34;i++){ x.fillStyle = ember + '88'; x.beginPath(); x.arc(r()*W, H*.3+r()*H*.7, .4+r()*1.3, 0, 7); x.fill(); }
  g = x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.75); g.addColorStop(0,'transparent'); g.addColorStop(1,'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(0,0,W,H);
  const d = x.getImageData(0,0,W,H); for (let i=0;i<d.data.length;i+=4){ const n = (r()-.5)*14; d.data[i] += n; d.data[i+1] += n; d.data[i+2] += n; } x.putImageData(d,0,0);
  return IMG[key] = cv.toDataURL('image/jpeg', .84);
}
const _sprite = sprite;
sprite = function(c){ try { return sprite3(c); } catch(e){ return _sprite(c); } };
artOf = function(name){ if (ART[name]) return ART[name]; try { dsEnsure([name]); ART[name] = sprite(fakeCard(name)); } catch(_){ ART[name] = ''; } return ART[name]; };
for (const k of Object.keys(ART)) delete ART[k];

/* ================= colour key for a card name (menus) ================= */
function ckey(n){ const e = cinfo(n); if ((e.types||[]).includes('Land')) return 'L'; const s = new Set(); for (const tok of String(e.cost||'').split(/\s+/)) for (const ch of tok) if ('WUBRG'.includes(ch)) s.add(ch); if (!s.size && e.colorsOverride) return ({white:'W',blue:'U',black:'B',red:'R',green:'G'})[String(e.colorsOverride).split(',')[0]] || 'C'; return s.size===0 ? 'C' : s.size>1 ? 'M' : [...s][0]; }
function mvOf(n){ let m = 0; for (const t of String(cinfo(n).cost||'').split(/\s+/).filter(Boolean)){ const d = t.match(/^\d+/); if (d) m += +d[0]; else if (!/^X$/i.test(t)) m += 1; } return m; }
function costSyms(n){ return String(cinfo(n).cost||'').split(/\s+/).filter(Boolean).map(t=>safe(()=>sym(t.replace(/[{}]/g,'')), t)).join(''); }
const _cv = dsCardView;
dsCardView = function(n){ _cv(n); if (DS.modal) DS.modal = DS.modal.replace('<div class="cview">', `<div class="cview" style="--tex:var(--tex${ckey(n)})">`); dsRender(); };

/* ================= centre-stage response prompt ================= */
const RSP = {hid:null, seen:null};
function respond(){
  let el = document.getElementById('respond');
  const on = safe(()=>DUEL.on && G && !G.over && U.waiting && !U.targeting && !U.busy && !DUEL.spectate && G.stack.length && G.stack[G.stack.length-1].ctrl!==ME, false);
  const top = on ? G.stack[G.stack.length-1] : null;
  if (!top || RSP.hid===top.id){ if (el) el.remove(); return; }
  const c = top.card || top.src, spell = top.kind==='spell';
  const nm = spell ? cname(top.card) + (top.copy ? ' (copy)' : '') : (top.srcName || 'Ability');
  const who = safe(()=>P(top.ctrl).name, 'Opponent');
  const txt = spell ? safe(()=>textHTML(defOf(top.card).text), '') : esc(top.label || top.desc || 'Ability');
  const tg = safe(()=>(top.targets||[]).filter(Boolean).map(refLabel).join(', '), '');
  const can = safe(()=>castableCards(P(ME)).filter(q=>castCheck(P(ME),q).ok).length, 0);
  const html = `<div class="rart" style="--tex:${c ? `var(--tex${safe(()=>colorKey(c),'C')})` : 'var(--texC)'}">${c ? `<img src="${safe(()=>sprite(c),'')}" alt="">` : ''}</div>
    <div><div class="rk">${esc(who.toUpperCase())} ${spell ? 'CASTS' : top.kind==='trigger' ? 'TRIGGER' : 'ACTIVATES'}</div><h3>${esc(nm)}</h3><p class="rtx">${txt}</p>${tg ? `<p class="rtg">→ ${esc(tg)}</p>` : ''}</div>
    <div class="rb"><button class="btn" data-rsp="pass">PASS · LET IT RESOLVE<kbd>SPACE</kbd></button><button class="btn ghost" data-rsp="hold">RESPOND</button><small>${can ? `You can play ${can} card${can>1?'s':''} right now.` : 'Nothing in hand can be played right now.'}</small></div>`;
  if (!el){ el = document.createElement('div'); el.id = 'respond'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Opponent action: respond or pass'); document.body.appendChild(el);
    el.addEventListener('click', e=>{ const b = e.target.closest('[data-rsp]'); if (!b) return; e.stopPropagation(); const k = b.dataset.rsp; RSP.hid = RSP.cur; el.remove(); if (k==='pass'){ const p = document.querySelector('.prompt [data-act="pass"]'); if (p) p.click(); } else safe(()=>toast('Play a card or use an ability, or PASS on the right')); }); }
  if (el._h !== html){ el.innerHTML = html; el._h = html; }
  RSP.cur = top.id;
  if (RSP.seen !== top.id){ RSP.seen = top.id; safe(()=>sfxSafe('alert')); safe(()=>buzz(20)); }
}
(function(){ const _p = paint; paint = function(){ _p.apply(this, arguments); try { respond(); } catch(e){ console.error(e); } }; })();
setInterval(()=>{ try { respond(); } catch(_){} }, 400);

/* ================= deck upload ================= */
const ent = s => String(s).replace(/&amp;/g,'&').replace(/&apos;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
function normalizeList(txt){
  txt = String(txt||'').replace(/^﻿/, '');
  const head = txt.slice(0, 400);
  if (/<cockatrice_deck/i.test(head)){ const cmd = [], main = [];
    for (const z of txt.matchAll(/<zone\s+name="([^"]+)"[^>]*>([\s\S]*?)<\/zone>/gi)){ const cards = [...z[2].matchAll(/<card\b[^>]*>/gi)].map(m=>{ const q = (m[0].match(/number="(\d+)"/)||[])[1]||1, n = (m[0].match(/name="([^"]+)"/)||[])[1]; return n ? [+q, ent(n)] : null; }).filter(Boolean);
      const zn = z[1].toLowerCase(); if (zn==='main') main.push(...cards); else if (/command/.test(zn) || (zn==='side' && cards.reduce((a,c)=>a+c[0],0) <= 2)) cmd.push(...cards); }
    return (cmd.length ? 'Commander\n' + cmd.map(c=>c[0]+' '+c[1]).join('\n') + '\n\n' : '') + 'Deck\n' + main.map(c=>c[0]+' '+c[1]).join('\n'); }
  if (/<Deck[\s>]/i.test(head) && /<Cards\b/i.test(txt)){ const cmd = [], main = [];
    for (const m of txt.matchAll(/<Cards\b[^>]*>/gi)){ const q = +((m[0].match(/Quantity="(\d+)"/)||[])[1]||1), n = (m[0].match(/Name="([^"]+)"/)||[])[1]; if (!n) continue; (/Sideboard="true"/i.test(m[0]) ? cmd : main).push([q, ent(n)]); }
    const side = cmd.reduce((a,c)=>a+c[0],0);
    return (side && side <= 2 ? 'Commander\n' + cmd.map(c=>c[0]+' '+c[1]).join('\n') + '\n\n' : '') + 'Deck\n' + main.map(c=>c[0]+' '+c[1]).join('\n'); }
  if (/^\s*[{[]/.test(head)){ const j = safe(()=>JSON.parse(txt), null);
    if (j){ const cmd = [], main = []; const board = (o, out) => { for (const [k, v] of Object.entries(o||{})) out.push([(v && v.quantity)||1, (v && v.card && v.card.name) || k]); };
      if (j.mainboard || j.commanders){ board(j.commanders, cmd); board(j.mainboard, main); }
      else if (j.boards){ board(j.boards.commanders && j.boards.commanders.cards, cmd); board(j.boards.mainboard && j.boards.mainboard.cards, main); }
      else if (Array.isArray(j.cards)) for (const e of j.cards){ const n = safe(()=>e.card.oracleCard.name, null) || e.name; if (!n) continue; const cats = (e.categories||[]).join(' ').toLowerCase(); if (/maybe|side/.test(cats)) continue; (/commander/.test(cats) ? cmd : main).push([e.quantity||1, n]); }
      if (cmd.length || main.length) return (cmd.length ? 'Commander\n' + cmd.map(c=>c[0]+' '+c[1]).join('\n') + '\n\n' : '') + 'Deck\n' + main.map(c=>c[0]+' '+c[1]).join('\n'); } }
  return txt;
}
OV.normalizeList = normalizeList;
(function(){ const _parse = dsParse; dsParse = function(t){ return _parse(normalizeList(t)); }; })();
function lev(a, b, max){ if (Math.abs(a.length-b.length) > max) return max+1; let prev = Array.from({length:b.length+1}, (_,i)=>i); for (let i=1;i<=a.length;i++){ const cur = [i]; let best = i; for (let j=1;j<=b.length;j++){ cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1] + (a[i-1]===b[j-1] ? 0 : 1)); if (cur[j] < best) best = cur[j]; } if (best > max) return max+1; prev = cur; } return prev[b.length]; }
function suggest(raw){ const n = DS_NORM(raw); if (n.length < 3) return []; const max = Math.max(2, Math.floor(n.length*.3)), w = n.split(' ').sort((a,b)=>b.length-a.length)[0], out = [];
  for (const [k, name] of dsNames()){ let d; if (k.startsWith(n) || (n.length > 5 && k.includes(n))) d = .5; else if (k[0]===n[0] || (w.length > 4 && k.includes(w))){ d = lev(n, k, max); if (d > max){ if (w.length > 4 && k.includes(w) && k.split(',')[0]===n.split(',')[0]) d = max; else continue; } } else continue; out.push([d + Math.abs(k.length-n.length)*.01, name]); }
  return out.sort((a,b)=>a[0]-b[0]).slice(0,3).map(o=>o[1]); }
OV.suggest = suggest;
function startReview(text, name, id){
  const r = dsParse(text);
  if (!r.cmd.length && !r.cards.length && !r.missing.length){ dsToast('That file has no card list in it'); return false; }
  const pool = [...r.cmd, ...r.cards];
  let cmd = [...r.cmd], guessed = false; if (!cmd.length){ const lg = dsLegends(pool); if (lg.length){ cmd = [lg[0]]; guessed = true; } }
  const miss = r.missing.map(m=>{ const mm = m.match(/^(\d+) (.+)$/); const q = mm ? +mm[1] : 1, nm = mm ? mm[2] : m; const sug = suggest(nm); return {raw:m, q, name:nm, sug, pick: sug.length===1 && lev(DS_NORM(nm), DS_NORM(sug[0]), 2) <= 1 ? sug[0] : null}; });
  const old = id ? DS_DECKS.find(x=>x.id===id) : null;
  DS.review = {text, id: id||null, name: (name||'').trim() || (old && old.name) || '', pool, cmd, guessed, miss};
  if (dsRoute().page==='review') dsRender(); else dsGo('review');
  return true;
}
function nextQueued(){ const q = DS.queue||[]; while (q.length){ const f = q.shift(); if (startReview(f.text, f.name, null)) return true; } return false; }
function takeFiles(files){ files = [...files].filter(f=>f.size < 2e6); if (!files.length) return dsToast('No readable deck file there');
  Promise.all(files.map(f=>new Promise(res=>{ const rd = new FileReader(); rd.onload = ()=>res({name:f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' '), text:String(rd.result||'')}); rd.onerror = ()=>res(null); rd.readAsText(f); }))).then(list=>{ DS.queue = list.filter(Boolean); DS.qTotal = DS.queue.length; DS.qDone = 0; if (!nextQueued()) dsToast('No card lists found in those files'); }); }
PAGES.new = (id) => {
  const d = id ? DS_DECKS.find(x=>x.id===id) : null; const text = d ? (d.src || dsListText(d)) : (DS.draft||'');
  return `${d ? '' : `<div class="card dropz">${ico('upload')}<b>DROP DECK FILES HERE</b><p>One file or several. Each becomes its own deck.</p><div class="row2"><label class="ub primary">${ico('upload')} Choose files<input type="file" id="ovfile" multiple accept=".txt,.dec,.dek,.csv,.cod,.json,.mwdeck,text/plain,text/csv,application/json,text/xml" hidden></label><button class="ub" data-ds="paste">${ico('copy')} Paste from clipboard</button></div><p class="note">Moxfield, Archidekt, Arena, MTGO (.txt and .dek), Cockatrice (.cod), CSV and JSON exports.</p></div>`}
    <div class="card">${field(d ? 'Decklist for ' + escW(d.name) : 'Or type or paste a list', `<textarea id="dstext" class="in mono" rows="${d ? 14 : 9}" placeholder="Commander&#10;1 K'rrik, Son of Yawgmoth&#10;&#10;Deck&#10;1 Sol Ring&#10;1 Dark Ritual&#10;…">${escW(text)}</textarea>`, 'Put your commander under a <b>Commander</b> line. If there is none, you choose on the next screen.')}</div>
    <div class="cta"><button class="ub primary big" data-ov="check" data-v="${d ? d.id : ''}">${ico('search')} Check this list</button><p class="note">Nothing is saved until you have seen what matched. ${dsCount().toLocaleString()} cards known.</p></div>`;
};
PAGES.edit = PAGES.new;
TITLES.review = 'Check deck'; TABOF.review = 'decks';
PAGES.review = () => {
  const v = DS.review; if (!v) return `<div class="empty"><b>Nothing to check</b><p>Add a list first.</p><button class="ub primary" data-ds="nav" data-v="new">${ico('plus')} New deck</button></div>`;
  const cands = uniq([...v.cmd, ...dsLegends(v.pool)]).slice(0, 10);
  const fixedQ = v.miss.filter(m=>m.pick).reduce((a,m)=>a+m.q, 0), open = v.miss.filter(m=>!m.pick);
  const n = v.pool.length + fixedQ, pad = Math.max(0, 100 - n);
  const cards = v.pool.slice(); for (const c of v.cmd){ const i = cards.indexOf(c); if (i>=0) cards.splice(i,1); }
  return `${DS.qTotal > 1 ? `<p class="qnote">DECK ${DS.qDone+1} OF ${DS.qTotal}</p>` : ''}
    <div class="card">${field('Deck name', `<input id="ovname" class="in" maxlength="40" placeholder="${escW(v.cmd.map(c=>c.split(',')[0]).join(' + ') || 'Deck name')}" value="${escW(v.name)}">`)}
      <div class="rsum"><div><b>${n}</b><span>cards matched</span></div><div class="${open.length ? 'bad' : ''}"><b>${open.reduce((a,m)=>a+m.q,0)}</b><span>not found</span></div><div><b>${pad}</b><span>basics added</span></div></div>
      ${n > 100 ? `<p class="note">This list has ${n} cards. Commander decks are 100; you can trim it in the editor after saving.</p>` : ''}</div>
    <div class="card"><div class="fld"><label>Commander</label>${cands.length ? `<div class="cmdpick">${cands.map(c=>`<button class="cmdc ${v.cmd.includes(c)?'on':''}" data-ov="cmd" data-v="${escW(c)}">${artImg(c)}<span>${escW(c)}</span></button>`).join('')}</div>` : '<p class="note">No legendary creature in this list. Go back and add your commander under a Commander line.</p>'}
      <p class="note">${v.guessed ? 'No Commander line was found, so the first legend is selected. ' : ''}Tap to change. Two can be selected for partners.</p></div></div>
    ${v.miss.length ? `<div class="card ${open.length ? 'warn' : ''}"><div class="fld"><label>${v.miss.length} name${v.miss.length>1?'s':''} not recognised</label><div class="miss">${v.miss.map((m,i)=>`<div class="mrow ${m.pick?'fixed':''}"><b>${m.q>1 ? m.q+'× ' : ''}${escW(m.name)}</b>${m.sug.map(s=>`<button class="sug ${m.pick===s?'on':''}" data-ov="fix" data-i="${i}" data-v="${escW(s)}">${escW(s)}</button>`).join('')}<button class="sug skip ${m.pick?'':'on'}" data-ov="fix" data-i="${i}" data-v="">Leave out</button>${m.sug.length ? '' : '<i>NO CLOSE MATCH IN THE GAME</i>'}</div>`).join('')}</div>
      <p class="note">Pick the card you meant, or leave it out. Left-out cards are listed on the deck page.</p></div></div>` : ''}
    <div class="card"><details class="matched"><summary>SHOW THE ${n} MATCHED CARDS</summary>${listHTML(v.cmd, cards.concat(...v.miss.filter(m=>m.pick).map(m=>Array(m.q).fill(m.pick))))}</details></div>
    <div class="cta"><button class="ub primary big" data-ov="savedeck" ${v.cmd.length ? '' : 'disabled'}>${ico('check')} ${v.id ? 'Save changes' : 'Save deck'}</button><div class="row2"><button class="ub ghost" data-ov="backlist">Back to the list</button>${(DS.queue||[]).length ? `<button class="ub ghost" data-ov="skipdeck">Skip this deck</button>` : ''}</div></div>`;
};
function saveReview(){
  const v = DS.review; if (!v || !v.cmd.length) return;
  const cards = v.pool.slice(); for (const c of v.cmd){ const i = cards.indexOf(c); if (i>=0) cards.splice(i,1); }
  const missing = []; for (const m of v.miss){ if (m.pick){ dsEnsure([m.pick]); for (let k=0;k<m.q;k++) cards.push(m.pick); } else missing.push(m.raw); }
  dsEnsure(v.cmd.concat(cards));
  const nm = (v.name||'').trim() || v.cmd.map(c=>c.split(',')[0]).join(' + ');
  let d = v.id ? DS_DECKS.find(x=>x.id===v.id) : null;
  if (d) Object.assign(d, {name:nm, cmd:v.cmd.slice(), cards, missing, t:Date.now()});
  else { d = {id:Date.now().toString(36) + Math.floor(Math.random()*1296).toString(36), name:nm, cmd:v.cmd.slice(), cards, missing, t:Date.now()}; DS_DECKS.unshift(d); }
  d.src = dsListText(d); dsSave(); DS.mine = 'U_'+d.id; dsSaveSet(); DS.draft = ''; DS.draftName = ''; DS.review = null; DS.qDone = (DS.qDone||0) + 1;
  if (nextQueued()){ dsToast(`Saved “${escW(nm)}”. Next deck.`); return; }
  dsToast(`Saved “${escW(nm)}”`); history.replaceState(null, '', '#/deck/'+d.id); dsRender(); host().scrollTop = 0;
}
document.addEventListener('change', e=>{ const el = e.target; if (el && el.id==='ovfile' && el.files && el.files.length) takeFiles(el.files); });
document.addEventListener('input', e=>{ const el = e.target; if (el && el.id==='ovname' && DS.review) DS.review.name = el.value; });
let dragN = 0;
const hasFiles = e => e.dataTransfer && [...(e.dataTransfer.types||[])].includes('Files');
window.addEventListener('dragenter', e=>{ if (W.mode==='duel' || !hasFiles(e)) return; dragN++; document.body.classList.add('dropping'); }, true);
window.addEventListener('dragleave', e=>{ if (!hasFiles(e)) return; dragN = Math.max(0, dragN-1); if (!dragN) document.body.classList.remove('dropping'); }, true);
window.addEventListener('dragover', e=>{ if (W.mode!=='duel' && hasFiles(e)){ e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener('drop', e=>{ dragN = 0; document.body.classList.remove('dropping'); if (W.mode==='duel' || !hasFiles(e)) return; e.preventDefault(); e.stopPropagation(); takeFiles(e.dataTransfer.files); }, true);
{ const o = document.createElement('div'); o.id = 'ovdrop'; o.textContent = 'DROP TO ADD DECKS'; document.body.appendChild(o); }

/* ================= deckbuilder: visual card browser ================= */
const BTYPES = ['Creature','Instant','Sorcery','Artifact','Enchantment','Land','Planeswalker'];
const BMV = [['', 'Any'], ['1','0–1'], ['2','2'], ['3','3'], ['4','4'], ['5','5'], ['6','6+']];
function browse(raw){
  const f = DS.bf = DS.bf || {ci:true, type:'', mv:'', text:false}; const q = DS_NORM(DS.addq||''), lim = DS.bn || 24;
  if (!q && !f.type && !f.mv) return {list:[], more:false, idle:true};
  const a = [], b = [];
  for (const [k, n] of dsNames()){
    const e = cinfo(n); const types = e.types||[];
    if (f.type && !types.includes(f.type)) continue;
    if (f.mv){ if (types.includes('Land')) continue; const m = mvOf(n); if (f.mv==='1' ? m > 1 : f.mv==='6' ? m < 6 : m !== +f.mv) continue; }
    let hit = 0; if (!q) hit = 2; else if (k.startsWith(q)) hit = 1; else if (k.includes(q)) hit = 2; else if (f.text && (String(e.text||'') + ' ' + (e.sub||[]).join(' ')).toLowerCase().includes(q)) hit = 2;
    if (!hit) continue;
    if (f.ci && offColour(n, raw.cmd)) continue;
    (hit===1 ? a : b).push(n); if (a.length + b.length > lim + 400) break;
  }
  const all = a.concat(b); return {list: all.slice(0, lim), more: all.length > lim, total: all.length};
}
function tileHTML(n, raw){
  const inCmd = raw.cmd.includes(n), have = inCmd || raw.cards.includes(n), stack = dsCanStack(n), off = offColour(n, raw.cmd);
  const t = ctype(n), lg = /Legendary/.test(t) && /Creature/.test(t) && !inCmd && raw.cmd.length < 2;
  const cnt = raw.cards.filter(c=>c===n).length;
  return `<div class="bc ${have?'in':''} ${off?'off':''}" style="--tex:var(--tex${ckey(n)})"><button class="bcv" data-ds="cview" data-v="${escW(n)}" aria-label="Read ${escW(n)}"><span class="bn"><b>${escW(n)}</b><span class="bcost">${costSyms(n)}</span></span>${artImg(n)}<span class="bt">${escW(t)}${off ? ' · OFF-COLOUR' : ''}</span></button>
    ${lg ? `<button class="bcmd" data-ds="ccmd" data-v="${escW(n)}" title="Make commander" aria-label="Make ${escW(n)} the commander">♛</button>` : ''}
    <button class="badd" data-ds="${have && !stack ? 'cdec' : 'cadd'}" data-v="${escW(n)}" ${inCmd ? 'disabled' : ''} aria-label="${have && !stack ? 'Remove' : 'Add'} ${escW(n)}">${inCmd ? '♛' : have && !stack ? '✓' : stack && cnt ? cnt : '+'}</button></div>`;
}
(function(){ const _deck = PAGES.deck;
  PAGES.deck = (id) => { const raw = DS_DECKS.find(x=>x.id===id); if (!raw || DS.edit!==id) return _deck(id);
    const f = DS.bf = DS.bf || {ci:true, type:'', mv:'', text:false}; const n = raw.cmd.length + raw.cards.length; const res = browse(raw);
    const chip = (k, v, lab, on) => `<button class="fc ${on?'on':''}" data-ov="bf" data-k="${k}" data-v="${v}" aria-pressed="${!!on}">${lab}</button>`;
    return `<div class="ehead">${artImg(raw.cmd[0])}<div class="et"><b>${escW(raw.name)}</b><span class="count ${n>100?'over':''}">${n} / 100${n<100 ? ` · +${100-n} basics` : n>100 ? ' · over 100' : ''}</span></div><button class="ub primary" data-ds="editdone">${ico('check')} Done</button></div>
      <div class="card"><div class="search">${ico('search')}<input id="dsadd" class="in" placeholder="Search ${dsCount().toLocaleString()} cards" value="${escW(DS.addq||'')}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
        <div class="fchips">${chip('ci','', 'In my colours', f.ci)}${chip('text','', 'Search rules text', f.text)}<em>TYPE</em>${chip('type','', 'Any', !f.type)}${BTYPES.map(t=>chip('type', t, t, f.type===t)).join('')}<em>MANA VALUE</em>${BMV.map(([v,l])=>chip('mv', v, l, f.mv===v)).join('')}</div></div>
      ${res.idle ? `<p class="note center">Type a name, or pick a type or mana value to browse.</p>` : res.list.length ? `<div class="bgrid">${res.list.map(c=>tileHTML(c, raw)).join('')}</div>${res.more ? `<div class="bmore"><button class="ub" data-ov="more">Show more</button></div>` : ''}` : `<p class="note center">No cards match${f.ci ? '. Try turning off “In my colours”' : ''}.</p>`}
      <div class="bar" style="margin-top:22px"><h2>In this deck</h2></div><div class="card">${editListHTML(raw)}</div>`; };
})();

/* ================= clicks for the new screens ================= */
document.addEventListener('click', ev=>{
  const t = ev.target.closest && ev.target.closest('[data-ov]'); if (!t || W.mode==='duel') return;
  const a = t.dataset.ov, v = t.dataset.v; safe(()=>sfx('select'));
  if (a==='check'){ const tx = (document.getElementById('dstext')||{}).value||''; if (!tx.trim()) return dsToast('Paste a list or drop a file first'); DS.draft = v ? '' : tx; DS.queue = []; DS.qTotal = 1; DS.qDone = 0; return void startReview(tx, '', v||null); }
  if (a==='cmd'){ const r = DS.review; if (!r) return; if (r.cmd.includes(v)) r.cmd = r.cmd.filter(c=>c!==v); else if (r.cmd.length===1 && /partner|choose a background|friends forever|doctor's companion/i.test((cinfo(r.cmd[0]).text||'') + ' ' + (cinfo(v).text||''))) r.cmd.push(v); else r.cmd = [v]; r.guessed = false; return keep(); }
  if (a==='fix'){ const r = DS.review; if (!r) return; const m = r.miss[+t.dataset.i]; if (m) m.pick = v || null; return keep(); }
  if (a==='savedeck') return saveReview();
  if (a==='backlist'){ const r = DS.review; DS.queue = []; if (r && !r.id) DS.draft = r.text; return dsGo(r && r.id ? 'edit/'+r.id : 'new'); }
  if (a==='skipdeck'){ DS.review = null; DS.qDone = (DS.qDone||0) + 1; if (!nextQueued()) dsGo('decks'); return; }
  if (a==='bf'){ const f = DS.bf, k = t.dataset.k; if (k==='ci' || k==='text') f[k] = !f[k]; else f[k] = v; DS.bn = 24; return keep(); }
  if (a==='more'){ DS.bn = (DS.bn||24) + 24; return keep(); }
});
function keep(){ const h = host(), pos = h.scrollTop; dsRender(); h.scrollTop = pos; }

/* ================= page motion flags ================= */
(function(){ const _r = dsRender; let lastHash = null, hadM = false;
  dsRender = function(){ const h = host(); if (h){ h.dataset.anim = location.hash!==lastHash ? '1' : '0'; const m = !!(DS.modal || DS.sheet); h.dataset.m = m && !hadM ? '1' : '0'; hadM = m; lastHash = location.hash; } return _r.apply(this, arguments); };
})();
window.addEventListener('hashchange', ()=>{ DS.bn = 24; if (dsRoute().page!=='review' && dsRoute().page!=='new') DS.queue = []; });
safe(()=>{ if (W.mode!=='duel') dsRender(); });
})();

/* ======================= pass 2: music, playmats, atmosphere ======================= */
(function(){
'use strict';
const safe = (fn, d) => { try { return fn(); } catch(_){ return d; } };
/* ---------- ambient score: slow drones, distant voices, sparse bells, unease ---------- */
const SCALE = [0,1,3,5,7,8,10], CHORDS = [[0,3,7],[0,7,10],[0,1,7],[0,3,6],[-2,3,7],[0,5,8],[0,3,7,14]];
function ambient(){
  const A = safe(()=>AUD, null); if (!A || !A.ctx || A.ctx.state!=='running') return; const C = A.ctx; const cur = A.cur;
  if (!A._soft && A.sfx && A.master){ A._soft = 1; safe(()=>{ const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = .3; const g = C.createGain(); g.gain.value = .6; A.sfx.disconnect(); A.sfx.connect(lp); lp.connect(g); g.connect(A.master); const send = C.createGain(); send.gain.value = .35; lp.connect(send); send.connect(verbBus()); }); }   // effects sit back in the room
  if (!cur || !cur.bus) return;
  if (!cur.amb3){ cur.amb3 = {next: C.currentTime + .15, bar: 0}; cur.dead = true; }   // the old sequencers skip a song marked dead
  const S = cur.amb3, song = safe(()=>SONGS[cur.name], null) || {}, tense = song.drums==='war' || /battle|duel|boss|fight/.test(cur.name||'');
  const root = 33 + ((song.root||45) % 12), R = Math.random;
  while (S.next < C.currentTime + 1.2){
    const t = S.next, dur = tense ? 8 : 10, ch = CHORDS[(S.bar*3 + Math.floor(R()*2)) % CHORDS.length];
    const sine = (f, at, len, vol, att, type) => { const o = C.createOscillator(), g = C.createGain(); o.type = type||'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at+att); g.gain.setValueAtTime(vol, at+len*.6); g.gain.exponentialRampToValueAtTime(.0001, at+len); o.connect(g); g.connect(cur.bus); g.connect(cur.wet); o.start(at); o.stop(at+len+.1); return o; };
    // floor: sub drone with a slow beat between two detuned sines, and a hollow fifth
    sine(mtof(root-12), t, dur*1.25, .1, 2.5); sine(mtof(root-12)*1.006, t, dur*1.25, .08, 3); sine(mtof(root-5), t+1, dur, .028, 3);
    safe(()=>INST.pad(cur, ch.map(n=>mtof(root+12+n)), t, dur*1.05, .03, 420));
    if (S.bar % 3 === 1) safe(()=>INST.choir(cur, ch.slice(0,3).map(n=>mtof(root+24+n)), t+2, dur*.8, .016));
    // sparse bells drifting down the scale
    const nb = R() < .35 ? 0 : 1 + (R() < .3 ? 1 : 0);
    for (let i=0;i<nb;i++){ const n = SCALE[Math.floor(R()*SCALE.length)] + (R() < .4 ? 36 : 24), at = t + 1 + R()*(dur-3); safe(()=>INST.bell(cur, mtof(root+n), at, .028)); if (R() < .5) safe(()=>INST.bell(cur, mtof(root+n), at+.9, .012)); }
    // unease: a slow minor-second shimmer, a breath of wind, or a far-off knock
    if (S.bar % 4 === 2){ sine(mtof(root+36), t+2, 6, .009, 3); sine(mtof(root+37), t+2.4, 6, .008, 3); }
    if (S.bar % 5 === 3) safe(()=>noise(cur.wet, t+3, 4.5, .03, {f:420, type:'bandpass', q:.8, sweep:180}));
    if (S.bar % 6 === 4){ for (const k of [0,.9]){ const o = sine(46, t+4+k, .9, .11, .02); o.frequency.exponentialRampToValueAtTime(30, t+4+k+.5); } }
    if (R() < .18){ const o = sine(mtof(root+31), t+5, 4.5, .012, 2, 'triangle'); o.frequency.exponentialRampToValueAtTime(mtof(root+29.5), t+9); }
    // in a duel the floor breathes: a slow low pulse, never a beat
    if (tense) for (let k=0;k<dur;k+=2){ const o = sine(mtof(root-12), t+k, 1.5, .06, .04, 'triangle'); o.frequency.exponentialRampToValueAtTime(mtof(root-13), t+k+1.2); }
    S.bar++; S.next += dur * .92;
  }
}
setInterval(()=>{ try { ambient(); } catch(e){ if (!ambient._e){ ambient._e = 1; console.warn('ambient', e); } } }, 120);

/* ---------- painted playmats ---------- */
const MATC = {shore:['#071a2a','#1f5f7a','#bfeaf2'], village:['#17120c','#7a5226','#ffd08a'], grove:['#08180e','#2a6a3c','#d6f2a8'], fields:['#10151a','#4a5a5c','#dfe8e0'], bastion:['#11141c','#4a5266','#e6ecff'], exchange:['#1c0a06','#a2401c','#ffc27a'], fen:['#1a0810','#7a2236','#ffb0c0'], loom:['#06181c','#1f7a80','#b8fff4'], orchard:['#15141a','#6a6470','#f2ead8'], mere:['#0a1826','#3a78a8','#d6efff'], spire:['#100a1e','#4b2a7a','#d6b8ff'], gate:['#0a0612','#3a1a5a','#e2a6ff']};
const MAT3 = {};
function mat3(id){
  if (MAT3[id]) return MAT3[id];
  const [dk, mid, hi] = MATC[id] || MATC.shore, W = 520, H = 170, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  let h = 7; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const r = () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h>>>15, 1|h); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; };
  let g = x.createLinearGradient(0,0,0,H); g.addColorStop(0, dk); g.addColorStop(.6, mid); g.addColorStop(1, '#05070b'); x.fillStyle = g; x.fillRect(0,0,W,H);
  const lx = W*(.2+r()*.6), ly = H*.24; g = x.createRadialGradient(lx,ly,0,lx,ly,W*.45); g.addColorStop(0, hi); g.addColorStop(.05, hi+'cc'); g.addColorStop(.3, mid+'55'); g.addColorStop(1,'transparent'); x.fillStyle = g; x.fillRect(0,0,W,H);
  for (let i=0;i<90;i++){ x.fillStyle = hi + (r()<.3?'aa':'44'); x.fillRect(r()*W, r()*H*.5, 1.3, 1.3); }
  for (let L=0;L<4;L++){ const y0 = H*(.5+L*.11), ph = r()*9; x.fillStyle = L===3 ? '#04060a' : `rgba(${[1,3,5].map(i=>Math.round(parseInt(dk.slice(i,i+2),16)*(1-L*.2) + parseInt(mid.slice(i,i+2),16)*(.5-L*.15))).join(',')},1)`; x.beginPath(); x.moveTo(0,H);
    for (let X=0;X<=W;X+=4){ let y = y0 - Math.sin(X/W*(5+L*3)+ph)*H*.05; if (id==='grove'||id==='orchard'||id==='fen') y -= (Math.sin(X*.35+ph)>.55 ? H*.16*(1.6-L*.3) : 0); else if (id==='bastion'||id==='village'||id==='exchange'||id==='loom') y -= (Math.sin(X*.09+ph)>.3 ? H*.1*(1.5-L*.3) : 0); else if (id==='spire'||id==='gate') y -= Math.pow(Math.abs(Math.sin(X/W*9+ph)), 6)*H*.3*(1.4-L*.3); else y -= Math.abs(Math.sin(X/W*11+ph))*H*.07*(2-L*.4); x.lineTo(X, y); }
    x.lineTo(W,H); x.fill(); x.fillStyle = hi+'0d'; x.fillRect(0, y0+4, W, H*.06); }
  for (let i=0;i<6;i++){ x.fillStyle = hi+'12'; x.beginPath(); x.ellipse(r()*W, H*(.55+r()*.3), 90+r()*80, 7+r()*8, 0, 0, 7); x.fill(); }
  g = x.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.62); g.addColorStop(0,'transparent'); g.addColorStop(1,'rgba(0,0,0,.75)'); x.fillStyle = g; x.fillRect(0,0,W,H);
  return MAT3[id] = cv.toDataURL('image/jpeg', .82);
}
safe(()=>{ matCSS = function(id){ return `background-image:linear-gradient(rgba(5,9,14,.38),rgba(5,9,14,.62)),url(${mat3(id)});background-size:cover;background-position:center`; }; });

/* ---------- drifting fog and motes over every screen ---------- */
(function(){
  const cv = document.createElement('canvas'); cv.id = 'ovamb'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv); const x = cv.getContext('2d');
  const fog = Array.from({length:5}, (_,i)=>({x:Math.random(), y:.25+Math.random()*.7, r:.25+Math.random()*.25, v:(Math.random()-.5)*.004, p:Math.random()*6}));
  const motes = Array.from({length:36}, ()=>({x:Math.random(), y:Math.random(), v:.004+Math.random()*.012, s:.6+Math.random()*1.6, p:Math.random()*6}));
  let last = 0;
  function tick(t){
    requestAnimationFrame(tick);
    if (t - last < 50 || document.hidden || document.body.classList.contains('lowmotion')) return; const dt = Math.min(.1, (t-last)/1000); last = t;
    const w = innerWidth, h = innerHeight; if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    x.clearRect(0,0,w,h);
    const combat = document.body.classList.contains('ph-combat'), col = combat ? '255,120,70' : '127,224,230';
    for (const f of fog){ f.x += f.v*dt*6; if (f.x < -.3) f.x = 1.3; if (f.x > 1.3) f.x = -.3; const R = f.r*Math.max(w,h), a = .05 + .025*Math.sin(t/4000 + f.p); const g = x.createRadialGradient(f.x*w, f.y*h, 0, f.x*w, f.y*h, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(f.x*w-R, f.y*h-R, R*2, R*2); }
    for (const m of motes){ m.y -= m.v*dt; m.x += Math.sin(t/2600 + m.p)*.0004; if (m.y < -.02){ m.y = 1.02; m.x = Math.random(); } const a = .25 + .25*Math.sin(t/900 + m.p); x.fillStyle = `rgba(${combat ? '255,170,100' : '200,240,245'},${a})`; x.beginPath(); x.arc(m.x*w, m.y*h, m.s, 0, 7); x.fill(); }
  }
  requestAnimationFrame(tick);
})();
})();
