/* ---------- nomes e tipos ---------- */
const TYPE={inbox:['Inbox','inbox'],notes:['Nota','note'],tasks:['Tarefa','check'],projects:['Projeto','folder'],daily:['Diário','book'],links:['Link','link'],attachments:['Documento','file']};
const IK={texto:'Texto',ideia:'Ideia',link:'Link',audio:'Áudio',foto:'Foto',doc:'Documento'};
const DK=['Pensamento','Acontecimento','Aprendizagem','Ideia','Decisão','Observação'];
const PR={u:'Urgente',p:'Prioritária',n:'Normal'},PS={ativo:'Ativo',pausa:'Em pausa',feito:'Concluído'},TS={todo:'Por fazer',doing:'Em curso',done:'Feito'};
const PCOL=['#8E8E95','#5B9DFF','#3ECF8E','#F5B83D','#FF6A3D','#F0609E','#A07BFF','#3CC8D8'];
const oneLine=(s,n=90)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
function titleOf(o){if(!o)return'(apagado)';return oneLine(o.title||o.name||o.text||o.url||'Sem título')}
function iconOf(id){const s=storeOf(id),o=get(id);if(!o)return'x';if(s==='tasks')return o.kind==='event'?'cal':o.kind==='due'?'flag':'check';if(s==='attachments'||s==='inbox'){const k=s==='inbox'?o.kind:o.kind;return{audio:'mic',foto:'image',doc:'file',link:'link',ideia:'bulb'}[k]||(s==='inbox'?'inbox':'file')}return TYPE[s][1]}
function metaOf(id){const s=storeOf(id),o=get(id);if(!o)return'';
 if(s==='tasks')return[o.kind==='event'?'Compromisso':o.kind==='due'?'Entrega':'Tarefa',o.rep?repTxt(o.rep):o.start?cap(dLabel(o.start)):'Sem data',o.time].filter(Boolean).join(' · ');
 if(s==='projects'){const p=projProgress(id);return `Projeto · ${PS[o.state]}${p.n?` · ${p.done}/${p.n}`:''}`}
 if(s==='daily')return `Diário · ${o.kind} · ${dLabel(o.date)}`;if(s==='inbox')return `Inbox · ${IK[o.kind]||'Texto'} · ${ago(o.createdAt)}`;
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
const projectOf=id=>{const r=relsOf(id).find(r=>r.kind==='proj'&&r.a===id);return r?r.b:''};
function setProject(id,pid){for(const r of relsOf(id))if(r.kind==='proj'&&r.a===id)erase('rels',r.id);if(pid)connect(id,pid,'proj',true);onChange()}
const inProject=(pid,s)=>relsOf(pid).filter(r=>r.kind==='proj'&&r.b===pid&&(!s||storeOf(r.a)===s)).map(r=>get(r.a));
function projProgress(pid){const t=inProject(pid,'tasks').filter(x=>!x.rep&&!x.arch);return{n:t.length,done:t.filter(x=>x.state==='done').length}}
function lastActivity(pid){const o=get(pid);return Math.max(o.updatedAt,...relsOf(pid).map(r=>(get(otherOf(r,pid))||{}).updatedAt||0))}
// menções dentro das notas
function syncRefs(noteId,ids){const old=relsOf(noteId).filter(r=>r.kind==='ref'&&r.a===noteId);for(const r of old)if(!ids.includes(r.b))erase('rels',r.id);for(const b of ids)if(!old.some(r=>r.b===b))connect(noteId,b,'ref',true)}
const STOP=new Set('para como mais esta este isso pelo pela com sem dos das uma uns nos nas que por não sim ser ter foi são tem sobre entre quando onde muito cada hoje amanha fazer nova novo nota tarefa projeto ideia'.split(' '));
const words=s=>new Set(norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!STOP.has(w)));
function textOf(id){const o=get(id),s=storeOf(id);if(!o)return'';return[o.title,o.name,o.text,o.desc,o.goal,o.url,o.cat,s==='daily'?o.kind+' '+o.date:'',(o.subs||[]).map(x=>x.t).join(' '),(o.tags||[]).map(t=>'#'+tagName(t)).join(' ')].filter(Boolean).join(' ')}
function suggest(id,max=4){const o=get(id);if(!o)return[];const has=new Set([id,...linked(id)]),wt=words(titleOf(o)),wa=words(textOf(id)),tg=new Set(o.tags||[]),out=[],df={};
 /* palavra que aparece em muitos títulos não liga nada */
 for(const s of['notes','tasks','projects','links','attachments','daily'])for(const x of C[s].values())for(const w of words(titleOf(x)))df[w]=(df[w]||0)+1;for(const w of[...wt,...wa])if(df[w]>12){wt.delete(w);wa.delete(w)}
 for(const s of['notes','tasks','projects','links','attachments','daily'])for(const x of C[s].values()){if(has.has(x.id)||archived(x)||x.state==='done')continue;let n=0;for(const t of x.tags||[])if(tg.has(t))n+=3;for(const w of words(titleOf(x)))n+=wt.has(w)?3:wa.has(w)?1.5:0;if(n>=3)out.push([n,x.id])}
 return out.sort((a,b)=>b[0]-a[0]).slice(0,max).map(x=>x[1])}

/* ---------- apagar de vez: o item e tudo o que só existia por causa dele ---------- */
function removeItem(id,quiet){if(!get(id))return;const gone=new Set([id]);
 /* a captura de origem e os ficheiros que mais ninguém usa vão juntos */
 for(const o of C.inbox.values())if(o.state==='org'&&(o.conv||[]).some(c=>c.id===id))gone.add(o.id);
 if(storeOf(id)!=='projects')for(const g of[...gone]){const o=get(g);for(const x of[...linked(g),o.att].filter(Boolean))if(storeOf(x)==='attachments'&&linked(x).every(y=>gone.has(y)||storeOf(y)==='inbox'&&get(y).state==='org'))gone.add(x)}
 for(const g of gone){const s=storeOf(g);if(!s)continue;
  for(const r of[...(relIndex().get(g)||[])])erase('rels',r.id);
  if(s==='tasks')for(const l of list('logs'))if(l.task===g)erase('logs',l.id);
  for(const r of list('reminders'))if(r.ref===g)erase('reminders',r.id);
  for(const h of list('history'))if(h.ref===g)erase('history',h.id);
  if(P.timer&&P.timer.task===g){P.timer=null;saveP(true)}
  if(s==='attachments'){lazyDel('blobs',g).catch(()=>{});if(BURL.has(g)){URL.revokeObjectURL(BURL.get(g));BURL.delete(g)}}
  if(s==='notes')lazyAll('versions').then(L=>L.filter(v=>v.note===g).forEach(v=>lazyDel('versions',v.id))).catch(()=>{});
  erase(s,g)}
 if(!quiet)onChange()}

/* ---------- tarefas e ocorrências ---------- */
const repTxt=r=>r.f==='d'?'Todos os dias':r.f==='w'?r.days.slice().sort((a,b)=>(a+6)%7-(b+6)%7).map(d=>cap(WD[d].slice(0,3))).join(', '):`Dia ${r.dom} de cada mês`;
function matches(t,k){if(t.arch)return false;if(!t.rep)return t.start===k;if(t.start&&k<t.start)return false;if(t.due&&k>t.due)return false;const d=parseD(k);if(t.rep.f==='d')return true;if(t.rep.f==='w')return t.rep.days.includes(d.getDay());return d.getDate()===Math.min(t.rep.dom,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())}
const L0=(t,k)=>C.logs.get(t.id+'|'+k)||{};
function setLog(t,k,p){const id=t.id+'|'+k;save('logs',Object.assign({id,task:t.id,date:k,min:0},C.logs.get(id),p),true)}
const timeOf=(t,k)=>L0(t,k).time||t.time||'';
const isDone=(t,k)=>t.rep?L0(t,k).st==='done':t.state==='done';
const live=(t,k)=>P.timer&&P.timer.task===t.id&&P.timer.date===k;
const realMin=(t,k)=>(L0(t,k).min||0)+(live(t,k)?(Date.now()-P.timer.start)/60000:0);
function pctOf(t,k){if(isDone(t,k))return 100;const l=L0(t,k),v=[l.pct||0];if(t.dur)v.push(realMin(t,k)/t.dur*100);if((t.subs||[]).length&&!t.rep)v.push(t.subs.filter(s=>s.done).length/t.subs.length*100);return Math.min(99,Math.max(...v))}
function occ(k){return list('tasks').filter(t=>matches(t,k)&&L0(t,k).st!=='moved').sort((a,b)=>(timeOf(a,k)||'99').localeCompare(timeOf(b,k)||'99')||'upn'.indexOf(a.prio)-'upn'.indexOf(b.prio))}
const counts=t=>t.kind==='task';
function dayStats(k){let plan=0,exec=0,real=0,ps=0,n=0,done=0;for(const t of occ(k)){if(!counts(t))continue;const p=pctOf(t,k),g=t.dur||30;n++;plan+=g;exec+=g*p/100;real+=realMin(t,k);ps+=p;if(p>=100)done++}return{n,done,plan,exec,real,pct:n?ps/n:null}}
const isRest=k=>P.sunOff&&parseD(k).getDay()===0;
function streak(){const first=list('tasks').reduce((m,t)=>t.start&&t.start<m?t.start:m,today());let s=0;for(let k=addD(today(),-1),g=0;g<400&&k>=first;g++,k=addD(k,-1)){const d=dayStats(k);if(d.n&&d.pct<60&&!isRest(k)&&!P.free.includes(k))break;if(d.n)s++}const t=dayStats(today());return s+(t.n&&t.pct>=60?1:0)}
function overdue(){const t=today(),y=addD(t,-1),out=list('tasks').filter(x=>x.kind!=='event'&&!x.rep&&!x.arch&&x.state!=='done'&&x.start&&x.start<t).map(x=>({t:x,k:x.start}));for(const x of occ(y))if(x.rep&&counts(x)&&!isDone(x,y)&&L0(x,y).st!=='left')out.push({t:x,k:y});return out}
function setDone(t,k,on=true){if(live(t,k))stopTimer(true);if(t.rep)setLog(t,k,{st:on?'done':'',doneAt:on?Date.now():0});else{t.state=on?'done':'todo';t.doneAt=on?Date.now():0;save('tasks',t,true);setLog(t,k||t.start||today(),{st:on?'done':'',doneAt:t.doneAt})}log(t.id,on?'Concluída':'Reaberta');const p=projectOf(t.id);if(p)log(p,(on?'Concluída: ':'Reaberta: ')+t.title);onChange()}
function startTimer(t,k){stopTimer(true);P.timer={task:t.id,date:k,start:Date.now()};if(!t.rep&&t.state!=='doing'){t.state='doing';t.doneAt=0;save('tasks',t,true)}saveP()}
function stopTimer(quiet){const m=P.timer;if(!m)return;P.timer=null;const t=C.tasks.get(m.task),min=(Date.now()-m.start)/60000;if(t){setLog(t,m.date,{min:(L0(t,m.date).min||0)+min});if(min>=.5)make('sessions',{task:t.id,date:m.date,start:m.start,end:Date.now(),title:t.title},true)}saveP(quiet)}
function busy(k,skip){return occ(k).filter(t=>t.id!==skip&&timeOf(t,k)&&!isDone(t,k)).map(t=>[toMin(timeOf(t,k)),toMin(timeOf(t,k))+(t.dur||30)])}
function findSlot(k,len,skip){const bs=busy(k,skip),a=toMin(P.dayStart),b=Math.max(toMin(P.dayEnd),a+60);for(let s=Math.max(a,k===today()?Math.ceil((nowMin()+5)/15)*15:0);s+len<=b;s+=15)if(!bs.some(([x,y])=>s<y&&s+len>x))return fromMin(s);return null}
// muda uma ocorrência para outro dia; as repetidas geram uma cópia ligada à original
function moveTo(t,from,to,time){if(live(t,from))stopTimer(true);if(!t.rep){t.start=to;if(time!==undefined)t.time=time||'';save('tasks',t,true);return t}
 if(from===to){setLog(t,from,{time});return t}
 const rest=Math.max(15,Math.round((t.dur||30)-realMin(t,from)));setLog(t,from,{st:'moved'});const n=make('tasks',{title:t.title,kind:t.kind,prio:t.prio,state:'todo',start:to,time:time??t.time,dur:rest,tags:t.tags||[],cat:t.cat||'',desc:t.desc||'',subs:[]},true);connect(n.id,t.id,'origem',true);const p=projectOf(t.id);if(p)connect(n.id,p,'proj',true);return n}
function fitToday(L){let out=0;for(const{t,k}of L){const s=findSlot(today(),t.dur||30,t.id);moveTo(t,k,today(),s||'');if(s)out++}onChange();return out}
function spread(L,from=1){for(const{t,k}of L){let ok=false;for(let d=from;d<=14&&!ok;d++){const kk=addD(today(),d);if(isRest(kk))continue;const s=findSlot(kk,t.dur||30,t.id);if(s){moveTo(t,k,kk,s);ok=true}}if(!ok)moveTo(t,k,addD(today(),from))}onChange()}
function clashOf(t,k){if(!timeOf(t,k)||!t.dur)return null;const a=toMin(timeOf(t,k)),b=a+t.dur;return occ(k).find(x=>x.id!==t.id&&x.dur&&timeOf(x,k)&&!isDone(x,k)&&a<toMin(timeOf(x,k))+x.dur&&b>toMin(timeOf(x,k)))}
function primeHour(){const H={};for(let d=1;d<=28;d++){const k=addD(today(),-d);for(const t of occ(k)){if(!counts(t)||!timeOf(t,k))continue;const h=Math.floor(toMin(timeOf(t,k))/60);H[h]=H[h]||{n:0,ok:0};H[h].n++;if(isDone(t,k))H[h].ok++}}const b=Object.entries(H).filter(([,x])=>x.n>=3).map(([h,x])=>({h:+h,r:x.ok/x.n,n:x.n})).sort((a,b)=>b.r-a.r||b.n-a.n)[0];return b&&b.r>=.6?b:null}
function newTask(p){const t=make('tasks',Object.assign({title:'',kind:'task',prio:'n',state:'todo',start:'',time:'',dur:30,due:'',rep:null,subs:[],tags:[],cat:'',desc:''},p),true);log(t.id,'Criada');return t}

/* ---------- captura e conversão ---------- */
const URLRE=/^https?:\/\/\S+$/i;
function capture(txt,kind,extra){const g=pullTags(txt||''),url=URLRE.test(g.txt)?g.txt:'';const o=make('inbox',Object.assign({kind:url?'link':kind||'texto',text:g.txt,url,tags:g.tags,state:'novo',conv:[]},extra),true);log(o.id,'Capturado');return o}
function convert(id,to){const o=get(id),s=storeOf(id);if(!o)return null;let n;const txt=s==='notes'?o.text:o.text||o.name||'',first=oneLine(o.title||txt.split('\n')[0]||IK[o.kind]||'',80);
 if(to==='notes')n=newNote({title:first,html:txt.split('\n').slice(o.title?0:1).filter(Boolean).map(l=>`<p>${esc(l)}</p>`).join('')+(o.url?`<p><a href="${esc(o.url)}">${esc(o.url)}</a></p>`:''),tags:o.tags||[]});
 else if(to==='tasks'){const q=parseQuick(first);n=newTask({title:q.title,start:q.date,time:q.time,dur:q.dur||30,rep:q.rep,prio:q.prio,kind:q.kind==='event'?'event':'task',desc:txt.length>first.length?txt:'',tags:o.tags||[]})}
 else if(to==='projects')n=newProject({title:first,desc:txt.length>first.length?txt:'',tags:o.tags||[]});
 else if(to==='links')n=make('links',{url:o.url,title:o.title||o.url.replace(/^https?:\/\/(www\.)?/,'').slice(0,80),tags:o.tags||[]},true);
 if(!n&&to!=='keep')return null;
 if(n){connect(n.id,id,'origem',true);if(o.att&&get(o.att))connect(n.id,o.att,'link',true);const p=projectOf(id);if(p&&to!=='projects')connect(n.id,p,'proj',true);for(const b of linked(id))if(b!==n.id&&b!==p)connect(n.id,b,'link',true);log(id,'Convertido em '+TYPE[to][0].toLowerCase())}
 if(s==='inbox'){o.state='org';o.conv=[...(o.conv||[]),{to,id:n?n.id:'',at:Date.now()}];save('inbox',o,true)}
 onChange();return n}
function newNote(p){const n=make('notes',Object.assign({title:'',html:'',text:'',tags:[],folder:'',fav:false,arch:false},p),true);n.text=htmlText(n.html);save('notes',n,true);log(n.id,'Criada');return n}
function newProject(p){const n=make('projects',Object.assign({title:'',goal:'',desc:'',state:'ativo',due:'',color:PCOL[1+C.projects.size%7],tags:[]},p),true);log(n.id,'Criado');return n}

/* ---------- HTML das notas: só o que é permitido ---------- */
const OKT=new Set('P DIV BR H1 H2 H3 UL OL LI B STRONG I EM U S CODE PRE BLOCKQUOTE TABLE TBODY THEAD TR TD TH A IMG HR SPAN'.split(' '));
function clean(html){const d=new DOMParser().parseFromString('<body>'+(html||'')+'</body>','text/html');
 const walk=n=>{for(const c of[...n.childNodes]){if(c.nodeType===3)continue;if(c.nodeType!==1){c.remove();continue}if(/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|MATH|TEMPLATE|NOSCRIPT)$/i.test(c.tagName)){c.remove();continue}walk(c);if(!OKT.has(c.tagName)){c.replaceWith(...c.childNodes);continue}
  const at={};if(c.tagName==='A'){const r=c.getAttribute('data-ref'),h=c.getAttribute('href')||'';if(r&&/^[\w-]+$/.test(r)){at['data-ref']=r;at.class='wl';at.contenteditable='false'}else if(/^(https?:|mailto:|tel:)/i.test(h)){at.href=h;at.rel='noopener noreferrer';at.target='_blank'}}
  if(c.tagName==='IMG'){const a=c.getAttribute('data-att');if(!a||!/^[\w-]+$/.test(a)){c.remove();continue}at['data-att']=a}
  for(const x of[...c.attributes])c.removeAttribute(x.name);for(const k in at)c.setAttribute(k,at[k])}};
 walk(d.body);return d.body.innerHTML}
function htmlText(h){const d=new DOMParser().parseFromString((h||'').replace(/<(\/p|\/div|br|\/li|\/h\d|\/tr)[^>]*>/gi,m=>m+'\n').replace(/<\/t[dh]>/gi,m=>m+' '),'text/html');return d.body.textContent.replace(/\n{3,}/g,'\n\n').trim()}
async function keepVersion(n){const all=(await lazyAll('versions')).filter(v=>v.note===n.id).sort((a,b)=>b.at-a.at);if(all[0]&&(all[0].html===n.html&&all[0].title===n.title||Date.now()-all[0].at<10*60000))return;await lazyPut('versions',{id:uid(),note:n.id,title:n.title,html:n.html,at:Date.now()});for(const v of all.slice(19))await lazyDel('versions',v.id)}

/* ---------- ficheiros ---------- */
const BURL=new Map();
async function addFile(blob,name,kind){if(blob.size>25*1048576)throw new Error('O ficheiro passa de 25 MB.');const o={id:uid(),name,kind,mime:blob.type||'application/octet-stream',size:blob.size,tags:[],createdAt:Date.now(),updatedAt:Date.now()};
 if(IDB)await lazyPut('blobs',{id:o.id,blob});else if(blob.size>1e6)throw new Error('Este navegador não deixa guardar ficheiros grandes.');BURL.set(o.id,URL.createObjectURL(blob));save('attachments',o,true);return o}
async function blobOf(id){const r=await lazyGet('blobs',id);return r?r.blob:null}
async function urlOf(id){if(BURL.has(id))return BURL.get(id);const b=await blobOf(id);if(!b)return'';const u=URL.createObjectURL(b);BURL.set(id,u);return u}
function shrink(file,max=1600){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('Não consegui abrir essa imagem.')),'image/jpeg',.82)};im.onerror=()=>no(new Error('Não consegui abrir essa imagem.'));im.src=u})}

/* ---------- pesquisa ---------- */
function search(q,f={}){const ts=norm(q).split(/\s+/).filter(Boolean),out=[];
 for(const s of ITEMS){if(f.types&&f.types.length&&!f.types.includes(s))continue;for(const o of C[s].values()){if(!f.arch&&archived(o))continue;if(f.days&&o.updatedAt<Date.now()-f.days*864e5)continue;if(f.proj&&projectOf(o.id)!==f.proj&&o.id!==f.proj)continue;if(f.tag&&!(o.tags||[]).includes(f.tag))continue;if(f.cat&&o.cat!==f.cat)continue;
  const ti=norm(titleOf(o)),tx=norm(textOf(o.id));let n=1;for(const w of ts){if(!tx.includes(w)&&!ti.includes(w)){if(w.length>4&&tx.split(/[^a-z0-9]+/).some(x=>near(w,x)))continue;n=0;break}n+=ti.startsWith(w)?6:ti.includes(w)?4:1}if(n)out.push([n+o.updatedAt/1e14,o.id])}}
 return out.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}

/* ---------- cópias de segurança ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function exportAll(files=true){const o={app:'jobar',v:3,at:Date.now(),data:{}};for(const s of CACHED)o.data[s]=list(s);if(files){o.blobs=[];for(const a of C.attachments.values()){const b=await blobOf(a.id);if(b)o.blobs.push({id:a.id,mime:a.mime,b64:await b64(b)})}}return o}
/* restore: cópia escolhida pela pessoa, traz de volta o que foi apagado. Sem restore: junção entre aparelhos */
async function importAll(o,{restore=false}={}){if(!o||o.app!=='jobar'||!o.data)throw new Error('Este ficheiro não é uma cópia do JOBAR.');let n=0;IMPORTING=true;
 try{if(!restore)for(const d of Array.isArray(o.data.dels)?o.data.dels:[]){if(!d||typeof d.id!=='string'||!+d.updatedAt)continue;const i=d.id.indexOf('|'),s=d.id.slice(0,i),id=d.id.slice(i+1);if(!CACHED.includes(s)||s==='profile'||s==='dels')continue;const cur=C[s].get(id);if(cur&&(cur.updatedAt||0)>d.updatedAt)continue;if(cur){cacheDel(s,id);queue(s,id,null);if(s==='attachments')lazyDel('blobs',id).catch(()=>{});n++}if(!C.dels.has(d.id)){const m={id:d.id,updatedAt:+d.updatedAt};cacheSet('dels',m);queue('dels',m.id,m)}}
 for(const s of CACHED)if(s!=='dels')for(const x of Array.isArray(o.data[s])?o.data[s]:[]){if(!x||typeof x.id!=='string'||!/^[\w|:.-]+$/.test(x.id))continue;const del=C.dels.get(s+'|'+x.id);if(del){if(restore)x.updatedAt=Date.now();else if(del.updatedAt>=(x.updatedAt||0))continue;cacheDel('dels',del.id);queue('dels',del.id,null)}
  if(s==='notes'){x.html=clean(x.html);x.text=htmlText(x.html)}if((s==='links'||s==='inbox')&&x.url&&!/^https?:\/\//i.test(x.url))x.url='';if(s==='projects'&&!/^#[0-9a-f]{6}$/i.test(x.color||''))x.color=PCOL[0];if(x.cor&&!/^#[0-9a-f]{6}$/i.test(x.cor))delete x.cor;
  const cur=C[s].get(x.id);if(s==='profile'){x.timer=null;if(!restore&&cur&&cur.name)continue}
  if(cur&&(cur.updatedAt||0)>=(x.updatedAt||0)&&!(s==='profile'&&!cur.name))continue;cacheSet(s,x);queue(s,x.id,x);n++}
 }finally{IMPORTING=false}
 for(const b of o.blobs||[])await putBlob(b);
 loadProfile();await flush();onChange();return n}
async function putBlob(b){if(!C.attachments.has(b.id))return;const bin=atob(b.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);await lazyPut('blobs',{id:b.id,blob:new Blob([u],{type:C.attachments.get(b.id).mime})})}
async function autoBackup(){const t=today();if(P.lastBackup===t||!IDB)return;const o=await exportAll(false);await lazyPut('backups',{id:t,at:Date.now(),json:JSON.stringify(o)});P.lastBackup=t;saveP(true);const all=(await lazyAll('backups')).sort((a,b)=>b.at-a.at);for(const b of all.slice(5))await lazyDel('backups',b.id)}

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

/* ---------- exemplo inicial ---------- */
function seed(){const t=today(),p=newProject({title:'Lançar o meu portfólio',goal:'Ter o site no ar com 6 trabalhos',due:addD(t,20)});
 const n1=newNote({title:'Estrutura do portfólio',html:'<p>Capa curta, trabalhos, contacto.</p><h2>Trabalhos a mostrar</h2><ul><li>Identidade visual</li><li>Vídeo institucional</li></ul>',tags:[tagId('portfólio')]});
 const n2=newNote({title:'Como escrever um bom caso de estudo',html:`<p>Problema, processo, resultado. Usar na <a data-ref="${n1.id}" class="wl" contenteditable="false">Estrutura do portfólio</a>.</p>`,tags:[tagId('portfólio'),tagId('escrita')]});syncRefs(n2.id,[n1.id]);
 const a=newTask({title:'Escolher os 6 trabalhos',start:t,time:'18:00',dur:45,prio:'p',subs:[{id:uid(),t:'Listar todos',done:false},{id:uid(),t:'Cortar para 6',done:false}]}),b=newTask({title:'Escrever o primeiro caso',start:addD(t,1),time:'09:00',dur:60}),c=newTask({title:'Ler 20 minutos',start:t,time:'20:00',dur:20,rep:{f:'d',days:[],dom:1}});
 for(const x of[n1,n2,a,b])connect(x.id,p.id,'proj',true);connect(b.id,n2.id,'link',true);
 make('daily',{date:t,kind:'Pensamento',text:'Começar por um trabalho de que gosto, não pelo maior.',tags:[]},true);capture('Pedir feedback à Ana sobre a capa','ideia');capture('Comprar domínio para o site','texto')}
