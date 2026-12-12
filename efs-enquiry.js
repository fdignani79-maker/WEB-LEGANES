(() => {
  'use strict';
  const forms = Object.freeze({
    rDl2VM:['family','es'], '6DdrQO':['family','en'],
    o9GjBb:['academy','es'], kbYORJ:['academy','en'],
    '6DNBpB':['fpe','es'], ArlWbW:['fpe','en']
  });
  const CLUB = ['CD Leganés','Real Murcia CF'];
  const DUR = {es:['1 semana','15 días','1 mes','2 meses','3 meses','Temporada completa'],en:['1 week','15 days','1 month','2 months','3 months','Full season']};
  const qs = new URLSearchParams(location.search);
  const id = qs.get('f');
  const get = name => document.getElementById(name);
  if (!Object.hasOwn(forms, id)) {
    get('form-intro').textContent = 'Elegí una consulta desde la sección de contacto. / Choose an enquiry from our contact page.';
    get('preferences').hidden = true;
    return;
  }
  const [service, lang] = forms[id];
  const copy = {
    es:{family:'Consultá fechas y disponibilidad',academy:'Consultas para academias y clubes',fpe:'Organizá una edición en tu ciudad',back:'Volver a Elite Fútbol Scouting',intro:'Enviá tu consulta a través del formulario.',fallback:'Abrir el formulario directamente en Tally',privacy:'Política de privacidad',cookies:'Preferencias de cookies',consent:'Usamos analítica y medición publicitaria opcionales. Podés usar el formulario aunque las rechaces.',yes:'Aceptar',no:'Rechazar'},
    en:{family:'Check dates and availability',academy:'Academy and club enquiries',fpe:'Host an edition in your city',back:'Back to Elite Fútbol Scouting',intro:'Use the form below to send your enquiry.',fallback:'Open the form directly in Tally',privacy:'Privacy policy',cookies:'Cookie preferences',consent:'Analytics and advertising measurement are optional. You can use the form even if you decline.',yes:'Accept',no:'Reject'}
  }[lang];
  const labels = {'page-title':copy[service],back:copy.back,'form-intro':copy.intro,'form-fallback':copy.fallback,privacy:copy.privacy,preferences:copy.cookies,'consent-copy':copy.consent,allow:copy.yes,deny:copy.no};
  Object.entries(labels).forEach(([key,value]) => {get(key).textContent=value;});
  document.documentElement.lang=lang;
  document.title=copy[service]+' | Elite Fútbol Scouting';
  get('back').href='/?lang='+lang+'#contacto';
  get('privacy').href='/?lang='+lang+'#privacy-info';

  // Keep the advertised club/duration only. Strip anything else before tags can read the URL.
  const allowed=new URLSearchParams({f:id});
  if (service==='family') {
    if (CLUB.includes(qs.get('club'))) allowed.set('club',qs.get('club'));
    if (DUR[lang].includes(qs.get('duracion'))) allowed.set('duracion',qs.get('duracion'));
  }
  try { history.replaceState(null,'',location.pathname+'?'+allowed); } catch {}
  const source=new URL('https://tally.so/embed/'+id);
  const fallback=new URL('https://tally.so/r/'+id);
  for (const [k,v] of allowed) if(k!=='f') {source.searchParams.set(k,v);fallback.searchParams.set(k,v);}
  for (const [k,v] of Object.entries({alignLeft:'1',hideTitle:'1',transparentBackground:'1',dynamicHeight:'1',formEventsForwarding:'1'})) source.searchParams.set(k,v);
  get('form-fallback').href=fallback.href; get('form-fallback').hidden=false;

  const prod=location.hostname==='www.elitefutbolscouting.com';
  const consentKey='efs-marketing-consent', pixel='1032014539564472';
  let metaLoaded=false,consentMemory=null;
  function getConsent(key) {try{return localStorage.getItem(key);}catch{return null;}}
  function getMetaConsent(){return consentMemory ?? getConsent(consentKey);}
  function activateMeta() {
    if (!prod || metaLoaded || getMetaConsent()!=='yes') return;
    if (!window.fbq) {
      const stub=window.fbq=function(){if(stub.callMethod)stub.callMethod.apply(stub,arguments);else stub.queue.push(arguments);};
      window._fbq=stub;stub.push=stub;stub.loaded=true;stub.version='2.0';stub.queue=[];
      const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(s);
    }
    metaLoaded=true;
    window.fbq('consent','grant');
    window.fbq('set','autoConfig',false,pixel);
    window.fbq('init',pixel);
    window.fbq('trackSingle',pixel,'PageView');
  }
  const analytics=document.createElement('script');analytics.src='/efs-analytics.js';analytics.async=false;document.head.appendChild(analytics);
  function setConsent(value){
    consentMemory=value;
    try{localStorage.setItem(consentKey,value);localStorage.setItem('efs-analytics-consent',value);}catch{}
    window.efsAnalytics?.set(value);
    get('consent').hidden=true;
    if(value==='yes'){if(metaLoaded)window.fbq?.('consent','grant');else activateMeta();}
    else if(metaLoaded)window.fbq?.('consent','revoke');
  }
  get('preferences').onclick=()=>{get('consent').hidden=false;get('allow').focus();};
  get('allow').onclick=()=>setConsent('yes');
  get('deny').onclick=()=>setConsent('no');
  get('consent').hidden=Boolean(getMetaConsent() || getConsent('efs-analytics-consent'));
  window.addEventListener('storage',e=>{if(e.key!==consentKey && e.key!==null)return;consentMemory=null;if(getMetaConsent()==='yes'){if(metaLoaded)window.fbq?.('consent','grant');else activateMeta();}else if(metaLoaded)window.fbq?.('consent','revoke');});
  activateMeta();

  const frame=document.createElement('iframe');
  frame.title=copy[service];frame.referrerPolicy='strict-origin-when-cross-origin';
  let processed=false;
  window.addEventListener('message',e=>{
    if(processed || e.origin!=='https://tally.so' || e.source!==frame.contentWindow) return;
    let message=e.data;
    if(typeof message==='string'){try{message=JSON.parse(message);}catch{return;}}
    if(!message || message.event!=='Tally.FormSubmitted') return;
    const eventForm=message.payload?.formId;
    if(eventForm && eventForm!==id) return;
    processed=true;
    if(!prod)return;
    const categories={efs_service:service,form_language:lang};
    // Do not forward the Tally answers, email, phone, submission ID or other user data.
    if(window.efsAnalytics?.get()==='yes' && typeof window.gtag==='function') window.gtag('event','generate_lead',categories);
    if(getMetaConsent()==='yes' && typeof window.fbq==='function') window.fbq('trackSingle',pixel,'Lead',{content_category:service,form_language:lang});
  });
  frame.src=source.href;frame.dataset.tallySrc=source.href;get('form-root').appendChild(frame);
  const embed=document.createElement('script');embed.async=true;embed.src='https://tally.so/widgets/embed.js';document.head.appendChild(embed);
})();