// Erzeugt die drei Root-Compositions (16:9, 9:16, 4:5) und die SRT aus einer Quelle.
// Aufruf: node src/build.mjs
import { writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES, CUES, DURATION } from './script.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const FORMATS = {
  land: { dir: '16x9', W: 1920, H: 1080, s: 1, land: true, box: [120, 90, 1800, 990], captions: false },
  port: { dir: '9x16', W: 1080, H: 1920, s: 0.9, land: false, box: [70, 250, 1010, 1390], captions: true, capBottom: 405 },
  feed: { dir: '4x5', W: 1080, H: 1350, s: 0.8, land: false, box: [60, 70, 1020, 1140], captions: true, capBottom: 60 },
};

// ---------- Helfer ----------
const r = (n) => Math.round(n);
const sceneById = Object.fromEntries(SCENES.map((s) => [s.id, s]));
const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8" fill="none" stroke="#101010" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#101010" stroke-width="3" stroke-linecap="round"/></svg>';
const ICON_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.5 12.5L12 19l6.5-6.5" fill="none" stroke="#101010" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const words = (text, cls = 'w') => text.split(' ').map((w) => `<span class="${cls}">${w}</span>`).join(' ');
const bsp = (extra = '') => `<span class="bsp ${extra}">Beispielansicht</span>`;
const chip = (text, id, state = 'check', hidden = true) =>
  `<span class="chip" id="${id}"><span class="chip-ic ${state === 'x' ? 'is-x' : ''} ${hidden ? 'h' : ''}">${state === 'x' ? ICON_X : ICON_CHECK}</span><span>${text}</span></span>`;

function displayHeadline(id, l1, l2, { mark = true, hideL1 = true, hideL2 = true } = {}) {
  return `<div class="dh" id="${id}">
    <div class="dh-l1">${words(l1, `w${hideL1 ? ' h' : ''}`)}</div>
    ${l2 ? `<div class="dh-l2 ${hideL2 ? 'h' : ''}" id="${id}-l2">${mark ? `<span class="mk h" id="${id}-mk"></span>` : ''}<span class="t">${l2}</span></div>` : ''}
  </div>`;
}

function camStyle(F, extra = '') {
  const [x0, y0, x1, y1] = F.box;
  return `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;${extra}`;
}

function scene(F, id, inner, { cls = '', camCls = '', camStyleExtra = '' } = {}) {
  const sc = sceneById[id];
  const z = SCENES.indexOf(sc) + 1;
  return `<div class="scene clip ${sc.dark ? 'dark' : ''} ${cls}" id="${id}" data-start="${sc.start}" data-duration="${+(sc.end - sc.start).toFixed(2)}" data-track-index="${z}" style="z-index:${z}">
  <div class="cam ${camCls}" id="${id}-cam" style="${camStyle(F, camStyleExtra)}">${inner}</div>
</div>`;
}

// Pseudo-Zufall, deterministisch
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Komponenten ----------
function calendar(F, id, { full = false, keep = [] } = {}) {
  const s = F.s;
  const w = F.land ? 900 : F.cw;
  const h = r((F.land ? 620 : 560) * s);
  const pad = r(28 * s);
  const head = r(64 * s);
  const dayH = r(40 * s);
  const gap = r(12 * s);
  const gw = w - 2 * pad;
  const gh = h - pad * 2 - head - dayH;
  const sw = (gw - 4 * gap) / 5;
  const sh = (gh - 3 * gap) / 4;
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];
  let slots = '';
  const slotPos = {};
  for (let d = 0; d < 5; d++) {
    for (let row = 0; row < 4; row++) {
      const x = pad + d * (sw + gap);
      const y = pad + head + dayH + row * (sh + gap);
      const key = `${d}-${row}`;
      slotPos[key] = { x: x + sw / 2, y: y + sh / 2 };
      const isKeep = keep.includes(key);
      slots += `<div class="slot" style="left:${r(x)}px;top:${r(y)}px;width:${r(sw)}px;height:${r(sh)}px"></div>`;
      slots += `<div class="blk ${full ? '' : 'h'} ${isKeep ? 'keep' : 'go'}" style="left:${r(x)}px;top:${r(y)}px;width:${r(sw)}px;height:${r(sh)}px"><span>Screening</span></div>`;
      if (isKeep) slots += `<div class="gsp h" style="left:${r(x)}px;top:${r(y)}px;width:${r(sw)}px;height:${r(sh)}px"><span>Gespräch</span></div>`;
    }
  }
  const dayLabels = days
    .map((dname, d) => `<div class="day" style="left:${r(pad + d * (sw + gap))}px;top:${pad + head}px;width:${r(sw)}px">${dname}</div>`)
    .join('');
  const html = `<div class="card cal" id="${id}" style="width:${w}px;height:${h}px">
    <div class="card-head" style="left:${pad}px;right:${pad}px;top:${pad}px"><span class="ttl">Deine Woche</span>${bsp()}</div>
    ${dayLabels}${slots}
  </div>`;
  return { html, w, h, slotPos };
}

function chat(F, id, { visible = false, reply = false, big = false } = {}) {
  const s = F.s;
  const w = F.land ? (big ? 760 : 640) : F.cw;
  const h = r((F.land ? 620 : big ? 560 : 470) * s);
  const msgs = ['Mo', 'Mi', 'Fr']
    .map((d, i) => `<div class="msg ${visible ? '' : 'h'}" id="${id}-m${i}"><div class="bub">Wann kommt endlich jemand?</div><div class="ts">${d}</div></div>`)
    .join('');
  const rep = reply
    ? `<div class="msg me h" id="${id}-reply"><div class="bub lime">Montag fängt sie an.</div><div class="ts">HR</div></div>`
    : '';
  return {
    html: `<div class="card chat" id="${id}" style="width:${w}px;height:${h}px">
    <div class="chat-head"><span class="av">LP</span><span class="nm">Leitung Produktion</span>${bsp()}</div>
    <div class="chat-body">${msgs}${rep}</div>
  </div>`,
    w,
    h,
  };
}

// ---------- Szenen ----------
function S1a(F) {
  const s = F.s;
  const cw = F.land ? 760 : F.cw;
  const ch = r((F.land ? 800 : 820) * s);
  const rowH = r(96 * s);
  const rand = rng(7);
  const A = 'ABCDEFGHJKLMNOPRSTVWZ';
  let rows = '';
  const N = 70;
  for (let i = 0; i < N; i++) {
    const ini = A[Math.floor(rand() * A.length)] + A[Math.floor(rand() * A.length)];
    const hh = String(7 + Math.floor(rand() * 11)).padStart(2, '0');
    const mm = String(Math.floor(rand() * 60)).padStart(2, '0');
    rows += `<div class="irow" style="height:${rowH}px"><span class="av">${ini}</span><div class="rt"><b>Bewerbung</b><span>Fachkraft Produktion</span></div><span class="tm">${hh}:${mm}</span></div>`;
  }
  const viewH = ch - r(170 * s);
  F.fmt.s1scroll = N * rowH - viewH;
  return scene(
    F,
    's1a',
    `<div class="hl disp h" id="s1-hl" style="${F.land ? 'width:760px;text-align:left' : 'text-align:center'}">200 Bewerbungen.</div>
    <div class="card inbox" id="s1-inbox" style="width:${cw}px;height:${ch}px">
      <div class="inbox-head"><span class="ttl">Posteingang</span><span class="pill counter">Bewerbungen: <b id="s1-count" class="num">0</b></span></div>
      <div class="inbox-sub">${bsp()}</div>
      <div class="inbox-view" style="height:${viewH}px" data-layout-allow-overflow><div class="inbox-list" id="s1-list">${rows}</div></div>
    </div>`,
    { camCls: F.land ? 'row' : 'col' },
  );
}

function S1b(F) {
  return scene(F, 's1b', `<div class="disp cream" id="s1b-t">Keine passt.</div>`, { camCls: 'col' });
}

function S2a(F) {
  return scene(
    F,
    's2a',
    ['Lesen.', 'Aussortieren.', 'Absagen.'].map((w, i) => `<div class="disp word h" id="s2-w${i}">${w}</div>`).join(''),
    { camCls: 'stack' },
  );
}

function S2b(F) {
  const cal = calendar(F, 's2-cal');
  const ch = chat(F, 's2-chat');
  const gap = r((F.land ? 80 : 40) * F.s);
  F.fmt.s2shift = F.land ? { x: (ch.w + gap) / 2, y: 0 } : { x: 0, y: (ch.h + gap) / 2 };
  return scene(
    F,
    's2b',
    `<div class="flex ${F.land ? 'row' : 'col'}" style="gap:${gap}px">
      <div id="s2-calwrap">${cal.html}</div>
      <div id="s2-chatwrap" class="h">${ch.html}</div>
    </div>`,
    { camCls: 'col' },
  );
}

function S3(F) {
  const s = F.s;
  const sw = F.land ? 1500 : F.cw;
  const sh = r((F.land ? 330 : 470) * s);
  const lineY = r(sh * 0.5);
  const rand = rng(11);
  let dots = '';
  const D = r(22 * s);
  for (let i = 0; i < 46; i++) {
    const x = r(20 + rand() * (sw - 40 - D));
    dots += `<span class="dot fall" style="left:${x}px;top:${-D - 4}px;width:${D}px;height:${D}px" data-t="${(22.9 + rand() * 3.6).toFixed(2)}"></span>`;
  }
  F.fmt.s3fall = sh + D + 8;
  return scene(
    F,
    's3',
    `${displayHeadline('s3-dh', 'Mehr Bewerbungen sind nicht die Lösung.', 'Passendere schon.')}
    <div class="lstage" id="s3-stage" style="width:${sw}px;height:${sh}px" data-layout-allow-overflow>
      ${dots}
      <div class="hline h" id="s3-line" style="top:${lineY}px"></div>
      <div class="lbl h" id="s3-lbl" style="top:${lineY + r(14 * s)}px">Dein Posteingang</div>
    </div>`,
    { camCls: 'col tight' },
  );
}

function phone(F) {
  const s = F.s;
  const pw = r((F.land ? 420 : 380) * s);
  const ph = r((F.land ? 840 : 720) * s);
  const post = (i) => `<div class="post"><div class="post-h"><span class="av sm"></span><span class="bar" style="width:${40 + ((i * 17) % 30)}%"></span></div><div class="post-img" style="height:${r(170 * s)}px"></div><span class="bar" style="width:85%"></span><span class="bar" style="width:${50 + ((i * 13) % 30)}%"></span></div>`;
  const posts = [0, 1, 2].map(post).join('');
  const ad = `<div class="post ad" id="s4-ad">
      <div class="post-h"><span class="av sm lime"></span><span class="spons">Gesponsert</span></div>
      <div class="ad-title">Wir suchen: CNC-Fachkraft (m/w/d)</div>
      <div class="ad-body">Bewerbung in 60 Sekunden, ohne Lebenslauf.</div>
      <div class="ad-cta"><span class="pill lime btn" id="s4-apply">Jetzt bewerben<span class="ripple h" id="s4-ripple"></span></span></div>
    </div>`;
  const tail = [3, 4].map(post).join('');
  F.fmt.feedScroll = r(3 * (170 + 120) * s + 3 * 18 * s);
  const form = `<div class="form h" id="s4-form">
      <div class="form-t">Kurz-Check</div>
      <div class="form-s">Dauert rund 60 Sekunden</div>
      <div class="form-q">Deine Muss-Kriterien</div>
      ${chip('Ausbildung Metall', 's4-c0')}
      ${chip('Erfahrung', 's4-c1')}
      ${chip('Pendelbereich', 's4-c2')}
      <span class="pill ink btn send h" id="s4-send">Bewerbung absenden</span>
    </div>`;
  return `<div class="phone-wrap" id="s4-phonewrap"><div class="phone" id="s4-phone" style="width:${pw}px;height:${ph}px">
      <div class="screen" data-layout-allow-overflow><div class="feed" id="s4-feed">${posts}${ad}${tail}</div>${form}</div>
    </div>${bsp('under')}</div>`;
}

function token(id, states) {
  const ini = id.endsWith('1') ? 'TK' : 'SM';
  return `<div class="token h" id="${id}"><span class="av sm">${ini}</span><span class="tok-chips">${states
    .map((st, i) => `<span class="tok-ic ${st === 'x' ? 'is-x' : ''}" id="${id}-i${i}">${st === 'x' ? ICON_X : ICON_CHECK}</span>`)
    .join('')}</span></div>`;
}

function S4a(F) {
  const s = F.s;
  const lw = F.land ? 900 : F.cw;
  const lh = r((F.land ? 470 : 600) * s);
  const lineY = r(lh * 0.5);
  const tokH = r(84 * s);
  const tokTop = r(30 * s);
  F.fmt.tok = {
    pass: lh - tokTop - tokH - r(40 * s),
    contact: lineY - tokTop - tokH - 2,
    bounce: r(-60 * s),
  };
  const stage = `<div class="lstage tokstage" id="s4-stage" style="width:${lw}px;height:${lh}px">
      <div class="lbl strong h" id="s4-lbl1" style="top:${lineY - r(54 * s)}px;left:auto;right:0">Muss-Kriterien</div>
      <div class="hline h" id="s4-line" style="top:${lineY}px"></div>
      <div class="lbl h" id="s4-lbl2" style="bottom:0;left:auto;right:0">Dein Posteingang</div>
      <div class="tokpos" style="left:${r(lw * 0.06)}px;top:${tokTop}px">${token('s4-tok1', ['c', 'c', 'c'])}</div>
      <div class="tokpos" style="left:${r(lw * (F.land ? 0.5 : 0.48))}px;top:${tokTop}px">${token('s4-tok2', ['c', 'x', 'c'])}</div>
    </div>`;
  const ost = `<div class="hl kw" id="s4-ost" style="${F.land ? 'text-align:left' : 'text-align:center'}"><div class="h">60 Sekunden.</div><div class="h">Muss-Kriterien zuerst.</div></div>`;
  if (F.land) {
    return scene(
      F,
      's4a',
      `<div class="flex row" style="gap:${r(110 * s)}px;align-items:center">${phone(F)}
        <div class="flex col left" style="gap:${r(56 * s)}px;width:${lw}px">${ost}${stage}</div></div>`,
      { camCls: 'col' },
    );
  }
  return scene(
    F,
    's4a',
    `${ost}<div class="slotbox" style="width:${F.cw}px;height:${r(800 * s)}px">
      <div class="center">${phone(F)}</div><div class="center">${stage}</div></div>`,
    { camCls: 'col tight' },
  );
}

function S4b(F) {
  const s = F.s;
  const d = r(22 * s);
  const g = r(13 * s);
  const gridW = 20 * d + 19 * g;
  const gridH = 10 * d + 9 * g;
  const cardW = r((F.land ? 580 : 560) * s);
  const cardH = r((F.land ? 440 : 440) * s);
  let stW, stH, gx, gy, cx, cy;
  if (F.land) {
    stW = 1420;
    stH = cardH;
    gx = 0;
    gy = r((stH - gridH) / 2);
    cx = stW - cardW;
    cy = 0;
  } else {
    stW = F.cw;
    stH = gridH + r(70 * s) + cardH + 10;
    gx = r((stW - gridW) / 2);
    gy = 0;
    cx = r((stW - cardW) / 2);
    cy = gridH + r(70 * s);
  }
  const pad = r(30 * s);
  const hg = r(30 * s);
  const holesW = 5 * d + 4 * hg;
  const holeX0 = cardW - pad - holesW;
  const holeY0 = cardH - pad - (3 * d + 2 * hg);
  const keep = [7, 22, 31, 48, 56, 73, 89, 95, 112, 127, 138, 151, 166, 179, 193];
  let dots = '';
  for (let i = 0; i < 200; i++) {
    const col = i % 20;
    const row = Math.floor(i / 20);
    const x = gx + col * (d + g);
    const y = gy + row * (d + g);
    const k = keep.indexOf(i);
    let data = '';
    if (k >= 0) {
      const hx = cx + holeX0 + (k % 5) * (d + hg);
      const hy = cy + holeY0 + Math.floor(k / 5) * (d + hg);
      data = ` data-dx="${hx - x}" data-dy="${hy - y}"`;
    }
    dots += `<span class="dot g ${k >= 0 ? 'keep' : 'drop'} h" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px"${data}><span class="on h"></span></span>`;
  }
  let holes = '';
  for (let k = 0; k < 15; k++) {
    holes += `<span class="hole" style="left:${holeX0 + (k % 5) * (d + hg)}px;top:${holeY0 + Math.floor(k / 5) * (d + hg)}px;width:${d}px;height:${d}px"></span>`;
  }
  const card = `<div class="card dash h" id="s4-dash" style="left:${cx}px;top:${cy}px;width:${cardW}px;height:${cardH}px">
      <div class="card-head" style="left:${pad}px;right:${pad}px;top:${pad}px"><span class="ttl">Dashboard</span>${bsp()}</div>
      <div class="dash-lbl" style="left:${pad}px;top:${r(96 * s)}px">Passende<br>Bewerbungen</div>
      <div class="dash-num big num" id="s4-n" style="left:${pad}px;bottom:${pad - r(14 * s)}px">0</div>
      ${holes}
    </div>`;
  return scene(
    F,
    's4b',
    `<div class="hl kw" id="s4b-ost" style="text-align:center"><span class="h" id="s4b-o1">15 prüfen, die passen.</span> <span class="h dim" id="s4b-o2">Statt 200.</span></div>
    <div class="dstage" id="s4b-stage" style="width:${stW}px;height:${stH}px">${dots}${card}</div>`,
    { camCls: 'col' },
  );
}

function S5(F) {
  const s = F.s;
  const keep = ['1-1', '2-3', '4-0'];
  const cal = calendar(F, 's5-cal', { full: true, keep });
  const cardW = r((F.land ? 600 : 640) * s);
  const cardH = r((F.land ? 400 : 400) * s);
  const cx = (cal.w - cardW) / 2;
  const cy = (cal.h - cardH) / 2;
  const sp = cal.slotPos['1-1'];
  const origin = `${r(sp.x - cx)}px ${r(sp.y - cy)}px`;
  const card = `<div class="card dash detail h" id="s5-card" style="left:${r(cx)}px;top:${r(cy)}px;width:${cardW}px;height:${cardH}px;transform-origin:${origin}">
      <div class="det-head"><span class="av">JP</span><div class="rt"><b>Bewerbung</b><span>Fachkraft Produktion</span></div>${bsp()}</div>
      <div class="det-chips">${chip('Ausbildung Metall', 's5-c0', 'check', false)}${chip('Erfahrung', 's5-c1', 'check', false)}${chip('Pendelbereich', 's5-c2', 'check', false)}</div>
      <span class="pill lime status">Alle Muss-Kriterien erfüllt</span>
    </div>`;
  const num = `<div class="numblock ${F.land ? 'left' : ''}" id="s5-nb">
      <div class="big num h" id="s5-big"><span id="s5-n" class="num">0</span> Std.</div>
      <div class="kw h" id="s5-sub">weniger Screening pro Stelle</div>
    </div>`;
  const calHtml = `<div class="relwrap" id="s5-calwrap" style="width:${cal.w}px;height:${cal.h}px">${cal.html}${card}</div>`;
  return scene(F, 's5', F.land ? `<div class="flex row" style="gap:${r(110 * s)}px">${calHtml}${num}</div>` : `${num}${calHtml}`, {
    camCls: 'col',
  });
}

function S6a(F) {
  const s = F.s;
  return scene(
    F,
    's6a',
    `<div class="flex ${F.land ? 'row' : 'col'}" style="gap:${r((F.land ? 120 : 60) * s)}px;align-items:${F.land ? 'flex-end' : 'center'}">
      <div class="numblock ${F.land ? 'left' : ''}">
        <div class="big num h" id="s6-big"><span id="s6-n" class="num n2">0</span> von 26</div>
        <div class="kw h" id="s6-sub">Stellen in einem Monat besetzt</div>
      </div>
      <div class="side h" id="s6-side"><div class="mid num"><span id="s6-n2" class="num n3">0</span></div><div class="body">vorqualifizierte Bewerbungen</div></div>
    </div>`,
    { camCls: 'col' },
  );
}

function S6b(F) {
  const s = F.s;
  const w = F.land ? 1060 : F.cw;
  return scene(
    F,
    's6b',
    `<div class="card case h" id="s6-case" style="width:${w}px">
      <div class="case-head"><span class="ttl hl80">Maschinenbau</span><span class="pill">CNC-Stelle</span></div>
      <div class="case-row" id="s6-before"><span class="kw">6 Monate offen</span><span class="strike h" id="s6-strike"></span></div>
      <div class="case-after h" id="s6-after"><span class="hl80"><span class="mkwrap"><span class="mk h" id="s6-mk"></span><span class="t">In 27 Tagen</span></span> besetzt</span></div>
    </div>`,
    { camCls: 'col' },
  );
}

function S6c(F) {
  const ch = chat(F, 's6-chat', { visible: true, reply: true, big: true });
  return scene(F, 's6c', ch.html, { camCls: 'col' });
}

function S7a(F) {
  const s = F.s;
  const w = F.land ? 1400 : F.cw;
  const h = r((F.land ? 380 : 440) * s);
  const lineY = r(h * 0.46);
  const dot = r(30 * s);
  const x0 = r(10 * s);
  const x1 = w - r(10 * s);
  F.fmt.s7travel = x1 - x0;
  return scene(
    F,
    's7a',
    `<div class="tstage" id="s7-stage" style="width:${w}px;height:${h}px">
      <span class="pill h" id="s7-p1" style="left:0;bottom:${h - lineY + r(34 * s)}px">30 Min. Kick-off</span>
      <span class="pill h" id="s7-p2" style="right:0;bottom:${h - lineY + r(34 * s)}px"><span class="pfill" id="s7-p2f"></span><span class="t">Live in 5 bis 7 Werktagen</span></span>
      <div class="hline h" id="s7-line" style="top:${lineY}px"></div>
      <span class="end" style="left:${x0 - r(7 * s)}px;top:${lineY - r(6 * s)}px"></span>
      <span class="end" style="left:${x1 - r(7 * s)}px;top:${lineY - r(6 * s)}px"></span>
      <span class="ldot h" id="s7-dot" style="left:${x0 - dot / 2}px;top:${lineY + 1 - dot / 2}px;width:${dot}px;height:${dot}px"></span>
      <div class="chips-row" style="top:${lineY + r(64 * s)}px">
        <span class="pill h" id="s7-c0">Bewerbungsseite</span><span class="pill h" id="s7-c1">Anzeigen</span><span class="pill h" id="s7-c2">Kampagne</span>
      </div>
    </div>`,
    { camCls: 'col' },
  );
}

function S7b(F) {
  return scene(
    F,
    's7b',
    `${displayHeadline('s7-dh', '15 passende Bewerbungen in 30 Tagen.', 'Garantiert.', { hideL1: false })}
    <div class="flex ${F.land ? 'row' : 'col'} pills" style="gap:${r(20 * F.s)}px">
      <span class="pill lg h" id="s7-g0">Erste Rechnung erst nach deinem Ja</span>
      <span class="pill lg h" id="s7-g1">€ 800 nur bei Einstellung</span>
    </div>`,
    { camCls: 'col left-land' },
  );
}

function S8(F) {
  const s = F.s;
  const c = r(90 * s);
  const circles = [0, 1, 2, 3, 4].map((i) => `<span class="circ h" id="s8-c${i}" style="width:${c}px;height:${c}px"></span>`).join('');
  return scene(
    F,
    's8',
    `<div class="flex ${F.land ? 'row' : 'col'}" style="gap:${r((F.land ? 90 : 70) * s)}px">
      <div class="flex row" style="gap:${r(32 * s)}px">${circles}</div>
      <div class="hl kw h" id="s8-t" style="${F.land ? 'text-align:left;width:640px' : 'text-align:center'}">Höchstens 5 pro Branche und Region.</div>
    </div>`,
    { camCls: 'col' },
  );
}

function S9(F) {
  const s = F.s;
  const av = r(120 * s);
  return scene(
    F,
    's9',
    `<div class="wordmark h" id="s9-wm">ad.boutique</div>
    <div class="endmid">
      ${displayHeadline('s9-dh', 'Gib deinem HR-Team die Zeit zurück.', 'Bewerber-Prognose in 30 Minuten.', { mark: false })}
      <span class="pill lime btn cta h" id="s9-btn">Bewerber-Prognose für meine Stelle holen <span class="ic">${ICON_DOWN}</span></span>
    </div>
    <div class="host h" id="s9-host"><img src="assets/img/avatar.jpg" alt="Martin Haslinger" style="width:${av}px;height:${av}px"><div class="host-t">${F.land ? '<b>Mit Martin Haslinger,</b> Managing Partner' : '<b>Mit Martin Haslinger</b><br>Managing Partner'}</div></div>`,
    { camCls: 'endcard' },
  );
}

// ---------- Untertitel ----------
function captionsHtml(F) {
  if (!F.captions) return '';
  return CUES.filter((c) => c.burn !== false)
    .map(
      (c, i) => `<div class="cap clip" id="cap${i}" data-start="${c.in}" data-duration="${+(c.out - c.in).toFixed(2)}" data-track-index="40">
    <span class="cap-pill" style="bottom:${F.capBottom}px">${c.text.replace('\n', '<br>')}</span>
  </div>`,
    )
    .join('\n');
}

function srt() {
  const t = (x) => {
    const ms = Math.round(x * 1000);
    const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
    const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
    const sec = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
    const mm = String(ms % 1000).padStart(3, '0');
    return `${h}:${m}:${sec},${mm}`;
  };
  return CUES.map((c, i) => `${i + 1}\n${t(c.in)} --> ${t(c.out)}\n${c.text}\n`).join('\n');
}

// ---------- CSS ----------
function css(F) {
  const s = F.s;
  const px = (n) => `${r(n * s)}px`;
  return `
@font-face{font-family:"Satoshi";src:url("assets/fonts/Satoshi-Variable.woff2") format("woff2");font-weight:300 900;font-style:normal}
@font-face{font-family:"Gelasio";src:url("assets/fonts/Gelasio-latin.woff2") format("woff2");font-weight:400 700;font-style:normal}
@font-face{font-family:"Gelasio";src:url("assets/fonts/Gelasio-Italic-latin.woff2") format("woff2");font-weight:400 700;font-style:italic}
:root{--cream:#f4f3eb;--ink:#101010;--lime:#cdff00;--ink64:rgba(16,16,16,.64);--ink50:rgba(16,16,16,.5);--ink16:rgba(16,16,16,.16);--ink10:rgba(16,16,16,.1)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${F.W}px;height:${F.H}px;overflow:hidden;background:var(--cream)}
body{font-family:"Satoshi",Georgia,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;font-weight:400}
#root{position:relative;width:${F.W}px;height:${F.H}px;background:var(--cream);overflow:hidden}
.h{opacity:0}
.scene{position:absolute;left:0;top:0;width:${F.W}px;height:${F.H}px;background:var(--cream);overflow:hidden}
.scene.dark{background:var(--ink)}
.cam{position:absolute;display:flex;align-items:center;justify-content:center;transform-origin:50% 50%}
.cam.row,.flex.row{flex-direction:row}
.cam.col,.flex.col{flex-direction:column}
.cam.col{gap:${px(56)}}
.cam.col.tight{gap:${px(40)}}
.cam.row{gap:${px(100)}}
.cam.stack>*{position:absolute}
.flex{display:flex;align-items:center;justify-content:center}
.flex.left{align-items:flex-start}
.center{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.slotbox{position:relative}
.relwrap{position:relative}

/* Typografie */
.disp{font-weight:700;font-size:${px(110)};line-height:1.04;letter-spacing:-0.02em;white-space:nowrap}
.hl.disp{white-space:normal}
.hl,.kw{text-wrap:balance}
.cream{color:var(--cream)}
.kw{font-weight:700;font-size:${px(62)};line-height:1.12;letter-spacing:-0.01em}
.hl80{font-weight:700;font-size:${px(80)};line-height:1.08;letter-spacing:-0.015em}
.body{font-size:${px(34)};line-height:1.3}
.dim{color:var(--ink64)}
.dh{text-align:${F.land ? 'left' : 'center'};max-width:${F.land ? 1500 : F.cw}px}
.dh-l1{text-wrap:balance;font-weight:700;font-size:${px(110)};line-height:1.04;letter-spacing:-0.02em}
.dh-l1 .w{display:inline-block}
.dh-l2{position:relative;display:inline-block;margin-top:${px(14)};font-family:"Gelasio",Georgia,serif;font-style:italic;font-weight:500;font-size:${px(110 * 0.88)};line-height:1.1;white-space:nowrap}
.dh-l2 .t{position:relative}
${F.land ? '' : '.dh-l2{white-space:normal;text-wrap:balance}'}
.mk{position:absolute;left:-0.12em;right:-0.12em;top:48%;bottom:4%;background:var(--lime);transform-origin:0 50%}
.mkwrap{position:relative;display:inline-block}
.mkwrap .t{position:relative}
.big{font-family:"Gelasio",Georgia,serif;font-weight:500;font-size:${px(F.land ? 250 : 200)};line-height:1;letter-spacing:-0.01em;white-space:nowrap}
.mid{font-family:"Gelasio",Georgia,serif;font-weight:500;font-size:${px(120)};line-height:1;white-space:nowrap}
.num{font-variant-numeric:tabular-nums lining-nums}
.n2{display:inline-block;min-width:1.05em;text-align:right}
.n3{display:inline-block;min-width:1.6em;text-align:left}
.numblock{display:flex;flex-direction:column;align-items:center;gap:${px(18)};text-align:center}
.numblock.left{align-items:flex-start;text-align:left}
#s5-big{font-size:${px(F.land ? 190 : 200)}}
#s5-n{display:inline-block;min-width:1.05em;text-align:right}
.bsp{font-size:${px(22)};color:var(--ink64);font-weight:500;white-space:nowrap}
.bsp.under{display:block;text-align:center;margin-top:${px(16)}}
.lbl{position:absolute;left:0;font-size:${px(34)};color:var(--ink64);white-space:nowrap}
.lbl.strong{color:var(--ink);font-weight:700}

/* Formen */
.pill{display:inline-flex;align-items:center;gap:${px(10)};border:2px solid var(--ink);border-radius:999px;padding:${px(12)} ${px(26)};font-weight:500;font-size:${px(28)};line-height:1.1;white-space:nowrap;background:var(--cream);position:relative;overflow:hidden}
.pill.lg{font-size:${px(34)};padding:${px(16)} ${px(32)}}
.pill.lime{background:var(--lime)}
.pill.ink{background:var(--ink);color:var(--cream)}
.pill .t{position:relative}
.pfill{position:absolute;inset:0;background:var(--lime);opacity:0}
.card{position:relative;background:var(--cream);border:2px solid var(--ink);border-radius:${px(24)};overflow:hidden}
.card-head{position:absolute;display:flex;justify-content:space-between;align-items:baseline}
.ttl{font-weight:700;font-size:${px(34)}}
.ttl.hl80{font-size:${px(80)}}
.av{display:inline-flex;align-items:center;justify-content:center;flex:none;width:${px(58)};height:${px(58)};border-radius:50%;border:2px solid var(--ink);font-weight:700;font-size:${px(22)};background:var(--cream)}
.av.sm{width:${px(40)};height:${px(40)};font-size:${px(16)}}
.av.lime{background:var(--lime)}
.chip{display:flex;align-items:center;gap:${px(14)};border:2px solid var(--ink);border-radius:999px;padding:${px(10)} ${px(22)} ${px(10)} ${px(10)};font-weight:500;font-size:${px(28)};white-space:nowrap;background:var(--cream)}
.chip-ic,.tok-ic{display:inline-flex;align-items:center;justify-content:center;width:${px(40)};height:${px(40)};border-radius:50%;background:var(--lime);border:2px solid var(--ink);flex:none}
.chip-ic svg,.tok-ic svg{width:72%;height:72%}
.chip-ic.is-x,.tok-ic.is-x{background:var(--cream)}

/* Posteingang */
.inbox-head{display:flex;justify-content:space-between;align-items:center;padding:${px(30)} ${px(32)} ${px(6)}}
.inbox-sub{padding:0 ${px(32)} ${px(18)}}
.counter{font-size:${px(26)}}
.counter b{display:inline-block;min-width:2.1em;text-align:right;font-weight:700}
.inbox-view{position:relative;overflow:hidden;border-top:2px solid var(--ink)}
.irow{display:flex;align-items:center;gap:${px(20)};padding:0 ${px(32)};border-bottom:2px solid var(--ink10)}
.rt{display:flex;flex-direction:column;flex:1;min-width:0}
.rt b{font-size:${px(28)};font-weight:700}
.rt span{font-size:${px(24)};color:var(--ink64)}
.tm{font-size:${px(22)};color:var(--ink64)}

/* Kalender */
.cal .slot,.cal .blk,.cal .gsp{position:absolute;border-radius:${px(12)}}
.cal .slot{border:2px solid var(--ink10)}
.cal .blk{background:var(--ink16);display:flex;align-items:center;justify-content:center}
.cal .blk span,.cal .gsp span{font-size:${px(20)};font-weight:500;color:var(--ink64)}
.cal .gsp{background:var(--lime);border:2px solid var(--ink);display:flex;align-items:center;justify-content:center}
.cal .gsp span{color:var(--ink)}
.day{position:absolute;text-align:center;font-weight:700;font-size:${px(24)}}

/* Chat */
.chat-head{display:flex;align-items:center;gap:${px(16)};padding:${px(26)} ${px(30)};border-bottom:2px solid var(--ink)}
.chat-head .nm{font-weight:700;font-size:${px(30)};flex:1}
.chat-body{display:flex;flex-direction:column;gap:${px(22)};padding:${px(30)}}
.msg{display:flex;align-items:flex-end;gap:${px(12)}}
.msg.me{flex-direction:row-reverse}
.bub{border:2px solid var(--ink);border-radius:${px(24)};padding:${px(16)} ${px(24)};font-size:${px(32)};font-weight:500;background:var(--cream)}
.bub.lime{background:var(--lime)}
.ts{font-size:${px(22)};color:var(--ink64);padding-bottom:${px(8)}}

/* Linien und Punkte */
.lstage,.dstage,.tstage{position:relative}
.lstage{overflow:hidden}
.hline{position:absolute;left:0;right:0;height:2px;background:var(--ink);transform-origin:0 50%}
.dot{position:absolute;border-radius:50%;background:var(--ink64)}
.dot.keep{z-index:5}
.dot .on{position:absolute;inset:-1px;border-radius:50%;background:var(--lime);border:2px solid var(--ink)}
.hole{position:absolute;border-radius:50%;border:2px solid var(--ink16)}

/* Handy */
.phone-wrap{display:flex;flex-direction:column;align-items:center}
.phone{position:relative;border:2px solid var(--ink);border-radius:${px(56)};padding:${px(14)};background:var(--cream)}
.screen{position:relative;width:100%;height:100%;border-radius:${px(42)};border:2px solid var(--ink);overflow:hidden;background:var(--cream)}
.feed{display:flex;flex-direction:column;gap:${px(18)};padding:${px(22)} ${px(18)}}
.post{display:flex;flex-direction:column;gap:${px(12)};border:2px solid var(--ink10);border-radius:${px(20)};padding:${px(16)}}
.post-h{display:flex;align-items:center;gap:${px(12)}}
.bar{display:block;height:${px(14)};border-radius:99px;background:var(--ink10)}
.post-img{border-radius:${px(12)};background:var(--ink10)}
.post.ad{border:2px solid var(--ink);gap:${px(14)}}
.spons{font-size:${px(20)};color:var(--ink64);font-weight:500}
.ad-title{font-weight:700;font-size:${px(30)};line-height:1.15}
.ad-body{font-size:${px(22)};line-height:1.3}
.ad-cta{display:flex}
.btn{font-size:${px(24)}}
.ripple{position:absolute;left:50%;top:50%;width:${px(160)};height:${px(160)};margin:${px(-80)} 0 0 ${px(-80)};border-radius:50%;background:var(--ink)}
.form{position:absolute;inset:0;background:var(--cream);display:flex;flex-direction:column;gap:${px(16)};padding:${px(40)} ${px(22)};align-items:flex-start}
.form-t{font-weight:700;font-size:${px(38)}}
.form-s{font-size:${px(22)};color:var(--ink64);margin-bottom:${px(16)}}
.form-q{font-weight:700;font-size:${px(24)};margin-bottom:${px(4)}}
.form .chip{font-size:${px(24)}}
.form .send{margin-top:auto;align-self:stretch;justify-content:center}

/* Token */
.tokpos{position:absolute}
.token{display:flex;align-items:center;gap:${px(16)};border:2px solid var(--ink);border-radius:999px;padding:${px(10)} ${px(18)} ${px(10)} ${px(10)};background:var(--cream);height:${px(84)}}
.tok-chips{display:flex;gap:${px(8)}}

/* Dashboard */
.dash{position:absolute;z-index:2;box-shadow:8px 8px 0 0 var(--ink);overflow:visible}
.dash-lbl{position:absolute;font-weight:700;font-size:${px(28)};line-height:1.2}
.dash-num{position:absolute;font-size:${px(150)}}
.detail{display:flex;flex-direction:column;gap:${px(22)};padding:${px(28)}}
.det-head{display:flex;align-items:center;gap:${px(16)}}
.det-head .bsp{align-self:flex-start}
.det-chips{display:flex;flex-wrap:wrap;gap:${px(12)}}
.detail .chip{font-size:${px(24)}}
.status{align-self:flex-start;font-size:${px(26)}}

/* Beweis */
.side{display:flex;flex-direction:column;gap:${px(8)};${F.land ? `border-left:2px solid var(--ink);padding:0 0 ${px(22)} ${px(40)}` : 'align-items:center;text-align:center'}}
.case{display:flex;flex-direction:column;gap:${px(26)};padding:${px(44)} ${px(48)}}
.case-head{display:flex;align-items:center;gap:${px(24)};justify-content:space-between}
.case-row{position:relative;align-self:flex-start}
.strike{position:absolute;left:-0.08em;right:-0.08em;top:54%;height:${Math.max(3, r(5 * s))}px;background:var(--ink);transform-origin:0 50%}

/* Zeitleiste */
.tstage .pill{position:absolute}
.end{position:absolute;width:${px(14)};height:${px(14)};border-radius:50%;background:var(--ink)}
.ldot{position:absolute;border-radius:50%;background:var(--lime);border:2px solid var(--ink)}
.chips-row{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:${px(16)}}
.chips-row .pill{position:relative}
.cam.left-land{${F.land ? 'align-items:flex-start;padding-left:120px' : ''}}
.pills{${F.land ? 'justify-content:flex-start' : ''}}

/* Knappheit */
.circ{display:block;border-radius:50%;border:2px solid var(--ink)}

/* Endkarte */
.cam.endcard{flex-direction:column;align-items:${F.land ? 'flex-start' : 'center'};justify-content:space-between;padding:${F.land ? '0 0 10px 0' : px(10) + ' 0 ' + px(50) + ' 0'}}
.wordmark{font-weight:700;font-size:${px(44)};letter-spacing:-0.01em}
.endmid{display:flex;flex-direction:column;align-items:${F.land ? 'flex-start' : 'center'};gap:${px(56)}}
.cta{font-size:${px(40)};padding:${px(22)} ${px(40)};gap:${px(16)}}
.cta .ic{display:inline-flex;width:${px(40)};height:${px(40)}}
.cta .ic svg{width:100%;height:100%}
.host{display:flex;align-items:center;gap:${px(24)}}
.host img{border-radius:50%;object-fit:cover;border:2px solid var(--ink)}
.host-t{font-size:${px(34)};line-height:1.25}
.host-t b{font-weight:700}

/* Untertitel */
.cap{position:absolute;left:0;top:0;width:${F.W}px;height:${F.H}px;pointer-events:none;z-index:90}
.cap-pill{position:absolute;left:50%;transform:translateX(-50%);max-width:${F.W - 120}px;text-align:center;background:var(--ink);color:var(--cream);font-weight:500;font-size:${px(40)};line-height:1.25;padding:${px(12)} ${px(28)};border-radius:${px(28)};white-space:nowrap}
`;
}

// ---------- Zusammenbau ----------
function build(key) {
  const F = { ...FORMATS[key], key, fmt: {} };
  F.cw = F.box[2] - F.box[0];
  F.ch = F.box[3] - F.box[1];
  const scenes = [S1a, S1b, S2a, S2b, S3, S4a, S4b, S5, S6a, S6b, S6c, S7a, S7b, S8, S9].map((fn) => fn(F)).join('\n');
  Object.assign(F.fmt, { key, W: F.W, H: F.H, s: F.s, land: F.land });
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${F.W}, height=${F.H}">
<title>ad.boutique Explainer, Angle 1 Bewerbungsflut (${F.W}x${F.H})</title>
<!-- Generiert von src/build.mjs. Inhalte in src/script.mjs und src/build.mjs aendern, dann neu bauen. -->
<script src="assets/gsap.min.js"></script>
<script src="assets/CustomEase.min.js"></script>
<style>${css(F)}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DURATION}" data-width="${F.W}" data-height="${F.H}">
${scenes}
${captionsHtml(F)}
</div>
<script>window.FMT=${JSON.stringify(F.fmt)};</script>
<script src="assets/film.js"></script>
</body>
</html>
`;
  // Jedes Format ist ein eigenstaendiges Hyperframes-Projekt (eine Root-Composition pro Projekt).
  const dir = join(ROOT, 'formats', F.dir);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(ROOT, 'assets'), join(dir, 'assets'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  writeFileSync(join(dir, 'hyperframes.json'), JSON.stringify({ paths: { assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
  return 'formats/' + F.dir + '/index.html';
}

const built = Object.keys(FORMATS).map(build);
mkdirSync(join(ROOT, 'out'), { recursive: true });
writeFileSync(join(ROOT, 'out', 'adb-explainer.srt'), srt());
console.log('built', built.join(', '), '+ out/adb-explainer.srt');
