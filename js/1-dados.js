'use strict';
/* ---------- utilidades ---------- */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseD=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=parseD(k);d.setDate(d.getDate()+n);return dkey(d)};
const today=()=>dkey(new Date());
const toMin=t=>{if(!t)return 0;const[h,m]=t.split(':').map(Number);return h*60+m};
const fromMin=m=>{m=Math.max(0,Math.min(1439,Math.round(m)));return pad(Math.floor(m/60))+':'+pad(m%60)};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const hm=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const fmtDur=min=>{min=Math.round(min||0);const h=Math.floor(min/60),m=min%60;return h?(m?`${h}h${pad(m)}`:`${h}h`):`${m} min`};
const hms=s=>{s=Math.max(0,Math.floor(s));return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12);
const WD=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const MO=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const dLabel=k=>{const t=today();if(k===t)return'hoje';if(k===addD(t,1))return'amanhã';if(k===addD(t,-1))return'ontem';const d=parseD(k);return `${WD[d.getDay()].slice(0,3)}, ${d.getDate()} ${MO[d.getMonth()].slice(0,3)}${d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():''}`};
const ago=ts=>dLabel(dkey(new Date(ts)));
const mondayOf=k=>addD(k,-((parseD(k).getDay()+6)%7));
const plural=(n,a,b)=>`${n} ${n===1?a:b}`;

/* ---------- base de dados local ---------- */
const CACHED=['profile','inbox','notes','tasks','logs','projects','tags','folders','daily','attachments','links','rels','reminders','sessions','history','dels'];
const LAZY=['blobs','versions','backups'];
const ITEMS=['inbox','notes','tasks','projects','daily','links','attachments'];
const C=Object.fromEntries(CACHED.map(s=>[s,new Map()]));
const IDX=new Map(); // id -> tabela, só para elementos que se podem abrir e ligar
let IDB=null,PEND=new Map(),flushT=0,onChange=()=>{},onFail=()=>{};
const reqP=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function dbOpen(){
 try{const r=indexedDB.open('jobar',2);
  r.onupgradeneeded=()=>{for(const s of[...CACHED,...LAZY])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})};
  IDB=await reqP(r);IDB.onversionchange=()=>IDB.close();
  const tx=IDB.transaction(CACHED);const all=await Promise.all(CACHED.map(s=>reqP(tx.objectStore(s).getAll())));
  CACHED.forEach((s,i)=>{for(const o of all[i])cacheSet(s,o)});
 }catch(e){IDB=null;try{const j=JSON.parse(localStorage.getItem('jobar.v3')||'{}');for(const s of CACHED)for(const o of j[s]||[])cacheSet(s,o)}catch(x){}}
 // o que ficou por gravar quando a app fechou de repente
 try{const p=JSON.parse(localStorage.getItem('jobar.pend')||'[]');for(const[s,id,o]of p){if(!CACHED.includes(s))continue;const cur=C[s].get(id);if(!o){cacheDel(s,id);queue(s,id,null)}else if(!cur||(cur.updatedAt||0)<=(o.updatedAt||0)){cacheSet(s,o);queue(s,id,o)}}}catch(e){}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
function cacheSet(s,o){C[s].set(o.id,o);if(ITEMS.includes(s))IDX.set(o.id,s);if(s==='rels')relDirty=true}
function cacheDel(s,id){C[s].delete(id);if(ITEMS.includes(s))IDX.delete(id);if(s==='rels')relDirty=true}
let relDirty=true;
function queue(s,id,o){if(onWrite&&!IMPORTING)onWrite(s,id,o);PEND.set(s+'|'+id,[s,id,o]);if(!flushT)flushT=setTimeout(flush,120)}
async function flush(){clearTimeout(flushT);flushT=0;if(!PEND.size)return;const job=PEND;PEND=new Map();
 if(!IDB){try{localStorage.setItem('jobar.v3',JSON.stringify(Object.fromEntries(CACHED.map(s=>[s,[...C[s].values()]]))));localStorage.removeItem('jobar.pend')}catch(e){onFail(e)}return}
 try{const names=[...new Set([...job.values()].map(j=>j[0]))],tx=IDB.transaction(names,'readwrite');
  for(const[s,id,o]of job.values()){const st=tx.objectStore(s);o?st.put(o):st.delete(id)}
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=tx.onerror=()=>no(tx.error)});if(!PEND.size)localStorage.removeItem('jobar.pend')
 }catch(e){for(const[k,v]of job)if(!PEND.has(k))PEND.set(k,v);stash();onFail(e)}}
// gravação síncrona de emergência ao sair
function stash(){if(!PEND.size)return;try{localStorage.setItem('jobar.pend',JSON.stringify([...PEND.values()].filter(p=>CACHED.includes(p[0]))))}catch(e){}}
addEventListener('pagehide',()=>{stash();flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stash();flush()}});

/* gravar, criar, apagar */
function save(s,o,quiet){o.updatedAt=Date.now();if(!o.createdAt)o.createdAt=o.updatedAt;cacheSet(s,o);queue(s,o.id,o);if(!quiet)onChange();return o}
function make(s,p,quiet){return save(s,{id:uid(),...p},quiet)}
let IMPORTING=false,onWrite=null;
/* o que se apaga deixa uma marca, para a sincronização não o trazer de volta */
function erase(s,id){cacheDel(s,id);queue(s,id,null);if(s!=='dels'&&s!=='history'&&s!=='profile'&&!IMPORTING){const d={id:s+'|'+id,updatedAt:Date.now()};cacheSet('dels',d);queue('dels',d.id,d)}}
async function lazyPut(s,o){if(!IDB)return;const tx=IDB.transaction(s,'readwrite');tx.objectStore(s).put(o);await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=tx.onerror=()=>no(tx.error)})}
async function lazyGet(s,id){return IDB?reqP(IDB.transaction(s).objectStore(s).get(id)):null}
async function lazyAll(s){return IDB?reqP(IDB.transaction(s).objectStore(s).getAll()):[]}
async function lazyDel(s,id){if(IDB)await reqP(IDB.transaction(s,'readwrite').objectStore(s).delete(id))}
const storeOf=id=>IDX.get(id),get=id=>{const s=IDX.get(id);return s?C[s].get(id):null};
const list=s=>[...C[s].values()];
let P=null; // perfil
const PROFILE=()=>({id:'me',name:'',dayStart:'07:00',dayEnd:'20:30',sunOff:true,rain:true,sound:true,free:[],reminded:{},v:5,nm:'x',tinta:{c:0,w:1,mc:3,mw:1},folha:{bg:'liso',claro:false},caneta:false,dedo:false,
 n:{day:{on:true},task:{on:true,before:10},event:{on:true,before:30},due:{on:true},rev:{on:true}}});
function loadProfile(){const o=C.profile.get('me'),d=PROFILE();P=Object.assign(d,o||{});if(o&&!o.v)P.v=4;P.n=Object.assign(PROFILE().n,P.n||{});return !!o}
const saveP=q=>save('profile',P,q);
