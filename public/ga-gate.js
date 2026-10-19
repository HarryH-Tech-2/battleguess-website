// Google Analytics loader with a two-layer bot gate. Kept as an external
// file (rather than inline in index.html) so the site can ship a strict
// Content-Security-Policy without inline-script hashes.
(function () {
  // Bot gate, two layers.
  //
  // 1. Cheap fingerprint checks for automation that admits to it.
  // 2. Engagement gate: GA only loads once the visitor has interacted
  //    (pointer, key, touch, wheel, scroll). The datacenter bots that made
  //    up ~75% of Aug 2026 "sessions" (Singapore/China, Direct, 0-2 s, no
  //    interaction) pass the webdriver/UA test but fail this one. Until
  //    Oct 2026 a tab left visible for 4 s also counted, but headless
  //    browsers report themselves visible, and that path still let through
  //    about two thirds of Direct sessions (0% engaged). Humans who never
  //    touch the page are no longer counted; GA scored them as bounces.
  // Only the production domain reports to GA. Local dev and Vercel previews
  // log events to the console instead, so testing never pollutes the data.
  if (location.hostname !== 'battleguess.app') {
    window.gtag = function () { console.debug('[ga]', Array.prototype.slice.call(arguments)); };
    return;
  }

  var ua = navigator.userAgent || '';
  if (
    navigator.webdriver ||
    /HeadlessChrome|bot|crawl|spider|Lighthouse|PhantomJS|Slimer|Electron/i.test(ua) ||
    (!navigator.languages || navigator.languages.length === 0) ||
    (/Chrome\//.test(ua) && !/Edg|OPR|SamsungBrowser/.test(ua) && !window.chrome)
  ) {
    return;
  }

  var loaded = false;
  var events = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll'];

  var loadAnalytics = function () {
    if (loaded) return;
    loaded = true;
    events.forEach(function (e) { window.removeEventListener(e, loadAnalytics, true); });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-PLJMY10S3E';
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-PLJMY10S3E');
  };

  var arm = function () {
    events.forEach(function (e) { window.addEventListener(e, loadAnalytics, { capture: true, passive: true }); });
  };

  if (document.readyState === 'complete') {
    arm();
  } else {
    window.addEventListener('load', arm, { once: true });
  }
})();
