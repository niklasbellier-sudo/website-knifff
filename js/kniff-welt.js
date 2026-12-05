/* Umschalter der Startseite am Handy. Ohne Abhängigkeiten, am Ende von <body> einbinden. */
(() => {
  const home = document.querySelector('.k-home');
  if (!home) return;

  const setze = (welt) => {
    home.dataset.welt = welt;
    home.classList.toggle('k-dark', welt === 'idee');
    home.classList.toggle('k-light', welt === 'shop');
    home.querySelectorAll('.k-switch [data-zu]').forEach((knopf) => {
      knopf.setAttribute('aria-pressed', String(knopf.dataset.zu === welt));
    });
  };

  home.addEventListener('click', (ereignis) => {
    const knopf = ereignis.target.closest('[data-zu]');
    if (!knopf) return;
    const welt = knopf.dataset.zu;
    setze(welt);
    history.replaceState(null, '', welt === 'shop' ? '#shop' : location.pathname + location.search);
    if (knopf.closest('.k-wechsel')) {
      const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' });
    }
  });

  if (location.hash === '#shop') setze('shop');
})();

/* Startbild der Ideen-Welt am Handy: Logo-Animation des Kniff-k (SVG + CSS, Klasse
   .is-play). Sie laeuft einmal, sobald die Ladeanzeige weg und das Logo sichtbar ist,
   und noch einmal bei jedem Wechsel zurueck in die Ideen-Welt. Ohne .is-play und bei
   "Bewegung reduzieren" steht das fertige Logo da. */
(() => {
  const logo = document.querySelector('[data-k-print] .k-logoanim');
  if (!logo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const handy = matchMedia('(max-width: 820px)');
  const home = document.querySelector('.k-home');
  const html = document.documentElement;
  const spiele = () => {
    if (!handy.matches || (home && home.dataset.welt !== 'idee')) return;
    logo.classList.remove('is-play');
    void logo.getBoundingClientRect();
    logo.classList.add('is-play');
  };
  const bereit = () => new Promise((ok) => {            // erst nach der Ladeanzeige
    if (!html.classList.contains('k-booting')) return ok();
    new MutationObserver((_, mo) => { if (!html.classList.contains('k-booting')) { mo.disconnect(); ok(); } })
      .observe(html, { attributes: true, attributeFilter: ['class'] });
  });
  let gesehen = false;
  bereit().then(() => {
    new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting) && !gesehen) { gesehen = true; spiele(); }
    }).observe(logo);
  });
  if (home) {
    new MutationObserver(() => { if (home.dataset.welt === 'idee') spiele(); })
      .observe(home, { attributes: true, attributeFilter: ['data-welt'] });
  }
})();

/* Ladeanzeige der Startseite: Balken und Prozent folgen den Bildern, die gerade
   wirklich geladen werden, plus Schriften und dem Laden der Seite. Mindestens
   kurz sichtbar, nie länger als 4,2 s; ohne JavaScript nimmt sie der Failsafe weg. */
(() => {
  const html = document.documentElement, boot = document.querySelector('.k-boot');
  if (!boot || !html.classList.contains('k-booting')) return;
  const bar = boot.querySelector('.k-boot__bar'), pct = boot.querySelector('.k-boot__pct');
  const bilder = [...document.images].filter((i) => !i.complete && i.loading !== 'lazy' && !boot.contains(i));
  const gesamt = bilder.length + 2, start = performance.now();
  let fertig = 0;
  const zeige = () => {
    const p = Math.min(fertig / gesamt, 1);
    bar.style.width = (p * 100).toFixed(0) + '%';
    pct.textContent = (p * 100).toFixed(0).padStart(3, '0');
  };
  const weiter = () => { fertig++; zeige(); };
  bilder.forEach((i) => { i.addEventListener('load', weiter, { once: true }); i.addEventListener('error', weiter, { once: true }); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(weiter);
  if (document.readyState === 'complete') weiter(); else addEventListener('load', weiter, { once: true });
  const notaus = setTimeout(() => { while (fertig < gesamt) weiter(); }, 4200);
  const takt = setInterval(() => {
    if (fertig < gesamt || performance.now() - start < 700) return;
    clearInterval(takt); clearTimeout(notaus);
    setTimeout(() => { html.classList.remove('k-booting'); html.classList.add('k-booted'); setTimeout(() => boot.remove(), 900); }, 220);
  }, 120);
})();
