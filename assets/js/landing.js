/* Payments by SITE — Landings /pagos-empresariales y /cobranza-empresarial (prototipo v3.5; el slug sale de body[data-lp]).
   · Formulario de calificación en pasos (Plan Maestro §7) con lógica en el cliente.
   · dataLayer con eventos de §27, disparados SOLO cuando ocurre la acción. No se carga ningún script de GA/GTM/Meta.
   · FORM_ENDPOINT (site-config.js): FormSubmit hacia admon@enfa.digital. Activación por correo pendiente. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
const DL=window.dataLayer=window.dataLayer||[];
const LP=document.body.dataset.lp||'pagos-empresariales',FID=document.body.dataset.form||'lp_pagos_empresariales_calificacion';
const track=(event,data)=>{DL.push(Object.assign({event,landing:LP},data||{}))};

/* ---------- atribución: UTMs e identificadores de clic (primer contacto en la sesión) ---------- */
const KEYS=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid','fbclid','li_fat_id'];
const qs=new URLSearchParams(location.search);
let attr={};try{attr=JSON.parse(sessionStorage.getItem('pb_attr')||'null')||{}}catch(e){}
if(!attr.first_seen_at){attr={first_seen_at:new Date().toISOString(),landing_url:location.origin+location.pathname,referrer:document.referrer||null};KEYS.forEach(k=>{attr[k]=qs.get(k)||null})}
else KEYS.forEach(k=>{if(!attr[k]&&qs.get(k))attr[k]=qs.get(k)});
try{sessionStorage.setItem('pb_attr',JSON.stringify(attr))}catch(e){}
const utm=()=>({utm_source:attr.utm_source,utm_medium:attr.utm_medium,utm_campaign:attr.utm_campaign,utm_term:attr.utm_term,utm_content:attr.utm_content});

/* landing_view: una vez por carga */
track('landing_view',utm());

/* ---------- nav ---------- */
const nav=$('.nav');const onScroll=()=>nav.classList.toggle('scrolled',scrollY>12);onScroll();addEventListener('scroll',onScroll,{passive:true});
$$('[aria-disabled=true]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));

/* ---------- CTA y WhatsApp ---------- */
$$('a[data-cta]').forEach(a=>a.addEventListener('click',()=>track('cta_click',{cta_location:a.dataset.cta,cta_text:a.textContent.trim()})));
$$('a[data-wa]').forEach(a=>a.addEventListener('click',()=>track('whatsapp_click',{cta_location:a.dataset.wa})));

/* ---------- video: modal «en preparación» o video real ---------- */
const modal=$('#demo-modal')||document.createElement('div');let lastFocus=null;
const openM=()=>{lastFocus=document.activeElement;modal.hidden=false;document.body.classList.add('lock');$('.mx',modal).focus()};
const closeM=()=>{if(modal.hidden)return;modal.hidden=true;document.body.classList.remove('lock');if(lastFocus)lastFocus.focus()};
$$('[data-demo]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openM()}));
modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.mx')||e.target.closest('[data-close]')){closeM();if(e.target.closest('a[href="#solicitar"]'))track('cta_click',{cta_location:'modal',cta_text:'Solicitar demo personalizada'})}});
const cc=$('.vp-cc',modal),fs=$('.vp-fs',modal);
if(cc)cc.addEventListener('click',()=>{const on=cc.getAttribute('aria-pressed')!=='true';cc.setAttribute('aria-pressed',on);$('.vp-sub',modal).hidden=!on});
if(fs)fs.addEventListener('click',()=>{const vp=$('#vplayer');if(document.fullscreenElement)document.exitFullscreen();else if(vp.requestFullscreen)vp.requestFullscreen()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
const v=$('#lp-v');
if(v){const sent={};v.addEventListener('play',()=>{if(!sent.s){sent.s=1;track('video_start',{video_title:LP})}});
 v.addEventListener('timeupdate',()=>{if(v.duration&&!sent.h&&v.currentTime/v.duration>=.5){sent.h=1;track('video_50',{video_title:LP})}});
 v.addEventListener('ended',()=>{if(!sent.c){sent.c=1;track('video_complete',{video_title:LP})}})}

/* ---------- formulario de calificación ---------- */
const form=$('#lp-form');if(!form)return;
const steps=$$('.lf-step',form),N=steps.length,count=$('.lf-count b',form),bar=$('.lf-bar i',form),card=form.parentElement;
let cur=1,started=false;
const show=n=>{cur=n;steps.forEach(s=>s.hidden=+s.dataset.step!==n);count.textContent=n;bar.style.width=(n/N*100)+'%';
  const s=steps[n-1];const f=$('input:checked',s)||$('input,select',s);if(f&&started)f.focus({preventScroll:true})};
const val=name=>{const r=$(`input[name="${name}"]:checked`,form);return r?r.value:null};
const label=name=>{const r=$(`input[name="${name}"]:checked`,form);return r?r.nextElementSibling.textContent:null};
const start=()=>{if(!started){started=true;track('form_start',Object.assign({form_id:FID},utm()))}};
form.addEventListener('focusin',start);form.addEventListener('change',start);
const done=r=>{form.hidden=true;$$('.lf-done',card).forEach(d=>d.hidden=d.dataset.r!==r);const d=$(`.lf-done[data-r="${r}"]`,card);d.focus({preventScroll:true});
  if(card.getBoundingClientRect().top<0)card.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})};
const next=()=>{
  if(cur===1&&val('constitucion')==='persona_fisica'){done('no_elegible');return} /* persona física: no elegible, sin agenda ni captura de datos */
  if(cur<N)show(cur+1)};
steps.forEach(s=>{const nb=$('[data-next]',s);
  $$('input[type=radio]',s).forEach(r=>{r.addEventListener('change',()=>{if(nb)nb.disabled=false});
    /* con ratón o toque avanza solo; con teclado se usa «Continuar» */
    r.closest('label').addEventListener('click',e=>{if(e.detail>0&&e.target.tagName!=='INPUT')setTimeout(()=>{if(r.checked)next()},RM?0:220)})});
  if(nb)nb.addEventListener('click',next);
  const bb=$('[data-back]',s);if(bb)bb.addEventListener('click',()=>show(cur-1))});
$$('[data-reset]',card).forEach(b=>b.addEventListener('click',()=>{form.reset();$$('[data-next]',form).forEach(x=>x.disabled=true);$$('.lf-done',card).forEach(d=>d.hidden=true);form.hidden=false;show(1)}));

/* perfil sugerido A-E (interno, no visible). Reglas PROVISIONALES hasta tener la tabla oficial de planes (Plan Maestro §8). */
const perfil=()=>{const c=val('constitucion'),vol=val('volumen_mensual'),nec=val('necesidad_principal'),mom=val('momento_implementacion');
  if(c==='persona_fisica')return['E','persona_fisica'];
  if(c==='en_constitucion')return['D','en_constitucion'];
  if(nec==='api')return['C','integracion_api'];
  if(mom==='explorando')return['D','explorando'];
  if(vol==='1-50')return['A','volumen_bajo_plan_potencial_menor_999'];
  return['B','volumen_medio_alto_o_desconocido']};
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'l-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const err=(i,m)=>{const e=i.parentElement.querySelector('.lf-err');if(e)e.textContent=m||'';i.toggleAttribute('aria-invalid',!!m)};
const check=()=>{let ok=true,first=null;const g=n=>form.elements[n];
  [['nombre','Escribe tu nombre.'],['empresa','Escribe el nombre de tu empresa.'],['puesto','Escribe tu puesto.']].forEach(([n,m])=>{const i=g(n);const bad=i.value.trim().length<2;err(i,bad?m:'');if(bad){ok=false;first=first||i}});
  const c=g('correo');const cb=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim());err(c,cb?'Escribe un correo válido.':'');if(cb){ok=false;first=first||c}
  const w=g('whatsapp');const d=w.value.replace(/\D/g,'');const wb=!(d.length===10||(d.length===12&&d.startsWith('52'))||(d.length===13&&d.startsWith('521')));err(w,wb?'Escribe un número de 10 dígitos.':'');if(wb){ok=false;first=first||w}
  if(first)first.focus();return ok};
$$('input',steps[N-1]).forEach(i=>i.addEventListener('input',()=>err(i,'')));
form.addEventListener('submit',async e=>{e.preventDefault();if(cur!==N||!check())return;
  const [p,motivo]=perfil(),c=val('constitucion'),elig=c==='en_constitucion'?'seguimiento':'elegible',g=n=>form.elements[n].value.trim();
  const payload={schema:'pbs.lead.v1',lead_id:uid(),form_id:FID,landing:form.dataset.path,submitted_at:new Date().toISOString(),
    calificacion:{constitucion:c,volumen_mensual:val('volumen_mensual'),necesidad_principal:val('necesidad_principal'),momento_implementacion:val('momento_implementacion'),
      etiquetas:{constitucion:label('constitucion'),volumen_mensual:label('volumen_mensual'),necesidad_principal:label('necesidad_principal'),momento_implementacion:label('momento_implementacion')}},
    contacto:{nombre:g('nombre'),empresa:g('empresa'),correo:g('correo').toLowerCase(),whatsapp:g('whatsapp').replace(/\D/g,''),puesto:g('puesto'),industria:g('industria')||null},
    resultado:{elegibilidad:elig,perfil_sugerido:p,motivo_perfil:motivo,reglas:'provisionales-v1'},
    atribucion:attr,canal:'formulario_web'};
  window.__pbLastLead=payload; /* para pruebas */
  const ep=form.dataset.endpoint,btn=$('.lf-submit',form),se=$('.lf-sendErr',form);se.hidden=true;
  const cfg=window.PBS_CONFIG||{};
  const endpoint=ep||cfg.FORM_ENDPOINT||'';
  if(endpoint){btn.disabled=true;try{
    const body={_subject:'Solicitud de demo — Payments by SITE',_template:'table',_replyto:payload.contacto.correo,
      nombre:payload.contacto.nombre,empresa:payload.contacto.empresa,correo:payload.contacto.correo,
      whatsapp:payload.contacto.whatsapp,puesto:payload.contacto.puesto,industria:payload.contacto.industria||'',
      constitucion:payload.calificacion.etiquetas.constitucion,volumen_mensual:payload.calificacion.etiquetas.volumen_mensual,
      necesidad_principal:payload.calificacion.etiquetas.necesidad_principal,momento_implementacion:payload.calificacion.etiquetas.momento_implementacion,
      landing:payload.landing,perfil_sugerido:payload.resultado.perfil_sugerido,elegibilidad:payload.resultado.elegibilidad,lead_id:payload.lead_id};
    const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)});
    if(!r.ok)throw new Error(r.status)}catch(x){btn.disabled=false;se.hidden=false;return}btn.disabled=false}
  if(c==='persona_fisica'){track('generate_lead',{form_id:payload.form_id,lead_id:payload.lead_id,lead_eligibility:'no_elegible',lead_profile:p,delivery:endpoint?'endpoint':'contact_fallback'});done('no_elegible');return}
  track('generate_lead',{form_id:payload.form_id,lead_id:payload.lead_id,lead_eligibility:elig,lead_profile:p,delivery:endpoint?'endpoint':'contact_fallback'});
  if(!endpoint) done('contacto');
  else done(elig==='seguimiento'?'seguimiento':'exito')});

/* ---------- modo revisión (interno) ---------- */
const rb=$('.rev-btn');const setRev=on=>{document.body.classList.toggle('review',on);if(rb)rb.setAttribute('aria-pressed',on)};
if(rb)rb.addEventListener('click',()=>setRev(!document.body.classList.contains('review')));
if(/[?&]revision\b/.test(location.search))setRev(true);

/* ---------- aparición suave ---------- */
const blocks=$$('.rv');
if(RM||!('IntersectionObserver' in window))blocks.forEach(b=>b.classList.add('in'));
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});blocks.forEach(b=>io.observe(b))}
})();
