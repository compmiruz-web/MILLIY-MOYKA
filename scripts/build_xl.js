const fs=require('fs');const [,,src,out,imp]=process.argv;
const s=fs.readFileSync(src,'utf8'); const L=s.split('\n'); const pick=re=>{const l=L.find(l=>re.test(l)); if(!l) throw re; return l};
const blk=(a,b)=>{const i=s.indexOf(a); if(i<0) throw a; const j=s.indexOf(b,i); if(j<0) throw b; return s.slice(i,j)};
let code=[/^const fmt=/,/^const ym=/,/^const dmy=/,/^const fmtU=/,/^const K=/,/^const TCOL=/].map(pick).join('\n');
code+='\n'+blk('function months(){','function oyStat')+blk('function qStat(y){','\n}\n')+'\n}\n'+blk('const shRows=','const two=')+blk('/* ---------- EXCEL (chiroyli','\n/* ----------');
if(!code.includes('XLSX.writeFile(wb,')) throw 'writeFile';
code=code.replace('XLSX.writeFile(wb,','return wbOut(wb,');
fs.writeFileSync(out,`// AVTOMATIK: index.html dagi Excel kodidan yasalgan (build_xl.js). Qo'lda tahrirlamang.
import XLSX from '${imp}';
export function buildExcel(D, T) {
const today=()=>T; const wbOut=(wb,name)=>({buf:XLSX.write(wb,{type:'array',bookType:'xlsx'}),name});
${code}
return exportXlsx();
}
`);
