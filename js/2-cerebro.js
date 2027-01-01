/* ---------- o cérebro: percebe o que foi escrito, sem internet e sem IA externa ---------- */
const DN=['domingo','segunda','terca','quarta','quinta','sexta','sabado'],MN=MO.map(norm),DR='(segunda|terca|quarta|quinta|sexta|sabado|domingo)';
const NUMS={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6};
/* frase -> título, data, hora, duração, repetição, urgência */
function parseQuick(txt){let auto=false,s=' '+String(txt||'').normalize('NFC').trim()+' ',m,date='',time='',dur=0,rep=null,late=false;const t=today(),T=parseD(t);
 const take=(re,ok)=>{const n=norm(s),x=n.match(re);if(!x||n.length!==s.length||(ok&&!ok(x)))return null;x.raw=s.slice(x.index,x.index+x[0].length);s=s.slice(0,x.index)+' '+s.slice(x.index+x[0].length);return x};
 const next=w=>addD(t,(w-T.getDay()+7)%7||7),dom=d=>{for(let i=0;i<62;i++){const k=addD(t,i);if(parseD(k).getDate()===d)return k}return t},ymd=(y,mo,d)=>dkey(new Date(y,mo-1,d));
 const prio='n';
 /* repetição */
 if(m=take(/\b(?:todo o |todo |todos os )?dia (\d{1,2}) de (?:cada|todos? os?|todo) mes(?:es)?\b/,x=>+x[1]<32&&+x[1]>0)){rep={f:'m',days:[],dom:+m[1]};date=dom(+m[1])}
 else if(take(/\b(?:todos os dias uteis|dias uteis|de segunda a sexta)\b/)){rep={f:'w',days:[1,2,3,4,5],dom:1};date=t;while([0,6].includes(parseD(date).getDay()))date=addD(date,1)}
 else if(take(/\b(?:todos os dias|diariamente|cada dia)\b/)){rep={f:'d',days:[],dom:1};date=t}
 else if(m=take(new RegExp(`\\b(?:todas as|todos os|cada)\\s+${DR}s?(?:-feiras?)?(?:\\s*(?:,|e)\\s*${DR}s?(?:-feiras?)?)?`))){const d=[m[1],m[2]].filter(Boolean).map(x=>DN.indexOf(x));rep={f:'w',days:d,dom:1};date=t;while(!d.includes(parseD(date).getDay()))date=addD(date,1)}
 else if(take(/\b(?:todas as semanas|semanalmente)\b/)){rep={f:'w',days:[T.getDay()],dom:1};date=t}
 else if(take(/\b(?:todos os meses|mensalmente|cada mes)\b/)){rep={f:'m',days:[],dom:T.getDate()};date=t}
 /* data */
 if(!date){
  if(take(/\bdepois de amanha\b/))date=addD(t,2);else if(take(/\bamanha\b/))date=addD(t,1);else if(take(/\bhoje\b/))date=t;
  else if(m=take(/\b(?:daqui a|dentro de|em) (\d{1,3}|um|uma|dois|duas|tres|quatro|cinco|seis) (dias?|semanas?|mes(?:es)?|horas?|minutos?|min)\b/)){const n=NUMS[m[1]]||+m[1],u=m[2];if(/^d/.test(u))date=addD(t,n);else if(/^s/.test(u))date=addD(t,n*7);else if(/^me/.test(u))date=dkey(new Date(T.getFullYear(),T.getMonth()+n,T.getDate()));else{const d=new Date(Date.now()+n*(/^h/.test(u)?36e5:6e4));date=dkey(d);time=pad(d.getHours())+':'+pad(d.getMinutes())}}
  else if(m=take(new RegExp(`\\b(?:no |ate )?(?:dia )?(\\d{1,2}) de (${MN.join('|')})(?: de (\\d{4}))?\\b`),x=>+x[1]>0&&+x[1]<32)){const mo=MN.indexOf(m[2])+1;let y=m[3]?+m[3]:T.getFullYear();date=ymd(y,mo,+m[1]);if(!m[3]&&date<t)date=ymd(y+1,mo,+m[1])}
  else if(m=take(/(?:\bdia )?\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\b/,x=>+x[2]>0&&+x[2]<13&&+x[1]>0&&+x[1]<32)){let y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):T.getFullYear();date=ymd(y,+m[2],+m[1]);if(!m[3]&&date<t)date=ymd(y+1,+m[2],+m[1])}
  else if(take(/\b(?:na |para a )?(?:proxima semana|semana que vem)\b/))date=addD(mondayOf(t),7);
  else if(take(/\b(?:no |este )?fim[ -]de[ -]semana\b/))date=T.getDay()===6?t:next(6);
  else if(m=take(new RegExp(`\\b(?:n[ao] |ate |est[ae] )?(?:proxim[ao] )?${DR}(?:-feira)?\\b`)))date=next(DN.indexOf(m[1]));
  else if(m=take(/\b(?:no |ate )?dia (\d{1,2})\b/,x=>+x[1]>0&&+x[1]<32))date=dom(+m[1])}
 /* duração e hora */
 if(m=take(/\b(\d{1,3})\s*(?:min|minutos)\b/))dur=Math.min(720,+m[1]);else if(m=take(/\b(?:durante|por) (\d{1,2})\s*(?:h|horas?)\b/))dur=Math.min(720,+m[1]*60);
 if(m=take(/\b(?:das|de) ([01]?\d|2[0-3])(?:\s*(?:h|:)\s*([0-5]\d)?)? (?:as|ate as) ([01]?\d|2[0-3])\s*(?:h|:)\s*([0-5]\d)?(?!\w)/)){time=pad(+m[1])+':'+(m[2]||'00');const e=+m[3]*60+ +(m[4]||0)-toMin(time);if(e>0)dur=Math.min(720,e)}
 else if(take(/\b(?:ao |a )?meio[ -]dia\b/))time='12:00';
 else if(m=take(/(?:\b(?:as|pelas) )?\b([01]?\d|2[0-3])\s*(?:h|:)\s*([0-5]\d)?(?!\w)/))time=pad(+m[1])+':'+(m[2]||'00');
 else if(m=take(/\b(?:as|pelas) ([01]?\d|2[0-3])(?: horas)?(?=\s|[,.;])/,x=>/^(à|À|pelas)/.test(s.slice(x.index))||/horas/.test(x[0])))time=pad(+m[1])+':00';
 if(m=take(/\b(?:(?:de|da|pela|logo de) manha(?: cedo)?|(?:a|da|de|esta) tarde|(?:a|da|de|esta) noite)\b/,x=>!/^(a|esta) /.test(x[0])||/^(à|À|e)/.test(s.slice(x.index)))){const p=/manha/.test(m[0])?0:/tarde/.test(m[0])?1:2;if(!time)time=['09:00','15:00','19:00'][p];else if(p&&toMin(time)<720)time=fromMin(toMin(time)+720)}
 if(time&&!date){auto=true;date=t;if(toMin(time)<=nowMin())date=addD(t,1)}
 let r=s.replace(/\s+/g,' ').replace(/^\s*(?:(?:por favor,?\s+)?(?:lembra(?:r)?(?:-me)?|n[ãa]o (?:me )?esquecer|preciso|tenho|temos)\s+(?:de|que)\s+)/i,'');
 for(let i=0;i<2;i++)r=r.replace(/\s+(?:para|às|as|até|na|no|em|de|dia|a|e)\s*$/i,'').replace(/[\s,;:–-]+$/,'');r=r.replace(/^[\s,;:–-]+/,'').trim();
 const n=norm(txt);return{title:cap(r)||cap(String(txt||'').trim()),date,auto,time,dur,rep,prio,kind:/\b(entrega|prazo)\b/.test(n)?'due':/\b(reuni\w*|consulta|chamada|encontro|entrevista|dentista|medico|voo|aniversario|jantar|almoco)\b/.test(n)&&date?'event':'task'}}

/* ---------- o que é isto? ---------- */
const NOVERB=new Set('lugar mulher amor valor autor professor flor cor melhor maior menor bar mar popular celular senhor doutor motor setor fator interior exterior par qualquer talvez ar computador contador jantar'.split(' '));
const ORDERS=/^(liga|telefona|compra|envia|manda|paga|marca|prepara|escreve|responde|confirma|pede|busca|verifica|resolve|termina|leva|traz|imprime|agenda|lembra|limpa|arruma|chama|avisa|acaba|revisa|reve|publica|instala|combina)(-\w+)?\b/;
const PAST=/^(?:hoje,? )?(?:eu )?(?:me )?(?:senti|aprendi|percebi|fui|estou|estive|consegui|gostei|conheci|terminei|acabei|fiquei|tive|passei|descobri|sonhei|decidi|recebi|vi|falei|comecei|trabalhei|cansad|feliz|triste)/;
const acts=l=>{const n=norm(l).trim(),w=n.split(/[\s,.:]/)[0];return/^(preciso|tenho|temos|nao esquecer|lembr)/.test(n)||ORDERS.test(n)||(/^[a-z]{2,}(ar|er|ir|or)(-\w+)?$/.test(w)&&!NOVERB.has(w))};
/* aprende com o que já existe: compara as palavras com as das notas, tarefas e diário */
function learned(txt){const w=[...words(txt)];if(!w.length)return'';const S={};for(const s of['notes','tasks','daily']){const L=list(s).slice(-300);if(L.length<6)continue;const df={};for(const o of L)for(const x of words(titleOf(o)))df[x]=(df[x]||0)+1;S[s]=w.reduce((a,x)=>a+Math.log(((df[x]||0)+.3)/(L.length+1)),0)}const R=Object.entries(S).sort((a,b)=>b[1]-a[1]);return R.length>1&&R[0][1]-R[1][1]>1.6?R[0][0]:''}
/* a que nota pertence: só liga quando o nome dela aparece mesmo no texto, e só uma serve */
function guessHome(txt,not=''){const w=words(txt);if(!w.size)return'';let best='',bs=0,tie=false;for(const n of list('notes')){if(n.id===not||!n.title)continue;const t=[...words(n.title)];if(!t.length||t.length>6)continue;const k=t.filter(x=>w.has(x)).length;if(k<t.length&&k<2||k/t.length<.6)continue;const v=k+k/t.length;if(v>bs){best=n.id;bs=v;tie=false}else if(v===bs)tie=true}return tie?'':best}
const BUL=/^\s*(?:[-*•–]|\d{1,2}[.)])\s+(?:\[([ xX]?)\]\s*)?(.+)$/,CHAT=/^\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–]?\s*([^:]{1,40}):\s/,TODO=/^(?:#+\s*|\**)?(?:proximos passos|acoes|tarefas|a fazer|to-?dos?|action items|next steps|pendentes)\b/;
/* lista com datas vai para o calendário; lista sem datas fica uma nota com caixas para marcar */
const LST=(I,tags)=>I.some(x=>{const q=parseQuick(x);return q.date||q.time})?{to:'list',items:I,tags}:{to:'notes',title:'Lista de '+dLabel(today()),body:I.map(x=>'- [ ] '+x.trim()).join('\n'),tags,todo:[]};
function think(txt){const g=pullTags(String(txt||'').trim()),t=String(txt||'').trim(),one=g.txt,L=t.split(/\r?\n/).filter(x=>x.trim());
 if(URLRE.test(one))return{to:'links',url:one,tags:g.tags};
 if(L.length>1){const B=L.map(x=>x.match(BUL)),nb=B.filter(Boolean).length,chat=L.map(x=>x.match(CHAT)).filter(Boolean);
  if(chat.length>1){const who=[...new Set(chat.map(x=>x[1].trim()))].slice(0,3).join(', ');return{to:'notes',title:'Conversa: '+who,body:t,tags:[],todo:[]}}
  if(t.length<900&&nb===L.length&&nb>1&&B.some(x=>!/x/i.test(x[1]||''))&&B.every(x=>x[2].length<110))return LST(B.filter(x=>!/x/i.test(x[1]||'')).map(x=>x[2]),g.tags);
  if(t.length<900&&!B[0]&&nb===L.length-1&&!TODO.test(norm(L[0]))&&!/^#/.test(L[0])&&L[0].length<80&&B.slice(1).every(x=>x[2].length<110))return{to:'notes',title:oneLine(pullTags(L[0]).txt.replace(/:\s*$/,''),80),body:B.slice(1).map(x=>`- [${/x/i.test(x[1]||'')?'x':' '}] ${x[2]}`).join('\n'),tags:g.tags,todo:[]};
  if(L.length<=12&&!nb&&L.every(x=>x.length<110&&acts(x)))return LST(L,g.tags);
  const todo=[];let on=false;L.forEach((x,i)=>{const b=B[i];if(b){if(b[1]===' '||(on&&b[1]===undefined))todo.push(b[2].replace(/\*\*/g,''))}else on=TODO.test(norm(x))});
  const title=oneLine(L[0].replace(/^#+\s*/,'').replace(/\*\*/g,'').replace(/:\s*$/,''),80);return{to:'notes',title,body:L[0].length<=80?t.slice(t.indexOf(L[0])+L[0].length).trim():t,tags:g.tags,todo:todo.slice(0,20)}}
 const q=parseQuick(one),n=norm(one);
 if(PAST.test(n)&&(!q.date||q.date<=today())&&!q.time)return{to:'daily',text:one,tags:g.tags};
 if(q.date||q.time||q.rep||/\burgente\b/i.test(one)||acts(one))return{to:'tasks',q,tags:g.tags};
 const l=one.length<140?learned(one):'';if(l==='tasks')return{to:'tasks',q,tags:g.tags};if(l==='daily')return{to:'daily',text:one,tags:g.tags};
 return{to:'notes',title:oneLine(one,80),body:one.length>80?one:'',tags:g.tags,todo:[]}}
/* texto com marcas simples (as que o ChatGPT, o Claude, o Gemini e o Granola usam) -> nota formatada */
function md(t){const inl=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2">$1</a>').replace(/(^|\s)(https?:\/\/[^\s<]+)/g,'$1<a href="$2">$2</a>');let h='',li='',pre=null;const end=()=>{if(li){h+=`</${li}>`;li=''}};
 for(const l of t.split(/\r?\n/)){if(/^\s*```/.test(l)){if(pre===null){end();pre=[]}else{h+=`<pre>${esc(pre.join('\n'))}</pre>`;pre=null}continue}if(pre!==null){pre.push(l);continue}
  const b=l.match(BUL),k=/^\s*\d/.test(l)?'ol':'ul';if(b){if(li!==k){end();h+=`<${k}>`;li=k}h+=`<li${b[1]===undefined?'':` data-ok="${/x/i.test(b[1])?1:0}"`}>${inl(b[2])}</li>`;continue}end();const x=l.match(/^(#{1,4})\s+(.+)/);if(x)h+=x[1].length<2?`<h1>${inl(x[2])}</h1>`:`<h2>${inl(x[2])}</h2>`;else if(l.trim()&&!/^\s*([-*_])\1{2,}\s*$/.test(l))h+=`<p>${inl(l)}</p>`}
 end();if(pre)h+=`<pre>${esc(pre.join('\n'))}</pre>`;return clean(h)}

/* ---------- guardar já no sítio certo ---------- */
const taskFrom=(q,x={})=>{const t=newTask({title:q.title,start:q.date,time:q.time,dur:q.dur||(q.kind==='event'?60:30),kind:q.kind,rep:q.rep,prio:q.prio,...x});if(t.kind==='due')t.due=t.start;return t};
function place(txt,o={}){let r=think(txt);const at=(o.atts||[]).filter(Boolean),ids=[],I=()=>{const x=o.id;o.id='';return x?{id:x}:{}};
 if(o.as==='tasks'&&!['tasks','list'].includes(r.to))r={to:'tasks',q:parseQuick(pullTags(txt.split('\n')[0]).txt),desc:txt.includes('\n')?txt:'',tags:r.tags};
 if(o.as==='notes'&&r.to!=='notes'){const L=txt.trim().split('\n');r={to:'notes',title:oneLine(pullTags(L[0]).txt,80),body:L.length>1?L.slice(1).join('\n'):L[0].length>80?L[0]:'',tags:r.tags||[],todo:[]}}
 if(o.as==='daily')r={to:'daily',text:pullTags(txt).txt,tags:pullTags(txt).tags};
 const fix=q=>{if(o.date&&(!q.date||q.auto)){q.date=o.date;q.auto=false}return q};
 if(r.to==='links')ids.push(make('links',{...I(),url:r.url,title:r.url.replace(/^https?:\/\/(www\.)?/,'').slice(0,80),tags:r.tags},true).id);
 else if(r.to==='list')for(const i of r.items)ids.push(taskFrom(fix(parseQuick(pullTags(i).txt)),{...I(),tags:r.tags}).id);
 else if(r.to==='tasks')ids.push(taskFrom(fix(r.q),{...I(),tags:r.tags||[],desc:r.desc||''}).id);
 else if(r.to==='daily')ids.push(make('daily',{...I(),date:o.date&&o.date<today()?o.date:today(),kind:'Pensamento',text:r.text,tags:r.tags},true).id);
 else{const n=newNote({...I(),title:r.title,html:r.body?md(r.body):'',tags:r.tags||[],folder:o.folder||''});ids.push(n.id);for(const x of r.todo||[]){const q=parseQuick(x);if(!q.date)continue;const t=taskFrom(q);connect(t.id,n.id,'link',true);ids.push(t.id)}}
 const home=o.solo?'':guessHome(txt,ids[0]);for(const id of ids){if(home&&home!==id)connect(id,home,'link',true);if(o.link)connect(id,o.link,'link',true)}for(const a of at)connect(ids[0],a,'link',true);
 return{ids,to:r.to}}
/* a frase que diz para onde vai, enquanto se escreve */
/* destino que a app escolheu: tasks, notes, daily ou links */
const destOf=txt=>{const t=txt.trim()&&think(txt).to;return t==='list'?'tasks':t};
function preview(txt,o={}){if(!txt.trim())return'';const r=think(txt),h=guessHome(txt),as=o.as||destOf(txt),q=as==='tasks'?r.q||(r.to==='list'?null:parseQuick(txt.split('\n')[0])):null,k=q&&(o.date&&(!q.date||q.auto)?o.date:q.date);
 const dt=(r.todo||[]).filter(x=>parseQuick(x).date).length;
 return[q?[k?cap(dLabel(k)):'Por fazer, sem data',q.time,q.rep?repTxt(q.rep):''].filter(Boolean).join(' · '):r.to==='list'&&as==='tasks'?plural(r.items.length,'marcação','marcações'):'',dt&&as==='notes'?`+ ${dt} no calendário`:'',h?'Liga a '+titleOf(get(h)):''].filter(Boolean).join(' · ')}

/* ---------- pesquisa que tolera erros e percebe datas ---------- */
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
function ask(q){const n=norm(q);if(!/\b(hoje|amanha|semana|segunda|terca|quarta|quinta|sexta|sabado|domingo|ontem)\b/.test(n))return null;const t=today();let a,b,l;if(/\bontem\b/.test(n))a=b=addD(t,-1);else if(/(proxima semana|semana que vem)/.test(n)){a=addD(mondayOf(t),7);b=addD(a,6);l='Próxima semana'}else if(/\b(esta semana|semana)\b/.test(n)&&!/fim/.test(n)){a=t;b=addD(mondayOf(t),6);l='Esta semana'}else{a=b=parseQuick(q).date;if(!a)return null}
 const L=[];for(let k=a,i=0;k<=b&&i<8;k=addD(k,1),i++)for(const x of occ(k))L.push([x,k]);return{label:l||cap(dLabel(a)),L}}
