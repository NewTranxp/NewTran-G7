// Chạy lại cách nhận biết trên số đo thật (góc ngang, dọc), không cần camera
globalThis.document={createElement:()=>({getContext:()=>({})})};
const {laQuay}=await import('/home/claude/newtran-g7/nop-bai/thu-vien/giam-sat.js?'+Date.now()).catch(async()=>import('/tmp/gs9.mjs'));
const N=`0 5,-2 4,0 5,2 4,4 5,-1 4,-1 4,2 3,0 2,-3 2,1 3,4 0,5 -6,5 -6,6 3,6 5,3 5,3 4,3 5,4 4,1 4,0 4,1 3,3 4,5 5,6 5,5 5,4 6,3 5,3 4,4 1,3 1,3 4,3 3,4 4,3 15,3 18,3 22,4 23,9 18,12 17,10 12,5 9,7 9,11 13,6 5,4 -3,2 -4,2 0,5 4,19 14,22 20,26 22,34 23,34 24,26 21,25 22,30 23,30 23,28 22,15 22,4 21,6 22,12 22,18 22,21 33,18 24,18 19,18 17,20 15,14 19,12 20,10 19,13 11,12 8,11 6,12 10,11 13,12 15,12 17,10 31,13 24,14 22,13 19,14 18,14 14,13 13,13 12,13 13,13 16,10 17,11 20,13 27,13 25,14 21,15 17,16 19,16 16,16 18,17 16,17 18,19 19,18 19,19 19,18 18,19 18,18 18,16 19,17 18`.split(',');
const doc=(s)=>s.trim().split(/\s*,\s*/).map(x=>x.split(' ').map(Number)), chu=doc(N.join(','));
const CUI=doc('-2 -2,0 -9,3 -20,4 -19,5 -18,5 -17,5 -17,4 -16,4 -16,4 -15,4 -14,-3 -1'), BEN=doc('14 -3,23 0,33 -3,37 -2,39 -1,42 -2,41 -1,44 -2,40 -5,41 -2,40 -3,41 -4,41 -4,42 -4');
const chay=(ds,goc,buoc)=>{ const g=[]; let dai=0,max=0; for(const d of ds){ g.push(d); if(g.length>3) g.shift(); const m=(i)=>g.map(x=>x[i]).sort((a,b)=>a-b)[1]; const q=g.length===3&&laQuay(m(0),m(1),goc); dai=q?dai+buoc:0; max=Math.max(max,dai); } return max; };
let hong=0; const kt=(t,ok,x)=>{ if(!ok) hong++; console.log((ok?'✅ ':'❌ ')+t+' ('+x.toFixed(1)+' giây)'); };
for(const goc of [[0,4],[3,22],[13,18],[30,23],[4,-4]]){ const a=chay(chu,goc,.4); kt('Nhìn màn hình tự nhiên 45 giây, lúc bấm nút góc '+goc+': không nhắc',a<1.6,a); const b=chay(CUI,goc,.7); kt('  cúi đọc giấy thì nhắc',b>=1.6,b); }
const c=chay(BEN,[0,4],.4); kt('Nhìn sang cửa sổ bên cạnh thì nhắc',c>=1.6,c); console.log(hong?'HỎNG '+hong:'Đạt hết'); process.exit(0);
