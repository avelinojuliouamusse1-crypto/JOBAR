/* ---------- nomes e tipos ---------- */
const TYPE={inbox:['Inbox','inbox'],notes:['Nota','note'],tasks:['Calendário','cal'],projects:['Nota','note'],daily:['Diário','book'],links:['Link','link'],attachments:['Ficheiro','file']};
const PR={u:1,p:1,n:1};
const PCOL=['#8E8E95','#5B9DFF','#3ECF8E','#F5B83D','#FF6A3D','#F0609E','#A07BFF','#3CC8D8'];
const oneLine=(s,n=90)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const riscos=o=>o&&Array.isArray(o.ink)&&o.ink.length;
function titleOf(o){if(!o)return'(apagado)';return oneLine(o.title||o.name||(o.html!==undefined?String(o.text||'').trim().split('\n')[0]:o.text)||o.url||(riscos(o)?'Escrito à mão, '+ago(o.createdAt):'Sem título'))}
function iconOf(id){const s=storeOf(id),o=get(id);if(!o)return'x';if(s==='notes'&&riscos(o)&&!o.text)return'pen';if(s==='attachments'||s==='inbox'){const k=s==='inbox'?o.kind:o.kind;return{audio:'mic',foto:'image',doc:'file',link:'link',ideia:'bulb'}[k]||(s==='inbox'?'inbox':'file')}return TYPE[s][1]}
function metaOf(id){const s=storeOf(id),o=get(id);if(!o)return'';
 if(s==='tasks')return['Calendário',o.rep?repTxt(o.rep):o.start?dLabel(o.start):'por fazer',o.time].filter(Boolean).join(' · ');
 if(s==='daily')return `Diário · ${dLabel(o.date)}`;
 return `${TYPE[s][0]} · ${ago(o.updatedAt)}`}
const archived=o=>!!(o.arch||o.state==='org');
function log(id,what){make('history',{ref:id,what,at:Date.now()},true)}

/* ---------- etiquetas ---------- */
function tagId(name){const n=name.replace(/^#/,'').trim();if(!n)return null;const id='t-'+norm(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(id==='t-')return null;if(!C.tags.has(id))save('tags',{id,name:n},true);return id}
const tagName=id=>(C.tags.get(id)||{name:id.slice(2)}).name;
function pullTags(txt){const tags=[];const out=txt.replace(/(^|\s)#([\p{L}\d_-]+)/gu,(m,a,t)=>{const id=tagId(t);if(id)tags.push(id);return a}).replace(/[ \t]+/g,' ').trim();return{txt:out,tags:[...new Set(tags)]}}

/* ---------- relações: uma só tabela ---------- */
let REL=new Map();
function relIndex(){if(!relDirty)return REL;REL=new Map();for(const r of C.rels.values())for(const x of[r.a,r.b]){if(!REL.has(x))REL.set(x,[]);REL.get(x).push(r)}relDirty=false;return REL}
const relsOf=id=>(relIndex().get(id)||[]).filter(r=>storeOf(r.a)&&storeOf(r.b));
const otherOf=(r,id)=>r.a===id?r.b:r.a;
const linked=id=>[...new Set(relsOf(id).map(r=>otherOf(r,id)))];
const relBetween=(a,b)=>relsOf(a).filter(r=>otherOf(r,a)===b);
function connect(a,b,kind='link',quiet){if(!a||!b||a===b||!storeOf(a)||!storeOf(b))return;if(relsOf(a).some(r=>r.kind===kind&&otherOf(r,a)===b))return;make('rels',{a,b,kind},true);if(kind!=='ref')log(a,'Ligado a '+titleOf(get(b)));if(!quiet)onChange()}
function disconnect(a,b){for(const r of relBetween(a,b))if(r.kind!=='ref')erase('rels',r.id);onChange()}
// menções dentro das notas
function syncRefs(noteId,ids){const old=relsOf(noteId).filter(r=>r.kind==='ref'&&r.a===noteId);for(const r of old)if(!ids.includes(r.b))erase('rels',r.id);for(const b of ids)if(!old.some(r=>r.b===b))connect(noteId,b,'ref',true)}
const STOP=new Set('para como mais esta este isso pelo pela com sem dos das uma uns nos nas que por não sim ser ter foi são tem sobre entre quando onde muito cada hoje amanha fazer nova novo nota tarefa projeto ideia'.split(' '));
const words=s=>new Set(norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!STOP.has(w)));
function textOf(id){const o=get(id),s=storeOf(id);if(!o)return'';return[o.title,o.name,o.text,o.desc,o.goal,o.url,o.cat,s==='daily'?o.kind+' '+o.date:'',(o.subs||[]).map(x=>x.t).join(' '),(o.tags||[]).map(t=>'#'+tagName(t)).join(' ')].filter(Boolean).join(' ')}
function suggest(id,max=4){const o=get(id);if(!o)return[];const has=new Set([id,...linked(id)]),wt=words(titleOf(o)),wa=words(textOf(id)),tg=new Set(o.tags||[]),out=[],df={};
 /* palavra que aparece em muitos títulos não liga nada */
 for(const s of['notes','tasks','links','attachments','daily'])for(const x of C[s].values())for(const w of words(titleOf(x)))df[w]=(df[w]||0)+1;for(const w of[...wt,...wa])if(df[w]>12){wt.delete(w);wa.delete(w)}
 for(const s of['notes','tasks','links','attachments','daily'])for(const x of C[s].values()){if(has.has(x.id)||archived(x)||x.state==='done')continue;let n=0;for(const t of x.tags||[])if(tg.has(t))n+=3;for(const w of words(titleOf(x)))n+=wt.has(w)?3:wa.has(w)?1.5:0;if(n>=3)out.push([n,x.id])}
 return out.sort((a,b)=>b[0]-a[0]).slice(0,max).map(x=>x[1])}

/* ---------- apagar de vez: o item e tudo o que só existia por causa dele ---------- */
function removeItem(id,quiet){if(!get(id))return;const gone=new Set([id]);
 /* a captura de origem e os ficheiros que mais ninguém usa vão juntos */
 for(const o of C.inbox.values())if(o.state==='org'&&(o.conv||[]).some(c=>c.id===id))gone.add(o.id);
 for(const g of[...gone]){const o=get(g);for(const x of[...linked(g),o.att].filter(Boolean))if(storeOf(x)==='attachments'&&linked(x).every(y=>gone.has(y)||storeOf(y)==='inbox'&&get(y).state==='org'))gone.add(x)}
 for(const g of gone){const s=storeOf(g);if(!s)continue;
  for(const r of[...(relIndex().get(g)||[])])erase('rels',r.id);
  if(s==='tasks')for(const l of list('logs'))if(l.task===g)erase('logs',l.id);
  for(const r of list('reminders'))if(r.ref===g)erase('reminders',r.id);
  for(const h of list('history'))if(h.ref===g)erase('history',h.id);
  if(s==='attachments'){lazyDel('blobs',g).catch(()=>{});if(BURL.has(g)){URL.revokeObjectURL(BURL.get(g));BURL.delete(g)}}
  if(s==='notes')lazyAll('versions').then(L=>L.filter(v=>v.note===g).forEach(v=>lazyDel('versions',v.id))).catch(()=>{});
  erase(s,g)}
 if(!quiet)onChange()}

/* ---------- calendário: marcações e repetições ---------- */
const repTxt=r=>r.f==='d'?'Todos os dias':r.f==='w'?r.days.slice().sort((a,b)=>(a+6)%7-(b+6)%7).map(d=>cap(WD[d].slice(0,3))).join(', '):`Dia ${r.dom} de cada mês`;
function matches(t,k){if(t.arch)return false;if(!t.rep)return t.start===k;if(t.start&&k<t.start)return false;if(t.due&&k>t.due)return false;const d=parseD(k);if(t.rep.f==='d')return true;if(t.rep.f==='w')return t.rep.days.includes(d.getDay());return d.getDate()===Math.min(t.rep.dom,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())}
const L0=(t,k)=>C.logs.get(t.id+'|'+k)||{};
function setLog(t,k,p){const id=t.id+'|'+k;save('logs',Object.assign({id,task:t.id,date:k,min:0},C.logs.get(id),p),true)}
const timeOf=(t,k)=>L0(t,k).time||t.time||'';
const isDone=(t,k)=>t.rep?L0(t,k).st==='done':t.state==='done';
function occ(k){return list('tasks').filter(t=>matches(t,k)&&L0(t,k).st!=='moved').sort((a,b)=>(timeOf(a,k)||'99').localeCompare(timeOf(b,k)||'99')||hotT(b)-hotT(a))}
const isRest=k=>P.sunOff&&parseD(k).getDay()===0;
/* o que ficou por fazer vem sozinho para hoje: o que passou da data e o que nunca teve */
const waiting=()=>{const t=today();return list('tasks').filter(x=>!x.rep&&!x.arch&&x.state!=='done'&&(!x.start||(x.start<t&&x.kind!=='event'))).sort((a,b)=>hotT(b)-hotT(a)||(a.start||'9').localeCompare(b.start||'9')||b.createdAt-a.createdAt)};
/* urgente lê-se no texto: não precisa de botão */
const hotT=t=>t.prio==='u'||/\burgente\b/i.test(t.title);
function setDone(t,k,on=true){if(t.rep)setLog(t,k,{st:on?'done':'',doneAt:on?Date.now():0});else{t.state=on?'done':'todo';t.doneAt=on?Date.now():0;save('tasks',t,true);setLog(t,k||t.start||today(),{st:on?'done':'',doneAt:t.doneAt})}onChange()}
function busy(k,skip){return occ(k).filter(t=>t.id!==skip&&timeOf(t,k)&&!isDone(t,k)).map(t=>[toMin(timeOf(t,k)),toMin(timeOf(t,k))+(t.dur||30)])}
function findSlot(k,len,skip){const bs=busy(k,skip),a=toMin(P.dayStart),b=Math.max(toMin(P.dayEnd),a+60);for(let s=Math.max(a,k===today()?Math.ceil((nowMin()+5)/15)*15:0);s+len<=b;s+=15)if(!bs.some(([x,y])=>s<y&&s+len>x))return fromMin(s);return null}
function clashOf(t,k){if(!timeOf(t,k)||!t.dur)return null;const a=toMin(timeOf(t,k)),b=a+t.dur;return occ(k).find(x=>x.id!==t.id&&x.dur&&timeOf(x,k)&&!isDone(x,k)&&a<toMin(timeOf(x,k))+x.dur&&b>toMin(timeOf(x,k)))}
function newTask(p){const t=make('tasks',Object.assign({title:'',kind:'task',prio:'n',state:'todo',start:'',time:'',dur:30,due:'',rep:null,subs:[],tags:[],cat:'',desc:''},p),true);log(t.id,'Criada');return t}

/* ---------- notas ---------- */
const URLRE=/^https?:\/\/\S+$/i;
function newNote(p){const n=make('notes',Object.assign({title:'',html:'',text:'',tags:[],folder:'',fav:false,arch:false},p),true);n.text=htmlText(n.html);save('notes',n,true);log(n.id,'Criada');return n}

/* ---------- HTML das notas: só o que é permitido ---------- */
const OKT=new Set('P DIV BR H1 H2 H3 UL OL LI B STRONG I EM U S CODE PRE BLOCKQUOTE TABLE TBODY THEAD TR TD TH A IMG HR SPAN'.split(' '));
function clean(html){const d=new DOMParser().parseFromString('<body>'+(html||'')+'</body>','text/html');
 const walk=n=>{for(const c of[...n.childNodes]){if(c.nodeType===3)continue;if(c.nodeType!==1){c.remove();continue}if(/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|MATH|TEMPLATE|NOSCRIPT)$/i.test(c.tagName)){c.remove();continue}walk(c);if(!OKT.has(c.tagName)){c.replaceWith(...c.childNodes);continue}
  const at={};if(c.tagName==='A'){const r=c.getAttribute('data-ref'),h=c.getAttribute('href')||'';if(r&&/^[\w-]+$/.test(r)){at['data-ref']=r;at.class='wl';at.contenteditable='false'}else if(/^(https?:|mailto:|tel:)/i.test(h)){at.href=h;at.rel='noopener noreferrer';at.target='_blank'}}
  if(c.tagName==='LI'&&c.hasAttribute('data-ok'))at['data-ok']=c.getAttribute('data-ok')==='1'?'1':'0';
  if(c.tagName==='IMG'){const a=c.getAttribute('data-att');if(!a||!/^[\w-]+$/.test(a)){c.remove();continue}at['data-att']=a}
  for(const x of[...c.attributes])c.removeAttribute(x.name);for(const k in at)c.setAttribute(k,at[k])}};
 walk(d.body);return d.body.innerHTML}
function htmlText(h){const d=new DOMParser().parseFromString((h||'').replace(/<(\/p|\/div|br|\/li|\/h\d|\/tr)[^>]*>/gi,m=>m+'\n').replace(/<\/t[dh]>/gi,m=>m+' '),'text/html');return d.body.textContent.replace(/\n{3,}/g,'\n\n').trim()}
/* traços: [{m:marcador,c:cor,w:grossura,p:[x,y,pressão,…]}], em décimas, numa folha com 400 de largura */
const LW=400;
function cleanInk(k){if(!Array.isArray(k))return[];return k.filter(s=>s&&Array.isArray(s.p)&&s.p.length>=3&&s.p.length%3===0&&s.p.every(Number.isFinite)).map(s=>({m:s.m?1:0,c:Math.max(0,Math.min(6,s.c|0)),w:Math.max(.5,Math.min(40,+s.w||2)),p:s.p}))}
async function keepVersion(n){const all=(await lazyAll('versions')).filter(v=>v.note===n.id).sort((a,b)=>b.at-a.at);if(all[0]&&(all[0].html===n.html&&all[0].title===n.title&&(all[0].ink||[]).length===(n.ink||[]).length||Date.now()-all[0].at<10*60000))return;await lazyPut('versions',{id:uid(),note:n.id,title:n.title,html:n.html,ink:n.ink||[],at:Date.now()});for(const v of all.slice(19))await lazyDel('versions',v.id)}

/* ---------- ficheiros ---------- */
const BURL=new Map();
async function addFile(blob,name,kind){if(blob.size>25*1048576)throw new Error('O ficheiro passa de 25 MB.');const o={id:uid(),name,kind,mime:blob.type||'application/octet-stream',size:blob.size,tags:[],createdAt:Date.now(),updatedAt:Date.now()};
 if(IDB)await lazyPut('blobs',{id:o.id,blob});else if(blob.size>1e6)throw new Error('Este navegador não deixa guardar ficheiros grandes.');BURL.set(o.id,URL.createObjectURL(blob));save('attachments',o,true);return o}
async function blobOf(id){const r=await lazyGet('blobs',id);return r?r.blob:null}
async function urlOf(id){if(BURL.has(id))return BURL.get(id);const b=await blobOf(id);if(!b)return'';const u=URL.createObjectURL(b);BURL.set(id,u);return u}
function shrink(file,max=1600){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('Não consegui abrir essa imagem.')),'image/jpeg',.82)};im.onerror=()=>no(new Error('Não consegui abrir essa imagem.'));im.src=u})}

/* ---------- pesquisa ---------- */
function search(q,f={}){const ts=norm(q).split(/\s+/).filter(Boolean),out=[];
 for(const s of ITEMS){if(f.types&&f.types.length&&!f.types.includes(s))continue;for(const o of C[s].values()){if(!f.arch&&archived(o))continue;if(f.days&&o.updatedAt<Date.now()-f.days*864e5)continue;if(s==='inbox')continue;
  const ti=norm(titleOf(o)),tx=norm(textOf(o.id));let n=1;for(const w of ts){if(!tx.includes(w)&&!ti.includes(w)){if(w.length>4&&tx.split(/[^a-z0-9]+/).some(x=>near(w,x)))continue;n=0;break}n+=ti.startsWith(w)?6:ti.includes(w)?4:1}if(n)out.push([n+o.updatedAt/1e14,o.id])}}
 return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}

/* ---------- cópias de segurança ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function exportAll(files=true){const o={app:'jobar',v:3,at:Date.now(),data:{}};for(const s of CACHED)o.data[s]=list(s);if(files){o.blobs=[];for(const a of C.attachments.values()){const b=await blobOf(a.id);if(b)o.blobs.push({id:a.id,mime:a.mime,b64:await b64(b)})}}return o}
/* restore: cópia escolhida pela pessoa, traz de volta o que foi apagado. Sem restore: junção entre aparelhos */
async function importAll(o,{restore=false}={}){if(!o||o.app!=='jobar'||!o.data)throw new Error('Este ficheiro não é uma cópia do JOBAR.');let n=0;IMPORTING=true;
 try{if(!restore)for(const d of Array.isArray(o.data.dels)?o.data.dels:[]){if(!d||typeof d.id!=='string'||!+d.updatedAt)continue;const i=d.id.indexOf('|'),s=d.id.slice(0,i),id=d.id.slice(i+1);if(!CACHED.includes(s)||s==='profile'||s==='dels')continue;const cur=C[s].get(id);if(cur&&(cur.updatedAt||0)>d.updatedAt)continue;if(cur){cacheDel(s,id);queue(s,id,null);if(s==='attachments')lazyDel('blobs',id).catch(()=>{});n++}if(!C.dels.has(d.id)){const m={id:d.id,updatedAt:+d.updatedAt};cacheSet('dels',m);queue('dels',m.id,m)}}
 for(const s of CACHED)if(s!=='dels')for(const x of Array.isArray(o.data[s])?o.data[s]:[]){if(!x||typeof x.id!=='string'||!/^[\w|:.-]+$/.test(x.id))continue;const del=C.dels.get(s+'|'+x.id);if(del){if(restore)x.updatedAt=Date.now();else if(del.updatedAt>=(x.updatedAt||0))continue;cacheDel('dels',del.id);queue('dels',del.id,null)}
  if(s==='notes'){x.html=clean(x.html);x.text=htmlText(x.html);x.ink=cleanInk(x.ink)}if((s==='links'||s==='inbox')&&x.url&&!/^https?:\/\//i.test(x.url))x.url='';if(s==='projects'&&!/^#[0-9a-f]{6}$/i.test(x.color||''))x.color=PCOL[0];if(x.cor&&!/^#[0-9a-f]{6}$/i.test(x.cor))delete x.cor;
  const cur=C[s].get(x.id);if(s==='profile'){if(!restore&&cur&&cur.name)continue}
  if(cur&&(cur.updatedAt||0)>=(x.updatedAt||0)&&!(s==='profile'&&!cur.name))continue;cacheSet(s,x);queue(s,x.id,x);n++}
 }finally{IMPORTING=false}
 for(const b of o.blobs||[])await putBlob(b);
 toV5();loadProfile();await flush();onChange();return n}
async function putBlob(b){if(!C.attachments.has(b.id))return;const bin=atob(b.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);await lazyPut('blobs',{id:b.id,blob:new Blob([u],{type:C.attachments.get(b.id).mime})})}
async function autoBackup(){const t=today();if(P.lastBackup===t||!IDB)return;const o=await exportAll(false);await lazyPut('backups',{id:t,at:Date.now(),json:JSON.stringify(o)});P.lastBackup=t;saveP(true);const all=(await lazyAll('backups')).sort((a,b)=>b.at-a.at);for(const b of all.filter(b=>b.id!=='antes-5').slice(5))await lazyDel('backups',b.id)}

/* ---------- passagem dos dados do JOBAR 2 ---------- */
async function migrateV2(){let j;try{j=JSON.parse(localStorage.getItem('jobar.v2')||'null')}catch(e){}if(!j||!j.set||!j.set.onb)return false;
 /* se a passagem anterior foi interrompida a meio, recomeça do zero em vez de duplicar */
 for(const x of CACHED)for(const id of[...C[x].keys()])erase(x,id);
 const M={},S=j.set,sn=S.snd||{};Object.assign(P,{name:S.name||'',dayStart:sn.mornAt||'07:00',dayEnd:S.dayEnd||'20:30',sunOff:S.sunOff!==false,rain:S.wx!==false,sound:sn.tone!=='none',free:j.shieldDays||[],from2:true,onb:true});
 const lg=(t,k,l)=>{if(!l)return;const st=l.st==='done'?'done':l.st==='moved'||l.st==='archived'?'moved':l.handled?'left':'';save('logs',{id:t.id+'|'+k,task:t.id,date:k,min:l.min||0,pct:l.pct??0,st,doneAt:l.doneAt||0,...(l.ws&&l.ws!==t.time?{time:l.ws}:{})},true)};
 for(const a of j.acts||[]){const t=make('tasks',{title:a.name,kind:'task',prio:PR[a.urg]?a.urg:'n',state:'todo',start:a.since,time:a.ws,dur:a.goal,due:'',rep:{f:a.freq,days:a.days||[],dom:a.dom||1},subs:[],tags:[],cat:'',desc:a.client||'',arch:!!a.arch},true);M[a.id]=t;
  try{const ph=localStorage.getItem('jobar.ph.'+a.id);if(ph){const f=await addFile(await(await fetch(ph)).blob(),a.name+'.jpg','foto');connect(t.id,f.id,'link',true)}}catch(e){}}
 for(const k in j.logs||{})for(const key in j.logs[k])if(M[key])lg(M[key],k,j.logs[k][key]);
 for(const k in j.extra||{})for(const e of j.extra[k]){const o=M[e.actId];if(!o)continue;const l=(j.logs[k]||{})[e.key]||{};if(l.st==='moved'||l.st==='archived')continue;const t=make('tasks',{title:o.title,kind:'task',prio:o.prio,state:l.st==='done'?'done':'todo',doneAt:l.doneAt||0,start:k,time:l.ws||e.ws,dur:e.goal||o.dur,due:'',rep:null,subs:[],tags:[],cat:'',desc:o.desc},true);lg(t,k,l);connect(t.id,o.id,'origem',true)}
 for(const a of j.appts||[]){const t=make('tasks',{title:a.title,kind:a.type==='entrega'?'due':'event',prio:'n',state:'todo',start:a.date,time:a.time||'',dur:a.dur||0,due:a.type==='entrega'?a.date:'',rep:null,subs:[],tags:[],cat:'',desc:a.client||''},true);if(a.rem)make('reminders',{ref:t.id,before:a.rem},true)}
 for(const a of (j.alarms||[]).filter(a=>a.on))make('tasks',{title:a.label||'Alarme',kind:'event',prio:'n',state:'todo',start:today(),time:a.time,dur:0,due:'',rep:a.daily?{f:'d',days:[],dom:1}:null,subs:[],tags:[],cat:'',desc:''},true);
 for(const n of j.notes||[]){const tx=String(n.txt||''),x=newNote({title:oneLine(tx.split('\n')[0],70),html:tx.split('\n').map(l=>`<p>${esc(l)}</p>`).join(''),fav:!!n.pin});x.createdAt=n.t||x.createdAt}
 for(const x of j.sess||[]){const o=M[String(x.ref||'').split('|')[1]?.split('@')[0]];make('sessions',{task:o?o.id:'',date:x.d,start:x.s,end:x.e,title:x.name},true)}
 saveP(true);await flush();return true}

/* ---------- passagem para a 5.0: projetos viram notas, o que estava na Inbox vai para o sítio certo ---------- */
/* os id são sempre os mesmos, para dois aparelhos que passem à parte não ficarem com tudo a dobrar */
function toV5(){
 for(const p of list('projects')){const had=C.notes.has(p.id);erase('projects',p.id);if(had){IDX.set(p.id,'notes');continue}
  const ps=[p.goal,...String(p.desc||'').split('\n')].filter(Boolean),html=ps.map(x=>`<p>${esc(x)}</p>`).join('');
  save('notes',{id:p.id,title:p.title||'Projeto',html,text:htmlText(html),ink:[],tags:p.tags||[],folder:'',fav:false,arch:false,...(p.color&&p.color!==PCOL[0]?{cor:p.color}:{}),createdAt:p.createdAt},true);
  if(p.due&&p.due>=today()&&p.state!=='feito'&&!C.tasks.has('pz-'+p.id)&&!C.dels.has('tasks|pz-'+p.id)){newTask({id:'pz-'+p.id,title:'Prazo: '+(p.title||'projeto'),start:p.due,kind:'due'});connect('pz-'+p.id,p.id,'link',true)}}
 for(const r of list('rels'))if(r.kind==='proj'){r.kind='link';save('rels',r,true)}
 for(const t of list('tasks'))if((t.subs||[]).length){t.desc=[t.desc,...t.subs.map(x=>(x.done?'✓ ':'• ')+x.t)].filter(Boolean).join('\n');t.subs=[];save('tasks',t,true)}
 for(const n of list('notes'))if(n.arch){n.arch=false;save('notes',n,true)}
 for(const o of list('inbox'))if(o.state==='novo'){const tx=[o.text,...(o.tags||[]).map(t=>'#'+tagName(t))].filter(Boolean).join(' ').trim();let id=o.att&&get(o.att)?o.att:'';
  if(o.text&&!storeOf('ib-'+o.id))id=place(tx,{id:'ib-'+o.id,solo:true,atts:[id]}).ids[0];if(id)for(const x of linked(o.id))if(x!==id&&x!==o.att)connect(id,x,'link',true);
  o.state='org';o.conv=[...(o.conv||[]),...(id?[{to:storeOf(id),id,at:Date.now()}]:[])];save('inbox',o,true)}}

/* ---------- exemplo inicial ---------- */
function seed(){const t=today(),n1=newNote({title:'Site da padaria',fav:true,html:'<p>Capa curta, produtos e contacto.</p><ul><li data-ok="1">Escolher as cores</li><li data-ok="0">Tirar fotos da montra</li><li data-ok="0">Escrever o texto da capa</li></ul>',cor:'#F5B83D'}),n2=newNote({title:'Ideias soltas',html:`<p>Um cardápio que muda com a estação. Ver com o <a data-ref="${n1.id}" class="wl" contenteditable="false">Site da padaria</a>.</p>`});syncRefs(n2.id,[n1.id]);
 const a=newTask({title:'Mostrar a capa ao cliente',start:addD(t,1),time:'10:00'}),b=newTask({title:'Ler 20 minutos',start:t,time:'20:00',dur:20,rep:{f:'d',days:[],dom:1}});connect(a.id,n1.id,'link',true);
 make('daily',{date:t,kind:'Pensamento',text:'Começar por um trabalho de que gosto, não pelo maior.',tags:[]},true)}
