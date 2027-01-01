/* ---------- ícones ---------- */
const ICO={home:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',inbox:'<path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h5l1 2.5h4l1-2.5h5"/>',note:'<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 11h6M9.5 15h4"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',folder:'<path d="M3 6h6l2 2.5h10V19H3z"/>',book:'<path d="M5 4h12.5A1.5 1.5 0 0 1 19 5.5V20H6.5A1.5 1.5 0 0 1 5 18.5z"/><path d="M5 17h14M9 8h6"/>',link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7"/><path d="M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>',file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',net:'<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="9" r="2.2"/><circle cx="10" cy="18" r="2.2"/><path d="M8.100 7.400l7.700 1.200M7 9l2.300 6.900M16.600 10.800l-5 5.500"/>',chart:'<path d="M4 18l5-6 4 3 7-9"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.500 4.500"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',flag:'<path d="M6 21V4h12l-2.500 4L18 12H6"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',image:'<rect x="4" y="5" width="16" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.500"/><path d="M5 17l5-4 3 2 3-3 4 4"/>',bulb:'<path d="M9 17.500h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.7-1 1.500-1 3.500H9c0-2-.2-2.800-1-3.500z"/>',play:'<path d="M8 5.500l11 6.500-11 6.500z" fill="currentColor"/>',pause:'<path d="M9 6v12M15 6v12"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',star:'<path d="M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.600L12 16.600 6.900 19.400 8 13.800 3.800 9.900l5.700-.7z"/>',arch:'<path d="M4 5h16v4H4zM5.500 9v10h13V9M10 13h4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',more:'<circle cx="6" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="18" cy="12" r="1.200" fill="currentColor"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',share:'<path d="M12 15V4M8 7.500L12 4l4 3.500M5 13v7h14v-7"/>',hist:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.500"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',olist:'<path d="M10 6h10M10 12h10M10 18h10M4 5l1.500-1v5M4 14.500c2-1.500 3 0 2 1.200L4 18h3"/>',table:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 5v14"/>',code:'<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>',qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500M20 14v2.500M14 20h2.500M19 19.500h1v.5"/>',cloud:'<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-1A4.500 4.500 0 0 1 17 18.500z"/>',fit:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2"/>',shuffle:'<path d="M4 7h4l8 10h4M4 17h4l2.500-3M13.500 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>',pen:'<path d="M4 20l1-4.500L16 4.500a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.500 19z"/><path d="M14 6.500l3.500 3.500"/>',mark:'<path d="M8 14l7.500-9.500 4.500 4L12 17.500H8.500z"/><path d="M8 14l-3 6h5l2-2.500"/>',rub:'<path d="M9 19.500l-5-5a1.500 1.500 0 0 1 0-2l8-8a1.500 1.500 0 0 1 2 0l5.500 5.500a1.500 1.500 0 0 1 0 2l-7.500 7.500z"/><path d="M8 8.500l7.500 7.500M9 19.500h11"/>',lasso:'<ellipse cx="12.500" cy="10" rx="8.500" ry="6" stroke-dasharray="3.500 3"/><path d="M7 15c-2 1-2.500 3-.5 3.500S8 21 6.500 21"/>',text:'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',undo:'<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-4"/>',redo:'<path d="M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h4"/>',boxes:'<rect x="4" y="4.500" width="6" height="6" rx="1.500"/><path d="M5.500 7.500l1.200 1.200 2-2.200M13.500 7.500H20M13.500 17H20"/><rect x="4" y="14" width="6" height="6" rx="1.500"/>',pin:'<path d="M9 4h6l-.8 6 3.300 3.500h-11L9.800 10zM12 13.500V20"/>',bell:'<path d="M6.500 10a5.500 5.500 0 0 1 11 0c0 5 2 6.500 2 6.500h-15s2-1.500 2-6.500M10 20h4"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||ICO.note}</svg>`;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const wide=matchMedia('(min-width: 900px)');

/* ---------- ações por clique ---------- */
const A={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){if(b.tagName!=='LABEL'&&b.type!=='checkbox')e.preventDefault();f(b,e)}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.click()}});

/* ---------- camadas: páginas e folhas, com o botão voltar do telemóvel ---------- */
const LY=[];let closeCb=null;
function open_(kind,html,o={}){const el=document.createElement('div');el.className='layer '+kind;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');if(o.label)el.setAttribute('aria-label',o.label);
 const l={kind,html,el,...o};if(kind==='sheet')el.innerHTML='<div class="veil" data-a="close"></div><div class="box"></div>';l.box=kind==='sheet'?$('.box',el):el;l.last=document.activeElement;
 l.render=()=>{const t=l.box.scrollTop;l.box.innerHTML=l.html();l.box.scrollTop=t;l.mount&&l.mount(l.box,l)};
 document.body.append(el);LY.push(l);history.pushState({n:LY.length},'');l.render();requestAnimationFrame(()=>el.classList.add('on'));document.body.classList.add('locked');
 const f=$('[autofocus]',l.box);if(f)f.focus();else{l.box.tabIndex=-1;l.box.focus({preventScroll:true})}return l}
const page=(html,o)=>open_('page',html,o),sheet=(html,o)=>open_('sheet',html,o);
const top_=()=>LY[LY.length-1];
function close(cb){if(!LY.length){cb&&cb();return}closeCb=cb||null;history.back()}
addEventListener('popstate',e=>{const n=(e.state&&e.state.n)||0;let l;while(LY.length>n){l=LY.pop();l.onclose&&l.onclose();const el=l.el;el.classList.remove('on');el.inert=true;setTimeout(()=>el.remove(),calm.matches?0:260);l.last&&l.last.isConnected&&l.last.focus({preventScroll:true})}
 if(!LY.length)document.body.classList.remove('locked');const c=closeCb;closeCb=null;refresh();c&&c()});
A.close=()=>close();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&LY.length)close()});
const head=(title,sub='',right='')=>`<header class="sh"><div><h2>${title}</h2>${sub?`<p class="mute">${sub}</p>`:''}</div>${right}<button class="ib" data-a="close" aria-label="Fechar">${ic('x')}</button></header>`;

/* ---------- avisos curtos ---------- */
const TA={};
/* o certo: confirma no sítio onde se tocou, sem texto nem janela */
let TAP=[0,0];addEventListener('pointerdown',e=>{TAP=[e.clientX,e.clientY]},true);
function certo(dito='Feito'){const e=document.createElement('div');e.className='certo';e.setAttribute('role','status');const c=(v,m)=>Math.max(44,Math.min(m-44,v||m/2));e.style.left=c(TAP[0],innerWidth)+'px';e.style.top=c(TAP[1],innerHeight)+'px';e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.500l4.300 4.300 8.700-9.300"/></svg><span class="sr">${esc(dito)}</span>`;$$('.certo').forEach(x=>x.remove());document.body.append(e);setTimeout(()=>e.remove(),950);try{navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate&&navigator.vibrate(12)}catch(x){}}
function toast(txt,acts=[],o={}){const el=document.createElement('div'),box=$('#toasts');el.className='toast '+(o.hot?'hot':'');el.innerHTML=`<div><b>${esc(txt)}</b>${o.sub?`<span>${esc(o.sub)}</span>`:''}</div>`+acts.map(([l,f])=>{const id=uid();TA[id]=()=>{f();el.remove()};return `<button data-a="ta" data-id="${id}">${esc(l)}</button>`}).join('');box.prepend(el);while(box.children.length>3)box.lastChild.remove();setTimeout(()=>el.remove(),o.ms||(acts.length?6000:3000));return el}
A.ta=b=>{const f=TA[b.dataset.id];delete TA[b.dataset.id];f&&f()};
onFail=e=>toast('Não consegui gravar',[],{hot:true,ms:9000,sub:e&&e.name==='QuotaExceededError'?'O espaço do aparelho está cheio. Exporta uma cópia e liberta espaço.':'Exporta uma cópia de segurança nos Ajustes.'});

/* ---------- atualizar o que está no ecrã ---------- */
let rq=0;
onChange=()=>{if(!rq)rq=requestAnimationFrame(refresh)};
const typing=el=>{const a=document.activeElement;return a&&el.contains(a)&&a.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]')};
function refresh(){cancelAnimationFrame(rq);rq=0;renderView();for(const l of LY){if(l.update)l.update(l.box,l);else if(l.live!==false&&!typing(l.box))l.render()}nativeSync()}

/* ---------- botão central com satélites: roda sem fim ---------- */
const NAV=[['hoje','cal','Calendário'],['notas','note','Notas'],['dia','book','Diário'],['mem','bulb','Memória'],['rede','net','Rede']],NN=NAV.length;
const wrap=(x,n)=>((x%n)+n*1.5)%n-n/2;
let dialPos=0,dialTo=0,dialRaf=0;
function buildDial(){$('#dial').innerHTML=`<svg class="neck" viewBox="0 0 24 14" aria-hidden="true"><path d="M4 11.500L12 4l8 7.500"/></svg><button class="hub" data-a="capture" aria-label="Capturar">${ic('plus')}</button><b class="dlb" aria-hidden="true">${NAV[0][2]}</b>${NAV.map(([v,i,l],n)=>`<button class="sat" data-n="${n}" aria-label="${l}" title="${l}">${ic(i)}</button>`).join('')}`;
 const d=$('#dial');let x0=0,p0=0,mv=false,lastX=0,vx=0;
 d.onpointerdown=e=>{if(e.target.closest('.hub'))return;x0=lastX=e.clientX;p0=dialPos;mv=false;vx=0;d.dataset.on=1};
 addEventListener('pointermove',e=>{if(!d.dataset.on)return;const dx=e.clientX-x0;if(Math.abs(dx)>6)mv=true;if(mv){vx=e.clientX-lastX;lastX=e.clientX;dialPos=p0-dx/72;cancelAnimationFrame(dialRaf);dialRaf=0;placeDial()}});
 const up=()=>{if(!d.dataset.on)return;delete d.dataset.on;if(mv){dialTo=Math.round(dialPos-vx/30);d.dataset.drag=1;setTimeout(()=>delete d.dataset.drag,50);go(NAV[((dialTo%NN)+NN)%NN][0],true)}};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 d.addEventListener('click',e=>{const b=e.target.closest('.sat');if(!b||d.dataset.drag)return;const n=+b.dataset.n;dialTo=dialPos+wrap(n-dialPos,NN);dialTo=Math.round(dialTo);go(NAV[n][0],true)});
 d.addEventListener('wheel',e=>{e.preventDefault();if(dialRaf)return;dialTo=Math.round(dialPos)+(e.deltaY+e.deltaX>0?1:-1);go(NAV[((dialTo%NN)+NN)%NN][0],true)},{passive:false});placeDial()}
/* a bola do centro cresce ao chegar (zoom); as outras ficam todas do mesmo tamanho */
let dialV=0,dialAt=0;
function placeDial(){const off=dialPos-Math.round(dialPos),mv=Math.min(1,Math.abs(off)*2);
 $$('#dial .sat').forEach(b=>{const o=wrap(+b.dataset.n-dialPos,NN),k=Math.abs(o),near=Math.max(0,1-k*1.35),e=near*near*(3-2*near),a=Math.sign(o)*(k<1?k*50:50+(k-1)*35)*Math.PI/180,R=102-Math.min(1,k)*12+Math.max(0,Math.min(1,k-1))*8,z=1+e*.5;
  b.style.transform=`translate(${(Math.sin(a)*R).toFixed(1)}px,${(-Math.cos(a)*R).toFixed(1)}px) scale(${z.toFixed(3)})`;b.style.setProperty('--z',(1-e*.12).toFixed(3));b.style.setProperty('--bl',((1-e)*Math.min(1.25,.55+k*.35)).toFixed(2)+'px');b.style.opacity=k>2.48?0:k>2.1?(2.48-k)*2.6:1;b.style.pointerEvents=k>2.4?'none':'';b.style.zIndex=near>.4?3:2;b.classList.toggle('on',near>.4);b.setAttribute('aria-current',near>.4?'page':'false')});
 const at=((Math.round(dialPos)%NN)+NN)%NN;if(at!==dialAt){dialAt=at;$('#dial .dlb').textContent=NAV[at][2];try{navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate&&navigator.vibrate(6)}catch(e){}}
 /* a seta inclina-se para o lado da bola que chega e salta quando ela encaixa */
 $('#dial .neck').style.transform=`rotate(${(-off*64).toFixed(1)}deg) translateY(${(-mv*3).toFixed(1)}px) scale(${(1-mv*.18).toFixed(3)})`;$('#dial .dlb').style.opacity=Math.max(0,1-Math.abs(off)*3)}
function spinDial(){cancelAnimationFrame(dialRaf);if(calm.matches){dialPos=dialTo;dialV=0;placeDial();dialRaf=0;return}let last=0,left=0;const st=t=>{const dt=last?Math.min(50,t-last):16;last=t;left+=dt;while(left>=8){dialV=(dialV+(dialTo-dialPos)*.034)*.8;dialPos+=dialV;left-=8}if(Math.abs(dialTo-dialPos)<.002&&Math.abs(dialV)<.002){dialPos=dialTo;dialV=0;placeDial();dialRaf=0;return}placeDial();dialRaf=requestAnimationFrame(st)};dialRaf=requestAnimationFrame(st)}

/* ---------- a roda: lista em arco sem fim ---------- */
class Wheel{
 constructor(el,o){this.el=el;this.o=o;this.pos=0;this.to=null;this.v=0;this.raf=0;this.items=[];this.rows=[];el.classList.add('wheel');el.tabIndex=0;el.setAttribute('role','listbox');
  el.innerHTML='<svg class="arc" aria-hidden="true"><circle fill="none"/></svg><i class="mark"></i>';for(let i=0;i<13;i++){const r=document.createElement('div');r.className='wr';r.setAttribute('role','option');el.append(r);this.rows.push(r)}
  let y0=0,p0=0,t0=0,ly=0,mv=0,on=false;
  el.addEventListener('pointerdown',e=>{if(e.button)return;on=true;y0=ly=e.clientY;p0=this.pos;t0=e.timeStamp;mv=0;this.v=0;this.to=null;this.stop()});
  this._m=e=>{if(!on)return;const dy=e.clientY-y0;if(!mv&&Math.abs(dy)>5){mv=1;try{el.setPointerCapture(e.pointerId)}catch(x){}}if(mv){const dt=Math.max(1,e.timeStamp-t0);this.v=.7*this.v+.3*(-(e.clientY-ly)/this.gap/dt*16);t0=e.timeStamp;ly=e.clientY;this.pos=this.lim(p0-dy/this.gap,.4);this.draw()}};
  this._u=e=>{if(!on)return;on=false;if(mv){if(e.timeStamp-t0>90)this.v=0;this.to=this.lim(Math.round(this.pos+this.v*7));this.run()}else{const r=e.target.closest&&e.target.closest('.wr');if(r&&el.contains(r)&&e.type==='pointerup'){const n=+r.dataset.n;Math.abs(n-this.pos)<.5?this.o.open(this.cur()):this.spin(n)}else{this.to=this.lim(Math.round(this.pos));this.run()}}};
  el.addEventListener('pointermove',this._m);el.addEventListener('pointerup',this._u);el.addEventListener('pointercancel',this._u);
  let acc=0,wt=0;el.addEventListener('wheel',e=>{e.preventDefault();acc+=e.deltaY;clearTimeout(wt);wt=setTimeout(()=>acc=0,160);if(Math.abs(acc)>=40){this.spin((this.to??Math.round(this.pos))+Math.sign(acc)*Math.max(1,Math.min(4,Math.round(Math.abs(acc)/100))));acc=0}},{passive:false});
  el.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1,PageDown:5,PageUp:-5}[e.key];if(d){e.preventDefault();this.spin((this.to??Math.round(this.pos))+d)}else if(e.key==='Enter'&&this.items.length){e.preventDefault();this.o.open(this.cur())}});
  this.ro=new ResizeObserver(()=>this.size());this.ro.observe(el);this.size()}
 get loop(){return this.items.length>=9}
 lim(p,soft=0){return this.loop?p:Math.max(-soft,Math.min(this.items.length-1+soft,p))}
 size(){const h=this.el.clientHeight,w=this.el.clientWidth;if(!h)return;this.h=h;this.w=w;this.gap=Math.max(54,Math.min(76,h/7.5));this.R=Math.max(520,h*1.05);const c=$('.arc',this.el);c.setAttribute('viewBox',`0 0 ${w} ${h}`);const k=$('circle',c);k.setAttribute('cx',this.x0()-this.R);k.setAttribute('cy',h/2);k.setAttribute('r',this.R-14);$('.mark',this.el).style.transform=`translate(${this.x0()-26}px,${h/2-3}px)`;this.draw(true)}
 x0(){return this.w>700?this.w*.3:44}
 set(items,keep){const id=keep||this.cur();this.items=items;const n=items.indexOf(id);this.stop();this.to=null;this.pos=n>=0?n:0;this.draw(true);this.last=null;this.tell()}
 idx(n){const L=this.items.length;return L?((n%L)+L)%L:0}
 cur(){return this.items[this.idx(Math.round(this.pos))]}
 spin(n){this.to=this.lim(n);this.run()}
 seek(id){const n=this.items.indexOf(id);if(n<0)return false;let t=n;if(this.loop){const L=this.items.length;t=this.pos+wrap(n-this.pos,L);t=Math.round(t)}if(Math.abs(t-this.pos)>14)this.pos=t-Math.sign(t-this.pos)*14;this.spin(t);return true}
 stop(){cancelAnimationFrame(this.raf);this.raf=0}
 run(){this.stop();if(calm.matches){this.pos=this.to;this.draw();this.tell();return}const st=()=>{const d=this.to-this.pos;if(Math.abs(d)<.003){this.pos=this.to;this.to=null;this.raf=0;this.draw();this.tell();return}this.pos+=d*.16;this.draw();this.raf=requestAnimationFrame(st)};st()}
 tell(){const c=this.cur();if(c!==this.last){this.last=c;this.o.focus&&this.o.focus(c)}}
 draw(force){if(!this.h)return;const base=Math.round(this.pos),L=this.items.length,x0=this.x0();
  for(let i=0;i<13;i++){const n=base-6+(((i-(base-6))%13)+13)%13,r=this.rows[i],off=n-this.pos,ok=L&&(this.loop||(n>=0&&n<L));if(!ok){r.style.visibility='hidden';r.dataset.n='';r._id=null;continue}
   const id=this.items[this.idx(n)];if(force||r._id!==id||+r.dataset.n!==n){r._id=id;r.dataset.n=n;r.innerHTML=this.o.row(id)}
   const a=off*this.gap/this.R,ab=Math.abs(off),near=Math.max(0,1-ab),x=x0-this.R+Math.cos(a)*this.R,y=this.h/2+Math.sin(a)*this.R;
   r.style.visibility=Math.abs(y-this.h/2)>this.h/2+30?'hidden':'visible';r.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(a*57.3).toFixed(2)}deg) scale(${(.72+near*.28).toFixed(3)})`;r.style.opacity=Math.max(.08,(ab<1?1-ab*.45:.62-ab*.1)).toFixed(3);r.classList.toggle('on',ab<.5);r.setAttribute('aria-selected',ab<.5)}}
}

/* ---------- filtros que se fundem no contador ---------- */
function fuse(id,n,word,opts,sel){const on=opts.filter(o=>sel.includes(o[0])),off=opts.filter(o=>!sel.includes(o[0]));return `<div class="fuse" id="${id}" role="group" aria-label="Filtros"><div class="pill"><b class="num">${n}</b><span>${word}</span>${on.map(([v,l])=>`<button data-a="fuse" data-f="${id}" data-v="${v}" aria-pressed="true">${esc(l)}</button>`).join('')}</div>${off.map(([v,l])=>`<button class="chip" data-a="fuse" data-f="${id}" data-v="${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>`}
const FUSE={};
A.fuse=b=>{const f=b.dataset.f,v=b.dataset.v,old=new Map($$('#'+f+' [data-v]').map(x=>[x.dataset.v,x.getBoundingClientRect()]));FUSE[f](v);if(calm.matches)return;requestAnimationFrame(()=>{for(const x of $$('#'+f+' [data-v]')){const o=old.get(x.dataset.v),r=x.getBoundingClientRect();if(o&&(Math.abs(o.left-r.left)>1||Math.abs(o.top-r.top)>1))x.animate([{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'})}const p=$('#'+f+' .pill');p&&p.animate([{transform:'scaleY(.86) scaleX(1.03)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.6,.5,1)'})})};

/* ---------- peças comuns ---------- */
const chip=(id,x='')=>{const o=get(id);if(!o)return'';return `<button class="lk" data-a="open" data-id="${id}">${ic(iconOf(id))}<span>${esc(titleOf(o))}</span>${x}</button>`};
const row=(id,right='')=>{const o=get(id);return `<div class="row" role="button" tabindex="0" data-a="open" data-id="${id}"><span class="ri">${ic(iconOf(id))}</span><div><b>${esc(titleOf(o))}</b><small>${esc(metaOf(id))}</small></div>${right}</div>`};
const seg=(name,opts,v,act='seg')=>`<div class="seg" role="group">${opts.map(([k,l])=>`<button data-a="${act}" data-n="${name}" data-v="${k}" aria-pressed="${k===v}">${esc(l)}</button>`).join('')}</div>`;
const empty=(t,b='')=>`<div class="empty"><p>${t}</p>${b}</div>`;
/* uma marcação do calendário */
function taskCard(t,k,o={}){const d=isDone(t,k);return `<div class="tc ${d?'done':''}" role="button" tabindex="0" data-a="open" data-id="${t.id}" data-k="${k}">
 <button class="ck" data-a="done" data-id="${t.id}" data-k="${k}" aria-label="${d?'Reabrir':'Concluir'} ${esc(t.title)}" aria-pressed="${d}">${ic('check')}</button>
 <div class="tb"><b>${hotT(t)?'<i class="pr u"></i>':''}${esc(t.title)}</b><small>${[o.date&&k?cap(dLabel(k)):'',timeOf(t,k),t.rep?'repete':'',linked(t.id).filter(x=>storeOf(x)==='notes').slice(0,1).map(x=>titleOf(get(x)))[0]].filter(Boolean).map(esc).join(' · ')}</small></div>
</div>`}
A.done=b=>{const t=C.tasks.get(b.dataset.id),k=b.dataset.k||today(),on=!isDone(t,k),el=b.closest('.tc');if(on&&el)el.classList.add('done');setTimeout(()=>setDone(t,k,on),on&&!calm.matches?320:0)};
A.open=(b)=>openItem(b.dataset.id,b.dataset.k);
