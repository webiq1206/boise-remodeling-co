/** Gate Google tags behind an explicit choice, even in production builds used in QA. */
export function googleTagBootstrap(options: {
  hostname: string;
  measurementId: string;
  adsId: string;
  phoneConversionLabel?: string;
  phoneNumber?: string;
}): string {
  const config = JSON.stringify(options).replace(/</g, '\\u003c');
  return `(function () {
  var config = ${config};
  var host = window.location.hostname.toLowerCase();
  if (host !== config.hostname && host !== 'www.' + config.hostname) return;
  if (window.__brcRefreshTag) { window.__brcRefreshTag(); return; }
  var state = function () { return window.__BRC_TRACKING_CONSENT__ || { analytics: false, advertising: false }; };
  var isSuppressed = function () {
    if (navigator.webdriver === true || window.__BRC_TRACKING_TEST_MODE__ === true) return true;
    try { return sessionStorage.getItem('p5_analytics_disabled') === '1'; } catch (e) { return false; }
  };
  var clearAttribution = function () {
    try {
      sessionStorage.removeItem('p5_entry_path');
      sessionStorage.removeItem('p5_attribution_first_v1');
      sessionStorage.removeItem('p5_attribution_latest_v1');
    } catch (e) {}
  };
  var configured = {};
  var initialized = false;
  var update = function () {
    var consent = state();
    var allowed = !isSuppressed();
    var analytics = allowed && consent.analytics === true;
    var advertising = allowed && consent.advertising === true;
    if (!analytics && !advertising) {
      clearAttribution();
      if (initialized && typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          analytics_storage: 'denied', ad_storage: 'denied',
          ad_user_data: 'denied', ad_personalization: 'denied'
        });
      }
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    if (!initialized) {
      window.gtag('js', new Date());
      window.gtag('consent', 'default', {
        analytics_storage: 'denied', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      initialized = true;
    }
    window.gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: advertising ? 'granted' : 'denied',
      ad_user_data: advertising ? 'granted' : 'denied',
      ad_personalization: advertising ? 'granted' : 'denied'
    });
    if (analytics && !configured.analytics) {
      window.gtag('config', config.measurementId);
      configured.analytics = true;
    }
    if (advertising && !configured.advertising) {
      window.gtag('config', config.adsId);
      if (config.phoneConversionLabel && config.phoneNumber) {
        window.gtag('config', config.adsId + '/' + config.phoneConversionLabel, { phone_conversion_number: config.phoneNumber });
      }
      configured.advertising = true;
    }
    if (analytics || advertising) {
      try {
        var path = window.location.pathname || '/';
        if (/@|\\d{7,}/.test(path)) path = '/';
        if (!sessionStorage.getItem('p5_entry_path')) sessionStorage.setItem('p5_entry_path', path);
      } catch (e) {}
    }
    if (advertising) rememberCampaign();
    else clearAttribution();
    if (!document.getElementById('p5-google-tag')) {
      var script = document.createElement('script');
      script.id = 'p5-google-tag';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(analytics ? config.measurementId : config.adsId);
      document.head.appendChild(script);
    }
  };
  // Retain first/latest campaign touches only after affirmative advertising consent.
  function rememberCampaign() {
    try {
      if (state().advertising !== true || isSuppressed()) { clearAttribution(); return; }
      var query = new URLSearchParams(window.location.search || '');
      var allowed = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
      var path = window.location.pathname || '/';
      if (/@|\\d{7,}/.test(path)) path = '/';
      var touch = { landing_page: path };
      var hasCampaign = false;
      for (var i = 0; i < allowed.length; i++) {
        var key = allowed[i];
        var value = query.get(key);
        if (value && value.length <= 300 && /^[A-Za-z0-9._~:-]+$/.test(value)) {
          touch[key] = value;
          hasCampaign = true;
        }
      }
      var ref = document.referrer ? new URL(document.referrer) : null;
      if (ref && /^https?:$/.test(ref.protocol) && ref.hostname.replace(/^www[.]/, '') !== config.hostname) touch.referrer = ref.origin;
      var firstKey = 'p5_attribution_first_v1';
      var latestKey = 'p5_attribution_latest_v1';
      if (!sessionStorage.getItem(firstKey)) sessionStorage.setItem(firstKey, JSON.stringify(touch));
      if (hasCampaign || !sessionStorage.getItem(latestKey)) sessionStorage.setItem(latestKey, JSON.stringify(touch));
    } catch (e) { /* No storage or invalid campaign data must never block a form. */ }
  }
  window.__brcRefreshTag = update;
  if (window.addEventListener) {
    window.addEventListener('brc:tracking-consent-change', update);
    window.addEventListener('p5:consent', update);
  }
  update();
})();`;
}
