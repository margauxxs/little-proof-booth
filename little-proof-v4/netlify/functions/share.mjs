import { getStore } from '@netlify/blobs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import QRCode from 'qrcode';
const DAY=86400000, STORE='little-proof-sessions-v3';
const headers={'Cache-Control':'private, no-store, max-age=0','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{...headers,'Content-Type':'application/json'}});
const html=(s,status=200)=>new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Little Proof · Your memories</title><style>body{background:#f7f3ec;color:#343b2d;font:16px system-ui;margin:0;padding:28px;text-align:center}main{max-width:560px;margin:auto}h1{font:italic 50px Georgia;margin:20px 0 4px}p{line-height:1.5;color:#64665e}img{width:auto;max-width:100%;max-height:65vh;border-radius:6px;margin:12px 0}a{display:block;background:#343b2d;color:white;text-decoration:none;border-radius:10px;margin:10px auto;padding:14px;max-width:320px}small{display:block;color:#64665e}</style><main><h1>little proof</h1><small>PROOF THAT WE WERE HERE.</small>${s}</main></html>`,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
function allowed(req){const expected=process.env.LITTLE_PROOF_UPLOAD_PIN||'',actual=req.headers.get('authorization')||'';const a=Buffer.from(actual),b=Buffer.from('Bearer '+expected);return expected.length>=12&&a.length===b.length&&timingSafeEqual(a,b)}
function validData(value,kind){if(typeof value!=='string'||value.length>2200000)return false;const prefix='data:image/'+kind+';base64,';if(!value.startsWith(prefix)||!/^([A-Za-z0-9+/]+={0,2})$/.test(value.slice(prefix.length)))return false;const b=Buffer.from(value.slice(prefix.length),'base64');return kind==='jpeg'?b.length>4&&b[0]===255&&b[1]===216&&b[b.length-2]===255&&b[b.length-1]===217:b.length>14&&['GIF87a','GIF89a'].includes(b.subarray(0,6).toString())&&b[b.length-1]===59}
export default async function handler(req){try{
const u=new URL(req.url);
if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
if(req.method==='POST'){
if(!allowed(req))return json({error:'Upload passphrase is missing or incorrect (minimum 12 characters on server).'},401);
const raw=await req.text();if(raw.length>3800000)return json({error:'Session too large for upload. Download locally.'},413);
let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
if(body.test===true)return json({ok:true});
if(!validData(body.photo,'jpeg')||!validData(body.gif,'gif')||(body.strip!=null&&!validData(body.strip,'jpeg')))return json({error:'Invalid or oversized image/GIF.'},400);
const expires=Date.now()+DAY,id=expires.toString(36)+'-'+randomBytes(24).toString('hex');const link=u.origin+'/.netlify/functions/share?id='+id;const qr=await QRCode.toDataURL(link,{width:400,margin:3,errorCorrectionLevel:'M'});const store=getStore({name:STORE,consistency:'strong'});await store.setJSON(id,{expires,photo:body.photo,strip:body.strip||null,gif:body.gif});return json({url:link,qr,expires});
}
if(req.method!=='GET')return json({error:'Method not allowed'},405);
const id=u.searchParams.get('id')||'';if(!/^[a-z0-9]{8,10}-[a-f0-9]{48}$/.test(id))return html('<p>This gallery link is invalid.</p>',404);
const expires=parseInt(id.split('-')[0],36);if(Date.now()>=expires)return html('<p>This 24-hour gallery has expired.</p>',410);
const store=getStore({name:STORE,consistency:'strong'}),item=await store.get(id,{type:'json'});if(!item)return html('<p>This gallery is unavailable.</p>',404);if(Date.now()>=item.expires){await store.delete(id);return html('<p>This 24-hour gallery has expired.</p>',410)}
const file=u.searchParams.get('file');if(file){if(!['photo','strip','gif'].includes(file)||!item[file])return html('<p>File unavailable.</p>',404);const gif=file==='gif',data=Buffer.from(item[file].split(',')[1],'base64');return new Response(data,{headers:{...headers,'Content-Type':gif?'image/gif':'image/jpeg','Content-Disposition':`${u.searchParams.has('inline')?'inline':'attachment'}; filename="little-proof-${file}.${gif?'gif':'jpg'}"`}})}
const base='?id='+id;return html(`<p>A little piece of today, just for you.</p><img alt="Your photo session" src="${base}&amp;file=${item.strip?'strip':'photo'}&amp;inline=1"><a href="${base}&amp;file=photo">Download 4 × 6 print</a>${item.strip?`<a href="${base}&amp;file=strip">Download individual strip</a>`:''}<a href="${base}&amp;file=gif">Download animated GIF</a><img alt="Animated pose preview" src="${base}&amp;file=gif&amp;inline=1"><p><small>Available until ${new Date(item.expires).toISOString().replace('T',' ').slice(0,16)} UTC. Anyone with this link can access the files until then.</small></p>`);
}catch(e){console.error('Little Proof share failed:',e?.name||'Error');return json({error:'Sharing storage temporarily unavailable. Please retry.'},500)}}
