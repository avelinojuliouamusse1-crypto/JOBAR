"""Junta à app, só na compilação de teste, uma prova automática que responde na consola."""
import sys
f=sys.argv[1];s=open(f,encoding='utf-8').read()
p='''<script>window.ER=[];addEventListener('error',e=>ER.push(e.message));addEventListener('unhandledrejection',e=>ER.push('p:'+(e.reason&&e.reason.message||e.reason)));
setTimeout(async()=>{const r={},w=ms=>new Promise(x=>setTimeout(x,ms));try{r.seguro=isSecureContext;r.cifra=!!(window.crypto&&crypto.subtle);r.db=IDB?IDB.version:0;r.rtc=typeof RTCPeerConnection;r.mic=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);r.gravador=typeof MediaRecorder;r.plataforma=Capacitor.getPlatform();r.avisos=!!LN;
P.onb=true;P.name='Teste';saveP(true);const l=document.querySelector('#wel');l&&l.remove();place('Reuniao com o Paulo hoje 23:50');place('Ginasio todas as segundas e quartas as 6h');onChange();await flush();r.tarefas=list('tasks').length;for(const v of NAV){go(v[0]);await w(250);if(!document.querySelector('#view').textContent.length)ER.push('vazia '+v[0])}
A.sync();await w(300);await A.syshow();await w(4000);r.qr=!!document.querySelector('.qr svg');r.sinc=SY.st;syStop();localStorage.removeItem('jobar.pair');close();await w(500);if(LN)r.agendados=await Promise.race([(async()=>{try{await nsDo();return(await LN.getPending()).notifications.length}catch(e){return e.message}})(),w(6000).then(()=>'a espera da autorizacao')]);go('hoje');await w(900);}catch(e){ER.push(e.message)}
r.erros=ER;r.ok=!ER.length&&r.db>0&&r.cifra&&r.qr;console.log('PROVA '+JSON.stringify(r));await PL.Filesystem.writeFile({path:'prova.json',data:JSON.stringify(r),directory:'DOCUMENTS',encoding:'utf8'})},5000)</script></body>'''
assert s.count('</body>')==1;open(f,'w',encoding='utf-8').write(s.replace('</body>',p))
