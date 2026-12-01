(() => {
  const id = 'G-B5KK5688J3';
  const preference = 'efs-analytics-consent';
  const disable = 'ga-disable-' + id;
  let loaded = false;
  function apply(value) {
    window[disable] = value !== 'yes';
    if (window[disable] || loaded) return;
    if (location.hostname !== 'www.elitefutbolscouting.com') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  window.efsAnalytics = {
    get() { try { return localStorage.getItem(preference); } catch { return null; } },
    set(value) {
      try { localStorage.setItem(preference, value); } catch {}
      apply(value);
    }
  };
  apply(window.efsAnalytics.get());
  window.addEventListener('storage', event => {
    if (event.key === preference || event.key === null) apply(window.efsAnalytics.get());
  });
})();
