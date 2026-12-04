/* Payments by SITE — Prototipo HTML v3.4 · tres heroes comparables (?hero=a|b|c); movimiento mínimo y opcional */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* RATE: solo para grabar el recorrido en cámara lenta. Por defecto 1. */
const RATE=window.__PB_RATE||1,T=ms=>ms/RATE;
document.documentElement.classList.add('js');

/* ---------- escalado de componentes de producto (.fit) ---------- */
const fits=$$('.fit');
const fitOne=f=>{const dw=+getComputedStyle(f).getPropertyValue('--dw');if(dw)f.style.setProperty('--s',(f.clientWidth/dw).toFixed(4))};
fits.forEach(fitOne);
if('ResizeObserver' in window){const ro=new ResizeObserver(es=>es.forEach(e=>fitOne(e.target)));fits.forEach(f=>ro.observe(f))}

/* ---------- nav ---------- */
const nav=$('.nav');
const onScroll=()=>nav.classList.toggle('scrolled',scrollY>12);onScroll();addEventListener('scroll',onScroll,{passive:true});
const dd=$('.has-dd'),ddb=$('.dd-btn');
ddb.addEventListener('click',e=>{e.stopPropagation();const o=dd.classList.toggle('open');ddb.setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{if(!dd.contains(e.target)){dd.classList.remove('open');ddb.setAttribute('aria-expanded','false')}});
$$('.dd a').forEach(a=>a.addEventListener('click',()=>{dd.classList.remove('open');ddb.setAttribute('aria-expanded','false');ddb.blur();a.blur()}));
/* menú móvil */
const mm=$('#mmenu'),burger=$('.burger');
const openMM=()=>{mm.hidden=false;document.body.classList.add('lock');burger.setAttribute('aria-expanded','true');$('.mm-x',mm).focus()};
const closeMM=()=>{mm.hidden=true;document.body.classList.remove('lock');burger.setAttribute('aria-expanded','false')};
burger.addEventListener('click',openMM);
mm.addEventListener('click',e=>{if(e.target===mm||e.target.closest('.mm-x')||e.target.closest('a[href^="#"]:not([aria-disabled])'))closeMM()});
/* enlaces pendientes: no navegan */
$$('[aria-disabled=true]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));

/* ---------- reproductor de demo (en página, carga diferida) ---------- */
const modal=$('#demo-modal'),vp=$('#vplayer');let lastFocus=null,loaded=false;
const loadVideo=()=>{if(loaded||!vp.dataset.src)return;loaded=true;
 const v=document.createElement('video');v.controls=true;v.preload='metadata';v.playsInline=true;v.src=vp.dataset.src;
 if(vp.dataset.vtt){const t=document.createElement('track');t.kind='subtitles';t.srclang='es';t.label='Español';t.src=vp.dataset.vtt;v.appendChild(t)}
 $('.vp-media',vp).appendChild(v);$('.vp-empty',vp).hidden=true;$('.vp-bar',vp).hidden=true};
const openM=()=>{lastFocus=document.activeElement;modal.hidden=false;document.body.classList.add('lock');loadVideo();$('.mx',modal).focus()};
const closeM=()=>{if(modal.hidden)return;const v=$('video',modal);if(v)v.pause();if(document.fullscreenElement)document.exitFullscreen();modal.hidden=true;document.body.classList.remove('lock');if(lastFocus)lastFocus.focus()};
$$('[data-demo]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openM()}));
modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.mx')||e.target.closest('[data-close]'))closeM()});
const cc=$('.vp-cc',vp);cc.addEventListener('click',()=>{const on=cc.getAttribute('aria-pressed')!=='true';cc.setAttribute('aria-pressed',on);$('.vp-sub',vp).hidden=!on});
$('.vp-fs',vp).addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen();else if(vp.requestFullscreen)vp.requestFullscreen()});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeM();closeMM();dd.classList.remove('open')}});

/* ---------- formulario: motivo ---------- */
const form=$('#form-demo'),subT=$('.sub-t',form);
if(form){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const cfg=window.PBS_CONFIG||{};
    const sch=form.dataset.scheduler||cfg.SCHEDULER_URL;
    if(sch){location.href=sch;return}
    const nombre=(form.elements.nombre||{}).value||'';
    const empresa=(form.elements.empresa||{}).value||'';
    const correo=(form.elements.correo||{}).value||'';
    const motivo=(form.querySelector('input[name=motivo]:checked')||{}).value||'demo';
    if(!nombre.trim()||!empresa.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())){
      const box=form.querySelector('[data-form-fallback]');
      if(box){box.hidden=false;box.textContent='Completa nombre, empresa y un correo válido, o escríbenos por WhatsApp o correo.';}
      return;
    }
    const endpoint=form.dataset.endpoint||cfg.FORM_ENDPOINT||'';
    const btn=form.querySelector('[type=submit]');
    const box=form.querySelector('[data-form-fallback]');
    if(!endpoint){if(box)box.hidden=false;return}
    if(btn)btn.disabled=true;
    try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({_subject:'Contacto web — Payments by SITE',_template:'table',_replyto:correo.trim(),
          nombre:nombre.trim(),empresa:empresa.trim(),correo:correo.trim(),motivo:motivo,origen:'web-principal'})});
      if(!r.ok)throw new Error(r.status);
      if(box){box.hidden=false;box.innerHTML='Recibimos tus datos. Te contactaremos en breve por correo. Si prefieres, también puedes escribirnos a <a href="mailto:'+(cfg.EMAIL||'admon@enfa.digital')+'">'+(cfg.EMAIL||'admon@enfa.digital')+'</a> o por WhatsApp.';}
    }catch(x){
      if(box){box.hidden=false;box.innerHTML='No pudimos enviar el formulario ahora. Escríbenos a <a href="mailto:'+(cfg.EMAIL||'admon@enfa.digital')+'">'+(cfg.EMAIL||'admon@enfa.digital')+'</a> o por WhatsApp.';}
    }
    if(btn)btn.disabled=false;
  });
}
const setMode=m=>{const r=$(`input[value="${m}"]`,form);if(r){r.checked=true;subT.textContent=m==='equipo'?'Hablar con nuestro equipo':'Agendar demo'}};
$$('input[name=motivo]',form).forEach(r=>r.addEventListener('change',()=>setMode(r.value)));
$$('[data-mode]').forEach(a=>a.addEventListener('click',()=>setMode(a.dataset.mode)));

/* ---------- banner de clientes: pausa ---------- */
const cl=$('.clients'),clp=$('.cl-pause');
if(cl&&clp)clp.addEventListener('click',()=>{const p=cl.classList.toggle('paused');clp.setAttribute('aria-pressed',p);clp.setAttribute('aria-label',p?'Reanudar desplazamiento de logotipos':'Pausar desplazamiento de logotipos');$('span',clp).textContent=p?'Reanudar':'Pausar'});

/* ---------- modo revisión (interno) ---------- */
const rb=$('.rev-btn');
const setRev=on=>{document.body.classList.toggle('review',on);if(rb)rb.setAttribute('aria-pressed',on)};
if(rb)rb.addEventListener('click',()=>setRev(!document.body.classList.contains('review')));
if(/[?&]revision\b/.test(location.search))setRev(true);

/* ---------- secciones: aparición suave al entrar (una sola vez) ---------- */
const blocks=$$('.blk,.rv');
if(RM||!('IntersectionObserver' in window))blocks.forEach(b=>b.classList.add('in'));
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});blocks.forEach(b=>io.observe(b))}
})();
