'use strict';
const $=s=>document.querySelector(s),G=2,HH=44,el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
/*P*/
const EXT={image:/\.(jpe?g|png|gif|webp|avif|bmp|svg|heic)$/i,video:/\.(mp4|webm|mov|m4v|ogv|m3u8)$/i,audio:/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i};
const fix=u=>{u=u.trim();if(u.indexOf('github.com/')<0)return u;const m=u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+?)(?:\?raw=true)?$/i);return m?`https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`:u};
const ytId=u=>(u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)||[])[1];
const pathOf=u=>u.split(/[?#]/)[0];
const EXM=new Map();[['image','jpg jpeg png gif webp avif bmp svg heic'],['video','mp4 webm mov m4v ogv m3u8'],['audio','mp3 wav ogg m4a aac flac opus']].forEach(a=>a[1].split(' ').forEach(e=>EXM.set(e,a[0])));
const kind=u=>{if(u.indexOf('youtu')>=0&&ytId(u))return'youtube';const p=pathOf(u),i=p.lastIndexOf('.');return EXM.get(p.slice(i+1).toLowerCase())||'doc'};
const okDate=(y,m,d)=>{const t=new Date(Date.UTC(y,m-1,d));return y>1900&&y<2100&&t.getUTCMonth()==m-1&&t.getUTCDate()==d};
const safe=u=>!/^[a-z][a-z0-9+.-]*:/i.test(u)||/^https?:/i.test(u);
const MO='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const ymd=(y,m,d)=>okDate(y,m,d)?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:null;
function pdate(s){s=s.trim();let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);if(m)return ymd(+m[1],+m[2],+m[3]);
const w=((s.match(/[a-z]+/i)||[''])[0]).slice(0,3).toLowerCase(),n=(s.match(/\d+/g)||[]).map(Number),mo=MO.indexOf(w)+1;
if(mo&&n.length==2){const y=n.find(x=>x>999),d=n.find(x=>x<=31);return y&&d?ymd(y,mo,d):null}
if(!mo&&n.length==3&&n[2]>999)return ymd(n[2],n[0],n[1]);return null}
function parse(t){const o=[];let blk=null;t.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l||l[0]=='#')return;
if(l[0]=='$'){const x=l.replace(/^\$+|\$+$/g,'').trim();blk=x?pdate(x):null;return}
let d=blk;const m=l.indexOf('|')>0?l.match(/^(\d{4})-(\d{2})-(\d{2})\s*\|\s*(.+)$/):null;if(m){d=ymd(+m[1],+m[2],+m[3]);l=m[4].trim()}
const u=(l.indexOf(' ++ ')<0?[l]:l.split(/\s\+\+\s/)).map(fix).filter(x=>x&&safe(x));if(u.length)o.push({d,u})});return o}
function baseName(u){let n=pathOf(u).split('/').pop()||u;try{n=decodeURIComponent(n)}catch(e){}return n}
function fileDate(u){const m=baseName(u).match(/(?:^|\D)((?:19|20)\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?:\D|$)/);return m&&okDate(+m[1],+m[2],+m[3])?`${m[1]}-${m[2]}-${m[3]}`:null}
class Rec{constructor(id,it,type,seg,yt){this.id=id;this.it=it;this.u=it.u;this.type=type;this.seg=seg;this.yt=yt;this.date=null;this.ds='none';this.title='';this.dur=0;this._n=null}
get name(){return this._n!==null?this._n:(this._n=this.type=='youtube'?'YouTube video':baseName(this.u[0])+(this.seg?` (${this.u.length} parts)`:''))}
set name(v){this._n=v}}
function resolve(items,off){const recs=items.map((it,i)=>{const seg=it.u.length>1,u=it.u[0],t=seg?'video':kind(u);return new Rec(off+i,it,t,seg,t=='youtube'?ytId(u):undefined)});dates(recs);return recs}
function dates(recs){const n=recs.length,A=i=>recs[i].it.d||recs[i].it.md,prev=[],next=[];let p=-1;for(let i=0;i<n;i++){if(A(i))p=i;prev[i]=p}p=-1;for(let i=n-1;i>=0;i--){if(A(i))p=i;next[i]=p}
recs.forEach((r,i)=>{const it=r.it;let d=it.d,s='explicit';if(!d&&it.md){d=it.md;s='metadata'}if(!d){const f=fileDate(it.u[0]);if(f){d=f;s='filename'}else{const a=prev[i],b=next[i];if(a<0&&b<0){d=null;s='none'}else{const c=a<0?b:b<0?a:(i-a<b-i?a:b);d=A(c);s='inferred'}}}r.date=d;r.ds=s})}
function exif(v){if(!v||v.byteLength<12||v.getUint16(0)!=0xFFD8)return null;let p=2;while(p+4<v.byteLength){const m=v.getUint16(p),l=v.getUint16(p+2);if(m==0xFFE1&&v.getUint32(p+4)==0x45786966)return tiff(v,p+10);if((m&0xFF00)!=0xFF00||m==0xFFDA)break;p+=2+l}return null}
function tiff(v,b){const le=v.getUint16(b)==0x4949,g2=o=>v.getUint16(b+o,le),g4=o=>v.getUint32(b+o,le);
const ent=o=>{const n=g2(o),r={};for(let i=0;i<n&&b+o+14+i*12<=v.byteLength;i++){const e=o+2+i*12;r[g2(e)]=e}return r};
const str=e=>{const o=g4(e+8);if(b+o+19>v.byteLength)return null;let t='';for(let i=0;i<19;i++)t+=String.fromCharCode(v.getUint8(b+o+i));return t};
const i0=ent(g4(4));let d=null;if(i0[0x8769]){const x=ent(g4(i0[0x8769]+8)),e=x[0x9003]||x[0x9004];if(e)d=str(e)}if(!d&&i0[0x132])d=str(i0[0x132]);
const m=d&&d.match(/^(\d{4}):(\d\d):(\d\d)/);return m?ymd(+m[1],+m[2],+m[3]):null}
const keyOf=(d,m)=>{if(!d)return'Undated';if(m=='day')return d;if(m=='month')return d.slice(0,7);if(m=='year')return d.slice(0,4);const t=new Date(d+'T00:00:00Z'),w=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-w);return t.toISOString().slice(0,10)};
/*E*/
const fmtD=(k,o)=>new Date((k.length==4?k+'-01-01':k.length==7?k+'-01':k)+'T00:00:00Z').toLocaleDateString(undefined,Object.assign({timeZone:'UTC'},o));
const label=(k,m)=>{if(k=='Undated'||m=='year')return k;const y=k.slice(0,4)!=new Date().getFullYear()?{year:'numeric'}:{};return m=='month'?fmtD(k,{month:'long',...y}):m=='week'?'Week of '+fmtD(k,{month:'short',day:'numeric',...y}):fmtD(k,{weekday:'short',month:'short',day:'numeric',...y})};
const clock=s=>{if(!isFinite(s)||s<0)return'0:00';s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const idx=r=>{r.s=[r.name,r.type,r.date||'',r.date?fmtD(r.date,{month:'long',year:'numeric'}):'',r.title].join(' ').toLowerCase()};
const st={q:'',view:'day',types:new Set(),from:'',to:''};
let recs=[],vis=[],rows=[],cols=3,live=new Map();
const grid=$('#g');
/* ---------- loading ---------- */
async function txt(u,local){const r=await fetch(local?u+'?v='+Date.now():u,{cache:local?'no-store':'no-cache'});if(!r.ok)throw new Error(r.status);return r.text()}
let lists=[],nid=0,pri=[];const needM=r=>!r.it.d&&!r.it.md&&!r.seg&&!r.mq&&(r.type=='image'||r.type=='video');
const L=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const sortR=()=>recs.sort((a,b)=>(a.date===b.date?0:!a.date?1:!b.date?-1:a.date<b.date?1:-1)||a.id-b.id);
const add=items=>{const r=resolve(items,nid);nid+=items.length;lists.push(r);recs=recs.concat(r)};
async function load(f){const media=[];for(const it of parse(await txt(f,1))){if(it.u.length==1&&/^https?:/i.test(it.u[0])&&/\.txt($|[?#])/i.test(it.u[0])){try{add(parse(await txt(it.u[0])))}catch(e){}}else media.push(it)}if(media.length)add(media)}
async function init(){for(const f of['1file.txt','media.txt'])try{await load(f)}catch(e){}sortR();stats();apply();meta()}
function stats(){const c={image:0,video:0,youtube:0,audio:0,doc:0},N=new Intl.NumberFormat();recs.forEach(r=>c[r.type]++);
$('#sc').textContent=recs.length?[['image','photo'],['video','video'],['youtube','YouTube'],['audio','audio'],['doc','file']].filter(a=>c[a[0]]).map(a=>N.format(c[a[0]])+' '+a[1]+(c[a[0]]>1&&a[0]!='youtube'&&a[0]!='audio'?'s':'')).join(' · '):''}
async function rng(u,a,b){const x=await fetch(u,{headers:{Range:`bytes=${a}-${b}`}});if(x.status!=206){if(x.body)x.body.cancel();return null}return new DataView(await x.arrayBuffer())}
async function mp4(u){let p=0;for(let k=0;k<12;k++){const v=await rng(u,p,p+1023);if(!v||v.byteLength<16)return null;let z=v.getUint32(0),h=8;if(z==1){z=v.getUint32(12);h=16}
if(v.getUint32(4)==0x6D6F6F76){for(let i=h;i+20<v.byteLength;i++)if(v.getUint32(i+4)==0x6D766864){const c=v.getUint8(i+8)?v.getUint32(i+16):v.getUint32(i+12)-0;if(c<=2082844800)return null;const d=new Date((c-2082844800)*1000);return d.getFullYear()>1995&&d.getFullYear()<2100?L(d):null}return null}
if(z<8)return null;p+=z}return null}
async function readMeta(r){const u=r.u[0],P=pathOf(u);try{if(r.type=='image')return/\.jpe?g$/i.test(P)?exif(await rng(u,0,65535)):null;return/\.(mp4|mov|m4v)$/i.test(P)?await mp4(u):null}catch(e){return null}}
async function meta(){if(SAVE())return;const todo=[];lists.forEach(l=>l.forEach(r=>{if(needM(r))todo.push(r)}));let k=0,dirty=0,tm=0;
const flush=()=>{tm=0;if(!dirty)return;dirty=0;lists.forEach(l=>dates(l));sortR();reflow()};
await Promise.all((SLOW()?[0]:[0,1,2,3]).map(async()=>{for(;;){let r=pri.shift();while(!r&&k<todo.length){const c=todo[k++];if(needM(c))r=c}if(!r)return;if(!needM(r))continue;r.mq=1;const d=await readMeta(r);if(d){r.it.md=d;dirty=1;if(!tm)tm=setTimeout(flush,2500)}}}));clearTimeout(tm);flush()}
function reflow(){let id=null,top=0;for(const k of[...live.keys()].sort((a,b)=>a-b)){const r=rows[k];if(r&&r.n){id=vis[r.n[0]].id;top=grid.getBoundingClientRect().top+r.y;break}}
apply();if(id==null||scrollY<5)return;const i=vis.findIndex(r=>r.id==id),row=rows.find(r=>r.n&&r.n.includes(i));if(row){scrollBy(0,grid.getBoundingClientRect().top+row.y-top);ly=scrollY;render()}}
/* ---------- filtering ---------- */
function apply(){const q=st.q.trim().toLowerCase();vis=recs.filter(r=>(!st.types.size||st.types.has(r.type))&&(!st.from||(r.date&&r.date>=st.from))&&(!st.to||(r.date&&r.date<=st.to))&&(!q||(r.s||idx(r),r.s).includes(q)));
$('#em').hidden=!!vis.length;$('#em span').textContent=recs.length?'No matches':'Your memories will appear here';layout();render()}
/* ---------- virtual grid ---------- */
function layout(){const w=grid.clientWidth||innerWidth;cols=w<600?3:w<1000?4:w<1500?5:6;const s=(w-(cols-1)*G)/cols,v=st.view;rows=[];let y=0,last=null,lm=null,cur=null;
vis.forEach((r,i)=>{if(v!='all'){const k=keyOf(r.date,v);if(k!==last){last=k;
if(v=='day'){const mo=k=='Undated'?k:k.slice(0,7);if(mo!==lm){lm=mo;rows.push({y,h:72,l:label(mo,'month'),m:1});y+=72}}
rows.push({y,h:HH,l:label(k,v)});y+=HH;cur=null}}
if(!cur||cur.n.length==cols){cur={y,h:s+G,n:[]};rows.push(cur);y+=s+G}cur.n.push(i)});
grid.style.height=y+'px';Q.clear();live.forEach(dropRow);live.clear()}
/* ---------- load scheduler: viewport first, then nearby; far rows are released ---------- */
const Q=new Set();let act=0,DIR=1,lt=0;
const NC=()=>navigator.connection||{};let ema=0,HOLD=0,pt=0;
const SAVE=()=>{const c=NC();return!!c.saveData||/(^|-)2g/.test(c.effectiveType||'')||ema>5000};
const SLOW=()=>SAVE()||/3g/.test(NC().effectiveType||'')||ema>1800;
const VC=new Map();
function enq(b,k){b._k=k;b._s=0;Q.add(b)}
function pick(){let best=null,bs=1e18;const mid=Math.max(0,-grid.getBoundingClientRect().top)+innerHeight/2;
for(const b of Q){const row=rows[b._k];if(!row){Q.delete(b);continue}let d=(row.y+row.h/2-mid)*DIR;if(d<0)d=-d*1.6;d+=b._s*innerHeight*.6;if(d<bs){bs=d;best=b}}return best}
function pump(){const n=performance.now();if(n<HOLD){clearTimeout(pt);pt=setTimeout(pump,HOLD-n+5);return}const max=SAVE()?2:SLOW()?3:6;while(act<max&&Q.size){const b=pick();if(!b)break;Q.delete(b);run(b)}}
function run(b){const r=b._r,m=b.querySelector('img,video');if(!m)return;act++;let on=1;const t0=performance.now(),
fin=ok=>{if(!on)return;on=0;clearTimeout(to);b._ab=null;act--;if(ok){const d=performance.now()-t0;ema=ema?ema*.8+d*.2:d}pump()},
to=setTimeout(()=>{const a=b._ab;if(a)a();if((b._tr=(b._tr||0)+1)<3&&b.isConnected){b._s=1+b._tr;Q.add(b);pump()}},SAVE()?45000:20000);
if(r.type=='video'){const d=b.querySelector('.d'),url=r.u[0],hit=VC.get(url);
if(hit){const c=el('canvas');c.width=c.height=192;c.getContext('2d').drawImage(hit.c,0,0);m.replaceWith(c);if(d&&!r.seg&&hit.d){r.dur=hit.d;d.textContent=clock(hit.d)}VC.delete(url);VC.set(url,hit);fin(1);return}
let done=0;const stop=()=>{m.onloadeddata=m.onseeked=m.onerror=null;m.removeAttribute('src');m.load()};
const cap=()=>{if(done||!m.videoWidth)return;done=1;try{const w=m.videoWidth,h=m.videoHeight,z=Math.min(w,h),c=el('canvas');c.width=c.height=192;c.getContext('2d').drawImage(m,(w-z)/2,(h-z)/2,z,z,0,0,192,192);
const du=isFinite(m.duration)?m.duration:0;if(du&&!r.seg){r.dur=du;if(d)d.textContent=clock(du)}VC.set(url,{c,d:r.seg?0:du});if(VC.size>150)VC.delete(VC.keys().next().value);m.replaceWith(c)}catch(e){b.classList.add('ph');m.remove()}stop();fin(1)};
m.onloadeddata=cap;m.onseeked=cap;m.onerror=()=>{b.classList.add('bad');m.remove();fin()};b._ab=()=>{stop();fin()};m.src=url+'#t=0.001';return}
const full=r.type=='image'?r.u[0]:`https://i.ytimg.com/vi/${r.yt}/${SAVE()?'default':'mqdefault'}.jpg`;if(r.type=='youtube')ytTitle(r);
const row=rows[b._k],t=-grid.getBoundingClientRect().top;try{m.fetchPriority=row&&row.y+row.h>t&&row.y<t+innerHeight?'high':'low'}catch(e){}
m.onload=()=>fin(1);m.onerror=()=>{m.onerror=null;m.removeAttribute('src');fin();if(!b._er){b._er=1;b._s=2;setTimeout(()=>{if(b.isConnected){Q.add(b);pump()}},1500)}else{b.classList.add('bad');m.remove()}};
b._ab=()=>{m.onload=m.onerror=null;m.removeAttribute('src');fin()};m.src=full}
function drop(b){Q.delete(b);if(b._ab)b._ab();const m=b.querySelector('img,video');if(m){m.onerror=m.onloadedmetadata=null;m.removeAttribute('src');if(m.tagName=='VIDEO')m.load()}}
const dropRow=e=>{e.querySelectorAll('.t').forEach(drop);e.remove()};
const at=y=>{let a=0,b=rows.length;while(a<b){const m=(a+b)>>1;if(rows[m].y+rows[m].h<y)a=m+1;else b=m}return a};
function render(){const H=innerHeight,t=Math.max(0,-grid.getBoundingClientRect().top);if(t!=lt){DIR=t>lt?1:-1;if(Math.abs(t-lt)>60)HOLD=performance.now()+140;lt=t}
for(let k=at(t-H);k<rows.length&&rows[k].y<t+2*H;k++)if(!live.has(k))mk(k);
live.forEach((e,k)=>{const r=rows[k];if(!r||r.y+r.h<t-2*H||r.y>t+3*H){dropRow(e);live.delete(k)}});pump()}
function mk(k){const r=rows[k],e=el('div',r.l?'gh'+(r.m?' gm':''):'gr');e.style.transform=`translateY(${r.y}px)`;
if(r.l)e.textContent=r.l;else{e.style.height=r.h-G+'px';e.style.gridTemplateColumns=`repeat(${cols},1fr)`;r.n.forEach(i=>{const t=tile(i);e.append(t);if(t.querySelector('img,video'))enq(t,k)})}
grid.append(e);live.set(k,e)}
function tile(i){const r=vis[i],b=el('button','t');b.dataset.v=i;b._r=r;b.setAttribute('aria-label',r.name+(r.date?', '+r.date:''));let m;
if(r.type=='image'||r.type=='youtube'){m=el('img');m.decoding='async';m.alt=''}
else if(r.type=='video'){if(/\.m3u8/i.test(r.u[0])||SAVE())b.classList.add('ph');else{m=el('video');m.muted=true;m.playsInline=true;m.preload='metadata';
const d=el('span','d');m.onloadedmetadata=()=>{if(!r.seg&&isFinite(m.duration)){r.dur=m.duration;d.textContent=clock(m.duration)}};b.append(d)}b.dataset.x='▶'}
else{b.classList.add('ph',r.type);b.dataset.x=r.type=='audio'?'♪':(pathOf(r.u[0]).split('.').pop().slice(0,4)||'file').toUpperCase();const n=el('span','n');n.textContent=r.name;b.append(n)}
if(m){m.onerror=()=>{b.classList.add('bad');m.remove()};b.prepend(m)}
if(r.type=='video'||r.type=='youtube'){const p=el('span','pl');p.textContent='▶';b.append(p)}
return b}
function ytTitle(r){if(r.tf)return;r.tf=1;fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+r.yt)).then(x=>x.ok?x.json():0).then(j=>{if(j&&j.title){r.title=j.title;r.name=j.title;idx(r)}}).catch(()=>{})}
/* ---------- header & controls ---------- */
const hd=$('#hd'),pn=$('#pn'),mp=$('#mp');let ly=scrollY,acc=0,tick=0;
addEventListener('scroll',()=>{const y=scrollY,d=y-ly;ly=y;if(y<10||!(pn.hidden&&mp.hidden)||document.activeElement===$('#q')){hd.classList.remove('off');acc=0}
else if(d>0){acc=acc>0?acc+d:d;if(acc>30)hd.classList.add('off')}else if(d<0){acc=acc<0?acc+d:d;if(acc<-70)hd.classList.remove('off')}
if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;render()})}},{passive:true});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{layout();render()},120)});
let qt;$('#q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{st.q=e.target.value;apply()},150)});
$('#fb').onclick=()=>{mp.hidden=true;pn.hidden=!pn.hidden;$('#fb').setAttribute('aria-expanded',String(!pn.hidden))};
const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
$('#vm').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.view=b.dataset.v;[...$('#vm').children].forEach(x=>press(x,x===b));apply()};
$('#tm').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;st.types.has(t)?st.types.delete(t):st.types.add(t);press(b,st.types.has(t));apply()};
$('#df').onchange=e=>{st.from=e.target.value;apply()};$('#dt').onchange=e=>{st.to=e.target.value;apply()};
$('#rs').onclick=()=>{Object.assign(st,{q:'',view:'day',from:'',to:''});st.types.clear();$('#q').value=$('#df').value=$('#dt').value='';[...$('#vm').children].forEach(x=>press(x,x.dataset.v=='day'));[...$('#tm').children].forEach(x=>press(x,false));apply()};
/* ---------- viewer ---------- */
const V=$('#vw'),S=$('#st');let vi=-1,kill=null,opener=null,hl=null;
grid.onclick=e=>{const b=e.target.closest('.t');if(b){opener=b;openV(+b.dataset.v)}};
function openV(i){if(i<0||i>=vis.length)return;stop();vi=i;const r=vis[i];V.hidden=false;S.replaceChildren();$('#cp').textContent=r.name+(r.date?'  ·  '+r.date+(r.ds=='inferred'?' (inferred)':''):'');
$('#pv').hidden=i==0;$('#nx').hidden=i==vis.length-1;kill=show(r,S);$('#cl').focus({preventScroll:true})}
function stop(){if(kill){try{kill()}catch(e){}kill=null}if(hl){hl.destroy();hl=null}S.replaceChildren()}
function closeV(){stop();V.hidden=true;vi=-1;if(opener&&opener.isConnected)opener.focus({preventScroll:true})}
const msg=t=>{const m=el('div','msg');m.textContent=t;return m};
function show(r,b){const u=r.u[0];
if(r.type=='image'){const m=el('img');m.alt=r.name;m.onerror=()=>{m.remove();b.append(msg('Image unavailable'))};m.src=u;b.append(m);return()=>m.removeAttribute('src')}
if(r.type=='youtube')return ytP(r,b);
if(r.type=='video')return r.seg?segP(r,b):vidP(r,b);
if(r.type=='audio')return audP(r,b);
const c=el('div','dc'),x=el('b'),n=el('div'),a=el('a');x.textContent=(pathOf(u).split('.').pop()||'file').slice(0,4).toUpperCase();n.textContent=r.name;a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open';c.append(x,n,a);b.append(c);return null}
let ytQ=null,ytFail=0;
function ytReady(cb){if(window.YT&&YT.Player)return cb();if(ytFail)return cb(1);if(!ytQ){ytQ=[];const s=el('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytFail=1;const q=ytQ;ytQ=null;q.forEach(f=>f(1))};window.onYouTubeIframeAPIReady=()=>{const q=ytQ;ytQ=null;q.forEach(f=>f())};document.head.append(s)}ytQ.push(cb)}
function ytP(r,b){const box=el('div','yt'+(/\/shorts\//.test(r.u[0])?' ys':'')),slot=el('div');box.append(slot);b.append(box);let pl=null,gone=0,go0=0;
const fallback=()=>{const f=el('iframe');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=r.name;f.src=`https://www.youtube-nocookie.com/embed/${r.yt}?autoplay=1&rel=0&playsinline=1`;box.replaceChildren(f)};
const blocked=()=>{const a=el('a','bt');a.href=`https://www.youtube.com/watch?v=${r.yt}`;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open on YouTube';box.replaceChildren(msg('This video cannot be played here (removed, private, or embedding disabled by its owner)'),a);box.classList.add('yb')};
const go=bad=>{if(go0||gone)return;go0=1;if(bad)return fallback();try{pl=new YT.Player(slot,{videoId:r.yt,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:Object.assign({autoplay:1,playsinline:1,rel:0},/^https?:/.test(location.protocol)?{origin:location.origin}:{}),events:{onError:()=>{if(!gone)blocked()}}})}catch(x){fallback()}};
ytReady(go);setTimeout(()=>go(1),6000);
return()=>{gone=1;try{if(pl&&pl.destroy)pl.destroy()}catch(e){}}}
function vidP(r,b){const m=el('video');m.controls=m.autoplay=m.playsInline=true;const u=r.u[0];
if(/\.m3u8/i.test(u)&&!m.canPlayType('application/vnd.apple.mpegurl')){const go=()=>{if(window.Hls&&Hls.isSupported()){hl=new Hls();hl.loadSource(u);hl.attachMedia(m)}else m.src=u};
if(window.Hls)go();else{const s=el('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';s.onload=go;s.onerror=()=>m.src=u;document.head.append(s)}}else m.src=u;
m.onerror=()=>{if(!b.querySelector('.msg'))b.append(msg('This video cannot be played'))};b.append(m);return()=>{m.pause();m.removeAttribute('src');m.load()}}
function segP(r,b){const x=el('div','sgx'),w=el('div','sg'),vs=[el('video'),el('video')],bar=el('div','sc'),pp=el('button'),rg=el('input'),tm=el('span');
vs.forEach(v=>{v.playsInline=true;v.preload='auto';w.append(v)});vs[1].hidden=true;pp.textContent='▶';pp.setAttribute('aria-label','Play or pause');rg.type='range';rg.min=0;rg.max=1000;rg.value=0;rg.setAttribute('aria-label','Seek');bar.append(pp,rg,tm);x.append(w,bar);b.append(x);
let a=0,i=0,tries=0,gone=0;const du=r.u.map(()=>0),sum=n=>du.slice(0,n).reduce((p,q)=>p+q,0),tot=()=>sum(du.length),cur=()=>vs[a];
const upd=()=>{const g=sum(i)+(cur().currentTime||0),t=tot();if(document.activeElement!==rg)rg.value=t?g/t*1000:0;tm.textContent=clock(g)+(t?' / '+clock(t):'')};
(function probe(k){if(gone||k>=r.u.length)return;const p=el('video');p.preload='metadata';const nx=()=>{p.removeAttribute('src');p.load();probe(k+1)};p.onloadedmetadata=()=>{du[k]=isFinite(p.duration)?p.duration:0;upd();nx()};p.onerror=nx;p.src=r.u[k]})(0);
function pre(){const n=vs[1-a];if(i+1<r.u.length&&n.dataset.k!=String(i+1)){n.dataset.k=i+1;n.src=r.u[i+1]}}
function go(k,t,play){i=k;const v=cur();vs[a].hidden=false;vs[1-a].hidden=true;v.src=r.u[k];v.addEventListener('loadedmetadata',()=>{if(t)v.currentTime=t;if(play)v.play().catch(()=>{})},{once:true});delete vs[1-a].dataset.k;pre()}
vs.forEach((v,x)=>{v.onended=()=>{if(x!=a)return;if(i+1>=r.u.length){pp.textContent='▶';return}const n=vs[1-a];
if(n.dataset.k==String(i+1)&&n.readyState>=2){const o=vs[a];a=1-a;i++;n.hidden=false;o.hidden=true;n.currentTime=0;n.play().catch(()=>{});delete o.dataset.k;pre()}else go(i+1,0,1)};
v.onerror=()=>{if(x!=a||gone)return;if(tries++<2)setTimeout(()=>{if(!gone)go(i,v.currentTime||0,1)},1000);else if(!b.querySelector('.msg'))b.append(msg('A video segment failed to load'))};
v.ontimeupdate=()=>{if(x==a){tries=0;upd()}};v.onplay=()=>{if(x==a)pp.textContent='❚❚'};v.onpause=()=>{if(x==a&&!v.ended)pp.textContent='▶'}});
pp.onclick=()=>{const v=cur();v.paused?v.play().catch(()=>{}):v.pause()};
rg.oninput=()=>{const t=rg.value/1000*tot();let k=0;while(k<r.u.length-1&&t>=sum(k+1)&&du[k])k++;const l=t-sum(k),pl=!cur().paused;if(k==i)cur().currentTime=l;else go(k,l,pl);upd()};
go(0,0,1);return()=>{gone=1;vs.forEach(v=>{v.pause();v.removeAttribute('src');v.load()})}}
function audP(r,b){const w=el('div','au'),cv=el('canvas'),h=el('div','ti'),au=el('audio'),x=cv.getContext('2d');cv.width=480;cv.height=160;h.textContent=r.name;au.controls=true;au.crossOrigin='anonymous';
let cors=1,ac=null,an=null,data=null,raf=0;au.onerror=()=>{if(cors){cors=0;au.removeAttribute('crossorigin');au.src=r.u[0]}else h.textContent='Cannot play '+r.name};au.src=r.u[0];w.append(cv,h,au);b.append(w);
au.onplay=()=>{if(cors&&!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=128;ac.createMediaElementSource(au).connect(an);an.connect(ac.destination);data=new Uint8Array(an.frequencyBinCount)}catch(e){ac=null;an=null}}if(ac&&ac.resume)ac.resume()};
(function draw(t){raf=requestAnimationFrame(draw);x.clearRect(0,0,480,160);const on=!au.paused;if(an&&on)an.getByteFrequencyData(data);
for(let k=0;k<40;k++){const v=on?(an?data[k]/255:.25+.4*Math.abs(Math.sin(t/260+k*.7)*Math.cos(t/530+k*.3))):.03,hh=Math.max(3,v*150);x.fillStyle=k%2?'#FF263F':'#873BFF';x.fillRect(k*12,160-hh,8,hh)}})(0);
au.play().catch(()=>{});return()=>{cancelAnimationFrame(raf);au.pause();au.removeAttribute('src');au.load();if(ac&&ac.close)ac.close().catch(()=>{})}}
$('#cl').onclick=closeV;$('#pv').onclick=()=>openV(vi-1);$('#nx').onclick=()=>openV(vi+1);
addEventListener('keydown',e=>{if(V.hidden)return;if(e.key=='Escape')closeV();else if(e.key=='ArrowLeft'&&!/INPUT|VIDEO|AUDIO/.test(e.target.tagName))openV(vi-1);else if(e.key=='ArrowRight'&&!/INPUT|VIDEO|AUDIO/.test(e.target.tagName))openV(vi+1);
else if(e.key=='Tab'){const f=[...V.querySelectorAll('button:not([hidden]),a,input,video[controls],audio[controls],iframe')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
let tx=0,ty=0;V.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
V.addEventListener('touchend',e=>{if(/INPUT|VIDEO|AUDIO/.test(e.target.tagName))return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>60&&Math.abs(dy)<Math.abs(dx)/1.5)openV(vi+(dx<0?1:-1))},{passive:true});
$('#mm').onclick=()=>{if(!mp.hidden){mp.hidden=true;return}pn.hidden=true;$('#fb').setAttribute('aria-expanded','false');mp.replaceChildren();const c=new Map();recs.forEach(r=>{if(r.date)c.set(r.date,(c.get(r.date)||0)+1)});
const t=new Date(),ago=(n,m)=>{const d=new Date(t.getFullYear(),t.getMonth(),1);m?d.setMonth(d.getMonth()-n):d.setFullYear(d.getFullYear()-n);d.setDate(Math.min(t.getDate(),new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return L(d)};let any=0;
const P=[];for(let i=1;i<=11;i++)P.push([i,1,'month']);for(let i=1;i<=60;i++)P.push([i,0,'year']);
for(const[n,m,w]of P){const d=ago(n,m),k=c.get(d);if(!k)continue;any=1;const b=el('button'),a=el('span'),z=el('b');b.dataset.d=d;a.textContent=`${n} ${w}${n>1?'s':''} ago · ${fmtD(d,{month:'short',day:'numeric',year:'numeric'})}`;z.textContent=new Intl.NumberFormat().format(k);b.append(a,z);mp.append(b)}
if(!any){const m=el('div','msg');m.textContent='Nothing from past dates yet';mp.append(m)}mp.hidden=false;hd.classList.remove('off')};
mp.onclick=e=>{const b=e.target.closest('button');if(!b)return;st.from=st.to=$('#df').value=$('#dt').value=b.dataset.d;mp.hidden=true;apply()};
init();
