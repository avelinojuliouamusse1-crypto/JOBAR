function askPerm(){try{if(LN)LN.requestPermissions().catch(()=>{});else if('Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{})}catch(e){}}

/* ---------- som ---------- */
let AU=null,AC=null;
const SND={crit:'sons/pato.mp3',std:'sons/sino.mp3',light:'sons/social.mp3'};
function synth(l){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const t=AC.currentTime;for(const[f,s,d]of{crit:[[900,0,.14],[900,.2,.14],[1100,.4,.3]],std:[[880,0,.9],[1320,.12,.8]],light:[[660,0,.4]]}[l]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t+s);g.gain.exponentialRampToValueAtTime(.3,t+s+.01);g.gain.exponentialRampToValueAtTime(.0001,t+s+d);o.connect(g);g.connect(AC.destination);o.start(t+s);o.stop(t+s+d+.05)}}catch(e){}}
function tone(l='std'){if(!P.sound)return;try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(l==='crit'?[200,80,200]:[100])}catch(e){}try{AU&&AU.pause();AU=new Audio(SND[l]);AU.play().catch(()=>synth(l))}catch(e){synth(l)}}

/* ---------- chuva em Maputo ---------- */
let WX=null;try{WX=JSON.parse(localStorage.getItem('jobar.wx3')||'null')}catch(e){}
async function rainFetch(){if(!P.rain||!navigator.onLine||(WX&&Date.now()-WX.at<55*60000))return;try{const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=-25.9692&longitude=32.5732&hourly=precipitation_probability,weather_code&forecast_days=2&timezone=auto');if(!r.ok)return;WX={at:Date.now(),h:(await r.json()).hourly};localStorage.setItem('jobar.wx3',JSON.stringify(WX));if(ui.view==='hoje')onChange()}catch(e){}}
function rainNext(){if(!P.rain||!WX||!WX.h)return null;const i=WX.h.time.indexOf(today()+'T'+pad(new Date().getHours())+':00');if(i<0)return null;for(let j=i+1;j<Math.min(i+13,WX.h.time.length);j++){const p=WX.h.precipitation_probability[j]||0;if(p>=50||(WX.h.weather_code[j]>=51&&p>=30))return{d:WX.h.time[j].slice(0,10),h:WX.h.time[j].slice(11,16),p}}return null}
function rainSoon(){const r=rainNext();return r?`Pode chover em Maputo ${r.d===today()?'às':'amanhã às'} ${r.h} (${r.p}%)`:''}

/* ---------- verificação das horas com a app aberta ---------- */
const beforeOf=t=>{const r=list('reminders').find(r=>r.ref===t.id);return r?r.before:t.kind==='event'?P.n.event.before:P.n.task.before};
const once=(k,id)=>{const x=k+'|'+id;if(P.reminded[x])return false;P.reminded[x]=1;return true};
function alertUp(title,sub,lv,acts=[],hard){if(P.timer&&!hard)return;toast(title,acts,{sub,hot:lv==='crit',ms:hard?60000:9000});tone(lv);if(!NATIVE&&document.hidden)try{if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body:sub})}catch(e){}}
const whenAt=(k,tm)=>{const d=parseD(k);d.setHours(0,toMin(tm),0,0);return d.getTime()};
function focusTip(now){if(P.timer&&!P.timer.tip&&now-P.timer.start>90*60000){P.timer.tip=1;toast('1h30 de foco seguido',[['Pausar',()=>stopTimer()]],{sub:'Uma pausa de 10 minutos ajuda.',ms:20000});tone('light');saveP(true)}}
function check(){if(!P.onb)return;
 if(LN){focusTip(Date.now());return}
 const k=today(),n=nowMin(),now=Date.now(),rest=isRest(k),n0=Object.keys(P.reminded).length;
 for(let d=0;d<=1;d++){const kk=addD(k,d);for(const t of occ(kk)){const tm=timeOf(t,kk),conf=t.kind==='event'?P.n.event:P.n.task;if(isDone(t,kk)||!tm||!conf.on||live(t,kk))continue;const at=whenAt(kk,tm),b=beforeOf(t)*60000;if(now>=at-b&&now<at+60000&&once(kk,t.id+tm)){const m=Math.max(0,Math.ceil((at-now)/60000)),u=t.prio==='u';alertUp(t.title,m?`Começa em ${fmtDur(m)}, às ${tm}`:'É agora',u?'crit':'std',[['Abrir',()=>openItem(t.id,kk)]],u||t.kind==='event')}}}
 if(P.n.due.on&&n>=toMin(P.dayStart))for(const o of[...list('tasks').filter(t=>!t.rep&&!t.arch&&t.state!=='done'),...list('projects').filter(p=>p.state!=='feito'&&!p.arch)])if(o.due&&(o.due===k||o.due===addD(k,1))&&once(k,'due'+o.id))alertUp(`Prazo ${dLabel(o.due)}`,titleOf(o),'crit',[['Abrir',()=>openItem(o.id)]],o.due===k);
 if(P.n.day.on&&!rest&&n>=toMin(P.dayStart)&&n<toMin(P.dayStart)+180&&once(k,'day'))alertUp(`Bom dia${P.name?', '+P.name:''}`,overdue().length?'Há tarefas de ontem à espera.':'Vê o que tens para hoje.','light',[['Ver',()=>go('hoje')]]);
 if(!rest&&n>=toMin(P.dayEnd)&&n<toMin(P.dayEnd)+120){const fri=parseD(k).getDay()===5;if(fri&&P.n.week.on&&once(k,'week'))alertUp('Revisão semanal','Esvazia a Inbox e prepara a próxima semana.','light',[['Rever',()=>{ui.rev='semana';go('rev')}]]);else if(P.n.rev.on&&!(fri&&P.n.week.on)&&once(k,'rev')){const s=dayStats(k);alertUp('Fechar o dia',s.n?`${s.done} de ${s.n} tarefas feitas.`:'Escreve o que ficou de hoje.','light',[['Rever',()=>{ui.rev='dia';go('rev')}]])}}
 const r=rainNext();if(r&&once(k,'rain'))alertUp('Pode chover',rainSoon(),'light');
 focusTip(now);
 if(Object.keys(P.reminded).length!==n0){const old=addD(k,-2);for(const x of Object.keys(P.reminded))if(x.slice(0,10)<old)delete P.reminded[x];saveP(true)}}

/* ---------- avisos do Android: ficam sempre marcados no sistema, com a app aberta, fechada ou depois de reiniciar ---------- */
let nsT=0,nsRun=Promise.resolve();
const nativeSync=(ms=1500)=>{if(!LN||!P||!P.onb)return;clearTimeout(nsT);nsT=setTimeout(()=>{nsRun=nsRun.then(nsDo).catch(e=>console.warn('avisos',e))},ms)};
async function nsDo(){const out=[],now=Date.now(),add=(at,title,body,lv,extra={})=>{if(at>now+3000)out.push({title,body,at,lv,extra})};
 for(let d=0;d<30;d++){const k=addD(today(),d),rest=isRest(k),fri=parseD(k).getDay()===5;if(!rest){if(P.n.day.on)add(whenAt(k,P.dayStart),'Bom dia! Hora de organizar o dia','Vê o que tens para hoje.','light',{go:'hoje'});if(fri&&P.n.week.on)add(whenAt(k,P.dayEnd),'Revisão semanal','Prepara a próxima semana.','light',{go:'rev'});else if(P.n.rev.on)add(whenAt(k,P.dayEnd),'Fechar o dia','Vê o que fizeste e o que ficou.','light',{go:'rev'})}
  for(const t of occ(k)){const tm=timeOf(t,k),c=t.kind==='event'?P.n.event:P.n.task;if(isDone(t,k)||!tm||!c.on)continue;const b=beforeOf(t),at=whenAt(k,tm);add(at-b*60000,(t.prio==='u'?'Urgente: ':'')+t.title,b?`Começa às ${tm}`:'É agora',t.prio==='u'?'crit':'std',{id:t.id});if(b&&t.prio==='u')add(at,'Agora: '+t.title,tm,'crit',{id:t.id})}
  if(P.n.due.on)for(const o of[...list('tasks').filter(t=>!t.rep&&!t.arch&&t.state!=='done'),...list('projects').filter(p=>p.state!=='feito'&&!p.arch)])if(o.due===k||o.due===addD(k,1))add(whenAt(k,P.dayStart)+60000,o.due===k?'Prazo hoje':'Prazo amanhã',titleOf(o),'crit',{id:o.id})}
 out.sort((a,b)=>a.at-b.at);const pd=(await LN.getPending()).notifications.filter(n=>n.id!==9999);if(pd.length)await LN.cancel({notifications:pd.map(n=>({id:n.id}))});
 if(out.length)await LN.schedule({notifications:out.slice(0,Capacitor.getPlatform()==='ios'?60:200).map((x,i)=>({id:i+1,title:x.title,body:x.body,schedule:{at:new Date(x.at),allowWhileIdle:true},...(P.sound?{sound:SND[x.lv].split('/')[1]}:{}),channelId:P.sound?'jobar_'+x.lv:'jobar_mudo',smallIcon:'ic_stat_jobar',iconColor:'#F2F2F3',extra:x.extra}))})}
A.tryn=async()=>{try{const p=await LN.requestPermissions();if(p.display!=='granted')return toast('Os avisos estão bloqueados',[],{hot:true,sub:'Autoriza-os nas definições do telemóvel, em Apps, JOBAR.'});await LN.schedule({notifications:[{id:9999,title:'Os avisos funcionam',body:'Chegou com a app fechada.',schedule:{at:new Date(Date.now()+15000),allowWhileIdle:true},channelId:'jobar_std',smallIcon:'ic_stat_jobar'}]});toast('Fecha a app agora',[],{sub:'O aviso chega daqui a 15 segundos.',ms:6000})}catch(e){toast('Não consegui testar',[],{hot:true,sub:e.message})}};
A.batt=()=>JB&&JB.battery().then(r=>r&&r.ok&&certo('Já está autorizado')).catch(()=>{});

/* ---------- arranque ---------- */
function startNative(){if(!LN)return;for(const[id,name,sound]of[['crit','Urgentes e prazos','pato.mp3'],['std','Tarefas e compromissos','sino.mp3'],['light','Lembretes leves','social.mp3']])LN.createChannel({id:'jobar_'+id,name,sound,importance:id==='light'?4:5,visibility:1,vibration:true}).catch(()=>{});
 LN.addListener('localNotificationActionPerformed',e=>{const x=e&&e.notification&&e.notification.extra||{};setTimeout(()=>{if(x.id)openItem(x.id);else if(x.go)go(x.go)},400)});LN.createChannel({id:'jobar_mudo',name:'Sem som',importance:3,visibility:1,vibration:false}).catch(()=>{});document.addEventListener('visibilitychange',()=>nativeSync(document.hidden?0:1500));nativeSync(0);if(JB){JB.addListener('shared',takeShared);takeShared()}}
async function boot(){history.replaceState({n:0},'');await dbOpen();const had=loadProfile();buildDial();let moved=false;if(!had)try{moved=await migrateV2()}catch(e){console.error(e);toast('Parte dos dados antigos não passou',[],{hot:true,sub:'Os originais continuam guardados neste aparelho.',ms:12000})}
 go('hoje');renderRun();startNative();if(!P.onb)welcome();if(moved)toast(`Olá${P.name?', '+P.name:''}. Os teus dados vieram todos`,[],{ms:6000});
 check();rainFetch();const q=new URLSearchParams(location.search),sh=['title','text','url'].map(k=>q.get(k)).filter(Boolean).join('\n');if(sh&&P.onb){history.replaceState({n:0},'',location.pathname);receive(sh)}syStart();setTimeout(driveAuto,3000);setInterval(driveAuto,600000);if('serviceWorker'in navigator&&!NATIVE&&location.protocol==='https:'&&!window.claude)navigator.serviceWorker.register('sw.js').catch(()=>{});setTimeout(()=>autoBackup().catch(()=>{}),4000);let day=today();
 setInterval(()=>{const m=P.timer,t=m&&C.tasks.get(m.task);if(!t)return;const v=hms(realMin(t,m.date)*60);for(const e of $$('[data-tick]'))e.textContent=v;const f=$('[data-ft]');if(f&&top_()&&top_().kind.includes('focus')){f.textContent=v;$('.pg1').setAttribute('stroke-dasharray',pctOf(t,m.date)+' 100')}},1000);
 setInterval(()=>{check();if(day!==today()){day=today();if(kal.sel<day){kal.sel=day;kal.ym=day.slice(0,7)}onChange()}},15000);setInterval(()=>{rainFetch();if(!LY.length&&ui.view==='hoje')onChange()},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();onChange();if(pair()&&!SY.on)syStart()}else driveAuto()});addEventListener('online',()=>{rainFetch();if(!SY.on)syStart();driveAuto()});wide.addEventListener('change',placeDial)}
boot();
