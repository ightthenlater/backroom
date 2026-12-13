// Turns Geist Bold (the brand's interface face) into a tiny three.js typeface file holding only the letters of "laterworks",
// for the 3D background. Run once: node scripts/make-font.mjs
import fs from 'node:fs';
import opentype from 'opentype.js';

const src = 'node_modules/@fontsource/geist-sans/files/geist-sans-latin-700-normal.woff';
const font = opentype.parse(fs.readFileSync(src).buffer.slice(0));
const r = n => Math.round(n);
const glyphs = {};
for (const ch of new Set('laterworks')) {
  const g = font.charToGlyph(ch), p = g.getPath(0, 0, font.unitsPerEm), bb = g.getBoundingBox();
  // three.js typeface outlines are y-up; opentype paths at (0,0) are y-down, so flip y
  const o = p.commands.map(c => {
    switch (c.type) {
      case 'M': return `m ${r(c.x)} ${r(-c.y)}`;
      case 'L': return `l ${r(c.x)} ${r(-c.y)}`;
      case 'Q': return `q ${r(c.x)} ${r(-c.y)} ${r(c.x1)} ${r(-c.y1)}`;
      case 'C': return `b ${r(c.x)} ${r(-c.y)} ${r(c.x1)} ${r(-c.y1)} ${r(c.x2)} ${r(-c.y2)}`;
      default: return '';
    }
  }).filter(Boolean).join(' ');
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(bb.x1), x_max: r(bb.x2), o };
}
const out = {
  glyphs, familyName: 'Geist', ascender: font.ascender, descender: font.descender,
  underlinePosition: -100, underlineThickness: 50,
  boundingBox: { xMin: 0, yMin: font.descender, xMax: font.unitsPerEm, yMax: font.ascender },
  resolution: font.unitsPerEm, original_font_information: { format: 0, fontFamily: 'Geist', fontSubfamily: 'Bold', copyright: 'Geist by Vercel, SIL Open Font License 1.1' },
};

fs.writeFileSync('src/data/geist-bold-laterworks.json', JSON.stringify(out));
console.log('wrote', Object.keys(glyphs).join(''), fs.statSync('src/data/geist-bold-laterworks.json').size, 'bytes');
