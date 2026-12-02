/* app.js – Blomrabatten. Omkrets och area i matematik åk 4–6
   (Lgr22 MA.4-6.3.3: metoder för hur omkrets och area hos tvådimensionella
   geometriska figurer kan bestämmas och uppskattas). Allt ritas i kod,
   ingen bildfil, ingen talsyntes – bara förinspelade mp3-filer. */
(function () {
'use strict';
const D = window.BL;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], L: D.START.L, B: D.START.B,
  klar: false, ljud: false, presser: 0, hintad: false, samling: 0
};
S.ljud = true;

let duk, ctx, scen;

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- rabatten ritas i kod ---------- */
function layout() {
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
}

function ritaFlomma(cx, cy, r) {
  ctx.beginPath();
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.moveTo(cx, cy);
    ctx.arc(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2);
  }
  ctx.fillStyle = '#F2A0B5';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#E8B94A';
  ctx.fill();
}

function rita(w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#FBF7EF';
  ctx.fillRect(0, 0, w, h);
  const L = S.L, B = S.B;
  const margX = Math.max(46, w * 0.10), margY = Math.max(40, h * 0.16);
  const cell = Math.max(6, Math.min((w - 2 * margX) / D.MAXL, (h - 2 * margY) / D.MAXB));
  const bw = cell * L, bh = cell * B;
  const x0 = Math.round((w - bw) / 2), y0 = Math.round((h - bh) / 2) + 6;

  /* jord */
  ctx.fillStyle = '#EADCC4';
  ctx.fillRect(x0, y0, bw, bh);
  /* rutor + blommor (en per ruta = ytan) */
  const visaBlommor = cell >= 24;
  for (let i = 0; i < L; i += 1) {
    for (let j = 0; j < B; j += 1) {
      const cx = x0 + i * cell, cy = y0 + j * cell;
      if (visaBlommor && cell >= 34) {
        ritaFlomma(cx + cell / 2, cy + cell / 2, Math.min(cell, 30) * 0.4);
      } else if (visaBlommor) {
        ritaFlomma(cx + cell / 2, cy + cell / 2, cell * 0.42);
      }
      ctx.strokeStyle = '#C9BFA9';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx, cy, cell, cell);
    }
  }
  /* kanter */
  ctx.strokeStyle = '#2E7D4F';
  ctx.lineWidth = 4;
  ctx.strokeRect(x0, y0, bw, bh);

  /* måtten */
  ctx.fillStyle = '#2C2A26';
  ctx.font = '700 ' + Math.max(15, Math.min(24, cell * 0.7)) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(L + ' cm', x0 + bw / 2, y0 - 12);
  ctx.save();
  ctx.translate(x0 + bw + 40, y0 + bh / 2);
  ctx.textBaseline = 'middle';
  ctx.fillText(B + ' cm', 0, 0);
  ctx.restore();
}

/* ---------- uppgifter ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function omkrets() { return 2 * (S.L + S.B); }
function yta() { return S.L * S.B; }

function malOk(u) {
  if (niva().typ === 'omkrets') return omkrets() === u.omkrets;
  if (niva().typ === 'yta') return yta() === u.yta;
  return omkrets() === u.omkrets && yta() === u.yta;
}

function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function uppdateraLasare() {
  const u = uppgift(), n = niva();
  const oEl = $('#lasOmk'), yEl = $('#lasYta');
  oEl.textContent = 'Omkrets: ' + omkrets() + ' cm';
  yEl.textContent = 'Yta: ' + yta() + ' rutor';
  if (n.typ === 'bada') {
    oEl.classList.toggle('mal', omkrets() === u.omkrets);
    yEl.classList.toggle('mal', yta() === u.yta);
  } else if (n.typ === 'omkrets') {
    oEl.classList.toggle('mal', omkrets() === u.omkrets);
  } else {
    yEl.classList.toggle('mal', yta() === u.yta);
  }
  $('#lenVal').textContent = S.L;
  $('#breVal').textContent = S.B;
}

function startaBild(tyst) {
  const n = niva(), u = uppgift();
  S.L = D.START.L;
  S.B = D.START.B;
  S.klar = false;
  S.presser = 0;
  S.hintad = false;
  $('#fragText').textContent = D.fraga(u);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  visaPrickar();
  uppdateraLasare();
  layout();
  if (!tyst) tala(D.fraga(u));
}

function startaNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

/* ---------- steg ---------- */
function steg(falt, d) {
  if (S.klar) return;
  const forre = { L: S.L, B: S.B, ok: malOk(uppgift()) };
  if (falt === 'L') S.L = Math.min(D.MAXL, Math.max(D.MINL, S.L + d));
  else S.B = Math.min(D.MAXB, Math.max(D.MINB, S.B + d));
  if (S.L === forre.L && S.B === forre.B) return; /* klayouts mot gränsen */
  S.presser += 1;
  uppdateraLasare();
  layout();
  if (malOk(uppgift())) return maletNatt();
  if (!S.hintad && S.presser >= 10) {
    S.hintad = true;
    const u = uppgift();
    const txt = D.hint(u, !!u.omkrets && omkrets() === u.omkrets, !!u.yta && yta() === u.yta);
    $('#svarText').textContent = txt;
    $('#svarText').className = '';
    tala(txt);
    skicka('hint');
  }
}

function maletNatt() {
  if (S.klar) return;
  S.klar = true;
  S.stjarnor[S.niva] += 1;
  S.samling += 1;
  $('#stjarnText').textContent = S.stjarnor[S.niva];
  const txt = D.bra(uppgift());
  $('#svarText').textContent = txt;
  $('#svarText').className = 'ratt';
  tala(txt);
  skicka('round_done', Math.round((S.samling / (D.nivaer.length * D.FIGURER)) * 100));
  visaPrickar();
  setTimeout(function () {
    if ($('#spel').hidden) return;
    if (!S.klar) return;
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }, 1500);
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' +
    (D.nivaer.length * D.FIGURER) + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
  if (sista) skicka('round_done', 100);
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  scen = $('#scen');

  $('#spela').addEventListener('click', starta);
  $('#lenMinus').addEventListener('click', function () { steg('L', -1); });
  $('#lenPlus').addEventListener('click', function () { steg('L', 1); });
  $('#breMinus').addEventListener('click', function () { steg('B', -1); });
  $('#brePlus').addEventListener('click', function () { steg('B', 1); });

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const n2 = S.niva + 1;
    if (n2 >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      S.samling = 0;
      startaNiva(0);
    } else {
      startaNiva(n2);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      skicka('sound_off');
    }
  });

  /* tangentbord: pilar styr längd (vänster/höger) och bredd (upp/ner) */
  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden) return;
    const m = { ArrowLeft: ['L', -1], ArrowRight: ['L', 1], ArrowUp: ['B', 1], ArrowDown: ['B', -1] }[ev.key];
    if (m) { steg(m[0], m[1]); ev.preventDefault(); }
    if (ev.key === 'Enter' && !$('#ruta').hidden) { $('#rutaKnapp').click(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  window.__game = {
    S: S, starta: starta, startaNiva: startaNiva, steg: steg, niva: niva,
    uppgift: uppgift, omkrets: omkrets, yta: yta, malOk: malOk
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();