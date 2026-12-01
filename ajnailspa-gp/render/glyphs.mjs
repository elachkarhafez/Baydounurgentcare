import opentype from './otjs/dist/opentype.module.js';
import fs from 'fs';
const buf = fs.readFileSync('./fontsource-marcellus/files/marcellus-latin-400-normal.woff');
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset+buf.byteLength));
function word(txt, size, x0, y, track=0){
  let x=x0; const out=[];
  for(const ch of txt){ const g=font.charToGlyph(ch); if(ch!==' '){const p=g.getPath(x,y,size); const bb=p.getBoundingBox(); out.push({ch,d:p.toPathData(2),bb});}
    x+= g.advanceWidth*size/font.unitsPerEm + track; }
  return {parts:out, width:x-x0-track};
}
const aj = word('AJ', 200, 4, 170, 16);
const sub = word('NAIL & SPA', 34, 0, 0, 7);
fs.writeFileSync('glyphs.json', JSON.stringify({aj, sub},null,1));
console.log(aj.width, aj.parts.map(p=>p.bb), sub.width);
