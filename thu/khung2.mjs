import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import {tao,aiTot} from './gas.mjs';
export const D='/home/claude/newtran-g7/nop-bai/', GOC='https://newtranxp.github.io/NewTran-G7/nop-bai/', EXEC='https://script.google.com/macros/s/THU/exec';
const loai={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.txt':'text/plain','.json':'application/json','.wasm':'application/wasm','.task':'application/octet-stream'};
export const B=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/home/claude/w/tieng/bai.wav',...(process.env.CAM?['--use-file-for-fake-video-capture=/home/claude/w/'+process.env.CAM]:[])]});
export function may(opt={}){ const m={ai:aiTot,...opt}; m.S=tao((q,k)=>m.ai(q,k)); m.CHU=m.S.bang('Mã kích hoạt').find(r=>/^CHU/.test(r[0]))[0]; m.qt=(viec,o={})=>m.S.goi({viec,ma:m.CHU,may:'may-quan-tri',...o}); m.viec=[]; return m; }
export async function mo(m,opt={}){
  const ctx=await B.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',serviceWorkers:'block',acceptDownloads:true,...opt.ctx});
  await ctx.grantPermissions(['microphone','camera','clipboard-read','clipboard-write'],{origin:new URL(GOC).origin});
  await ctx.route('**/*',async r=>{ const u=new URL(r.request().url());
    if(u.href.startsWith(GOC)){ const f=u.pathname.slice(new URL(GOC).pathname.length)||'index.html',p=D+f; if(!fs.existsSync(p)) return r.fulfill({status:404,body:'404'}); let b=fs.readFileSync(p); if(f.endsWith('.html')) b=b.toString().replace(/const MAY_CHU = "[^"]*"/,'const MAY_CHU = "'+EXEC+'"'); return r.fulfill({contentType:loai[path.extname(f)],body:b}); }
    if(u.href===EXEC){ const o=JSON.parse(r.request().postData()); m.viec.push(o.viec); const x=m.chan&&m.chan(o,m.viec.length); if(x==='dut') return r.abort(); if(x==='html') return r.fulfill({status:200,contentType:'text/html',body:'<html>Too many simultaneous'}); await new Promise(s=>setTimeout(s,m.cham||60)); const kq=x||m.S.goi(o); return r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(kq)}); }
    if(u.hostname==='cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/@mediapipe/')){ if(m.chanCam) return r.abort(); const f='/home/claude/w/mediapipe/'+u.pathname.split('@0.10.21/')[1]; return r.fulfill({contentType:loai[path.extname(f)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)}); }
    if(u.hostname==='cdn.jsdelivr.net'){ m.cdn=(m.cdn||[]); m.cdn.push(u.pathname); return r.fulfill({contentType:'audio/mpeg',headers:{'accept-ranges':'bytes'},body:fs.readFileSync('/home/claude/w/tieng/goc.mp3')}); }
    return r.abort(); });
  const p=await ctx.newPage(); const loi=[]; p.on('pageerror',e=>loi.push('PAGEERROR '+e.message)); p.on('console',c=>{if(c.type()==='error')loi.push(c.text());}); if(!opt.giuHoi) p.on('dialog',d=>d.accept());
  await p.goto(opt.url||GOC); await p.waitForTimeout(250); return {ctx,p,loi};
}
export const vaoMa=async(p,ma,ten,lop)=>{ await p.fill('#ma',ma); await p.click('#nutMa'); if(ten){ await p.waitForSelector('#oTen:not([hidden])'); await p.fill('#maTen',ten); await p.fill('#maLop',lop); await p.click('#nutMa'); } await p.waitForSelector('#v-nop:not([hidden])'); };
