/* ---------- ligação ao telemóvel (Capacitor) ---------- */
const NATIVE=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const PL=NATIVE?Capacitor.Plugins:{},LN=PL.LocalNotifications,JB=PL.Jobar;
const ext=u=>{if(NATIVE)location.href=u;else window.open(u,'_blank','noopener')};
async function shareOut(files,text=''){const r=[];for(const f of files){const name=String(f.name||'ficheiro').replace(/[\\/:*?"<>|]+/g,'-');r.push((await PL.Filesystem.writeFile({path:name,data:await b64(f.blob),directory:'CACHE'})).uri)}await PL.Share.share({title:'JOBAR',...(text?{text}:{}),...(r.length?{files:r}:{})})}
async function saveOut(blob,name){name=String(name||'ficheiro').replace(/[\\/:*?"<>|]+/g,'-');
 if(NATIVE){try{await shareOut([{blob,name}])}catch(e){if(!/cancel/i.test(e&&e.message||''))toast('Não consegui abrir o ficheiro',[],{hot:true,sub:e.message})}return}
 if(window.claude&&claude.use)try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:blob});return}}catch(e){toast('O ficheiro não foi guardado');return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
const needLib=(g,src)=>window[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Faltou uma peça da app.'));document.head.append(s)});

/* ---------- enviar para outras apps ---------- */
const APPS=[['wa','WhatsApp'],['gpt','ChatGPT'],['claude','Claude'],['gem','Gemini'],['gran','Granola']];
const ASK='Organiza esta informação em português: um título curto, os pontos principais e as ações a fazer, cada ação numa linha a começar por "- [ ]".\n\n';
function shareOf(id){const o=get(id),s=storeOf(id);if(s==='projects'){const L=x=>inProject(id,x).filter(y=>!archived(y));return[titleOf(o),o.goal,L('tasks').map(t=>`- [${t.state==='done'?'x':' '}] ${t.title}`).join('\n'),L('notes').map(n=>`## ${titleOf(n)}\n${n.text}`).join('\n\n'),L('links').map(l=>l.url).join('\n')].filter(Boolean).join('\n\n')}
 if(s==='tasks')return[o.title,[o.start?cap(dLabel(o.start)):'',o.time].filter(Boolean).join(', '),(o.subs||[]).map(x=>`- [${x.done?'x':' '}] ${x.t}`).join('\n'),o.desc].filter(Boolean).join('\n');
 return[titleOf(o),s==='notes'?o.text:s==='links'?o.url:(o.text||'').length>90?o.text:''].filter(Boolean).join('\n\n')}
const filesOf=id=>[id,get(id).att,...linked(id)].filter(x=>x&&storeOf(x)==='attachments');
A.send=b=>{const id=b.dataset.id,F=filesOf(id);sheet(()=>head('Enviar para')+`<div class="apps">${APPS.map(([k,l])=>`<button data-a="to" data-k="${k}" data-id="${id}"><i>${l[0]}</i>${l}</button>`).join('')}${NATIVE||navigator.share?`<button data-a="to" data-k="any" data-id="${id}"><i>${ic('more')}</i>Outra app</button>`:''}</div>${F.length?`<p class="mute">${plural(F.length,'ficheiro segue','ficheiros seguem')} ${NATIVE?'com o texto: escolhe a app na lista do telemóvel.':'à parte: o navegador só envia texto. Abre o ficheiro para o descarregar.'}</p>`:''}`,{live:false,label:'Enviar para'})};
const copyText=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();const r=document.execCommand('copy');x.remove();return r}};
A.to=async b=>{const id=b.dataset.id,k=b.dataset.k,t=shareOf(id),F=filesOf(id);
 try{if(k==='any'||(F.length&&NATIVE)){const fs=[];for(const f of F){const bl=await blobOf(f);if(bl){let n=get(f).name;if(!/\.\w{2,5}$/.test(n))n+={foto:'.jpg',audio:'.webm'}[get(f).kind]||'';fs.push({blob:bl,name:n})}}const tx=k==='any'||k==='wa'?t:ASK+t;if(NATIVE)await shareOut(fs,tx);else await navigator.share({text:tx});return close()}}catch(e){if(!/cancel|abort/i.test(e.name+e.message))toast('Não consegui enviar',[],{hot:true,sub:e.message});return}
 const q=ASK+t,copied=await copyText(k==='wa'?t:q),fits=encodeURIComponent(q).length<6000;
 const U={wa:'https://wa.me/?text='+encodeURIComponent(t.slice(0,3500)),gpt:'https://chatgpt.com/'+(fits?'?q='+encodeURIComponent(q):''),claude:'https://claude.ai/new'+(fits?'?q='+encodeURIComponent(q):''),gem:'https://gemini.google.com/app',gran:'https://app.granola.ai/'}[k];
 if(copied&&(k==='gem'||k==='gran'||(!fits&&k!=='wa')))toast('Texto copiado: cola na conversa',[],{ms:5000});ext(U);close()};

/* ---------- receber de outras apps (Partilhar → JOBAR) ---------- */
const kindOf=m=>/^image\//.test(m)?'foto':/^(audio|video\/webm)/.test(m)?'audio':'doc';
async function receive(text,files=[]){const atts=[];for(const f of files){try{const m=f.blob.type||f.mime||'';if(/^text\/(plain|markdown)/.test(m)&&f.blob.size<400000){text=[text,await f.blob.text()].filter(Boolean).join('\n\n');continue}const k=kindOf(m);atts.push((await addFile(k==='foto'?await shrink(f.blob):f.blob,f.name||({foto:'Foto',audio:'Áudio'}[k]||'Documento'),k)).id)}catch(e){toast('Um ficheiro não entrou',[],{hot:true,sub:e.message})}}
 text=(text||'').trim();if(!text&&!atts.length)return;let id;if(text)id=place(text,{atts}).ids[0];else{id=atts[0];const p=guessProject(get(id).name);if(p)connect(id,p,'proj',true)}
 onChange();toast('Guardado em '+(TYPE[storeOf(id)][0]),[['Abrir',()=>openItem(id)]],{ms:5000});return id}
async function takeShared(){if(!JB)return;try{const s=await JB.take();if(!s||(!s.text&&!(s.files||[]).length))return;const fs=[];for(const f of s.files||[]){const r=await fetch(Capacitor.convertFileSrc(f.path));fs.push({blob:new Blob([await r.blob()],{type:f.mime}),name:f.name,mime:f.mime})}await receive(s.text,fs)}catch(e){console.warn('partilha',e)}}

/* ---------- sincronizar com o PC: QR + ligação direta e cifrada entre os dois aparelhos ---------- */
/* O servidor público do PeerJS só apresenta os aparelhos um ao outro. Vê os endereços de rede dos dois, nunca os dados: esses seguem diretos e cifrados. Cada apresentação leva uma
   assinatura feita com a chave do QR, por isso só o par certo se consegue ligar. */
const SY={ws:null,pc:null,ch:null,on:false,role:'',out:Promise.resolve(),buf:'',dirty:new Map(),st:'',t:0};
const pair=()=>{try{return JSON.parse(localStorage.getItem('jobar.pair')||'null')}catch(e){return null}};
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const hx=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const keyOf=k=>crypto.subtle.importKey('raw',hx(k),'AES-GCM',false,['encrypt','decrypt']);
const seal=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyOf(k),new TextEncoder().encode(JSON.stringify(o))));let s='';for(const b of[...iv,...d])s+=String.fromCharCode(b);return btoa(s)};
const unseal=async(k,t)=>{const u=Uint8Array.from(atob(t),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},await keyOf(k),u.slice(12))))};
function syState(s){SY.st=s;const e=$('#syst');if(e)e.textContent=s;const d=$('#syd');if(d)d.classList.toggle('ok',SY.on)}
function syStop(){clearTimeout(SY.t);for(const x of['ch','pc','ws'])if(SY[x]){const o=SY[x];SY[x]=null;try{o.onclose=o.onmessage=o.onopen=o.onerror=o.onconnectionstatechange=null;o.close()}catch(e){}}SY.on=false;onWrite=null;SY.buf=''}
const again=(ms=20000)=>{clearTimeout(SY.t);SY.t=setTimeout(()=>{if(pair()&&!SY.on)syStart()},ms)};
function syStart(p=pair()){if(!p||typeof RTCPeerConnection==='undefined')return;syStop();if(!navigator.onLine){syState('Sem internet');again();return}SY.role=p.host?'h':'g';const me=`jobar-${p.room}-${SY.role}`,other=`jobar-${p.room}-${p.host?'g':'h'}`;syState(p.host?'À espera do telemóvel':'A procurar o PC');
 let ws;try{ws=SY.ws=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${me}&token=${rnd(6)}&version=1.5.4`)}catch(e){syState('Ligação bloqueada aqui');return}
 const hb=setInterval(()=>{if(SY.ws!==ws)return clearInterval(hb);ws.readyState===1&&ws.send('{"type":"HEARTBEAT"}')},5000);
 const hash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const tell=async(type,sdp,cid)=>{const d=await seal(p.key,{type,cid,h:await hash(sdp)});if(ws.readyState===1)ws.send(JSON.stringify({type,dst:other,payload:{sdp:{type:type.toLowerCase(),sdp},type:'data',connectionId:cid,browser:'chrome',metadata:{d},...(type==='OFFER'?{label:'jobar',reliable:true,serialization:'raw'}:{})}}))};
 const real=async m=>{const x=m.payload,o=await unseal(p.key,x.metadata.d);if(o.type!==m.type||o.cid!==x.connectionId||o.h!==await hash(x.sdp.sdp))throw new Error('assinatura errada');return x};
 const peer=()=>{if(SY.pc)SY.pc.close();const pc=SY.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.onconnectionstatechange=()=>{if(SY.pc===pc&&/failed|closed|disconnected/.test(pc.connectionState)){syStop();syState('Desligado');again(4000)}};return pc};
 const iced=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
 let cid='';const offer=async()=>{const pc=peer();cid='dc_'+rnd(8);chan(pc.createDataChannel('jobar'));await pc.setLocalDescription(await pc.createOffer());await iced(pc);if(SY.pc===pc)await tell('OFFER',pc.localDescription.sdp,cid)};
 ws.onmessage=async e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}try{
  if(m.type==='OPEN'){if(!p.host)await offer()}
  else if(m.type==='ID-TAKEN'){syStop();again(8000)}
  else if(m.type==='EXPIRE'||m.type==='LEAVE'){if(!p.host&&!SY.on){syStop();syState('O PC não está aberto');again()}}
  else if(m.type==='OFFER'&&p.host&&m.src===other){const o=await real(m),pc=peer();pc.ondatachannel=x=>chan(x.channel);await pc.setRemoteDescription({type:'offer',sdp:o.sdp.sdp});await pc.setLocalDescription(await pc.createAnswer());await iced(pc);await tell('ANSWER',pc.localDescription.sdp,o.connectionId)}
  else if(m.type==='ANSWER'&&!p.host&&m.src===other&&SY.pc){const o=await real(m);if(o.connectionId===cid)await SY.pc.setRemoteDescription({type:'answer',sdp:o.sdp.sdp})}
 }catch(x){console.warn('sinc',x)}};
 ws.onclose=ws.onerror=()=>{if(SY.ws!==ws)return;SY.ws=null;if(!SY.on){syState('Sem ligação ao serviço');again()}else if(p.host){/* os dados continuam diretos */}};if(!p.host)again(30000)}
function chan(ch){SY.ch=ch;ch.onopen=async()=>{SY.on=true;clearTimeout(SY.t);const p=pair();if(p&&!p.ok){p.ok=1;localStorage.setItem('jobar.pair',JSON.stringify(p))}syState('Ligado. A sincronizar…');SY.dirty.clear();onWrite=(s,id,o)=>{if(s==='profile'||s==='history')return;SY.dirty.set(s+'|'+id,1);clearTimeout(SY.dt);SY.dt=setTimeout(pushDirty,700)};const o=await exportAll(false);o.data.profile=[];put({k:'data',o,files:list('attachments').map(a=>a.id),full:1})};
 ch.onclose=()=>{if(SY.ch!==ch)return;syStop();syState('Desligado');again(4000)};let q=Promise.resolve();
 ch.onmessage=e=>{const d=e.data;if(d[0]==='+'){SY.buf+=d.slice(1);return}const t=SY.buf+d.slice(1);SY.buf='';q=q.then(()=>got(JSON.parse(t))).catch(x=>console.warn('sinc',x))}}
function put(o){const ch=SY.ch,t=JSON.stringify(o);SY.out=SY.out.then(async()=>{for(let i=0;i<t.length||!i;i+=15000){while(ch.bufferedAmount>1e6)await new Promise(r=>setTimeout(r,20));if(ch.readyState!=='open')return;ch.send((i+15000<t.length?'+':'.')+t.slice(i,i+15000))}})}
function pushDirty(){if(!SY.on||!SY.dirty.size)return;const o={app:'jobar',v:3,data:{}};const files=[];for(const k of SY.dirty.keys()){const i=k.indexOf('|'),s=k.slice(0,i),x=C[s]&&C[s].get(k.slice(i+1));if(x){(o.data[s]=o.data[s]||[]).push(x);if(s==='attachments')files.push(x.id)}}SY.dirty.clear();if(Object.keys(o.data).length)put({k:'data',o,files})}
async function got(m){if(m.k==='data'){m.o.data.profile=[];await importAll(m.o);const need=[];for(const id of m.files||[])if(C.attachments.has(id)&&!await blobOf(id))need.push(id);if(need.length)put({k:'need',ids:need});if(m.full){P.synced=Date.now();saveP(true);syState('Sincronizado '+hm(Date.now()))}}
 if(m.k==='need')for(const id of m.ids||[]){const b=C.attachments.has(id)&&await blobOf(id);if(b)put({k:'blob',b:{id,b64:await b64(b)}})}
 if(m.k==='blob'){await putBlob(m.b);onChange()}
 if(m.k==='bye'){localStorage.removeItem('jobar.pair');syStop();syState('Este aparelho foi desligado')}}
let CAM=null;
const camOff=()=>{if(CAM){CAM.getTracks().forEach(t=>t.stop());CAM=null}};
async function scan(video,ok){CAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!video.isConnected)return camOff();video.srcObject=CAM;await video.play();let det=null;try{if('BarcodeDetector'in window)det=new BarcodeDetector({formats:['qr_code']})}catch(e){}const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 const step=async()=>{if(!CAM||!video.isConnected)return;let t='';try{if(det){const r=await det.detect(video);t=r[0]?r[0].rawValue:''}}catch(e){det=null}
  if(!t&&!det&&video.videoWidth){await needLib('jsQR','js/lib/jsQR.js');const s=Math.min(1,640/video.videoWidth);c.width=video.videoWidth*s;c.height=video.videoHeight*s;g.drawImage(video,0,0,c.width,c.height);const r=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);t=r?r.data:''}
  if(t&&ok(t))return camOff();setTimeout(step,140)};step()}
A.sync=()=>window.claude&&claude.use?sheet(()=>head('Sincronizar')+'<p class="mute">Esta página do Claude não permite ligações diretas. No PC, abre o ficheiro JOBAR-PC.html ou a versão no teu site.</p>',{live:false,label:'Sincronizar'}):sheet(()=>{const p=pair(),st=`<p class="syl"><i id="syd" class="${SY.on?'ok':''}"></i><span id="syst">${esc(SY.st||(p?'A ligar…':''))}</span></p>`;return head('Sincronizar')+(p&&p.ok?`${st}<p class="mute">Com o JOBAR aberto nos dois aparelhos, o que mudares num aparece no outro.</p><button class="btn w" data-a="unpair">Desligar este par</button>`:`<div class="btns two"><button class="btn pri" data-a="syshow">Mostrar QR</button><button class="btn" data-a="syscan">Ler QR</button></div><p class="mute">No PC, abre o JOBAR e escolhe <b>Mostrar QR</b>. No telemóvel, escolhe <b>Ler QR</b>.</p><div id="sybox"></div>`)},{live:false,label:'Sincronizar',onclose(){camOff();const p=pair();if(p&&!p.ok&&!SY.on){localStorage.removeItem('jobar.pair');syStop()}}});
const syWait=()=>{const t=setInterval(()=>{const p=pair();if(!$('#sybox'))return clearInterval(t);if(p&&p.ok){clearInterval(t);const l=top_();l&&l.render()}},400)};
A.syshow=async()=>{camOff();await needLib('qrcode','js/lib/qrcode.js');const p={room:rnd(8),key:rnd(16),host:1};localStorage.setItem('jobar.pair',JSON.stringify(p));const q=qrcode(0,'M');q.addData(`jobar1.${p.room}.${p.key}`);q.make();$('#sybox').innerHTML=`<div class="qr">${q.createSvgTag({scalable:true,margin:2})}</div><p class="syl"><i id="syd"></i><span id="syst"></span></p>`;syStart(p);syWait()};
A.syscan=async()=>{syStop();$('#sybox').innerHTML='<video class="cam" playsinline muted></video><p class="syl"><i id="syd"></i><span id="syst">Aponta para o QR do PC</span></p>';try{await scan($('.cam'),t=>{const m=t.match(/^jobar1\.([0-9a-f]{16})\.([0-9a-f]{32})$/);if(!m){syState('Esse QR não é do JOBAR');return false}localStorage.setItem('jobar.pair',JSON.stringify({room:m[1],key:m[2]}));$('.cam').remove();syStart();syWait();return true})}catch(e){syState('Sem acesso à câmara. Autoriza-a nas definições do aparelho.')}};
A.unpair=()=>{if(SY.on)put({k:'bye'});localStorage.removeItem('jobar.pair');setTimeout(()=>{syStop();const l=top_();l&&l.render()},300)};

/* ---------- Google Drive ---------- */
/* Só funciona depois de preencher www/js/0-config.js com o código criado na conta Google do dono da app */
const GD={tok:'',exp:0,busy:false,t:0};const gcfg=()=>window.JOBAR_CONFIG||{};
const gAble=()=>NATIVE?!!(gcfg().googleTvId&&gcfg().googleTvSecret):!!gcfg().googleWebId;
const gSaved=()=>{try{return JSON.parse(localStorage.getItem('jobar.drive')||'null')}catch(e){return null}};
const SCOPE='https://www.googleapis.com/auth/drive.appdata';
const gPost=async(u,o)=>{if(NATIVE&&PL.CapacitorHttp){const r=await PL.CapacitorHttp.post({url:u,headers:{'Content-Type':'application/x-www-form-urlencoded'},data:new URLSearchParams(o).toString()});return typeof r.data==='string'?JSON.parse(r.data):r.data}return(await fetch(u,{method:'POST',body:new URLSearchParams(o)})).json()};
async function gToken(ask){if(GD.tok&&Date.now()<GD.exp)return GD.tok;const c=gcfg();
 if(NATIVE){const s=gSaved();if(s&&s.refresh){const r=await gPost('https://oauth2.googleapis.com/token',{client_id:c.googleTvId,client_secret:c.googleTvSecret,refresh_token:s.refresh,grant_type:'refresh_token'});if(r.access_token){GD.tok=r.access_token;GD.exp=Date.now()+(r.expires_in-60)*1000;return GD.tok}if(r.error==='invalid_grant')localStorage.removeItem('jobar.drive')}
  if(!ask)return'';const d=await gPost('https://oauth2.googleapis.com/device/code',{client_id:c.googleTvId,scope:SCOPE});if(!d.user_code)throw new Error('O Google recusou o pedido.');await copyText(d.user_code);sheet(()=>head('Ligar ao Google Drive','Abre a página e escreve este código. Já está copiado.')+`<p class="code">${esc(d.user_code)}</p><button class="btn pri w" data-a="gopen">Abrir a página do Google</button>`,{live:false,label:'Google Drive'});A.gopen=()=>ext('https://www.google.com/device');const l=top_();let w=(d.interval||5)*1000;const end=Date.now()+d.expires_in*1000;
  while(Date.now()<end&&LY.includes(l)){await new Promise(r=>setTimeout(r,w));const r=await gPost('https://oauth2.googleapis.com/token',{client_id:c.googleTvId,client_secret:c.googleTvSecret,device_code:d.device_code,grant_type:'urn:ietf:params:oauth:grant-type:device_code'});if(r.access_token){localStorage.setItem('jobar.drive',JSON.stringify({on:1,refresh:r.refresh_token}));GD.tok=r.access_token;GD.exp=Date.now()+(r.expires_in-60)*1000;if(top_()===l)close();return GD.tok}if(r.error==='slow_down')w+=5000;else if(r.error!=='authorization_pending')break}return''}
 await needLib('google','https://accounts.google.com/gsi/client');return new Promise(ok=>{const k=google.accounts.oauth2.initTokenClient({client_id:c.googleWebId,scope:SCOPE,callback:r=>{if(!r.access_token)return ok('');GD.tok=r.access_token;GD.exp=Date.now()+(r.expires_in-60)*1000;localStorage.setItem('jobar.drive','{"on":1}');ok(GD.tok)},error_callback:()=>ok('')});k.requestAccessToken({prompt:ask?undefined:'none'})})}
const gApi=async(p,o={})=>{const r=await fetch('https://www.googleapis.com/'+p,{...o,headers:{Authorization:'Bearer '+GD.tok,...(o.headers||{})}});if(!r.ok)throw new Error('O Google Drive respondeu '+r.status);return r};
async function gPut(name,blob,id){let i=id;if(!i)i=(await(await gApi('drive/v3/files',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,parents:['appDataFolder']})})).json()).id;await gApi(`upload/drive/v3/files/${i}?uploadType=media`,{method:'PATCH',body:blob});return i}
/* junta o que está no Drive com o que está aqui, e volta a guardar o resultado */
async function driveSync(ask){if(GD.busy||!gAble()||!navigator.onLine)return false;GD.busy=true;try{if(!await gToken(ask))return false;const F=new Map();let pt='';do{const j=await(await gApi('drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name)'+(pt?'&pageToken='+pt:''))).json();for(const f of j.files||[])F.set(f.name,f.id);pt=j.nextPageToken}while(pt);
  if(F.has('jobar.json')){const o=await(await gApi(`drive/v3/files/${F.get('jobar.json')}?alt=media`)).json();if(o.data)o.data.profile=[];await importAll(o)}
  for(const a of list('attachments')){const n='f-'+a.id,b=await blobOf(a.id);if(b&&!F.has(n))await gPut(n,b);else if(!b&&F.has(n)){const x=await(await gApi(`drive/v3/files/${F.get(n)}?alt=media`)).blob();await lazyPut('blobs',{id:a.id,blob:new Blob([x],{type:a.mime})})}}
  for(const[n,id]of F)if(n.startsWith('f-')&&C.dels.has('attachments|'+n.slice(2)))await gApi('drive/v3/files/'+id,{method:'DELETE'});
  const o=await exportAll(false);o.data.profile=[];await gPut('jobar.json',new Blob([JSON.stringify(o)],{type:'application/json'}),F.get('jobar.json'));P.drive=Date.now();saveP(true);onChange();return true}finally{GD.busy=false}}
A.drive=async()=>{if(!gAble()){sheet(()=>head('Google Drive','Guarda a cópia no teu Drive e abre-a em qualquer aparelho.')+`<div class="opts"><button data-a="exp">${ic('share')}<span><b>Guardar no Drive</b><small>${NATIVE?'Escolhe “Drive” na lista de apps':'Descarrega a cópia e arrasta-a para o Drive'}</small></span></button><label class="op">${ic('file')}<span><b>Abrir uma cópia do Drive</b><small>Escolhe o ficheiro jobar-….json</small></span><input type="file" data-imp accept=".json,application/json"></label></div>`,{live:false,label:'Google Drive'});return}
 try{const ok=await driveSync(true);toast(ok?'Guardado no Google Drive':'Ligação cancelada')}catch(e){toast('O Drive não respondeu',[],{hot:true,sub:e.message})}};
const driveAuto=()=>{if(gSaved()&&gAble())driveSync(false).catch(e=>console.warn('drive',e))};
