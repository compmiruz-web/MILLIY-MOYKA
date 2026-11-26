// AVTOMATIK: index.html dagi Excel kodidan yasalgan (build_xl.js). Qo'lda tahrirlamang.
import XLSX from 'npm:xlsx-js-style@1.2.0';
export function buildExcel(D, T) {
const today=()=>T; const wbOut=(wb,name)=>({buf:XLSX.write(wb,{type:'array',bookType:'xlsx'}),name});
const fmt=n=>Math.round(+n||0).toLocaleString('ru-RU');
const ym=s=>String(s).slice(0,7);
const dmy=s=>{const[a,b,c]=String(s).split('-');return `${c}.${b}.${a}`};
const fmtU=n=>'$'+(Math.round((+n||0)*100)/100).toLocaleString('ru-RU');
const K=1000; // kiritish ming so'mda: 212 -> 212 000 so'm
const TCOL={'OYLIK':'#dbeafe','XIMIYA':'#dcfce7','REMONT / EHTIYOT QISM':'#ffedd5','QARZ TOLOV':'#fee2e2','ARENDA':'#ede9fe','APARAT TOLOV':'#f3e8ff','SVET':'#fef9c3','OBED':'#f1f5f9','BOSHQA':'#e2e8f0','BOLINMAGAN':'#e5e7eb'};
function months(){
  const s=new Set([ym(today())]);D.tushum.forEach(r=>s.add(ym(r.sana)));D.rasxod.forEach(r=>s.add(ym(r.sana)));
  return [...s].sort();
}
function qStat(y){
  const ol=D.qarzOl.filter(q=>q.kim===y.kim), pays=D.rasxod.filter(r=>r.turi==='QARZ TOLOV'&&r.kimga===y.kim);
  const S={uzs:{b:+y.boshlangich_qarz||0,o:0,t:0},usd:{b:+y.boshlangich_usd||0,o:0,t:0}};
  ol.forEach(q=>S[q.valyuta==='usd'?'usd':'uzs'].o+=+q.summa);
  pays.forEach(r=>{ if(r.summa_usd!=null&&r.summa_usd!=='') S.usd.t+=+r.summa_usd; else S.uzs.t+=+r.summa; });
  for(const c of ['uzs','usd']) S[c].q=S[c].b+S[c].o-S[c].t;
  const has=c=>S[c].b||S[c].o||S[c].t;
  const last=[...ol.map(q=>q.sana),...pays.map(r=>r.sana)].sort().pop()||'';
  return {...S.uzs,uzs:S.uzs,usd:S.usd,hasUsd:!!has('usd'),hasUzs:!!has('uzs'),pays,last,done:!!(has('uzs')||has('usd'))&&S.uzs.q<=0&&S.usd.q<=0};
}
const shRows=sh=>(D.shq||[]).filter(r=>r.sherik===sh);
function shCalc(sh){
  const R=shRows(sh), X={}, tot={uzs:0,usd:0}, own={uzs:0,usd:0};
  R.forEach(r=>{const v=r.valyuta==='usd'?'usd':'uzs';
    if(r.turi==='shaxsiy'){own[v]+=+r.summa;return;}
    if(r.turi==='shaxsiy_qaytar'){own[v]-=+r.summa;return;}
    const k=(r.xaqdor||'—').trim().toUpperCase(), x=(X[k]=X[k]||{xaqdor:k,o:{uzs:0,usd:0},t:{uzs:0,usd:0},last:'',izoh:[]});
    if(r.turi==='qarz'){x.o[v]+=+r.summa; if(r.izoh)x.izoh.push(r.izoh);} else x.t[v]+=+r.summa;
    if(r.sana>x.last)x.last=r.sana;});
  const list=Object.values(X).map(x=>({...x,q:{uzs:x.o.uzs-x.t.uzs,usd:x.o.usd-x.t.usd}}));
  list.forEach(x=>{tot.uzs+=Math.max(0,x.q.uzs);tot.usd+=Math.max(0,x.q.usd);});
  return {list,act:list.filter(x=>x.q.uzs>0||x.q.usd>0),done:list.filter(x=>x.q.uzs<=0&&x.q.usd<=0),tot,own,R};
}
/* ---------- EXCEL (chiroyli: rangli bo'limlar, kataklar moslangan) ---------- */
const XC={ink:'16132E',head:'1F1A4D',title:'1D4ED8',teal:'0E8F93',zebra:'F4F7FD',line:'D6DEEC',white:'FFFFFF',muted:'8A93A8',red:'FDE4EA',redf:'C2263F',green:'E3F6EC',
  sec:['2B67D1','0E8F93','D0457A','6447EE','B26A00','3B8F3B','8A4FD8','0F6B66']};
const xbd=c=>({style:'thin',color:{rgb:c}}), XBORD={top:xbd(XC.line),bottom:xbd(XC.line),left:xbd(XC.line),right:xbd(XC.line)};
const XFMT={uzs:'#,##0',usd:'"$"#,##0.00',date:'dd.mm.yyyy',int:'0'};
const xVal=v=>v&&typeof v==='object'?(v.f?'1 000 000 000':v.v):v;
const xLen=(v,t)=>{v=xVal(v); if(v==null||v==='') return 0; if(t==='date') return 10; if(typeof v==='number') return t==='usd'?v.toFixed(2).length+3:Math.round(v).toLocaleString('en-US').length+1; return Math.max(...String(v).split('\n').map(l=>l.length));};
function xSheet(title,sub,cols,rows){
  const n=cols.length, aoa=[[title],[sub],cols.map(c=>c.h),...rows.map(r=>r.v)];
  const ws=XLSX.utils.aoa_to_sheet(aoa), merges=[{s:{r:0,c:0},e:{r:0,c:n-1}},{s:{r:1,c:0},e:{r:1,c:n-1}}];
  const cell=(r,c)=>{const a=XLSX.utils.encode_cell({r,c});return ws[a]||(ws[a]={t:'s',v:''})};
  for(let c=0;c<n;c++){
    cell(0,c).s={fill:{fgColor:{rgb:XC.title}},font:{bold:true,sz:15,color:{rgb:XC.white}},alignment:{vertical:'center'}};
    cell(1,c).s={fill:{fgColor:{rgb:XC.head}},font:{sz:10,color:{rgb:'BFD3FF'}},alignment:{vertical:'center'}};
    cell(2,c).s={fill:{fgColor:{rgb:XC.teal}},font:{bold:true,sz:10,color:{rgb:XC.white}},border:XBORD,alignment:{horizontal:'center',vertical:'center',wrapText:true}};
  }
  let z=0;
  rows.forEach((r,i)=>{const R=i+3;
    if(r.k==='sec'){merges.push({s:{r:R,c:0},e:{r:R,c:n-1}});z=0;
      for(let c=0;c<n;c++) cell(R,c).s={fill:{fgColor:{rgb:r.fill||XC.sec[0]}},font:{bold:true,sz:12,color:{rgb:XC.white}},alignment:{vertical:'center'}};
      return;}
    const tot=r.k==='sub'||r.k==='tot', bg=r.k==='tot'?XC.head:r.k==='sub'?'E6EEFC':r.fill||(z++%2?XC.zebra:XC.white);
    for(let c=0;c<n;c++){const x=cell(R,c), t=cols[c].t;
      x.s={fill:{fgColor:{rgb:(r.cellFill&&r.cellFill[c])||bg}},border:XBORD,
        font:{sz:10,bold:tot,color:{rgb:r.k==='tot'?XC.white:(r.cellFont&&r.cellFont[c])||r.font||XC.ink}},
        alignment:{vertical:'top',wrapText:!!cols[c].wrap,horizontal:x.t==='n'&&t&&t!=='txt'?'right':(x.t==='n'?'right':'left')}};
      if(x.t==='n'&&t&&XFMT[t]) x.s.numFmt=XFMT[t];}
  });
  ws['!merges']=merges;
  ws['!cols']=cols.map((c,i)=>({wch:Math.min(c.max||40,Math.max(c.min||6,Math.ceil(c.h.length*0.8)+2,...rows.filter(r=>r.k!=='sec').map(r=>xLen(r.v[i],c.t)+2)))}));
  ws['!rows']=[{hpt:28},{hpt:18},{hpt:30}];
  ws['!freeze']={xSplit:0,ySplit:3}; ws['!views']=[{state:'frozen',ySplit:3}];
  return ws;
}
// Formulalarning natijasini oldindan hisoblab yozish — telefon/Telegram ko'rinishida kataklar bo'sh chiqmasligi uchun
function xCalc(ws){
  const val=a=>{const c=ws[a];return c&&typeof c.v==='number'?c.v:0};
  const rng=(a,b)=>{const A=XLSX.utils.decode_cell(a),B=XLSX.utils.decode_cell(b);let s=0;for(let r=A.r;r<=B.r;r++)for(let c=A.c;c<=B.c;c++)s+=val(XLSX.utils.encode_cell({r,c}));return s};
  const fs=Object.keys(ws).filter(a=>a[0]!=='!'&&ws[a]&&ws[a].f);
  for(let it=0;it<8;it++){let ch=false;
    fs.forEach(a=>{const c=ws[a];
      let e=c.f.replace(/SUM\(([A-Z]+\d+):([A-Z]+\d+)\)/g,(_,x,y)=>'('+rng(x,y)+')').replace(/MAX\(/g,'Math.max(').replace(/\b([A-Z]{1,2}\d+)\b/g,(_,x)=>'('+val(x)+')');
      let v;try{v=Function('return ('+e+')')()}catch(_){return}
      if(typeof v==='number'&&isFinite(v)&&c.v!==v){c.v=v;c.t='n';ch=true}});
    if(!ch)break;}
  return ws;
}
function exportXlsx(){
  const wb=XLSX.utils.book_new(), foiz=(D.foiz||5)/100, nom='MILLIY MOYKA';
  const ms=months().filter(m=>D.tushum.some(r=>ym(r.sana)===m)||D.rasxod.some(r=>ym(r.sana)===m)).sort();
  const OY=['YANVAR','FEVRAL','MART','APREL','MAY','IYUN','IYUL','AVGUST','SENTYABR','OKTYABR','NOYABR','DEKABR'];
  const HAF=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
  const ser=d=>{const[y,m,dd]=d.split('-').map(Number);return Date.UTC(y,m-1,dd)/864e5+25569};
  const DC=d=>d?{t:'n',v:ser(d)}:'', F=f=>({t:'n',f});
  const T=today(), sub=`Yuklandi: ${dmy(T)} · summalar so'mda`;
  const oyNm=k=>{const[y,m]=k.split('-').map(Number);return `${OY[m-1]} ${y}`};

  // 1) XULOSA — oylar bo'yicha
  const xr=[], used=new Set(), sheets=[];
  ms.forEach(k=>{const tu=D.tushum.filter(r=>ym(r.sana)===k).reduce((a,r)=>a+ +r.summa,0), ra=D.rasxod.filter(r=>ym(r.sana)===k).reduce((a,r)=>a+ +r.summa,0);
    const R=xr.length+4; xr.push({v:[oyNm(k),tu,ra,F(`B${R}-C${R}`),F(`MAX(0,D${R})*${foiz}`)],cellFont:tu-ra<0?{3:XC.redf}:undefined});});
  const xe=xr.length+3; if(xr.length) xr.push({k:'tot',v:['JAMI',F(`SUM(B4:B${xe})`),F(`SUM(C4:C${xe})`),F(`SUM(D4:D${xe})`),F(`SUM(E4:E${xe})`)]});
  const exB=(D.exson||[]).reduce((a,r)=>a+ +r.summa,0);
  if(xr.length){const tr=xe+1; xr.push({k:'sec',v:['🤲 Exson'],fill:XC.sec[5]},{k:'sub',v:['Hisoblangan exson',null,null,null,F(`E${tr}`)]},{k:'sub',v:['Berildi',null,null,null,exB]},{k:'sub',v:['Qolgan exson',null,null,null,F(`E${tr}-E${tr+3}`)]});}
  sheets.push(['XULOSA',xSheet(`${nom} — umumiy xulosa`,sub,[{h:'OY',t:'txt',min:16},{h:'DAROMAD',t:'uzs'},{h:'RASXOD',t:'uzs'},{h:'OSTATKA',t:'uzs'},{h:`EXSON ${Math.round(foiz*100)}%`,t:'uzs'}],xr)]);

  // 2) Har oy alohida varaq
  ms.forEach((k,mi)=>{
    const[y,m]=k.split('-').map(Number), n=new Date(Date.UTC(y,m,0)).getUTCDate(), rows=[];
    for(let d=1;d<=n;d++){const ds=`${k}-${String(d).padStart(2,'0')}`; if(ds>T) break;
      const tu=D.tushum.filter(r=>r.sana===ds).reduce((a,r)=>a+ +r.summa,0), rs=D.rasxod.filter(r=>r.sana===ds), rsum=rs.reduce((a,r)=>a+ +r.summa,0);
      const sabab=rs.map(r=>{const kg=(r.kimga||'').trim(), iz=(r.izoh||'').trim(); const nm=(iz&&kg&&iz.toUpperCase().includes(kg.toUpperCase())?iz:[kg,iz].filter(Boolean).join(' '))||r.turi||''; return `${nm.toUpperCase()} — ${fmt(r.summa)}`}).join('\n');
      const R=rows.length+4, wd=new Date(Date.UTC(y,m-1,d)).getUTCDay();
      rows.push({v:[DC(ds),HAF[wd],tu,rsum,F(`C${R}-D${R}`),sabab],
        cellFill:rsum>tu?{3:XC.red,4:XC.red}:undefined, cellFont:Object.assign({},tu?{}:{2:XC.muted},rsum?{}:{3:XC.muted},rsum>tu?{4:XC.redf}:{}), fill:wd===0?'FFF8E6':undefined});}
    const e=rows.length+3, tr=e+1;
    rows.push({k:'tot',v:['JAMI','',F(`SUM(C4:C${e})`),F(`SUM(D4:D${e})`),F(`C${tr}-D${tr}`),`${rows.length} kun`]});
    rows.push({k:'sec',v:['📊 Oylik yakun'],fill:XC.sec[3]},
      {k:'sub',v:['OYLIK DAROMAD JAMI','',F(`C${tr}`),null,null,'']},{k:'sub',v:['RASXOD JAMI','',null,F(`D${tr}`),null,'']},
      {k:'sub',v:['OSTATKA','',null,null,F(`E${tr}`),'']},{k:'sub',v:[`EXSON ${Math.round(foiz*100)}%`,'',null,null,F(`MAX(0,E${tr})*${foiz}`),"sof foydadan"]});
    const byT={}; D.rasxod.filter(r=>ym(r.sana)===k).forEach(r=>{const t=r.turi||'BOSHQA';byT[t]=(byT[t]||0)+ +r.summa});
    const tl=Object.entries(byT).sort((a,b)=>b[1]-a[1]);
    if(tl.length){rows.push({k:'sec',v:['🧾 Rasxod turlari bo\'yicha'],fill:XC.sec[2]}); tl.forEach(([t,s])=>rows.push({v:[t,'',null,s,null,''],cellFill:TCOL[t]?{0:TCOL[t].replace('#','').toUpperCase()}:undefined}));}
    let nm=OY[m-1]; if(used.has(nm)) nm+=' '+y; used.add(nm);
    sheets.push([nm,xSheet(`${nom} — ${oyNm(k)}`,sub,[{h:'SANA',t:'date',min:12},{h:'KUN',t:'txt'},{h:'DAROMAD',t:'uzs'},{h:'RASXOD',t:'uzs'},{h:'QOLDIQ',t:'uzs'},{h:'SABAB',t:'txt',wrap:true,max:60,min:30}],rows)]);
  });

  // 3) QARZLAR
  const qr=[], all=D.yet.map(y=>({y,st:qStat(y)})), on=all.filter(x=>!x.st.done), off=all.filter(x=>x.st.done);
  const qrow=({y,st})=>{const R=qr.length+4, ol=D.qarzOl.filter(q=>q.kim===y.kim);
    const nz=v=>+v?+v:null; qr.push({v:[y.kim,st.uzs.b,st.uzs.o,st.uzs.t,F(`B${R}+C${R}-D${R}`),nz(st.usd.b),nz(st.usd.o),nz(st.usd.t),st.usd.b||st.usd.o||st.usd.t?F(`F${R}+G${R}-H${R}`):null,DC(st.last),ol.map(q=>`${q.nima||'MOL'} — ${q.valyuta==='usd'?fmtU(q.summa):fmt(q.summa)}`).join('\n')],
      cellFill:Object.assign({},st.uzs.q>0?{4:XC.red}:{},st.usd.q>0?{8:XC.red}:{})});};
  const qs=[];
  if(on.length){qr.push({k:'sec',v:[`🔴 Qarzi borlar — ${on.length} ta`],fill:XC.sec[2]}); const a=qr.length+4; on.forEach(qrow); qs.push([a,qr.length+3]);}
  if(off.length){qr.push({k:'sec',v:[`✅ Qarzi yopilganlar — ${off.length} ta`],fill:XC.sec[5]}); const a=qr.length+4; off.forEach(qrow); qs.push([a,qr.length+3]);}
  const qsum=c=>F(qs.map(([a,b])=>`SUM(${c}${a}:${c}${b})`).join('+')||'0');
  if(qs.length) qr.push({k:'tot',v:['JAMI',...'BCDEFGHI'.split('').map(qsum),null,'']});
  sheets.push(['QARZLAR',xSheet(`${nom} — qarzga olingan ximiya va ehtiyot qismlar`,sub,[{h:'SOTUVCHI',t:'txt',min:18},{h:"BOSHL. QARZ so'm",t:'uzs'},{h:"OLINDI so'm",t:'uzs'},{h:"TO'LANDI so'm",t:'uzs'},{h:"QOLDIQ so'm",t:'uzs'},{h:'BOSHL. QARZ $',t:'usd'},{h:'OLINDI $',t:'usd'},{h:"TO'LANDI $",t:'usd'},{h:'QOLDIQ $',t:'usd'},{h:'OXIRGI SANA',t:'date'},{h:'NIMALAR OLINGAN',t:'txt',wrap:true,max:50,min:24}],qr)]);

  // 4) Har sherik — alohida varaq
  (D.sher||[]).forEach((x,si)=>{const c=shCalc(x.ism), rows=[], rng=[];
    const hrow=h=>{const R=rows.length+4; const nz=v=>+v?+v:null; rows.push({v:[h.xaqdor,nz(h.o.uzs),nz(h.o.usd),nz(h.t.uzs),nz(h.t.usd),h.o.uzs||h.t.uzs?F(`B${R}-D${R}`):null,h.o.usd||h.t.usd?F(`C${R}-E${R}`):null,h.izoh.join(', '),DC(h.last)],cellFill:Object.assign({},h.q.uzs>0?{5:XC.red}:{},h.q.usd>0?{6:XC.red}:{})});};
    if(c.act.length){rows.push({k:'sec',v:[`🤝 Qarzdorlik — ${c.act.length} ta haqdor`],fill:XC.sec[si%XC.sec.length]}); const a=rows.length+4; c.act.forEach(hrow); rng.push([a,rows.length+3]);}
    if(c.done.length){rows.push({k:'sec',v:[`✅ Qarzdan qutilganlar — ${c.done.length} ta`],fill:XC.sec[5]}); const a=rows.length+4; c.done.forEach(hrow); rng.push([a,rows.length+3]);}
    const s=col=>F(rng.map(([a,b])=>`SUM(${col}${a}:${col}${b})`).join('+')||'0');
    if(rng.length) rows.push({k:'tot',v:['JAMI QARZ',s('B'),s('C'),s('D'),s('E'),s('F'),s('G'),'','']});
    const sp=c.R.filter(r=>r.turi==='shaxsiy'||r.turi==='shaxsiy_qaytar').sort((a,b)=>a.sana<b.sana?-1:1);
    if(sp.length){rows.push({k:'sec',v:['💼 Shaxsiy pul (o\'z cho\'ntagidan)'],fill:XC.sec[3]});
      sp.forEach(r=>{const q=r.turi==='shaxsiy_qaytar', sg=q?-1:1, u=r.valyuta==='usd';
        rows.push({v:[q?'Qaytarib berildi':"Cho'ntagidan sarfladi",u?null:sg*r.summa,u?sg*r.summa:null,null,null,null,null,r.izoh||'',DC(r.sana)],font:q?'0A7A4F':undefined});});
      rows.push({k:'sub',v:['SHAXSIY PUL QOLDIG\'I',c.own.uzs,c.own.usd,null,null,null,null,'','']});}
    if(!rows.length) rows.push({v:['Yozuv yo\'q','','','','','','','','']});
    sheets.push([x.ism,xSheet(`${nom} — ${x.ism} (sherik qarzi)`,sub,[{h:'HAQDOR',t:'txt',min:20},{h:"OLINGAN so'm",t:'uzs'},{h:'OLINGAN $',t:'usd'},{h:"BERILGAN so'm",t:'uzs'},{h:'BERILGAN $',t:'usd'},{h:"QOLDIQ so'm",t:'uzs'},{h:'QOLDIQ $',t:'usd'},{h:'IZOH',t:'txt',wrap:true,max:40,min:16},{h:'SANA',t:'date'}],rows)]);
  });

  const nmUsed=new Set();
  sheets.forEach(([nm,ws])=>{xCalc(ws);let s=String(nm).replace(/[\\\/\?\*\[\]:]/g,' ').slice(0,31); while(nmUsed.has(s)) s=s.slice(0,28)+' '+nmUsed.size; nmUsed.add(s); XLSX.utils.book_append_sheet(wb,ws,s);});
  return wbOut(wb,`SAMMOYKA KUNLIK XISOB KITOB ${T.split('-').reverse().join('.')}.xlsx`);
}

return exportXlsx();
}
