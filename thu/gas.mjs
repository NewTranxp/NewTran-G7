// Google Script giả: đủ để chạy nguyên file Code.gs trong Node
import vm from 'node:vm'; import fs from 'node:fs'; import crypto from 'node:crypto';
export function tao(ai){
  const kho={sheets:[],files:new Map(),docs:[],prop:new Map(),cache:new Map(),trig:[],now:()=>Date.now(),goiAI:[],id:1,khoa:0};
  const col=(a)=>[...a].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
  class Range{ constructor(sh,r,c,nr=1,nc=1){Object.assign(this,{sh,r,c,nr,nc});}
    getValues(){return Array.from({length:this.nr},(_,i)=>Array.from({length:this.nc},(_,j)=>this.sh.d[this.r-1+i]?.[this.c-1+j]??''));}
    getValue(){return this.getValues()[0][0];}
    setValues(v){ if(v.length!==this.nr||v.some(x=>x.length!==this.nc)) throw new Error(`setValues sai cỡ: ${v.length}x${v[0]?.length} vào ${this.nr}x${this.nc}`); v.forEach((h,i)=>{ while(this.sh.d.length<this.r+i) this.sh.d.push([]); h.forEach((x,j)=>{ if(typeof x==='string'&&x.length>50000) throw new Error('quá 50000 ký tự'); if(x===undefined) throw new Error('undefined'); this.sh.d[this.r-1+i][this.c-1+j]=x; }); }); return this;}
    setValue(v){return this.setValues([[v]]);}
    createTextFinder(t){const me=this;return{matchEntireCell(){return this;},findNext(){const i=me.getValues().findIndex(h=>String(h[0])===t);return i<0?null:new Range(me.sh,me.r+i,me.c);}};}
    getRow(){return this.r;} getLastRow(){return this.r+this.nr-1;} setFontWeight(){return this;} setBackground(){return this;} setNumberFormat(){return this;} setDataValidation(){return this;} }
  class Sheet{ constructor(n){this.n=n;this.d=[];} getName(){return this.n;} getLastRow(){let n=this.d.length;while(n&&!(this.d[n-1]||[]).some(x=>x!==''&&x!=null))n--;return n;}
    getLastColumn(){return Math.max(0,...this.d.map(h=>h.length));} getRange(a,b,c,d){ if(typeof a==='string'){const m=/^([A-Z]+)(\d*):?([A-Z]*)/.exec(a);return new Range(this,Number(m[2])||1,col(m[1]),1,1);} if(a<1||b<1||(c!==undefined&&c<1)) throw new Error('Range sai '+[a,b,c,d]); return new Range(this,a,b,c,d);} setFrozenRows(){} hideColumns(){} deleteRow(r){this.d.splice(r-1,1);} }
  const ss={getSheetByName:n=>kho.sheets.find(s=>s.n===n)||null,insertSheet:n=>{const s=new Sheet(n);kho.sheets.push(s);return s;}};
  const dv={requireValueInList(){return this;},build(){return{};}};
  const blob=(bytes,type,name)=>({bytes,type,name,getBytes(){return Array.from(Int8Array.from(bytes));},getContentType(){return type;},setName(n){this.name=n;return this;},getName(){return this.name;}});
  const folder=(ten)=>({ten,con:[],tep:[],createFolder(t){const f=folder(t);this.con.push(f);return f;},getFoldersByName(t){const f=this.con.filter(x=>x.ten===t);let i=0;return{hasNext:()=>i<f.length,next:()=>f[i++]};},createFile(b){const id='f'+kho.id++;const f={id,b,ten:b.name,cha:this,getId:()=>id,getUrl:()=>'https://drive/'+id,getBlob:()=>blob(b.bytes,b.type,b.name),moveTo(x){f.cha=x;x.tep.push(f);},setTrashed(v){f.rac=v;}};this.tep.push(f);kho.files.set(id,f);return f;}});
  kho.goc=folder('My Drive');
  const ctx={console:{log(){},warn(...a){kho.canh=(kho.canh||[]);kho.canh.push(a.join(' '));},error(...a){kho.loi=(kho.loi||[]);kho.loi.push(a.join(' '));}},
    SpreadsheetApp:{getActive:()=>ss,getUi:()=>({}),newDataValidation:()=>dv,flush(){}},
    DriveApp:{getRootFolder:()=>kho.goc,getFileById:id=>{const f=kho.files.get(id);if(!f)throw new Error('Không thấy file');return f;}},
    DocumentApp:{ParagraphHeading:{},HorizontalAlignment:{},GlyphType:{},create(t){const id='d'+kho.id++,chu=[];const te={setBold(){return this;},setItalic(){return this;}};const p={setHeading(){return p;},setAlignment(){return p;},editAsText(){return te;},setGlyphType(){return p;}};const body={appendParagraph(x){chu.push(x);return p;},appendListItem(x){chu.push(x);return p;},appendTable(h){h.flat().forEach(x=>{if(typeof x!=='string')throw new Error('ô bảng không phải chữ');chu.push(x);});return{getCell:()=>({setBackgroundColor(){return this;},editAsText(){return te;}})};}};const f={ten:t,chu,getUrl:()=>'https://docs/'+id,moveTo(x){f.cha=x;x.tep.push(f);}};kho.files.set(id,f);kho.docs.push(f);return{getBody:()=>body,getId:()=>id,saveAndClose(){}};}},
    CacheService:{getScriptCache:()=>({get:k=>{const v=kho.cache.get(k);return v&&v[1]>Date.now()?v[0]:null;},put:(k,v,s=600)=>{if(k.length>250||String(v).length>100000)throw new Error('cache quá lớn');kho.cache.set(k,[String(v),Date.now()+s*1000]);},remove:k=>kho.cache.delete(k)})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>kho.prop.get(k)??null,setProperty:(k,v)=>{if(Buffer.byteLength(v)>9216)throw new Error('thuộc tính quá 9KB');kho.prop.set(k,String(v));},deleteProperty:k=>kho.prop.delete(k)})},
    LockService:{getScriptLock:()=>({tryLock(){ if(kho.khoa) throw new Error('KHÓA LỒNG KHÓA'); kho.khoa=1; return true;},releaseLock(){kho.khoa=0;}})},
    ScriptApp:{getProjectTriggers:()=>kho.trig,deleteTrigger:t=>kho.trig.splice(kho.trig.indexOf(t),1),newTrigger:f=>({timeBased(){return this;},everyMinutes(){return this;},create(){kho.trig.push({getHandlerFunction:()=>f});}})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){return this;}})},
    Utilities:{DigestAlgorithm:{SHA_256:'sha256'},getUuid:()=>crypto.randomUUID(),computeDigest:(a,s)=>Array.from(Int8Array.from(crypto.createHash('sha256').update(s).digest())),sleep(){},base64Decode:s=>Array.from(Int8Array.from(Buffer.from(s,'base64'))),base64Encode:b=>Buffer.from(Uint8Array.from(b)).toString('base64'),newBlob:(b,t,n)=>blob(Uint8Array.from(b),t,n),
      formatDate:(d,z,f)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(d).map(x=>[x.type,x.value]));return f.replace(/'([^']*)'/g,'\u0001').replace('yyyy',p.year).replace('MM',p.month).replace('dd',p.day).replace('HH',p.hour).replace('mm',p.minute).replace('\u0001','h');}},
  };
  const traLoi=(q)=>{ kho.goiAI.push(q); let r=ai(q,kho); if(!r) r=[200,{}]; const [so,o,h={}]=r; return{getResponseCode:()=>so,getContentText:()=>typeof o==='string'?o:JSON.stringify(o),getHeaders:()=>h}; };
  ctx.UrlFetchApp={fetch:(url,o)=>traLoi({url,...o}),fetchAll:ds=>ds.map(traLoi)};
  vm.createContext(ctx); vm.runInContext(fs.readFileSync('/home/claude/nopbai/may-chu/Code.gs','utf8')+'\n;globalThis.__x={HUONG_DAN_GOC,LUAT_KHUNG,docTiLe_};',ctx);
  const goi=(o)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(o)}}).t);
  ctx.caiDat();
  return {ctx,kho,goi,bang:n=>kho.sheets.find(s=>s.n===n).d,cot:(n)=>kho.sheets.find(s=>s.n===n)};
}
// AI giả cho mọi hãng
export const cham={scores:{grammar:6.4,vocabulary:7,relevance:7.5,fluency:7},summary:'Con đã kể được sở thích đọc sách và lý do con thích, ý rất rõ ràng. Lần sau con chú ý chia động từ và thêm một ví dụ cụ thể cho bài dài hơn nhé.',
 overview:{content:'Con trả lời đúng chủ đề.',vocabulary:'Con dùng tốt "in my free time".',grammar:'Con hay quên -ing sau "like".',pronunciation:'Giọng con rõ, tốc độ vừa phải.'},
 errors:[{wrong:'my hobby is read books',right:'my hobby is reading books',why:'Sau "is" con dùng động từ thêm -ing.'},{wrong:'it help me',right:'it helps me',why:'Chủ ngữ "it" thì động từ thêm -s.'},{wrong:'câu bịa',right:'x',why:''}],
 better:'My favourite hobby is reading books because it helps me relax.',better_vi:'Sở thích của em là đọc sách vì nó giúp em thư giãn.',tips:['Sau like con dùng động từ thêm -ing.','Thêm ví dụ bắt đầu bằng For example.'],practice:['reading books','relax','once a week']};
export const loiNoi='Hello everyone. In my free time, my hobby is read books. I like it because it help me relax after school. I often read adventure stories every evening. Thank you for listening.';
export function aiTot(q){
  if(q.url.includes('audio/transcriptions')) return [200,q.payload.response_format==='verbose_json'?{text:loiNoi,segments:[{text:loiNoi,avg_logprob:-.25,no_speech_prob:.01,start:0,end:20},{text:' Bye bye.',avg_logprob:-1.5,no_speech_prob:.95,start:20,end:24}]}:{text:loiNoi}];
  if(q.url.includes('whisper')) return [200,{success:true,errors:[],result:{text:loiNoi,segments:[{avg_logprob:-.3,start:0,end:20}]}}];
  if(q.url.includes('clef-omni')) return [200,{success:true,errors:[],result:{answers:{pronunciation:{score:3.1},fluency:{score:2}}}}];
  if(q.url.includes('anthropic')) return [200,{stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(cham)}]}];
  if(q.url.includes('/ai/run/')) return [200,{success:true,errors:[],result:{choices:[{message:{content:JSON.stringify(cham)}}]}}];
  return [200,{choices:[{message:{content:JSON.stringify(cham)}}]}];
}
