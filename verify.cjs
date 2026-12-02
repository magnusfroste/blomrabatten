/* verify.cjs – kontrollerar Blomrabatten mot EN HANDSKRIVEN facitlista.
   Skrivet för hand INNAN appens data lästes – appen får aldrig styra detta.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');

let fel = 0;
function ok(v, m) { if (!v) { fel++; console.log('FEL:', m); } }

/* ---------- facit ---------- */
const FACIT_OMKRETS = [14, 12, 20, 18, 6];      // nivå 1 mål i cm
const FACIT_YTA = [6, 12, 24, 30, 40];           // nivå 2 mål i rutor
const FACIT_BADA = [                              // nivå 3: [omkrets, yta]
  [14, 12], [20, 24], [22, 18], [26, 40], [10, 6]
];
const MINL = 1, MAXL = 12, MINB = 1, MAXB = 9;
const START = { L: 7, B: 4 };                    // räknat för hand: omkrets 22, yta 28

function parSomGerOmkrets(o) {                   // 2(L+B)=o
  const ut = [];
  for (let L = MINL; L <= MAXL; L++) for (let B = MINB; B <= MAXB; B++)
    if (2 * (L + B) === o) ut.push([L, B]);
  return ut;
}
function parSomGerYta(y) {                       // L*B=y
  const ut = [];
  for (let L = MINL; L <= MAXL; L++) for (let B = MINB; B <= MAXB; B++)
    if (L * B === y) ut.push([L, B]);
  return ut;
}
function parSomGerBada(o, y) {
  return parSomGerOmkrets(o).filter(p => p[0] * p[1] === y);
}
function uniktUppTillVaxling(pl) {
  const m = new Set(pl.map(p => p.slice().sort((a, b) => a - b).join('x')));
  return m.size === 1;
}

require('./public/data.js');
const D = globalThis.BL;
ok(D, 'data.js laddade inte BL');

/* ---------- nivåstrukturen mot facit ---------- */
ok(D.nivaer.length === 3, 'ska vara 3 nivåer');

const l1 = D.nivaer[0], l2 = D.nivaer[1], l3 = D.nivaer[2];
ok(l1.typ === 'omkrets' && l2.typ === 'yta' && l3.typ === 'bada', 'nivåernas typer');

/* nivå 1: varje omkretsmål går att nå inom 1–12 × 1–9 */
ok(JSON.stringify(l1.uppgifter.map(u => u.omkrets)) === JSON.stringify(FACIT_OMKRETS),
  'nivå 1 mål avviker från facit');
FACIT_OMKRETS.forEach(o => ok(parSomGerOmkrets(o).length > 0, 'omkrets ' + o + ' går inte att nå'));
/* startmåtten uppfyller aldrig ett mål */
ok(!(2 * (START.L + START.B) === 14 || FACIT_OMKRETS.includes(2 * (START.L + START.B))),
  'startomkretsen råkar vara ett nivå 1-mål');
l1.uppgifter.forEach(u => {
  ok(u.omkrets % 2 === 0, 'omkrets ' + u.omkrets + ' ska vara jämn (heltalssidor)');
  ok(u.yta === undefined, 'nivå 1 ska bara kräva omkrets');
});

/* nivå 2: varje ytmål går att nå, och aldrig startytan */
ok(JSON.stringify(l2.uppgifter.map(u => u.yta)) === JSON.stringify(FACIT_YTA),
  'nivå 2 mål avviker från facit');
FACIT_YTA.forEach(y => ok(parSomGerYta(y).length > 0, 'yta ' + y + ' går inte att nå'));
ok(!FACIT_YTA.includes(START.L * START.B), 'startytan råkar vara ett nivå 2-mål');
l2.uppgifter.forEach(u => ok(u.omkrets === undefined, 'nivå 2 ska bara kräva yta'));

/* nivå 3: exakt ett måttpar (unikt upp till längd/bredd-växling), nåbart,
   och startmåtten uppfyller aldrig båda villkoren samtidigt */
ok(l3.uppgifter.length === FACIT_BADA.length, 'nivå 3 antal rabatter');
FACIT_BADA.forEach(([o, y], i) => {
  const u = l3.uppgifter[i];
  ok(u.omkrets === o && u.yta === y, 'nivå 3 rabatt ' + (i + 1) + ' avviker från facit');
  const p = parSomGerBada(o, y);
  ok(p.length > 0, 'kombinationen ' + o + '/' + y + ' går inte att nå');
  ok(uniktUppTillVaxling(p), 'kombinationen ' + o + '/' + y + ' har fler än ett par: ' + JSON.stringify(p));
  const startar = (2 * (START.L + START.B) === o) && (START.L * START.B === y);
  ok(!startar, 'startmåtten uppfyller redan nivå 3 rabatt ' + (i + 1));
});

/* ---------- all text appen säger ska finnas som mp3 ---------- */
const ut = [];
const JS = fs.readFileSync(path.join(__dirname, 'generate.py'), 'utf8');
require('child_process');
lista = JSON.parse(require('child_process').execSync('node -e "' + `\
require('./public/data.js');const D=globalThis.BL;const ut=Object.values(D.FRASER);\
for(const nv of D.nivaer){ut.push(nv.intro);for(const u of nv.uppgifter){\
ut.push(D.fraga(u));ut.push(D.bra(u));ut.push(D.hint(u,false,false));\
if(u.omkrets&&u.yta){ut.push(D.hint(u,true,false));ut.push(D.hint(u,false,true));}}}\
console.log(JSON.stringify([...new Set(ut)]));` + '"', { cwd: __dirname }));
ok(lista.length >= 30, 'för få meningar: ' + lista.length);

const linesPath = path.join(__dirname, 'public', 'ljud', 'lines.js');
const rost = {};
if (fs.existsSync(linesPath)) {
  const src = fs.readFileSync(linesPath, 'utf8').replace(/^window\.__ROST = /, '').replace(/;\s*$/, '');
  Object.assign(rost, JSON.parse(src));
} else fel++;
lista.forEach(t => ok(Object.keys(rost).includes(t), 'mening saknar mp3-nyckel: ' + t.slice(0, 60)));
Object.entries(rost).forEach(([t, h]) =>
  ok(fs.existsSync(path.join(__dirname, 'public', 'ljud', h + '.mp3')), 'fil saknas för: ' + t.slice(0, 50)));

/* inget files talsyntes någonstans i appens kod */
const appSrc = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8') +
  fs.readFileSync(path.join(__dirname, 'public', 'data.js'), 'utf8') +
  fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8') +
  fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'rosten.js'), 'utf8');
ok(!/speechSynthesis/.test(appSrc), 'talsyntes hittad i appens kod');
ok(!/https?:\/\/(?!www\.skolappar\.org)/.test(fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8')),
  'index.html laddar något utom skolappar.org');

/* talorden för de tal som faktiskt används – handskriven tabell */
const TALFACIT = { 6: 'sex', 10: 'tio', 12: 'tolv', 14: 'fjorton', 16: 'sexton', 18: 'arton',
  20: 'tjugo', 22: 'tjugotvå', 24: 'tjugofyra', 26: 'tjugosex', 30: 'trettio', 40: 'fyrtio' };
Object.entries(TALFACIT).forEach(([n, v]) => ok(D.talord(Number(n)) === v,
  'talord(' + n + ') = ' + D.talord(Number(n)) + ', facit ' + v));

console.log(fel === 0 ? 'OK – 0 fel (' + lista.length + ' meningar)' : fel + ' FEL');
process.exit(fel === 0 ? 0 : 1);