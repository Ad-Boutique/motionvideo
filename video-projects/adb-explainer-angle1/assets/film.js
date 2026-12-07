// Gemeinsame Timeline fuer alle Formate. Layoutwerte kommen aus window.FMT (src/build.mjs).
// Zeiten absolut in Sekunden, Akzente auf dem Beat-Raster (0,5 s = 15 Frames bei 120 BPM).
(function () {
  var F = window.FMT;
  var s = F.s;
  gsap.registerPlugin(CustomEase);
  CustomEase.create('ci', '0.16,1,0.3,1'); // die eine CI-Kurve
  var tl = gsap.timeline({ paused: true });
  var Y = 24 * s;
  var IN = 0.4; // Einblenden
  var TR = 0.7; // Uebergaenge
  var ST = 0.08; // Staffelung

  function $(q) { return document.querySelectorAll(q); }
  function ft(t, sel, from, to) {
    var v = Object.assign({ immediateRender: false }, to);
    tl.fromTo(sel, from, v, t);
  }
  function inn(t, sel, o) {
    o = o || {};
    ft(t, sel, { opacity: 0, y: o.y != null ? o.y : Y, x: o.x || 0 }, { opacity: 1, y: 0, x: 0, duration: o.d || IN, ease: 'ci', stagger: o.st != null ? o.st : ST });
  }
  function pop(t, sel, o) {
    o = o || {};
    ft(t, sel, { opacity: 0, scale: o.from != null ? o.from : 0.5 }, { opacity: 1, scale: 1, duration: o.d || IN, ease: 'ci', stagger: o.st || 0 });
  }
  function show(t, sel) { ft(t, sel, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: 'none' }); }
  function hide(t, sel) { ft(t, sel, { opacity: 1 }, { opacity: 0, duration: 0.01, ease: 'none' }); }
  function count(t, sel, to, d, ease) {
    ft(t, sel, { textContent: 0 }, { textContent: to, duration: d, ease: ease || 'power2.out', snap: { textContent: 1 } });
  }
  function draw(t, sel, d) { ft(t, sel, { opacity: 1, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: d || TR, ease: 'ci' }); }

  // Kamera: leichter Push-in von 3 % ueber jede Szene
  $('.scene').forEach(function (sc) {
    var st = +sc.dataset.start, du = +sc.dataset.duration;
    ft(st, sc.querySelector('.cam'), { scale: 1 }, { scale: 1.03, duration: du, ease: 'none' });
  });

  // ---- Akt 1: Hook (0 bis 6) ----
  inn(0.3, '#s1-hl');
  count(0.5, '#s1-count', 200, 3.5, 'power2.in');
  ft(0.5, '#s1-list', { y: 0, filter: 'blur(0px)' }, { y: -F.s1scroll, filter: 'blur(5px)', duration: 3.5, ease: 'power3.in' });
  ft(4.0, '#s1-list', { filter: 'blur(5px)' }, { filter: 'blur(0px)', duration: 0.01, ease: 'none' }); // Einfrieren

  // ---- Akt 2: Problem (6 bis 18) ----
  ['#s2-w0', '#s2-w1', '#s2-w2'].forEach(function (id, i) {
    var t = 6 + i;
    show(t, id);
    ft(t, id, { scale: 1.06 }, { scale: 1, duration: IN, ease: 'ci' });
    if (i < 2) hide(t + 1, id);
  });
  ft(0, '#s2-calwrap', { x: F.s2shift.x, y: F.s2shift.y }, { x: F.s2shift.x, y: F.s2shift.y, duration: 0.01 });
  inn(9.0, '#s2-cal');
  ft(9.5, '#s2-cal .blk', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'ci', stagger: 0.14 });
  ft(13.0, '#s2-calwrap', { x: F.s2shift.x, y: F.s2shift.y }, { x: 0, y: 0, duration: TR, ease: 'ci' });
  ft(13.0, '#s2-chatwrap', { opacity: 0, x: F.land ? 60 * s : 0, y: F.land ? 0 : 60 * s }, { opacity: 1, x: 0, y: 0, duration: TR, ease: 'ci' });
  [13.5, 14.5, 15.5].forEach(function (t, i) { inn(t, '#s2-chat-m' + i, { y: 16 * s }); });

  // ---- Akt 3: Einsicht (18 bis 27) ----
  inn(18.0, '#s3-dh .dh-l1 .w');
  inn(19.0, '#s3-dh-l2');
  draw(19.5, '#s3-dh-mk');
  draw(22.5, '#s3-line');
  inn(23.0, '#s3-lbl', { y: 12 * s });
  $('#s3-stage .fall').forEach(function (el) {
    var t = +el.dataset.t;
    ft(t, el, { y: 0 }, { y: F.s3fall, duration: 1.7, ease: 'none' });
  });

  // ---- Akt 4: Mechanismus (27 bis 46) ----
  ft(27.3, '#s4-feed', { y: 0 }, { y: -F.feedScroll, duration: 2.2, ease: 'power2.inOut' });
  ft(30.5, '#s4-ripple', { opacity: 0.3, scale: 0 }, { opacity: 0, scale: 1.8, duration: 0.5, ease: 'power1.out' });
  ft(30.5, '#s4-apply', { scale: 1 }, { scale: 0.94, duration: 0.12, ease: 'power1.out', yoyo: true, repeat: 1 });
  ft(31.0, '#s4-form', { opacity: 1, xPercent: 100 }, { opacity: 1, xPercent: 0, duration: TR, ease: 'ci' });
  inn(31.5, '#s4-ost > div', { st: 0.16 });
  [32.0, 32.5, 33.0].forEach(function (t, i) { pop(t, '#s4-c' + i + ' .chip-ic'); });
  inn(33.5, '#s4-send', { y: 12 * s });
  if (F.land) {
    draw(34.0, '#s4-line');
    inn(34.2, '#s4-lbl1, #s4-lbl2', { y: 12 * s });
  } else {
    ft(34.0, '#s4-phonewrap', { opacity: 1 }, { opacity: 0, duration: IN, ease: 'ci' });
    draw(34.2, '#s4-line');
    inn(34.4, '#s4-lbl1, #s4-lbl2', { y: 12 * s });
  }
  // passende Bewerbung geht durch
  pop(34.5, '#s4-tok1', { from: 0.7 });
  ft(35.0, '#s4-tok1', { y: 0 }, { y: F.tok.pass, duration: 0.8, ease: 'power2.inOut' });
  // unpassende Bewerbung prallt ab
  pop(35.5, '#s4-tok2', { from: 0.7 });
  ft(36.0, '#s4-tok2-i1', { scale: 1 }, { scale: 1.35, duration: 0.2, ease: 'power1.out', yoyo: true, repeat: 1 });
  ft(36.5, '#s4-tok2', { y: 0 }, { y: F.tok.contact, duration: 0.45, ease: 'power2.in' });
  ft(36.95, '#s4-tok2', { y: F.tok.contact }, { y: F.tok.bounce, duration: 0.6, ease: 'ci' });
  ft(37.4, '#s4-tok2', { opacity: 1 }, { opacity: 0.5, duration: IN, ease: 'ci' });

  // Punktgrafik: 200 Punkte, 15 passen
  ft(38.6, '#s4b-stage .dot', { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: IN, ease: 'ci', stagger: { grid: [10, 20], from: 'center', amount: 1.0 } });
  ft(40.0, '#s4b-stage .dot.keep .on', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: IN, ease: 'ci', stagger: { amount: 0.5 } });
  inn(40.0, '#s4b-o1');
  ft(41.8, '#s4b-stage .dot.drop', { opacity: 1 }, { opacity: 0.12, duration: TR, ease: 'ci', stagger: { amount: 0.4 } });
  inn(41.8, '#s4b-o2');
  inn(42.0, '#s4-dash', { y: 16 * s });
  ft(42.5, '#s4b-stage .dot.keep', { x: 0, y: 0 }, {
    x: function (i, el) { return +el.dataset.dx; },
    y: function (i, el) { return +el.dataset.dy; },
    duration: TR, ease: 'ci', stagger: 0.08,
  });
  count(42.6, '#s4-n', 15, 1.6, 'none');

  // ---- Akt 5: Entlastung (46 bis 56) ----
  inn(46.2, '#s5-big');
  ft(46.5, '#s5-cal .blk.go', { opacity: 1, y: 0 }, { opacity: 0, y: -50 * s, duration: IN, ease: 'ci', stagger: 0.18 });
  count(46.5, '#s5-n', 21, 3.0, 'power1.out');
  inn(47.0, '#s5-sub');
  pop(50.5, '#s5-cal .gsp', { from: 0.7, st: 0.15 });
  ft(52.5, '#s5-card', { opacity: 0, scale: 0.18 }, { opacity: 1, scale: 1, duration: TR, ease: 'ci' });
  pop(53.2, '#s5-card .chip-ic', { st: 0.15 });

  // ---- Akt 6: Beweis (56 bis 68) ----
  inn(56.0, '#s6-big');
  count(56.3, '#s6-n', 26, 1.5, 'power2.out');
  inn(56.6, '#s6-sub');
  inn(57.0, '#s6-side');
  count(57.0, '#s6-n2', 901, 1.3, 'power2.out');
  inn(60.5, '#s6-case');
  draw(61.0, '#s6-strike', 0.5);
  ft(61.0, '#s6-before', { opacity: 1 }, { opacity: 0.5, duration: IN, ease: 'ci' });
  inn(61.5, '#s6-after');
  draw(62.0, '#s6-mk');
  inn(65.5, '#s6-chat-reply', { y: 20 * s });

  // ---- Akt 7: Angebot und Garantie (68 bis 80) ----
  draw(68.0, '#s7-line');
  inn(68.2, '#s7-p1, #s7-p2');
  pop(68.6, '#s7-dot');
  ft(69.0, '#s7-dot', { x: 0 }, { x: F.s7travel, duration: 2.5, ease: 'power2.inOut' });
  ft(71.5, '#s7-p2f', { opacity: 0 }, { opacity: 1, duration: IN, ease: 'ci' });
  inn(72.0, '#s7-c0, #s7-c1, #s7-c2');
  // Push-Uebergang (700 ms, CI-Kurve)
  ft(73.65, '#s7a-cam', { x: 0 }, { x: -F.W, duration: TR, ease: 'ci' });
  ft(73.65, '#s7b-cam', { x: F.W }, { x: 0, duration: TR, ease: 'ci' });
  inn(75.5, '#s7-dh-l2');
  draw(75.7, '#s7-dh-mk');
  inn(77.5, '#s7-g0, #s7-g1');

  // ---- Akt 8: Knappheit (80 bis 85) ----
  inn(80.5, '#s8-t');
  [0, 1, 2, 3, 4].forEach(function (i) { pop(81.0 + i * 0.5, '#s8-c' + i, { from: 0.6 }); });

  // ---- Akt 9: CTA (85 bis 90) ----
  inn(85.1, '#s9-wm');
  inn(85.2, '#s9-dh .dh-l1 .w');
  inn(85.7, '#s9-dh-l2');
  pop(86.0, '#s9-btn', { from: 0.9 });
  inn(86.2, '#s9-host');

  window.__timelines = window.__timelines || {};
  window.__timelines['main'] = tl;
  tl.seek(0);
})();
