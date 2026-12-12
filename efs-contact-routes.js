'use strict';
(function(){
  function sync(){
    const language=document.documentElement.lang === 'en' ? 'en' : 'es';
    document.querySelectorAll('a[data-href-en][data-href-es]').forEach((a)=>{
      a.href=language === 'en' ? a.dataset.hrefEn : a.dataset.hrefEs;
      const label=language === 'en' ? a.dataset.labelEn : a.dataset.labelEs;
      if(label)a.setAttribute('aria-label',label);
    });
  }
  sync();
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('click',(event)=>{
    const link=event.target.closest('a[data-efs-form]');
    if(link && typeof window.gtag === 'function'){
      window.gtag('event','efs_interest',{service:link.dataset.efsAction || link.dataset.efsForm});
    }
  });
})();
