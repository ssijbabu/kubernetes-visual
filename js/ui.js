/* Kubernetes Visual — js/ui.js
   Interface: navegação, passos, busca, progresso, CKA/CKAD, tema, idioma, terminal e inicialização.
   Script clássico (não módulo): as declarações de topo são compartilhadas entre os arquivos js/*.js,
   que precisam ser carregados nesta ordem: geometry → content → renderer → ui. */
/* ---------- UI ---------- */
/* "Na prova" com abas CKA / CKAD; a escolha fica salva em k8s-exam */

/** Recolhe/mostra o menu lateral em telas largas (≥ 1280 px); a escolha fica salva (k8s-side).
    Fechar: alça com seta na borda direita do menu (#sideH). Abrir: botão ☰ do topo (#menu). */
const WIDE=()=>matchMedia('(min-width:1280px)').matches;
function sideLabels(){const col=document.body.classList.contains('sidecol'),h=$('#sideH'),m=$('#menu'),o=$('#railOpen');if(o)o.setAttribute('aria-expanded',String(!col));if(h){h.setAttribute('aria-expanded',String(!col));h.setAttribute('aria-label',U_('sideHide'));h.title=U_('sideHide')+' ( [ )'}if(m&&WIDE()){m.setAttribute('aria-expanded',String(!col));m.setAttribute('aria-label',U_('sideShow'));m.title=U_('sideShow')+' ( [ )'}}
function toggleSide(){closeFly();const col=document.body.classList.toggle('sidecol');try{localStorage.setItem('k8s-side',col?'0':'1')}catch(e){}sideLabels();(col?$('#railOpen'):$('#sideH'))?.focus({preventScroll:true})}
const side=$('#side');
$('#sideH').addEventListener('click',toggleSide);
$('#rail').addEventListener('click',e=>{const b=e.target.closest('.rb');if(!b)return;if(b.id==='railOpen'){toggleSide();return}const mi=+b.dataset.m;$('#fly').toggleAttribute('data-instant',e.detail===0);FLY===mi?closeFly(true):openFly(mi)});
$('#fly').addEventListener('click',e=>{const b=e.target.closest('.les');if(b){closeFly();go(+b.dataset.i,0);return}const a=e.target.closest('[data-full]');if(a){const mi=+a.dataset.full;openMods.add(mi);toggleSide();buildSide()}});
$('#fly').addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();e.stopPropagation();const it=[...$('#fly').querySelectorAll('.les')],k=it.indexOf(document.activeElement);it[(k+(e.key==='ArrowDown'?1:-1)+it.length)%it.length].focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&FLY>=0){e.stopPropagation();closeFly(true)}},true);
document.addEventListener('pointerdown',e=>{if(FLY>=0&&!e.target.closest('#fly,#rail'))closeFly()});
addEventListener('resize',()=>{if(FLY>=0)closeFly()});
let DONE=new Set();try{DONE=new Set(JSON.parse(localStorage.getItem('k8s-done')||'[]'))}catch(e){}
const openMods=new Set();
const FOLD=c=>`<svg class="fold" viewBox="0 0 20 16"><path d="M1.5 3.2c0-.9.7-1.7 1.7-1.7h4.4l1.8 2h7.4c.9 0 1.7.7 1.7 1.7v8c0 .9-.8 1.7-1.7 1.7H3.2c-1 0-1.7-.8-1.7-1.7Z" fill="${c}" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const DOC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v4h4"/></svg>',DOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';
const buildSide=()=>{const li0=cur?cur[0]:-1,mods=TX().mods,cnt=mi=>{const ls=L.filter(l=>l.mod===mi);return[ls.filter(l=>DONE.has(l.id)).length,ls.length]};
 if(cur)openMods.add(L[cur[0]].mod);
 side.innerHTML=`<div class="th">${FOLD('var(--ink)')}${U_('course')}<span>${L.length} ${U_('lessons')}</span></div>`+mods.map((m,mi)=>{const[d,t]=cnt(mi);return`<details data-m="${mi}" ${openMods.has(mi)?'open':''}><summary><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>${FOLD(FOLDC[mi%7])}0${mi+1}. ${esc(m)}<span>${d}/${t}</span></summary><div class="lsl">${L.map((l,li)=>l.mod===mi?`<button class="les ${li===li0?'on':''} ${DONE.has(l.id)?'done':''}" type="button" data-i="${li}" ${li===li0?'aria-current="page"':''}>${DONE.has(l.id)?DOCK:DOC}<span>${esc(l.title)}</span></button>`:'').join('')}</div></details>`}).join('');
 side.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{const m=+d.dataset.m;d.open?openMods.add(m):openMods.delete(m)}));buildRail(mods,cnt,li0)};
/* ---------- Menu recolhido: coluna de ícones + submenu por módulo ---------- */
const FOLDC=['#7fb0ea','#8cc97a','#f0a868','#e58a7f','#ab95e2','#e3c25a','#6fc4b8'];
let FLY=-1;
function buildRail(mods,cnt,li0){
 const r=$('#rail');if(!r)return;const curMod=li0>=0?L[li0].mod:-1,R=2*Math.PI*15,pd=DONE.size/L.length;
 r.setAttribute('aria-label',U_('sideShow'));
 r.innerHTML=`<button type="button" class="rb top" id="railOpen" data-tip="${esc(U_('sideShow'))} ( [ )" aria-label="${esc(U_('sideShow'))}" aria-controls="side" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 7 5 5-5 5M13 7l5 5-5 5"/></svg></button><hr>`+
  mods.map((m,mi)=>{const[d,t]=cnt(mi),tip=`0${mi+1}. ${m} · ${d}/${t}`;return`<button type="button" class="rb${mi===curMod?' cur':''}${mi===FLY?' open':''}" data-m="${mi}" data-tip="${esc(tip)}" aria-label="${esc(tip)}" aria-haspopup="true" aria-expanded="${mi===FLY}">${FOLD(FOLDC[mi%7])}<small>0${mi+1}</small>${d===t?'<i class="ok" aria-hidden="true">✓</i>':d?`<i aria-hidden="true">${d}/${t}</i>`:''}</button>`}).join('')+
  `<hr><div class="ring" data-tip="${esc(U_('railProg').replace('{d}',DONE.size).replace('{t}',L.length))}" tabindex="0" role="img" aria-label="${esc(U_('railProg').replace('{d}',DONE.size).replace('{t}',L.length))}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="var(--green3)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(pd*R).toFixed(1)} ${R.toFixed(1)}" transform="rotate(-90 18 18)"/></svg><b>${DONE.size}/${L.length}</b></div>`;
 if(FLY>=0){$('#fly').setAttribute('data-instant','');openFly(FLY,false)}
 sideLabels();
}
function openFly(mi,focus=true){
 const f=$('#fly'),b=$(`#rail .rb[data-m="${mi}"]`);if(!f||!b)return;FLY=mi;
 const li0=cur?cur[0]:-1,ls=L.map((l,li)=>[l,li]).filter(([l])=>l.mod===mi),d=ls.filter(([l])=>DONE.has(l.id)).length;
 f.innerHTML=`<div class="fh">${FOLD(FOLDC[mi%7])}<b>0${mi+1}. ${esc(TX().mods[mi])}</b><span>${d}/${ls.length}</span></div><div class="fl" role="menu">`+
  ls.map(([l,li])=>`<button type="button" role="menuitem" class="les ${li===li0?'on':''} ${DONE.has(l.id)?'done':''}" data-i="${li}" ${li===li0?'aria-current="page"':''}>${DONE.has(l.id)?DOCK:DOC}<span>${esc(l.title)}</span></button>`).join('')+
  `</div><div class="ff"><span>${esc(U_('flyEsc'))}</span><button type="button" class="lk" data-full="${mi}">${esc(U_('flyAll'))}</button></div>`;
 f.hidden=false;
 document.querySelectorAll('#rail .rb[data-m]').forEach(x=>{const on=+x.dataset.m===mi;x.classList.toggle('open',on);x.setAttribute('aria-expanded',String(on))});
 const r=b.getBoundingClientRect(),h=f.offsetHeight;f.style.left=`${Math.round(r.right+12)}px`;f.style.top=`${Math.round(Math.max(72,Math.min(r.top-10,innerHeight-h-12)))}px`;
 f.style.setProperty('--ay',`${Math.round(r.top+r.height/2-parseFloat(f.style.top))}px`);
 if(focus)(f.querySelector('.les.on')||f.querySelector('.les')).focus({preventScroll:true});
}
function closeFly(back){const f=$('#fly');if(!f||f.hidden)return;f.hidden=true;const mi=FLY;FLY=-1;document.querySelectorAll('#rail .rb[data-m]').forEach(x=>{x.classList.remove('open');x.setAttribute('aria-expanded','false')});if(back)$(`#rail .rb[data-m="${mi}"]`)?.focus({preventScroll:true})}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const SV_SPARK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
const SV_GOOD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
const SV_WARN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
const MI={u:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .5 3.5 2.5 3.5 6"/>',r:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',c:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',e:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',s:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',p:'<path d="M12 2 21 7v10l-9 5-9-5V7Z"/><path d="M3 7l9 5 9-5M12 12v10"/>',t:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',v:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',o:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'};
const micon=l=>{l=l.toLowerCase();const k=l.includes('usu')?'u':l.includes('req')?'r':l.includes('cpu')?'c':l.includes('erro')||l.includes('fora')?'e':l.includes('node')||l.includes('servid')?'s':l.includes('pod')||l.includes('contain')||l.includes('endpoint')||l.includes('pront')||l.includes('desej')?'p':l.includes('vers')||l.includes('ip')?'v':l.includes('disp')?'t':'o';return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MI[k]}</svg>`};
function parse(){const m=/^#([a-z]+)-(\d+)$/.exec(location.hash);let li=0,si=0;if(m){const k=L.findIndex(l=>l.id===m[1]);if(k>=0){li=k;si=Math.min(Math.max(+m[2]-1,0),L[k].steps.length-1)}}return[li,si]}
let PEND=null; // posição pedida por go() antes do hashchange chegar (teclas rápidas)
const go=(li,si)=>{PEND=[li,si];location.hash=window._lastLesson=`${L[li].id}-${si+1}`};
let VIEW='learn';
function setView(){VIEW='learn'}
function openSim(id){setView('learn');window.K8S_load(['js/sim/engine.js','js/sim/nodefail.js','js/sim/ui.js'],()=>window.SIMUI&&SIMUI.open(id))}
function show(){PEND=null;const hv=location.hash.slice(1);if(hv.startsWith('sim/')){openSim(hv.slice(4));return}if(window.SIMUI&&SIMUI.active){SIMUI.close();cur=null}if(VIEW!=='learn')cur=null;setView('learn');$('#svw')._u=0;if(/^[a-z]+-\d+$/.test(hv))window._lastLesson=hv;const[li,si]=parse(),les=L[li],st=les.steps[si],fresh=!cur||cur[0]!==li;cur=[li,si];
 if(si===les.steps.length-1&&!DONE.has(les.id)){DONE.add(les.id);try{localStorage.setItem('k8s-done',JSON.stringify([...DONE]))}catch(e){}}buildSide();
 $('#prog').textContent=`${U_('lesson')} ${li+1} ${U_('of')} ${L.length}`;
 const inMod=L.filter(l=>l.mod===les.mod),pos=inMod.indexOf(les)+1;
 $('#crumb').innerHTML=`0${les.mod+1}. ${TX().mods[les.mod]} <span style="margin:0 6px">/</span> <b>${U_('lesson')} ${pos} ${U_('of')} ${inMod.length}</b>`;
 $('#title').textContent=les.title;$('#lede').textContent=les.lede;
 $('#chips').innerHTML=`<span class="chip a">◷ ${les.min} min</span><span class="chip b">▮ ${les.lvl}</span><span class="chip c">☰ ${les.steps.length} ${U_('steps')}</span>`+(les.sim?`<a class="chip sim" href="#sim/${les.sim}">▶ ${U_('simChip')}</a>`:'');
 $('#mets').innerHTML=les.ml.map((lb,i)=>{let v=st.m[i]||'—',t='';if(v[0]==='!'){t='bad';v=v.slice(1)}else if(v[0]==='+'){t='ok';v=v.slice(1)}return`<div class="met ${t}"><small>${micon(lb)}${esc(lb)}</small><b>${esc(v)}</b></div>`}).join('');
 $('#trkn').textContent=`${U_('step')} ${si+1} ${U_('of')} ${les.steps.length}`;
 const dots=$('#dots');dots.innerHTML=les.steps.map((s,i)=>`<div class="dot ${i===si?'on':i<si?'past':''}"><button type="button" data-s="${i}" aria-label="${U_('step')} ${i+1}: ${esc(s.n)}">${i+1}</button><em>${esc(s.n)}</em></div>`).join('');
 requestAnimationFrame(()=>dots.classList.toggle('tight',dots.clientWidth/les.steps.length<62));
 $('#step').innerHTML=`<div class="sh"><span>${U_('step').toUpperCase()} ${si+1} / ${les.steps.length}</span><span class="kind ${st.k}">${TX().kinds[st.k]}</span></div><h2>${esc(st.h)}</h2>${st.p.map(p=>`<p>${esc(p)}</p>`).join('')}`+
  (st.tbl?`<div class="tbl"><table><thead><tr>${st.tbl.h.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${st.tbl.r.map(r=>`<tr>${r.map((c,ci)=>ci?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>${st.tbl.note?`<p class="note">${esc(st.tbl.note)}</p>`:''}</div>`:'')+
  (st.key?`<div class="call">${SV_SPARK}<div><small>${U_('key')}</small>${esc(st.key)}</div></div>`:'')+
  (st.good?`<div class="call good">${SV_GOOD}<div><small>${U_('good')}</small>${esc(st.good)}</div></div>`:'')+
  (st.warn?`<div class="call warn">${SV_WARN}<div><small>${U_('warn')}</small>${esc(st.warn)}</div></div>`:'')+
  (st.chg?`<div class="chg"><small>${U_('changed')}</small><ul>${st.chg.map(([s,t])=>`<li><i class="${s==='+'?'p':s==='-'?'m':'t'}">${s==='~'?'↝':s}</i>${esc(t)}</li>`).join('')}</ul></div>`:'')+
  (st.cmd?`<div class="cmd"><code>${esc(st.cmd)}</code>${window.K8STERM&&K8STERM.has(les.id)?`<button type="button" id="runT" title="${esc(K8STERM.T().run)}">▶</button>`:''}<button type="button" id="copy">${U_('copy')}</button></div>`:'');
 requestAnimationFrame(fitDia);
 $('#cap').innerHTML=st.c?`<small><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V4M4 4h12l-2 4 2 4H4"/></svg>${U_('inDiagram')}</small>${esc(st.c)}`:'';
 const last=si===les.steps.length-1,end=last&&li===L.length-1,nl=end?U_('end'):last?`${U_('nextLesson')}: ${L[li+1].title}`:`${U_('next')}: ${les.steps[si+1].n}`;
 ['#prev','#prev2'].forEach(q=>$(q).disabled=li===0&&si===0);['#next','#next2'].forEach(q=>$(q).disabled=end);
 $('#nextL').textContent=nl;$('#nextL2').textContent=nl;
 document.title=`${les.title} · Kubernetes Visual`;applyUI();
 // folheando: passo pedido < 350 ms depois do anterior → desenha pronto, sem entrada nem câmera
 const tNow=performance.now(),quick=tNow-(window._lastPaint||-1e9)<350;window._lastPaint=tNow;
 paint(st.s(),fresh,quick);
 if(window.K8STERM){const o=LANG;LANG='en';let se;try{se=st.s()}finally{LANG=o}K8STERM.step({lesson:les.id,step:si,title:st.h,cmd:st.cmd,sc:se,lang:LANG,hostOf})}}
function step(d){const[li,si]=PEND||cur;let a=li,b=si+d;if(b>=L[a].steps.length){if(a<L.length-1){a++;b=0}else return}if(b<0){if(a>0){a--;b=L[a].steps.length-1}else return}go(a,b)}
const drawer=o=>{side.classList.toggle('open',o);$('#scrim').classList.toggle('open',o)};
const replay=()=>{const[li,si]=cur;paint(L[li].steps[si].s(),true)};
const togglePause=()=>{paused=!paused;paused?sv.pauseAnimations():sv.unpauseAnimations();$('#pauseI').setAttribute('d',paused?'M7 4l13 8-13 8z':'M9 5v14M15 5v14');applyUI()};
side.addEventListener('click',e=>{const b=e.target.closest('.les');if(b){go(+b.dataset.i,0);drawer(false)}});
$('#menu').addEventListener('click',()=>{if(WIDE()){toggleSide();return}drawer(!side.classList.contains('open'))});
$('#scrim').addEventListener('click',()=>drawer(false));
$('#dots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(cur[0],+b.dataset.s)});
['#prev','#prev2'].forEach(q=>$(q).addEventListener('click',()=>step(-1)));['#next','#next2'].forEach(q=>$(q).addEventListener('click',()=>step(1)));
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;if(VIEW!=='learn')return;if(window.SIMUI&&SIMUI.key(e))return;if(e.key==='['&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&matchMedia('(min-width:1280px)').matches){e.preventDefault();toggleSide();return}if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key==='Escape')drawer(false);else if(e.key==='r'||e.key==='R')replay();else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();togglePause()}});
$('#step').addEventListener('click',e=>{if(e.target.id==='runT'){K8STERM.run($('#step code').textContent);return}if(e.target.id!=='copy')return;const t=$('#step code').textContent;try{navigator.clipboard.writeText(t).then(()=>{e.target.textContent=U_('copied')},()=>{e.target.textContent=U_('copyFail')})}catch(err){e.target.textContent=U_('copyFail')}});
$('#replay').addEventListener('click',replay);$('#pause').addEventListener('click',togglePause);
$('#svw').addEventListener('pointerdown',()=>{$('#svw')._u=1});$('#full').addEventListener('click',()=>{const d=$('#dia');try{(document.fullscreenElement?document.exitFullscreen():d.requestFullscreen())?.catch?.(()=>{})}catch(err){}});
const ro=new ResizeObserver(()=>{if(lastScene)setVB(camFor(lastScene.sc));const d=$('#dots');if(cur&&d)d.classList.toggle('tight',d.clientWidth/L[cur[0]].steps.length<62)});ro.observe(sv);
function applyUI(){document.documentElement.lang='en';document.querySelectorAll('[data-t]').forEach(n=>{n.textContent=U_(n.dataset.t)});document.querySelectorAll('[data-ta]').forEach(n=>{n.setAttribute('aria-label',U_(n.dataset.ta));n.title=U_(n.dataset.ta)});document.querySelectorAll('[data-tp]').forEach(n=>{n.placeholder=U_(n.dataset.tp)});
 $('#pauseL').textContent=U_(paused?'resume':'pause');$('#pause').setAttribute('aria-label',U_(paused?'resume':'pause'));
 if(typeof motionUI==='function')motionUI()}
const q=$('#q'),sres=$('#sres');
function search(){const t=q.value.trim().toLowerCase();if(!t){sres.hidden=true;return}const out=[];
 L.forEach((l,li)=>{if(l.title.toLowerCase().includes(t))out.push([li,0,l.title,TX().mods[l.mod]]);l.steps.forEach((st,si)=>{if(out.length>=10)return;const hay=[st.h,st.n,...st.p,st.key||'',st.good||'',st.warn||''].join(' ').toLowerCase();if(hay.includes(t))out.push([li,si,st.h,l.title+' · '+U_('step')+' '+(si+1)])})});
 sres.innerHTML=out.length?out.slice(0,10).map(([li,si,a,b])=>`<button type="button" data-li="${li}" data-si="${si}">${esc(a)}<small>${esc(b)}</small></button>`).join(''):`<p>${U_('noResults')}</p>`;sres.hidden=false}
q.addEventListener('input',search);q.addEventListener('focus',search);
sres.addEventListener('mousedown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();go(+b.dataset.li,+b.dataset.si);q.value='';sres.hidden=true;q.blur()}});
q.addEventListener('blur',()=>setTimeout(()=>{sres.hidden=true},150));
q.addEventListener('keydown',e=>{if(e.key==='Escape'){q.value='';sres.hidden=true;q.blur()}if(e.key==='Enter'){const b=sres.querySelector('button');if(b){go(+b.dataset.li,+b.dataset.si);q.value='';sres.hidden=true;q.blur()}}e.stopPropagation()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();q.focus()}},true);
const MOON='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',SUN='M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z';
const isDark=()=>{const t=document.documentElement.dataset.k8s;if(t)return t==='dark';const m=getComputedStyle(document.body).backgroundColor.match(/\d+(\.\d+)?/g);if(!m)return false;const[r,g,b]=m.map(Number);return (r*.299+g*.587+b*.114)<128};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>syncTheme());new MutationObserver(()=>syncTheme()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
const syncTheme=()=>{$('#themeI').setAttribute('d',isDark()?SUN:MOON);$('#theme').dataset.ta=isDark()?'themeLight':'themeDark';applyUI()};
try{const t=localStorage.getItem('k8s-theme');if(t)document.documentElement.dataset.k8s=t}catch(e){}
$('#theme').addEventListener('click',()=>{const t=isDark()?'light':'dark';document.documentElement.dataset.k8s=t;try{localStorage.setItem('k8s-theme',t)}catch(e){}syncTheme()});
window.K8STERM&&K8STERM.init({hi:ids=>{ids.forEach(id=>{const g=live.get(id);if(!g)return;g.querySelectorAll(':scope>.thg').forEach(x=>x.remove());const c=document.createElementNS('http://www.w3.org/2000/svg','g');c.setAttribute('class','thg');c.setAttribute('aria-hidden','true');c.innerHTML=g.innerHTML;g.prepend(c);g.classList.add('thi');clearTimeout(g._thi);g._thi=setTimeout(()=>{c.remove();g.classList.remove('thi')},3300)})}});
window.__dbg={L:()=>L,S,tl};window.__audit=()=>{if(!lastScene)return[];const{sc,by}=lastScene,out=[],bl=sc.e.filter(e=>e.t==='block');
 const hex=e=>{const[x,y]=P(e.x,e.y),a=e.s*UX,b=e.s*UY,Y=y-(e.z||0),H=e.h;return[[x,Y-b-H],[x+a,Y-H],[x+a,Y],[x,Y+b],[x-a,Y],[x-a,Y-H]]};
 const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>p[1])!==(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))c=!c}return c};
 [...(sc.l||[]).map(x=>[x[0],x[1]]),...(sc.f||[]).map(x=>[x[0],x[1]])].forEach(([p0,q0])=>{if(!by[p0]||!by[q0])return;const[p,q,dr]=route(p0,q0,by,sc),m=dr.match(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/).slice(1).map(Number),L=Math.hypot(m[2]-m[0],m[3]-m[1]);
  const hits=[];const sl=sc.e.filter(e=>e.t==='slab');bl.forEach(e=>{if(e.id===p||e.id===q)return;if(by[p].t==='slab'&&hostOf(e,sl)===by[p])return;if(by[q].t==='slab'&&hostOf(e,sl)===by[q])return;const poly=hex(e);for(let t=.08;t<.93;t+=.06){if(inside([m[0]+(m[2]-m[0])*t,m[1]+(m[3]-m[1])*t],poly)){hits.push(e.id);break}}});
  if(L<38||hits.length)out.push(p+'→'+q+(L<38?' short:'+Math.round(L):'')+(hits.length?' through:'+hits.join(','):''))});return out};
addEventListener('hashchange',show);
show();syncTheme();

/* ---------- Diagrama cabe na altura da janela + texto do passo na tela cheia (28/11/2026) ---------- */
// Em janelas baixas (ex.: notebook 1280×700) o diagrama encolhe para a lição inteira (título, diagrama e
// legenda) caber sem rolar. Abaixo de 1001 px o layout já é empilhado e rola normalmente.
function fitDia(){const sv=$('#sv');if(!sv)return;if(document.fullscreenElement||VIEW!=='learn'||innerWidth<=1000){sv.style.maxHeight='';return}
 const st=$('.stage'),foot=$('.dfoot'),top=sv.getBoundingClientRect().top+scrollY,pad=parseFloat(getComputedStyle(st).paddingBottom)||16;
 const avail=Math.floor(innerHeight-top-foot.offsetHeight-pad-18);sv.style.maxHeight=Math.max(210,Math.min(avail,innerHeight*.7))+'px'}
let fitQ=0;const fitSoon=()=>{cancelAnimationFrame(fitQ);fitQ=requestAnimationFrame(fitDia)};
addEventListener('resize',fitSoon);if(window.ResizeObserver){const h=$('.head');if(h)new ResizeObserver(fitSoon).observe(h)}
// Tela cheia: o cartão do passo (texto, Voltar/Próximo) vai para um painel ao lado do diagrama e volta ao sair.
// O cartão é movido, não copiado: render, botões e teclado continuam funcionando sem código extra.
function fsLabel(){const d=$('#dia'),t=$('#fsTog');if(!t)return;const off=d.classList.contains('fsno');t.setAttribute('aria-expanded',String(!off));t.querySelector('span').textContent=U_(off?'fsShow':'fsHide');t.title=U_(off?'fsShow':'fsHide')+' (T)'}
// Também vão o "Na prova" e o terminal (quando a lição tem): cada um deixa um marcador no lugar e volta para ele.
const FSMOVE=['.step','#term'];
document.addEventListener('fullscreenchange',()=>{const d=$('#dia'),side=$('#fsside');if(!d||!side)return;
 if(document.fullscreenElement===d){FSMOVE.forEach(q=>{const el=$(q);if(!el||el.parentNode===side)return;const mk=document.createComment('fs:'+q);el.before(mk);el._fsmk=mk;side.appendChild(el)});fsLabel()}
 else{FSMOVE.forEach(q=>{const el=$(q);if(el&&el._fsmk){el._fsmk.replaceWith(el);el._fsmk=null}});d.classList.remove('fsno')}fitSoon()});
$('#fsTog').addEventListener('click',()=>{$('#dia').classList.toggle('fsno');fsLabel()});
document.addEventListener('keydown',e=>{if((e.key==='t'||e.key==='T')&&document.fullscreenElement===$('#dia')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();$('#fsTog').click()}});

// Dicas do trilho: depois que a primeira aparece (350 ms), as próximas aparecem na hora enquanto o mouse
// percorre o trilho; saindo dele por 300 ms, volta a esperar.
(()=>{const r=$('#rail');if(!r)return;let wt=0,ct=0;
 r.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest('[data-tip]'))return;clearTimeout(ct);if(!r.classList.contains('warm')){clearTimeout(wt);wt=setTimeout(()=>r.classList.add('warm'),350)}});
 r.addEventListener('pointerleave',()=>{clearTimeout(wt);clearTimeout(ct);ct=setTimeout(()=>r.classList.remove('warm'),300)})})();

// Botão "Animar": só aparece para quem tem movimento reduzido no sistema; a escolha fica salva no navegador.
function motionUI(){const b=$('#motionB');if(!b)return;b.hidden=!RMQ.matches;const on=MOTION_ON();b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=U_(on?'motionOff':'motionOn');b.title=U_('motionTip')}
$('#motionB').addEventListener('click',()=>{const on=!MOTION_ON();try{localStorage.setItem('k8s-motion',on?'on':'off')}catch(e){}document.documentElement.classList.toggle('motion-on',on);motionUI();replay()});
RMQ.addEventListener&&RMQ.addEventListener('change',()=>{motionUI();if(VIEW==='learn')replay()});
