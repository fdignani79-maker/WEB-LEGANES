'use strict';
(function(){
  const ids=new Set(['rDl2VM','6DdrQO','o9GjBb','kbYORJ','6DNBpB','ArlWbW']);
  function wrap(href){
    try{
      const tally=new URL(href);
      const id=tally.pathname.split('/')[2];
      if(tally.origin!=='https://tally.so'||!ids.has(id))return href;
      const params=new URLSearchParams({f:id});
      for(const field of ['club','duracion']){
        const value=tally.searchParams.get(field);
        if(value)params.set(field,value);
      }
      return '/consulta-efs.html?'+params;
    }catch{return href;}
  }
  function sync(){
    const language=document.documentElement.lang === 'en' ? 'en' : 'es';
    document.querySelectorAll('a[data-efs-form],a[data-href-en][data-href-es]').forEach((a)=>{
      if(!a.dataset.efsOriginal) a.dataset.efsOriginal=a.getAttribute('href')||'';
      const href=(language === 'en' ? a.dataset.hrefEn : a.dataset.hrefEs)||a.dataset.efsOriginal;
      a.href=a.hasAttribute('data-efs-form') ? wrap(href) : href;
      const label=language === 'en' ? a.dataset.labelEn : a.dataset.labelEs;
      if(label)a.setAttribute('aria-label',label);
    });
  }
  sync();
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('click',(event)=>{
    const link=event.target.closest('a[data-efs-form]');
    if(link && window.efsAnalytics?.get()==='yes' && typeof window.gtag === 'function'){
      window.gtag('event','efs_interest',{service:link.dataset.efsAction || link.dataset.efsForm});
    }
  });
})();
