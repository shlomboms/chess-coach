
import { Chess } from './chess.js';

/* =============== pieces & badges =============== */
const PIECE_PATHS = {
  p: '<circle cx="22.5" cy="12" r="5.5"/><path d="M16 22c0-3 3-5 6.5-5s6.5 2 6.5 5c0 2-1.5 3.5-3 4.5 2.5 2 4 5.5 4.5 9.5h-16c.5-4 2-7.5 4.5-9.5-1.5-1-3-2.5-3-4.5z"/><rect x="11" y="36" width="23" height="4" rx="1.5"/>',
  r: '<path d="M11 9h5v4h4V9h5v4h4V9h5v7l-4 3v13l4 3v1H11v-1l4-3V19l-4-3z"/><rect x="9" y="36" width="27" height="4" rx="1.5"/>',
  n: '<path d="M14 36c0-6 2-9 6-12-3 0-6 1-8 3l-2-3c0-4 6-11 9-13l1-4 3 3c6 1 11 6 11 14 0 5-1 9-2 12z"/><circle cx="18.5" cy="15" r="1.4" fill="var(--eye)"/><rect x="11" y="36" width="24" height="4" rx="1.5"/>',
  b: '<circle cx="22.5" cy="7.5" r="2.5"/><path d="M22.5 10c5 3 8 8 8 13 0 4-2 6-4 7h-8c-2-1-4-3-4-7 0-5 3-10 8-13z"/><path d="M15 32h15l2 4H13z"/><rect x="11" y="36" width="23" height="4" rx="1.5"/>',
  q: '<circle cx="8" cy="11" r="2.5"/><circle cx="15.5" cy="8" r="2.5"/><circle cx="22.5" cy="7" r="2.5"/><circle cx="29.5" cy="8" r="2.5"/><circle cx="37" cy="11" r="2.5"/><path d="M8 13l5 17h19l5-17-6 9-3-12-5 11-5-11-3 12z"/><path d="M12 31h21l1 5H11z"/><rect x="10" y="36" width="25" height="4" rx="1.5"/>',
  k: '<path d="M21 4h3v4h4v3h-4v4h-3v-4h-4V8h4z"/><path d="M22.5 15c3 0 4 3 3.5 6 4-4 12-3 12 4 0 4-4 7-6 8H13c-2-1-6-4-6-8 0-7 8-8 12-4-.5-3 .5-6 3.5-6z"/><path d="M13 33h19l1 3H12z"/><rect x="10" y="36" width="25" height="4" rx="1.5"/>'
};
function pieceSVG(type, color, cls='pc'){
  const fill = color === 'w' ? '#fafafa' : '#262626', stroke = color === 'w' ? '#2b2b2b' : '#0d0d0d', eye = color === 'w' ? '#2b2b2b' : '#ddd';
  return `<svg class="${cls}" viewBox="0 0 45 45" style="--eye:${eye}"><g fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round">${PIECE_PATHS[type]}</g></svg>`;
}
const CLS = {
  brill:  {label:'Brilliant',  color:'var(--brill)', sym:'!!', nag:'$3'},
  great:  {label:'Great',      color:'var(--great)', sym:'!',  nag:'$1'},
  best:   {label:'Best',       color:'var(--best)',  sym:'★',  nag:''},
  exc:    {label:'Excellent',  color:'var(--exc)',   sym:'👍', nag:''},
  good:   {label:'Good',       color:'var(--good)',  sym:'✓',  nag:''},
  book:   {label:'Book',       color:'var(--book)',  sym:'B',  nag:''},
  forced: {label:'Forced',     color:'var(--forced)',sym:'→',  nag:''},
  inacc:  {label:'Inaccuracy', color:'var(--inacc)', sym:'?!', nag:'$6'},
  mist:   {label:'Mistake',    color:'var(--mist)',  sym:'?',  nag:'$2'},
  miss:   {label:'Miss',       color:'var(--miss)',  sym:'✕',  nag:'$2'},
  blun:   {label:'Blunder',    color:'var(--blun)',  sym:'??', nag:'$4'},
};
const CLS_ORDER = ['brill','great','best','exc','good','book','forced','inacc','mist','miss','blun'];
const BAD = new Set(['inacc','mist','miss','blun']);
function badgeSVG(k){
  const c = CLS[k]; let sym = c.sym; if (k === 'exc') sym = '!';
  const fs = sym.length > 1 ? 9 : 12;
  return `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.5" fill="${c.color}" stroke="rgba(0,0,0,.35)"/><text x="10" y="10" dy=".36em" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#fff" font-family="Arial,sans-serif">${sym}</text></svg>`;
}

/* =============== maths =============== */
const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
const MATE_CP = 10000;
const VAL = { p:1, n:3, b:3, r:5, q:9, k:0 };
const PNAME = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen', k:'king' };
function toCp(s){ if (s.mate != null) return s.mate > 0 ? MATE_CP - s.mate*10 : s.mate < 0 ? -MATE_CP - s.mate*10 : 0; return s.cp; }
function wpOf(ev){ if (!ev) return 50; if (ev.mate === 0 && ev.winner) return ev.winner === 'w' ? 100 : 0; return winPct(ev.wcp); }
function fmtScore(s){
  if (!s) return '…';
  if (s.mate != null){ if (s.mate === 0) return s.winner ? (s.winner === 'w' ? '1-0' : '0-1') : '½'; return (s.mate > 0 ? '+' : '-') + 'M' + Math.abs(s.mate); }
  const v = s.cp/100; return (v > 0 ? '+' : '') + v.toFixed(2);
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const epd = f => f.split(' ').slice(0,4).join(' ');
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
function material(fen){ const b = fen.split(' ')[0]; let w = 0, k = 0; for (const ch of b){ const l = ch.toLowerCase(); if (VAL[l] != null){ if (ch === l) k += VAL[l]; else w += VAL[l]; } } return { w, b: k }; }
function pieceCount(fen){ const b = fen.split(' ')[0]; let n = 0; for (const ch of b) if ('nbrqNBRQ'.includes(ch)) n++; return n; }
const uciOf = m => m.from + m.to + (m.promotion || '');
function flipTurn(fen){ const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; return p.join(' '); }

/* =============== engine =============== */
class Engine {
  constructor(path){
    this.listeners = new Set(); this.mpv = 1; this.busy = false;
    this.w = new Worker(path);
    this.w.onmessage = e => { const line = String(e.data); for (const f of [...this.listeners]) f(line); };
    this.errored = new Promise((_, rej) => { this.w.onerror = ev => { ev.preventDefault?.(); rej(new Error('Engine failed to load')); }; });
  }
  send(c){ this.w.postMessage(c); }
  waitFor(pred, ms){
    return new Promise((res, rej) => {
      let t; const f = l => { if (pred(l)) { done(); res(l); } };
      const done = () => { clearTimeout(t); this.listeners.delete(f); };
      if (ms) t = setTimeout(() => { done(); rej(new Error('Engine timeout')); }, ms);
      this.listeners.add(f);
    });
  }
  async init(hash = 16){
    const p = this.waitFor(l => l === 'uciok', 25000); this.send('uci');
    await Promise.race([p, this.errored]);
    this.send(`setoption name Hash value ${hash}`);
    await this.ready();
  }
  async ready(){ const r = this.waitFor(l => l === 'readyok', 25000); this.send('isready'); await r; }
  analyse(fen, depth, mpv = 1, onInfo){
    return new Promise(res => {
      if (mpv !== this.mpv){ this.send(`setoption name MultiPV value ${mpv}`); this.mpv = mpv; }
      const lines = [];
      const f = l => {
        if (l.startsWith('info ') && l.includes(' pv ') && l.includes(' score ') && !/ (lower|upper)bound/.test(l)){
          const k = +(l.match(/ multipv (\d+)/)?.[1] || 1);
          const m = l.match(/ score (cp|mate) (-?\d+)/); if (!m) return;
          lines[k-1] = { [m[1]]: +m[2], pv: l.split(' pv ')[1].trim().split(/\s+/), depth: +(l.match(/ depth (\d+)/)?.[1] || 0) };
          onInfo?.(lines);
        } else if (l.startsWith('bestmove')){
          this.listeners.delete(f);
          const bm = l.split(/\s+/)[1];
          res({ lines: lines.filter(Boolean), best: bm && bm !== '(none)' ? bm : null });
        }
      };
      this.listeners.add(f);
      this.send('position fen ' + fen);
      this.send('go depth ' + depth);
    });
  }
  stop(){ this.send('stop'); }
}

let enginePath = null;
async function makeEngine(hash){
  const paths = enginePath ? [enginePath] : ['./stockfish-19-lite-single.js', './stockfish-19-asm.js'];
  for (const p of paths){
    try { const e = new Engine(p); await e.init(hash); enginePath = p; return e; } catch (err){ console.warn(p, err); }
  }
  throw new Error('Could not start Stockfish in this browser.');
}

class Pool {
  constructor(){ this.engines = []; this.queue = []; }
  async init(){
    const hc = navigator.hardwareConcurrency || 4;
    const n = Math.max(1, Math.min(4, hc - 1));
    const first = await makeEngine(16); this.engines.push(first);
    const rest = await Promise.allSettled(Array.from({length: n-1}, () => makeEngine(16)));
    for (const r of rest) if (r.status === 'fulfilled') this.engines.push(r.value);
    return this;
  }
  get size(){ return this.engines.length; }
  run(fen, depth, mpv = 1){ return new Promise(res => { this.queue.push({ fen, depth, mpv, res }); this.pump(); }); }
  pump(){
    for (const e of this.engines){
      if (e.busy || !this.queue.length) continue;
      const job = this.queue.shift(); e.busy = true;
      e.analyse(job.fen, job.depth, job.mpv).then(r => { e.busy = false; job.res(r); this.pump(); });
    }
  }
  cancel(){ const q = this.queue; this.queue = []; q.forEach(j => j.res(null)); for (const e of this.engines) if (e.busy) e.stop(); }
  async newGame(){ await Promise.all(this.engines.map(async e => { e.send('ucinewgame'); await e.ready(); })); }
}
let poolPromise = null;
const getPool = () => poolPromise ||= new Pool().init().catch(e => { poolPromise = null; throw e; });

/* live engine for top lines while exploring */
const Live = {
  eng: null, running: null, token: 0, fen: null, lines: [], depth: 0,
  async ensure(){ if (!this.eng) this.eng = await makeEngine(32); return this.eng; },
  async analyse(fen){
    const my = ++this.token; this.fen = fen; this.lines = []; this.depth = 0;
    renderEngineLines();
    const eng = await this.ensure();
    if (this.running){ eng.stop(); await this.running; }
    if (my !== this.token) return;
    let last = 0;
    this.running = eng.analyse(fen, 22, 3, lines => {
      if (my !== this.token) return;
      this.lines = lines.map(x => ({...x})); this.depth = lines[0]?.depth || 0;
      const now = performance.now(); if (now - last > 180){ last = now; renderEngineLines(); renderBoardArrowsOnly(); }
    }).then(r => { if (my === this.token){ renderEngineLines(); renderBoardArrowsOnly(); } this.running = null; });
  },
  async stop(){ this.token++; if (this.eng && this.running){ this.eng.stop(); await this.running; } this.lines = []; }
};

/* =============== openings =============== */
let OPEN = null;
const openingsReady = fetch('./openings.json').then(r => r.json()).then(j => OPEN = j).catch(() => OPEN = { names: [], map: {} });
function bookLookup(fen){ if (!OPEN) return undefined; const v = OPEN.map[fnv(epd(fen))]; return v === undefined ? undefined : (v >= 0 ? OPEN.names[v] : null); }

/* =============== state =============== */
const $ = id => document.getElementById(id);
let G = null;
let ply = 0, flipped = false, runId = 0, analysing = false;
let vari = null;                 // {fromPly, moves:[{san, fen, move}], idx}
let selected = null, drag = null, pendingPromo = null;
let retry = null;                // {i, queue, solved, msg, hint}
let threat = null;               // {fen, best}
const settings = { live: true, threats: false };

function setStatus(t){ $('status').textContent = t; }
function showErr(t){ $('err').textContent = t || ''; }
const myName = () => $('me').value.trim().toLowerCase();
function mySide(){ const me = myName(); if (!me || !G) return null; if ((G.headers.White||'').toLowerCase() === me) return 'w'; if ((G.headers.Black||'').toLowerCase() === me) return 'b'; return null; }

/* =============== PGN =============== */
function tokenizeMovetext(mt){
  const out = []; let i = 0, depth = 0; const n = mt.length;
  while (i < n){
    const ch = mt[i];
    if (ch === '{'){ let j = mt.indexOf('}', i); if (j < 0) j = n; const com = mt.slice(i+1, j);
      if (depth === 0 && out.length){ const m = com.match(/\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/); if (m) out[out.length-1].clk = +m[1]*3600 + +m[2]*60 + +m[3]; }
      i = j + 1; continue; }
    if (ch === ';'){ let j = mt.indexOf('\n', i); i = j < 0 ? n : j + 1; continue; }
    if (ch === '('){ depth++; i++; continue; }
    if (ch === ')'){ depth = Math.max(0, depth-1); i++; continue; }
    if (/\s/.test(ch)){ i++; continue; }
    let j = i; while (j < n && !/[\s{}();]/.test(mt[j])) j++;
    let tok = mt.slice(i, j); i = j;
    if (depth > 0) continue;
    tok = tok.replace(/^\d+\s*\.+/, '').replace(/^…/, '');
    if (!tok || /^\.+$/.test(tok) || /^\$\d+$/.test(tok) || /^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(tok)) continue;
    out.push({ san: tok });
  }
  return out;
}
function parsePGN(text){
  const raw = text.replace(/\r/g,'').replace(/\u00a0/g,' ').trim();
  if (!raw) throw new Error('Paste a PGN first.');
  const headers = {}; const moveLines = []; let inMoves = false;
  for (const line0 of raw.split('\n')){
    const line = line0.trim();
    const tag = !inMoves && line.match(/^\[\s*(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]$/);
    if (tag){ headers[tag[1]] = tag[2]; continue; }
    if (line.startsWith('[') && inMoves && /^\[\s*\w+\s+"/.test(line)) break;
    if (line){ inMoves = true; moveLines.push(line); }
  }
  const toks = tokenizeMovetext(moveLines.join('\n'));
  const startFen = headers.FEN || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const b = new Chess();
  if (headers.FEN && !b.load(startFen)) throw new Error('The FEN tag in this PGN is invalid.');
  const positions = [{ fen: b.fen(), move: null }];
  for (const tk of toks){
    const t = tk.san.replace(/[!?]+$/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O');
    if (!t) continue;
    const legalCount = b.moves().length;
    const m = b.move(t, { sloppy: true });
    if (!m) throw new Error(`Couldn't read the move "${tk.san}" (around move ${Math.floor(positions.length/2)+1}). Check the PGN was copied in full.`);
    positions.push({ fen: b.fen(), move: m, legalCount, over: b.game_over(), mate: b.in_checkmate(), clk: tk.clk });
  }
  if (positions.length < 2) throw new Error("Couldn't find any moves. On chess.com use Share → PGN → Copy.");
  // time spent per move from clocks
  const tc = (headers.TimeControl || '').match(/^(\d+)(?:\+(\d+))?/);
  const base = tc ? +tc[1] : null, inc = tc && tc[2] ? +tc[2] : 0;
  const lastClk = { w: base, b: base };
  for (let i = 1; i < positions.length; i++){
    const p = positions[i], c = p.move.color;
    if (p.clk != null && lastClk[c] != null) p.spent = Math.max(0, lastClk[c] - p.clk + inc);
    if (p.clk != null) lastClk[c] = p.clk;
  }
  return { headers, positions, evals: new Array(positions.length).fill(null), cls: [], book: [], startTurn: startFen.split(' ')[1], pgn: text };
}
function markBook(){
  let inBook = true, name = null;
  G.openingAt = [];
  for (let i = 0; i < G.positions.length; i++){
    if (i > 0){
      const v = bookLookup(G.positions[i].fen);
      if (v === undefined) inBook = false;
      G.book[i] = inBook && v !== undefined;
      if (v) name = v;
    }
    G.openingAt[i] = name;
  }
}

/* =============== analysis =============== */
const DEPTHS = { quick: [10, 0], standard: [10, 16], deep: [12, 20] };
function storeEval(i, r){
  const pos = G.positions[i]; const turn = pos.fen.split(' ')[1];
  if (pos.over){ G.evals[i] = pos.mate ? { mate: 0, winner: turn === 'w' ? 'b' : 'w', wcp: turn === 'w' ? -MATE_CP : MATE_CP, pv: [], best: null } : { cp: 0, wcp: 0, pv: [], best: null }; return; }
  if (!r) return;
  const conv = l => { const o = { ...l }; if (turn === 'b'){ if (o.cp != null) o.cp = -o.cp; if (o.mate != null) o.mate = -o.mate; } o.wcp = toCp(o); return o; };
  const l0 = r.lines[0] ? conv(r.lines[0]) : { cp: 0, wcp: 0, pv: [] };
  const ev = { ...l0, best: r.best || l0.pv?.[0] || null };
  if (r.lines[1]) ev.second = conv(r.lines[1]);
  G.evals[i] = ev;
}
async function analyse(){
  showErr('');
  let game;
  try { game = parsePGN($('pgn').value); } catch (e){ showErr(e.message); return; }
  try { localStorage.setItem('gr_pgn', $('pgn').value); localStorage.setItem('gr_me', $('me').value); } catch {}
  await openingsReady;
  const my = ++runId;
  await Live.stop();
  G = game; ply = 0; vari = null; retry = null; selected = null; threat = null;
  markBook();
  flipped = mySide() === 'b';
  $('main').classList.remove('hidden'); $('histOnly').classList.add('hidden');
  $('progRow').style.display = 'flex'; $('go').disabled = true; analysing = true;
  render();
  let pool;
  try { setStatus('Loading Stockfish…'); pool = await getPool(); } catch (e){ showErr(e.message); $('go').disabled = false; analysing = false; return; }
  if (my !== runId) return;
  await pool.newGame();
  const [d1, d2] = DEPTHS[$('depth').value];
  const N = G.positions.length;
  const t0 = performance.now();
  // ---- pass 1: every position, in parallel
  let done = 0;
  await Promise.all(G.positions.map(async (pos, i) => {
    const r = pos.over ? null : await pool.run(pos.fen, d1, 2);
    if (my !== runId) return;
    storeEval(i, r); done++;
    for (const j of [i, i+1]) if (j > 0 && j < N && G.evals[j] && G.evals[j-1]) classify(j);
    const el = (performance.now() - t0)/1000;
    $('progBar').style.width = (d2 ? 60 : 100) * done / N + '%';
    setStatus(`Reviewing ${done}/${N}` + (done > pool.size*2 && done < N ? ` · ~${Math.ceil(el/done*(N-done))}s` : '') + ` · ${pool.size} engine${pool.size>1?'s':''}`);
    scheduleRender();
  }));
  if (my !== runId) return;
  classifyAll();
  // ---- pass 2: deeper look at critical moments
  if (d2){
    const crit = new Set();
    for (let i = 1; i < N; i++){
      const c = G.cls[i]; if (!c || c.k === 'book' || c.k === 'forced') continue;
      if (c.drop >= 2 || c.cand || c.k === 'great' || c.k === 'brill') { crit.add(i-1); crit.add(i); }
    }
    const list = [...crit].filter(i => !G.positions[i].over).sort((a,b) => a-b);
    let d = 0; const t1 = performance.now();
    await Promise.all(list.map(async i => {
      const r = await pool.run(G.positions[i].fen, d2, 2);
      if (my !== runId || !r) return;
      storeEval(i, r); d++;
      const el = (performance.now() - t1)/1000;
      $('progBar').style.width = 60 + 40 * d / list.length + '%';
      setStatus(`Checking ${list.length} key positions deeper · ${d}/${list.length}` + (d > pool.size && d < list.length ? ` · ~${Math.ceil(el/d*(list.length-d))}s` : ''));
    }));
    if (my !== runId) return;
    classifyAll();
  }
  analysing = false;
  setStatus(`Done in ${Math.round((performance.now()-t0)/1000)}s`);
  setTimeout(() => { if (my === runId && !analysing) $('progRow').style.display = 'none'; }, 1800);
  $('go').disabled = false;
  saveGame();
  render(); refreshLive();
}

/* =============== classification =============== */
function lineMaterialSwing(fen, uciList, mover, plies){
  // returns {min, end, lost:[pieces of mover captured]} of mover's net material relative to start
  const c = new Chess(fen); const m0 = material(fen); const base = mover === 'w' ? m0.w - m0.b : m0.b - m0.w;
  let min = 0, end = 0; const lost = [];
  let lastCap = false;
  for (let k = 0; k < uciList.length && (k < plies || (lastCap && k < plies + 4)); k++){
    const u = uciList[k]; const mv = c.move({ from: u.slice(0,2), to: u.slice(2,4), promotion: u[4] });
    if (!mv) break;
    lastCap = !!mv.captured;
    if (mv.captured && mv.color !== mover) lost.push({ type: mv.captured, sq: mv.to });
    const m = material(c.fen()); end = (mover === 'w' ? m.w - m.b : m.b - m.w) - base;
    if (mv.color !== mover) min = Math.min(min, end);
  }
  return { min, end, lost };
}
function classify(i){
  const before = G.evals[i-1], after = G.evals[i]; if (!before || !after) return;
  const pos = G.positions[i], prevPos = G.positions[i-1], mv = pos.move, mover = mv.color;
  const sign = mover === 'w' ? 1 : -1;
  const wpB = mover === 'w' ? wpOf(before) : 100 - wpOf(before);
  const wpA = mover === 'w' ? wpOf(after) : 100 - wpOf(after);
  const drop = Math.max(0, wpB - wpA);
  const uci = uciOf(mv);
  let k, cand = false;
  if (G.book[i]) k = 'book';
  else if (pos.legalCount === 1) k = 'forced';
  else if (before.best && uci === before.best) k = 'best';
  else if (drop < 2) k = 'exc';
  else if (drop < 5) k = 'good';
  else if (drop < 10) k = 'inacc';
  else if (drop < 20) k = 'mist';
  else k = 'blun';
  if ((k === 'blun' || k === 'mist') && wpA > 90) k = 'inacc';         // still totally winning
  if ((k === 'blun' || k === 'mist') && wpB < 8) k = 'inacc';          // already totally lost
  // Brilliant: a real sacrifice that the engine approves of
  const replyCaptures = (() => { const u = after.pv?.[0]; if (!u) return false; const c2 = new Chess(pos.fen); const r = c2.move({ from: u.slice(0,2), to: u.slice(2,4), promotion: u[4] }); return !!r?.captured; })();
  const matesAfter = after.mate != null && after.mate * sign > 0;
  if ((k === 'best' || k === 'exc') && wpA >= 45 && (wpB < 97 || matesAfter) && replyCaptures){
    const prevMat = material(prevPos.fen);
    const sw = lineMaterialSwing(pos.fen, after.pv || [], mover, 5);
    const netGainNow = (() => { const m = material(pos.fen); return (mover==='w' ? m.w-m.b : m.b-m.w) - (mover==='w' ? prevMat.w-prevMat.b : prevMat.b-prevMat.w); })();
    if (netGainNow + sw.min <= -2 && netGainNow + sw.end <= -1 && !mv.promotion) k = 'brill';
  }
  // Great: the only good move
  if (k === 'best' && before.second && wpB < 97){
    const wpSecond = mover === 'w' ? wpOf(before.second) : 100 - wpOf(before.second);
    const prevMove = prevPos.move;
    const recapture = prevMove && prevMove.captured && mv.captured && prevMove.to === mv.to;
    const wasInCheck = new Chess(prevPos.fen).in_check();
    if (wpB - wpSecond >= 15 && wpSecond < 50 && wpB >= 40 && !mv.captured && !wasInCheck && !recapture) k = 'great';
    else if (wpB - wpSecond >= 8) cand = true;
  }
  // Miss: failed to punish the opponent's mistake
  const pc = G.cls[i-1];
  if (BAD.has(k) && k !== 'inacc' && pc && (pc.k === 'mist' || pc.k === 'blun')){
    const wpBeforeTheirError = 100 - pc.wpB;
    if (wpA >= wpBeforeTheirError - 5) k = 'miss';
  }
  if (k === 'inacc' && pc && (pc.k === 'mist' || pc.k === 'blun') && drop >= 8) k = 'miss';
  const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
  G.cls[i] = { k, drop, acc, mover, wpB, wpA, cand };
}
function classifyAll(){ for (let i = 1; i < G.positions.length; i++) classify(i); }

/* lichess-style game accuracy (volatility-weighted + harmonic mean) */
function gameAccuracy(){
  const N = G.positions.length; const res = { w: null, b: null };
  if (G.evals.some(e => !e)) { // partial: simple mean
    for (const c of ['w','b']){ const a = G.cls.filter(x => x && x.mover === c).map(x => x.acc); res[c] = a.length ? a.reduce((s,x)=>s+x,0)/a.length : null; }
    return res;
  }
  const wps = G.evals.map(wpOf);
  const moves = N - 1; const ws = Math.max(2, Math.min(8, Math.floor(moves/10)));
  const windows = [];
  for (let k = 0; k < ws - 2; k++) windows.push(wps.slice(0, ws));
  for (let k = 0; k + ws <= wps.length; k++) windows.push(wps.slice(k, k + ws));
  const sd = a => { const m = a.reduce((s,x)=>s+x,0)/a.length; return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length); };
  const weights = windows.map(w => Math.max(0.5, Math.min(12, sd(w))));
  for (const c of ['w','b']){
    let sw = 0, swa = 0, hn = 0, hd = 0;
    for (let i = 1; i < N; i++){
      const cl = G.cls[i]; if (!cl || cl.mover !== c) continue;
      const w = weights[i-1] ?? 1; sw += w; swa += w * cl.acc; hn++; hd += 1 / Math.max(cl.acc, 1);
    }
    res[c] = hn ? ((swa/sw) + (hn/hd)) / 2 : null;
  }
  return res;
}
function estRating(acc){
  if (acc == null) return null;
  const pts = [[0,100],[40,250],[55,500],[65,750],[72,1000],[78,1250],[83,1500],[87,1750],[90,2000],[93,2300],[96,2650],[98,2900],[100,3100]];
  for (let k = 1; k < pts.length; k++) if (acc <= pts[k][0]){ const [a1,r1] = pts[k-1], [a2,r2] = pts[k]; return Math.round((r1 + (r2-r1)*(acc-a1)/(a2-a1))/50)*50; }
  return 3100;
}
function phaseOf(i){
  const fen = G.positions[i-1].fen;
  if (pieceCount(fen) <= 6) return 'end';
  if (G.book[i] || i <= 20) return 'open';
  return 'mid';
}

/* =============== coach text =============== */
function sanOf(fen, uci){ try { const c = new Chess(fen); const m = c.move({ from: uci.slice(0,2), to: uci.slice(2,4), promotion: uci[4] }); return m ? m.san : uci; } catch { return uci; } }
function uciLineToSan(fen, pv, max = 10){
  const c = new Chess(fen); const out = [];
  let num = +fen.split(' ')[5]; let turn = fen.split(' ')[1];
  for (let i = 0; i < Math.min(pv.length, max); i++){
    const u = pv[i]; const m = c.move({ from: u.slice(0,2), to: u.slice(2,4), promotion: u[4] });
    if (!m) break;
    if (turn === 'w') out.push(`${num}. ${m.san}`); else out.push(i === 0 ? `${num}… ${m.san}` : m.san);
    if (turn === 'b') num++;
    turn = turn === 'w' ? 'b' : 'w';
  }
  return out.join(' ');
}
function coachText(i){
  const cls = G.cls[i]; if (!cls) return '';
  const pos = G.positions[i], prev = G.positions[i-1], before = G.evals[i-1], after = G.evals[i], mv = pos.move;
  const mover = mv.color, opp = mover === 'w' ? 'Black' : 'White', me = mover === 'w' ? 'White' : 'Black';
  const s = mover === 'w' ? 1 : -1;
  const bestSan = before?.best ? sanOf(prev.fen, before.best) : null;
  const k = cls.k;
  if (k === 'book') return `A known opening move${G.openingAt[i] ? ` (${esc(G.openingAt[i])})` : ''}.`;
  if (k === 'forced') return 'The only legal move.';
  if (pos.mate) return 'Checkmate!';
  const myMate = before?.mate != null && before.mate * s > 0 ? Math.abs(before.mate) : null;
  const allowsMate = after?.mate != null && after.mate * s < 0 ? Math.abs(after.mate) : null;
  if (k === 'brill') return `A brilliant sacrifice. You give up material, but ${opp} can't profit from taking it.`;
  if (k === 'great') return `The only move that keeps ${me}'s advantage here. Every alternative was clearly worse.`;
  if (k === 'best') return myMate ? `Best: keeps the forced mate going (mate in ${Math.max(1, myMate-1) }).` : 'The engine\'s top choice.';
  if (k === 'exc') return 'Almost as good as the engine\'s top move.';
  const parts = [];
  if (allowsMate) parts.push(`This allows ${opp} to force mate in ${allowsMate}.`);
  else if (myMate && !(after?.mate != null && after.mate * s > 0)) parts.push(`You had a forced mate in ${myMate}${bestSan ? ` starting with <b>${bestSan}</b>` : ''}.`);
  if (!allowsMate && after?.pv?.length){
    const sw = lineMaterialSwing(pos.fen, after.pv, mover, 6);
    if (sw.min <= -2 && sw.lost.length){
      const big = sw.lost.sort((a,b) => VAL[b.type]-VAL[a.type])[0];
      const hung = after.pv[0] && after.pv[0].slice(2,4) === mv.to && VAL[mv.piece] >= 3 && big.sq === mv.to;
      parts.push(hung ? `Your ${PNAME[mv.piece]} on ${mv.to} is left hanging.` : `${opp} can win your ${PNAME[big.type]}: <span class="line" style="display:inline">${uciLineToSan(pos.fen, after.pv, 4)}</span>.`);
    }
  }
  if (!myMate && before?.pv?.length && bestSan){
    const gain = lineMaterialSwing(prev.fen, before.pv, mover, 5);
    if (gain.end >= 2 && parts.length < 2){
      const c = new Chess(prev.fen); let won = null;
      for (const u of before.pv.slice(0,5)){ const m = c.move({ from: u.slice(0,2), to: u.slice(2,4), promotion: u[4] }); if (!m) break; if (m.captured && m.color === mover && (!won || VAL[m.captured] > VAL[won])) won = m.captured; }
      parts.push(`<b>${bestSan}</b> would have won ${won ? 'a ' + PNAME[won] : 'material'}.`);
    }
  }
  if (k === 'miss') parts.unshift(`${opp} had just made a mistake, and this lets them off the hook.`);
  if (!parts.length) parts.push(bestSan ? `<b>${bestSan}</b> was stronger.` : 'There was a better move.');
  return parts.join(' ');
}

/* =============== board =============== */
function sqXY(sq){ const f = sq.charCodeAt(0)-97, r = +sq[1]-1; return flipped ? [7-f+.5, r+.5] : [f+.5, 7-r+.5]; }
function sqFromPoint(x, y){
  const rect = $('board').getBoundingClientRect();
  const col = Math.floor((x - rect.left) / rect.width * 8), row = Math.floor((y - rect.top) / rect.height * 8);
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const f = flipped ? 7-col : col, r = flipped ? row : 7-row;
  return 'abcdefgh'[f] + (r+1);
}
function curState(){
  if (retry) return { fen: G.positions[retry.i-1].fen, move: retry.shown || G.positions[retry.i-1].move, retry: true };
  if (vari && vari.idx >= 0) return { fen: vari.moves[vari.idx].fen, move: vari.moves[vari.idx].move, vari: true };
  if (vari) return { fen: G.positions[vari.fromPly].fen, move: G.positions[vari.fromPly].move, vari: true };
  return { fen: G.positions[ply].fen, move: G.positions[ply].move, main: true };
}
function renderBoard(){
  const st = curState();
  if (retry && retry.shownFen) st.fen = retry.shownFen;
  const c = new Chess(st.fen);
  const grid = c.board();
  const last = st.move;
  const cls = st.main && ply > 0 ? G.cls[ply] : null;
  let targets = new Set();
  if (selected) for (const m of c.moves({ square: selected, verbose: true })) targets.add(m.to);
  let html = '';
  for (let row = 0; row < 8; row++){
    for (let col = 0; col < 8; col++){
      const f = flipped ? 7-col : col, r = flipped ? row : 7-row;
      const name = 'abcdefgh'[f] + (r+1);
      const piece = grid[7-r][f];
      const light = (f + r) % 2 === 1;
      const hl = last && (name === last.from || name === last.to);
      let k = `sq ${light ? 'l' : 'd'}` + (hl ? ' hl' : '') + (selected === name ? ' sel' : '') + (retry?.hint === name ? ' hint' : '');
      let inner = piece ? pieceSVG(piece.type, piece.color, 'pc' + (drag && drag.from === name && drag.moved ? ' ghosted' : '')) : '';
      if (targets.has(name)) inner += piece ? '<span class="ring"></span>' : '<span class="dot"></span>';
      if (col === 0) inner += `<span class="co r">${r+1}</span>`;
      if (row === 7) inner += `<span class="co f">${'abcdefgh'[f]}</span>`;
      if (cls && last && name === last.to) inner += `<span class="badge">${badgeSVG(cls.k)}</span>`;
      if (retry?.verdict && last && name === last.to) inner += `<span class="badge">${badgeSVG(retry.verdict)}</span>`;
      html += `<div class="${k}">${inner}</div>`;
    }
  }
  html += `<svg class="arrows" id="arrows" viewBox="0 0 8 8"></svg>`;
  $('board').innerHTML = html;
  renderBoardArrowsOnly();
  if (drag?.ghostEl) $('board').appendChild(drag.ghostEl);
  if (pendingPromo) renderPromo();
}
function arrow(uci, color, op = .85){
  const [x1,y1] = sqXY(uci.slice(0,2)), [x2,y2] = sqXY(uci.slice(2,4));
  const dx = x2-x1, dy = y2-y1, len = Math.hypot(dx,dy); if (!len) return '';
  const ux = dx/len, uy = dy/len, head = .38, ex = x2 - ux*head, ey = y2 - uy*head, px = -uy, py = ux;
  return `<g opacity="${op}"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width=".15" stroke-linecap="round"/><polygon points="${x2},${y2} ${ex+px*.22},${ey+py*.22} ${ex-px*.22},${ey-py*.22}" fill="${color}"/></g>`;
}
function renderBoardArrowsOnly(){
  const svg = $('arrows'); if (!svg || !G) return;
  if (retry){ svg.innerHTML = retry.solution ? arrow(retry.solution, '#5fb35f') : ''; return; }
  const st = curState(); let a = '';
  if (st.main){
    const cls = ply > 0 ? G.cls[ply] : null, prevEv = ply > 0 ? G.evals[ply-1] : null;
    if (cls && prevEv?.best && BAD.has(cls.k)) a += arrow(prevEv.best, '#5fb35f');
  }
  const liveHere = settings.live && Live.fen === st.fen && Live.lines[0]?.pv?.[0];
  const best = liveHere ? Live.lines[0].pv[0] : (st.main ? G.evals[ply]?.best : null);
  const over = new Chess(st.fen).game_over();
  if (best && !over) a += arrow(best, 'rgba(111,168,255,.85)');
  if (settings.threats && threat && threat.fen === st.fen && threat.best) a += arrow(threat.best, 'rgba(230,70,60,.85)');
  svg.innerHTML = a;
}

/* ---- interaction ---- */
function canMoveFrom(sq){
  if (pendingPromo) return false;
  const st = curState(); if (retry && (retry.solved || retry.busy)) return false;
  const c = new Chess(st.fen); const p = c.get(sq);
  return p && p.color === c.turn() && !c.game_over();
}
function tryMove(from, to){
  const st = curState(); const c = new Chess(st.fen);
  const legal = c.moves({ square: from, verbose: true }).filter(m => m.to === to);
  if (!legal.length) return false;
  if (legal.some(m => m.promotion)){ pendingPromo = { from, to, color: c.turn() }; selected = null; renderBoard(); return true; }
  playMove(from, to);
  return true;
}
function renderPromo(){
  const p = pendingPromo; const div = document.createElement('div'); div.className = 'promo';
  div.innerHTML = ['q','r','b','n'].map(t => `<button data-p="${t}">${pieceSVG(t, p.color, '')}</button>`).join('');
  div.addEventListener('pointerdown', e => e.stopPropagation());
  div.addEventListener('click', e => { const b = e.target.closest('button'); pendingPromo = null; if (b) playMove(p.from, p.to, b.dataset.p); else renderBoard(); });
  $('board').appendChild(div);
}
function playMove(from, to, promotion){
  selected = null;
  const st = curState(); const c = new Chess(st.fen);
  const m = c.move({ from, to, promotion: promotion || 'q' }); if (!m) { renderBoard(); return; }
  if (retry){ handleRetry(m, c.fen()); return; }
  if (st.main && ply + 1 < G.positions.length && uciOf(G.positions[ply+1].move) === uciOf(m)){ go(ply + 1); return; }
  const entry = { san: m.san, fen: c.fen(), move: m };
  if (vari){ vari.moves = vari.moves.slice(0, vari.idx + 1); vari.moves.push(entry); vari.idx++; }
  else vari = { fromPly: ply, moves: [entry], idx: 0 };
  render(); refreshLive();
}
function initBoardEvents(){
  const board = $('board');
  board.addEventListener('pointerdown', e => {
    if (!G || e.button > 0) return;
    const sq = sqFromPoint(e.clientX, e.clientY); if (!sq) return;
    if (selected && selected !== sq){
      if (tryMove(selected, sq)) return;
    }
    if (canMoveFrom(sq)){
      selected = sq; drag = { from: sq, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      try { board.setPointerCapture(e.pointerId); } catch {}
      renderBoard();
    } else { selected = null; renderBoard(); }
  });
  board.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.moved){
      drag.moved = true;
      const p = new Chess(curState().fen).get(drag.from);
      const g = document.createElement('div'); g.className = 'ghost'; g.innerHTML = pieceSVG(p.type, p.color, ''); drag.ghostEl = g;
      renderBoard();
    }
    const rect = board.getBoundingClientRect();
    drag.ghostEl.style.left = (e.clientX - rect.left) + 'px'; drag.ghostEl.style.top = (e.clientY - rect.top) + 'px';
  });
  const end = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag; drag = null;
    if (d.moved){
      const sq = sqFromPoint(e.clientX, e.clientY);
      if (sq && sq !== d.from && tryMove(d.from, sq)) return;
      renderBoard();
    }
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', e => { if (drag){ drag = null; renderBoard(); } });
}

/* =============== retry / practice =============== */
function startRetry(i, queue = null){
  if (!G.cls[i]) return;
  Live.stop(); vari = null; selected = null;
  retry = { i, queue, solved: false };
  flipped = G.positions[i].move.color === 'b';
  render();
}
async function handleRetry(m, newFen){
  const i = retry.i, before = G.evals[i-1], mover = G.positions[i].move.color;
  retry.shown = m; retry.shownFen = newFen; retry.busy = true; retry.msg = 'Checking…'; retry.verdict = null; render();
  let drop;
  if (before.best && uciOf(m) === before.best) drop = 0;
  else {
    const pool = await getPool();
    const c = new Chess(newFen);
    let ev;
    if (c.in_checkmate()) ev = { mate: 0, winner: mover, wcp: mover === 'w' ? MATE_CP : -MATE_CP };
    else if (c.game_over()) ev = { cp: 0, wcp: 0 };
    else { const r = await pool.run(newFen, 14, 1); const l = r?.lines?.[0] || { cp: 0 }; const turn = newFen.split(' ')[1]; const o = { ...l }; if (turn === 'b'){ if (o.cp != null) o.cp = -o.cp; if (o.mate != null) o.mate = -o.mate; } o.wcp = toCp(o); ev = o; }
    const wpB = mover === 'w' ? wpOf(before) : 100 - wpOf(before), wpA = mover === 'w' ? wpOf(ev) : 100 - wpOf(ev);
    drop = Math.max(0, wpB - wpA);
  }
  if (!retry || retry.i !== i) return;
  retry.busy = false;
  if (drop < 2.5){
    retry.solved = true; retry.verdict = drop === 0 ? 'best' : 'exc';
    retry.msg = drop === 0 ? `✅ <b>${m.san}</b> is the best move!` : `✅ <b>${m.san}</b> works too (engine preferred <b>${sanOf(G.positions[i-1].fen, before.best)}</b>).`;
    render();
  } else {
    retry.verdict = drop < 10 ? 'inacc' : drop < 20 ? 'mist' : 'blun';
    retry.msg = `❌ <b>${m.san}</b> isn't it (${CLS[retry.verdict].label.toLowerCase()}). Try again.`;
    render();
    setTimeout(() => { if (retry && retry.i === i && !retry.solved){ retry.shown = null; retry.shownFen = null; retry.verdict = null; render(); } }, 1100);
  }
}
function retryHint(){ const b = G.evals[retry.i-1]?.best; if (b){ retry.hint = b.slice(0,2); render(); } }
function retrySolution(){
  const b = G.evals[retry.i-1]?.best; if (!b) return;
  const fen = G.positions[retry.i-1].fen; const c = new Chess(fen); const m = c.move({ from: b.slice(0,2), to: b.slice(2,4), promotion: b[4] });
  retry.solved = true; retry.solution = b; retry.shown = m; retry.shownFen = c.fen(); retry.verdict = 'best';
  retry.msg = `The best move was <b>${m.san}</b>.<div class="line">${uciLineToSan(fen, G.evals[retry.i-1].pv || [b], 8)}</div>`;
  render();
}
function retryNext(){
  if (retry.queue && retry.queue.length){ const [n, ...rest] = retry.queue; startRetry(n, rest); }
  else exitRetry(true);
}
function exitRetry(finished){ const i = retry.i; retry = null; flipped = mySide() === 'b' ? true : flipped; go(i); if (finished) setStatus(''); }
function mistakesFor(side){
  const out = [];
  for (let i = 1; i < G.positions.length; i++){ const c = G.cls[i]; if (c && ['mist','miss','blun'].includes(c.k) && (!side || c.mover === side)) out.push(i); }
  if (!out.length) for (let i = 1; i < G.positions.length; i++){ const c = G.cls[i]; if (c && c.k === 'inacc' && (!side || c.mover === side)) out.push(i); }
  return out;
}

/* =============== rendering =============== */
function renderEvalBar(){
  const st = curState();
  let ev = null;
  if (settings.live && Live.fen === st.fen && Live.lines[0] && !retry){ const l = Live.lines[0]; const turn = st.fen.split(' ')[1]; ev = { ...l }; if (turn === 'b'){ if (ev.cp != null) ev.cp = -ev.cp; if (ev.mate != null) ev.mate = -ev.mate; } ev.wcp = toCp(ev); }
  else if (st.main) ev = G.evals[ply];
  else if (retry) ev = G.evals[retry.i-1];
  let pct = 50, lbl = '';
  if (ev){ pct = wpOf(ev); lbl = fmtScore(ev).replace('+',''); }
  const wf = Math.max(3, Math.min(97, pct));
  $('evalW').style.height = (flipped ? 100 - wf : wf) + '%';
  $('evalbar').style.background = flipped ? '#f2f2f2' : '#3a3a3a';
  $('evalW').style.background = flipped ? '#3a3a3a' : '#f2f2f2';
  const lb = $('evalLbl'); lb.textContent = retry ? '' : lbl;
  const whiteAhead = pct >= 50, atBottom = whiteAhead !== flipped;
  lb.style.top = atBottom ? '' : '3px'; lb.style.bottom = atBottom ? '3px' : '';
  lb.style.color = whiteAhead ? '#222' : '#eee';
}
function moveLabel(i){ const m = G.positions[i].move; const num = Math.floor((i - 1 + (G.startTurn === 'b' ? 1 : 0)) / 2) + +G.positions[0].fen.split(' ')[5]; return `${num}${m.color === 'w' ? '.' : '…'} ${m.san}`; }
function fmtTime(s){ if (s == null) return ''; if (s < 60) return (s < 10 ? s.toFixed(1) : Math.round(s)) + 's'; return Math.floor(s/60) + 'm' + String(Math.round(s%60)).padStart(2,'0'); }
function renderVerdict(){
  const el = $('verdictCard');
  el.classList.toggle('retrybox', !!retry);
  if (retry){
    const i = retry.i, mover = G.positions[i].move.color, side = mover === 'w' ? 'White' : 'Black';
    const left = retry.queue ? retry.queue.length : 0;
    el.innerHTML = `<div class="verdict"><div class="icon">${badgeSVG(G.cls[i].k)}</div><div style="min-width:0">
      <div class="title">🎯 Find a better move for ${side}</div>
      <div class="sub">In the game you played <b>${moveLabel(i)}</b> (${CLS[G.cls[i].k].label.toLowerCase()}). Tap or drag a piece.${left ? ` · ${left} more after this` : ''}</div>
      ${retry.msg ? `<div class="coach">${retry.msg}</div>` : ''}
      <div class="actions">
        ${retry.solved ? `<button class="btn sm primary" data-act="rnext">${left ? 'Next mistake →' : 'Done'}</button>` : `<button class="btn sm" data-act="rhint">Hint</button><button class="btn sm" data-act="rsol">Show solution</button>${left ? '<button class="btn sm" data-act="rnext">Skip</button>' : ''}`}
        <button class="btn sm" data-act="rexit">Exit practice</button>
      </div></div></div>`;
    return;
  }
  if (vari){
    const base = moveLabelFor(vari);
    el.innerHTML = `<div class="verdict"><div><div class="title">Exploring a line</div><div class="sub">From the game after ${base}. Tap ✕ Back to game to return.</div></div></div>`;
    return;
  }
  const ev = G.evals[ply], pos = G.positions[ply];
  if (ply === 0){
    el.innerHTML = `<div class="verdict"><div><div class="title">Starting position</div>
      <div class="sub">${analysing ? 'Reviewing…' : 'Step through with ▶, tap a move, or jump to a key moment.'}</div>
      <div class="actions"><button class="btn sm" data-act="nextkey">Next key moment →</button></div></div></div>`;
    return;
  }
  const cls = G.cls[ply], prev = G.evals[ply-1];
  if (!cls){ el.innerHTML = `<div class="verdict"><div><div class="title">${moveLabel(ply)}</div><div class="sub">Analysing…</div></div></div>`; return; }
  const c = CLS[cls.k];
  let bestTxt = '';
  if (prev?.best && BAD.has(cls.k)){
    const pf = G.positions[ply-1].fen;
    bestTxt = `<div class="line">Best: <b>${sanOf(pf, prev.best)}</b> <span class="evalnum">(${fmtScore(prev)})</span> · ${uciLineToSan(pf, prev.pv || [prev.best], 8)}</div>`;
  }
  const dropTxt = cls.drop >= 0.5 && !['book','forced'].includes(cls.k) ? ` · −${cls.drop.toFixed(1)}% win chance` : '';
  const t = pos.spent != null ? ` · ⏱ ${fmtTime(pos.spent)}` : '';
  el.innerHTML = `<div class="verdict"><div class="icon">${badgeSVG(cls.k)}</div><div style="min-width:0;flex:1">
    <div class="title" style="color:${c.color}">${moveLabel(ply)} · ${c.label}</div>
    <div class="sub">Eval <span class="evalnum">${fmtScore(ev)}</span>${dropTxt}${t}</div>
    <div class="coach">${coachText(ply)}</div>
    ${bestTxt}
    <div class="actions">
      ${BAD.has(cls.k) && !analysing ? '<button class="btn sm primary" data-act="retry">🎯 Retry this move</button>' : ''}
      <button class="btn sm" data-act="prevkey">← Key moment</button><button class="btn sm" data-act="nextkey">Key moment →</button>
    </div></div></div>`;
}
function moveLabelFor(v){ return v.fromPly === 0 ? 'the start' : moveLabel(v.fromPly); }
function renderEngineLines(){
  const box = $('elines'); if (!G) return;
  if (retry){ box.innerHTML = '<div class="muted">Hidden during practice.</div>'; return; }
  if (!settings.live){ box.innerHTML = '<div class="muted">Turn on Top lines to see the engine\'s three best moves for any position.</div>'; return; }
  if (analysing){ box.innerHTML = '<div class="muted">Available once the review finishes.</div>'; return; }
  const st = curState();
  if (Live.fen !== st.fen || !Live.lines.length){ box.innerHTML = '<div class="muted">Thinking…</div>'; return; }
  const turn = st.fen.split(' ')[1];
  box.innerHTML = Live.lines.slice(0,3).map((l, k) => {
    const o = { ...l }; if (turn === 'b'){ if (o.cp != null) o.cp = -o.cp; if (o.mate != null) o.mate = -o.mate; }
    const good = (o.mate != null ? o.mate > 0 : o.cp >= 0);
    return `<div class="el" data-uci="${l.pv[0]}"><span class="chip ${good ? 'w' : 'b'}">${fmtScore(o)}</span><span class="pv">${uciLineToSan(st.fen, l.pv, 12)}</span></div>`;
  }).join('') + `<div class="muted" style="margin-top:4px;font-size:11px">depth ${Live.depth} · tap a line to play it</div>`;
}
function renderGraph(){
  const svg = $('graph'); const W = 400, H = 90; const N = G.positions.length;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const x = i => N <= 1 ? 0 : i * W / (N-1);
  const y = i => H - wpOf(G.evals[i]) / 100 * H;
  const pts = []; let lastDone = -1;
  for (let i = 0; i < N; i++){ if (!G.evals[i]) break; pts.push(`${x(i).toFixed(1)},${y(i).toFixed(1)}`); lastDone = i; }
  let s = `<rect width="${W}" height="${H}" fill="#3a3d45"/>`;
  // phase shading
  if (pts.length) s += `<polygon points="0,${H} ${pts.join(' ')} ${x(lastDone).toFixed(1)},${H}" fill="#e9e9e9"/>`;
  s += `<line x1="0" y1="${H/2}" x2="${W}" y2="${H/2}" stroke="#888" stroke-width=".6" stroke-dasharray="3 3"/>`;
  for (let i = 1; i <= lastDone; i++){ const c = G.cls[i]; if (c && ['inacc','mist','miss','blun','brill','great'].includes(c.k)) s += `<circle cx="${x(i)}" cy="${y(i)}" r="3.4" fill="${CLS[c.k].color}" stroke="#111" stroke-width=".6"/>`; }
  const p = vari ? vari.fromPly : retry ? retry.i : ply;
  s += `<line x1="${x(p)}" y1="0" x2="${x(p)}" y2="${H}" stroke="var(--accent)" stroke-width="1.6"/>`;
  svg.innerHTML = s;
}
function renderSummary(){
  const me = mySide();
  const stats = { w: { c: {}, ph: { open: [], mid: [], end: [] } }, b: { c: {}, ph: { open: [], mid: [], end: [] } } };
  for (let i = 1; i < G.positions.length; i++){
    const c = G.cls[i]; if (!c) continue;
    const s = stats[c.mover]; s.c[c.k] = (s.c[c.k]||0) + 1; s.ph[phaseOf(i)].push(c.acc);
  }
  const acc = gameAccuracy();
  const wn = G.headers.White || 'White', bn = G.headers.Black || 'Black';
  const f = v => v == null ? '–' : v.toFixed(1);
  let h = `<div></div><div class="h${me==='w'?' me':''}">♔ ${esc(wn)}</div><div class="h${me==='b'?' me':''}">♚ ${esc(bn)}</div>`;
  h += `<div class="h" style="text-align:left">Accuracy</div><div class="acc">${f(acc.w)}</div><div class="acc">${f(acc.b)}</div>`;
  const rw = estRating(acc.w), rb = estRating(acc.b);
  h += `<div class="h" style="text-align:left">Game rating <span title="A rough guess from accuracy">(rough)</span></div><div class="num"><b>${analysing ? '…' : rw ?? '–'}</b></div><div class="num"><b>${analysing ? '…' : rb ?? '–'}</b></div>`;
  h += '<div class="sep"></div>';
  for (const k of CLS_ORDER){
    const a = stats.w.c[k]||0, b = stats.b.c[k]||0;
    if ((k === 'forced' || k === 'brill' || k === 'great' || k === 'miss') && !a && !b) continue;
    h += `<div class="lab">${badgeSVG(k)} ${CLS[k].label}</div><div class="num">${a}</div><div class="num">${b}</div>`;
  }
  h += '<div class="sep"></div>';
  const phIcon = arr => { if (!arr.length) return '<span class="muted">–</span>'; const m = arr.reduce((s,x)=>s+x,0)/arr.length; const k = m >= 90 ? 'best' : m >= 80 ? 'exc' : m >= 70 ? 'good' : m >= 55 ? 'inacc' : m >= 40 ? 'mist' : 'blun'; return `<span title="${m.toFixed(0)}%" style="display:inline-flex;gap:4px;align-items:center"><span style="width:16px;height:16px;display:inline-block">${badgeSVG(k)}</span>${m.toFixed(0)}</span>`; };
  for (const [ph, lbl] of [['open','Opening'],['mid','Middlegame'],['end','Endgame']]){
    if (!stats.w.ph[ph].length && !stats.b.ph[ph].length) continue;
    h += `<div class="lab">${lbl}</div><div class="num">${phIcon(stats.w.ph[ph])}</div><div class="num">${phIcon(stats.b.ph[ph])}</div>`;
  }
  $('summary').innerHTML = h;
  const km = keyMoments();
  $('keymoments').innerHTML = km.length ? '<div class="muted" style="width:100%">Key moments</div>' + km.map(i => `<span data-ply="${i}">${badgeSVG(G.cls[i].k)}${moveLabel(i)}</span>`).join('') : '';
  $('practice').disabled = analysing || !mistakesFor(me).length;
}
function keyMoments(){
  const out = [];
  for (let i = 1; i < G.positions.length; i++){ const c = G.cls[i]; if (c && ['brill','great','mist','miss','blun'].includes(c.k)) out.push(i); }
  return out;
}
function renderMoves(){
  const N = G.positions.length; let h = '<table>';
  let num = +G.positions[0].fen.split(' ')[5]; let i = 1;
  const cell = j => {
    if (j >= N) return '<td></td>';
    const p = G.positions[j], c = G.cls[j];
    return `<td><span class="mv${j===ply && !vari && !retry ?' cur':''}${c?'':' pending'}" data-ply="${j}">${c ? badgeSVG(c.k) : ''}${p.move.san}${p.spent != null ? `<span class="t">${fmtTime(p.spent)}</span>` : ''}</span></td>`;
  };
  if (G.startTurn === 'b'){ h += `<tr><td class="n">${num}.</td><td>…</td>${cell(1)}</tr>`; i = 2; num++; }
  for (; i < N; i += 2, num++) h += `<tr><td class="n">${num}.</td>${cell(i)}${cell(i+1)}</tr>`;
  h += '</table>';
  const box = $('moves'); const st = box.scrollTop; box.innerHTML = h; box.scrollTop = st;
  const cur = box.querySelector('.mv.cur');
  if (cur && !$('tab-moves').classList.contains('hidden')){ const r = cur.getBoundingClientRect(), br = box.getBoundingClientRect(); if (r.top < br.top || r.bottom > br.bottom) box.scrollTop += r.top - br.top - br.height/2; }
}
function renderPlayers(){
  const H = G.headers;
  const w = `<span class="name">♔ ${esc(H.White||'White')}</span> <span class="elo">${H.WhiteElo ? '('+esc(H.WhiteElo)+')' : ''}</span>`;
  const b = `<span class="name">♚ ${esc(H.Black||'Black')}</span> <span class="elo">${H.BlackElo ? '('+esc(H.BlackElo)+')' : ''}</span>`;
  $('topPlayer').innerHTML = flipped ? w : b; $('botPlayer').innerHTML = flipped ? b : w;
  $('result').textContent = H.Result && H.Result !== '*' ? H.Result : '';
  const p = vari ? vari.fromPly : retry ? retry.i - 1 : ply;
  $('opening').textContent = G.openingAt?.[p] || '';
}
function renderVarbar(){
  const vb = $('varbar');
  if (!vari || retry){ vb.classList.add('hidden'); return; }
  vb.classList.remove('hidden');
  const base = G.positions[vari.fromPly].fen;
  let num = +base.split(' ')[5], turn = base.split(' ')[1];
  $('varline').innerHTML = vari.moves.map((m, k) => {
    const pre = turn === 'w' ? `${num}. ` : (k === 0 ? `${num}… ` : '');
    if (turn === 'b') num++; turn = turn === 'w' ? 'b' : 'w';
    return `<span data-vi="${k}" class="${k === vari.idx ? 'cur' : ''}">${pre}${m.san}</span>`;
  }).join(' ');
  const cur = $('varline').querySelector('.cur'); cur?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
let rq = false;
function scheduleRender(){ if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; render(); }); }
function render(){
  if (!G) return;
  renderPlayers(); renderBoard(); renderEvalBar(); renderVerdict(); renderEngineLines(); renderGraph(); renderSummary(); renderMoves(); renderVarbar();
}
function go(p){ if (!G) return; vari = null; selected = null; ply = Math.max(0, Math.min(G.positions.length-1, p)); render(); refreshLive(); }

async function refreshLive(){
  if (!G || analysing || retry) return;
  const fen = curState().fen;
  if (settings.threats){
    const c = new Chess(fen);
    if (!c.in_check() && !c.game_over()){
      const tf = flipTurn(fen);
      if (!threat || threat.fen !== fen){
        threat = { fen, best: null };
        getPool().then(p => p.run(tf, 12, 1)).then(r => { if (threat && threat.fen === fen){ threat.best = r?.best || null; renderBoardArrowsOnly(); } });
      }
    } else threat = { fen, best: null };
  }
  if (settings.live) Live.analyse(fen); else await Live.stop();
}

/* =============== chess.com games =============== */
const CC = { games: [], loading: false, blocked: false };
const DRAWS = new Set(['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient']);
async function ccFetch(url){
  for (let attempt = 0; attempt < 3; attempt++){
    const r = await fetch(url);
    if (r.status === 429){ await new Promise(res => setTimeout(res, 1200 * (attempt + 1))); continue; }
    if (r.status === 404) throw Object.assign(new Error('notfound'), { code: 404 });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  throw new Error('Chess.com is rate-limiting requests. Try again in a minute.');
}
async function loadCCGames(){
  const user = $('ccUser').value.trim().toLowerCase();
  if (!user || CC.loading) return;
  try { localStorage.setItem('gr_cc', user); } catch {}
  if (!$('me').value.trim()) $('me').value = user;
  CC.loading = true; $('glist').innerHTML = '<div class="muted">Loading games…</div>';
  try {
    // sequential requests (chess.com rate-limits parallel ones)
    const arch = await ccFetch(`https://api.chess.com/pub/player/${encodeURIComponent(user)}/games/archives`);
    const months = (arch.archives || []).slice(-2).reverse();
    let games = [];
    for (const m of months){
      const j = await ccFetch(m);
      games = games.concat(j.games || []);
      if (games.length >= 25) break;
    }
    CC.games = games.filter(g => (g.rules || 'chess') === 'chess' && g.pgn).sort((a,b) => b.end_time - a.end_time).slice(0, 30);
    CC.blocked = false;
  } catch (e){
    CC.games = [];
    if (e.code === 404) $('glist').innerHTML = `<div class="muted">No chess.com account called "${esc(user)}".</div>`;
    else if (e instanceof TypeError){ CC.blocked = true; }
    else $('glist').innerHTML = `<div class="muted">Couldn't load games: ${esc(e.message)}</div>`;
    CC.loading = false; if (CC.blocked) renderCCGames(); return;
  }
  CC.loading = false; renderCCGames();
}
function ccResultFor(g, user){
  const me = g.white.username.toLowerCase() === user ? g.white : g.black;
  return me.result === 'win' ? 'W' : DRAWS.has(me.result) ? 'D' : 'L';
}
function renderCCGames(){
  const box = $('glist');
  if (CC.blocked){
    box.innerHTML = `<div class="muted">This copy of the page isn't allowed to contact chess.com. Use the hosted version to load games automatically, or paste a PGN below.</div>`;
    $('latest').disabled = true; return;
  }
  const user = $('ccUser').value.trim().toLowerCase();
  if (!CC.games.length){ box.innerHTML = '<div class="muted">No recent games found (chess.com can take a little while to publish a just-finished game).</div>'; $('latest').disabled = true; return; }
  $('latest').disabled = false;
  const reviewed = new Set(loadHistory().map(h => (h.pgn.match(/\[Link "([^"]+)"\]/) || [])[1]).filter(Boolean));
  const ago = t => { const d = (Date.now()/1000 - t); return d < 3600 ? Math.max(1, Math.round(d/60)) + 'm ago' : d < 86400 ? Math.round(d/3600) + 'h ago' : Math.round(d/86400) + 'd ago'; };
  box.innerHTML = CC.games.map((g, k) => {
    const white = g.white.username.toLowerCase() === user;
    const opp = white ? g.black : g.white, me = white ? g.white : g.black;
    const r = ccResultFor(g, user);
    const tc = { bullet: '⚡', blitz: '🔥', rapid: '⏱', daily: '☀️' }[g.time_class] || '';
    return `<div class="gi" data-k="${k}"><span class="res ${r}">${r}</span>
      <span class="who">${white ? '♔' : '♚'} vs <b>${esc(opp.username)}</b> <span class="muted">(${opp.rating})</span>${reviewed.has(g.url) ? ' <span class="rv">· reviewed</span>' : ''}</span>
      <span class="meta">${tc} ${esc(g.time_class)} · ${me.rating}<br>${ago(g.end_time)}</span></div>`;
  }).join('');
}
function openCCGame(k){
  const g = CC.games[k]; if (!g) return;
  const hist = loadHistory().find(h => h.pgn.includes(`[Link "${g.url}"]`));
  if (hist){ openSaved(hist.id); return; }
  $('pgn').value = g.pgn;
  analyse();
  window.scrollTo({ top: $('inputCard').offsetTop - 8, behavior: 'smooth' });
}

/* =============== history =============== */
function loadHistory(){ try { return JSON.parse(localStorage.getItem('gr_games') || '[]'); } catch { return []; } }
function saveHistory(list){ try { localStorage.setItem('gr_games', JSON.stringify(list.slice(0, 40))); } catch { try { localStorage.setItem('gr_games', JSON.stringify(list.slice(0, 15))); } catch {} } }
function saveGame(){
  const id = fnv(G.positions.map(p => p.move ? p.move.san : '').join(' ') + (G.headers.White||'') + (G.headers.Date||''));
  const acc = gameAccuracy();
  const evs = G.evals.map(e => e ? { c: e.cp, m: e.mate, w: e.winner, b: e.best, p: (e.pv||[]).slice(0,10).join(' '), s: e.second ? { c: e.second.cp, m: e.second.mate } : undefined } : null);
  const counts = {}; for (const c of G.cls) if (c) { counts[c.mover + c.k] = (counts[c.mover + c.k]||0) + 1; }
  const entry = { id, at: Date.now(), white: G.headers.White, black: G.headers.Black, result: G.headers.Result, date: G.headers.Date, accW: acc.w, accB: acc.b, counts, pgn: G.pgn, evs, mode: $('depth').value };
  const list = loadHistory().filter(g => g.id !== id); list.unshift(entry); saveHistory(list);
  renderHistory(); if (CC.games.length) renderCCGames();
}
async function openSaved(id){
  const g = loadHistory().find(x => x.id === id); if (!g) return;
  await openingsReady;
  runId++; await Live.stop();
  try { G = parsePGN(g.pgn); } catch (e){ showErr(e.message); return; }
  $('pgn').value = g.pgn;
  markBook();
  G.evals = g.evs.map((e, i) => {
    if (!e) return null;
    const ev = { pv: e.p ? e.p.split(' ') : [], best: e.b || null };
    if (e.m != null) ev.mate = e.m; else ev.cp = e.c ?? 0;
    if (e.w) ev.winner = e.w;
    ev.wcp = ev.mate === 0 && ev.winner ? (ev.winner === 'w' ? MATE_CP : -MATE_CP) : toCp(ev);
    if (e.s){ ev.second = e.s.m != null ? { mate: e.s.m } : { cp: e.s.c ?? 0 }; ev.second.wcp = toCp(ev.second); }
    return ev;
  });
  classifyAll();
  ply = 0; vari = null; retry = null; analysing = false; flipped = mySide() === 'b';
  $('main').classList.remove('hidden'); $('histOnly').classList.add('hidden'); $('progRow').style.display = 'none';
  render(); refreshLive(); window.scrollTo({ top: $('main').offsetTop - 8, behavior: 'smooth' });
}
function renderHistory(){
  const list = loadHistory(); const me = myName();
  const html = list.length ? list.map(g => {
    const side = me && (g.white||'').toLowerCase() === me ? 'w' : me && (g.black||'').toLowerCase() === me ? 'b' : null;
    const accTxt = side ? `you ${g[side === 'w' ? 'accW' : 'accB']?.toFixed(1) ?? '–'}%` : `${g.accW?.toFixed(0) ?? '–'} / ${g.accB?.toFixed(0) ?? '–'}`;
    return `<div class="g" data-id="${g.id}"><div><b>${esc(g.white)}</b> vs <b>${esc(g.black)}</b> <span class="muted">${esc(g.result||'')}</span><br><span class="muted">${esc(g.date||'')} · ${accTxt}</span></div><span class="x" data-del="${g.id}" title="Remove">✕</span></div>`;
  }).join('') : '<div class="muted">Reviewed games are saved here on this device.</div>';
  // insights for the user
  let ins = '';
  if (me){
    const mine = list.map(g => { const s = (g.white||'').toLowerCase() === me ? 'w' : (g.black||'').toLowerCase() === me ? 'b' : null; return s ? { s, acc: s === 'w' ? g.accW : g.accB, bl: g.counts?.[s+'blun'] || 0, mi: (g.counts?.[s+'mist'] || 0) + (g.counts?.[s+'miss'] || 0), res: g.result } : null; }).filter(Boolean);
    if (mine.length){
      const avg = mine.reduce((s,x)=>s+(x.acc||0),0)/mine.length;
      const bl = mine.reduce((s,x)=>s+x.bl,0)/mine.length, mi = mine.reduce((s,x)=>s+x.mi,0)/mine.length;
      const wins = mine.filter(x => (x.s === 'w' && x.res === '1-0') || (x.s === 'b' && x.res === '0-1')).length;
      ins = `<div class="muted" style="margin-bottom:6px">Your last ${mine.length} reviewed game${mine.length>1?'s':''}</div><div class="ins"><div><b>${avg.toFixed(1)}</b><span>avg accuracy</span></div><div><b>${bl.toFixed(1)}</b><span>blunders / game</span></div><div><b>${mi.toFixed(1)}</b><span>mistakes / game</span></div></div><div class="muted" style="margin-bottom:8px">Won ${wins} of ${mine.length}</div>`;
    }
  } else if (list.length) ins = '<div class="muted" style="margin-bottom:8px">Enter your username above to see your personal stats.</div>';
  for (const [a, b] of [['history','insights'],['history2','insights2']]){ $(a).innerHTML = html; $(b).innerHTML = ins; }
  if (!G) $('histOnly').classList.toggle('hidden', !list.length);
}
function historyClick(e){
  const del = e.target.closest('[data-del]');
  if (del){ e.stopPropagation(); saveHistory(loadHistory().filter(g => g.id !== del.dataset.del)); renderHistory(); return; }
  const g = e.target.closest('.g'); if (g) openSaved(g.dataset.id);
}

/* =============== annotated PGN =============== */
function annotatedPGN(){
  const H = G.headers; let out = '';
  for (const [k,v] of Object.entries(H)) out += `[${k} "${String(v).replace(/"/g,'\\"')}"]\n`;
  out += `[Annotator "Stockfish 19 (Game Review)"]\n\n`;
  let num = +G.positions[0].fen.split(' ')[5]; const toks = [];
  for (let i = 1; i < G.positions.length; i++){
    const p = G.positions[i], m = p.move, c = G.cls[i], ev = G.evals[i];
    let t = m.color === 'w' ? `${num}. ` : (i === 1 ? `${num}... ` : '');
    t += m.san + (c && CLS[c.k].nag ? ' ' + CLS[c.k].nag : '');
    const comm = [];
    if (ev) comm.push(`[%eval ${ev.mate != null ? '#' + ev.mate : (ev.cp/100).toFixed(2)}]`);
    if (p.clk != null) comm.push(`[%clk ${Math.floor(p.clk/3600)}:${String(Math.floor(p.clk%3600/60)).padStart(2,'0')}:${String(Math.floor(p.clk%60)).padStart(2,'0')}]`);
    if (c && (BAD.has(c.k) || c.k === 'brill' || c.k === 'great')){
      const prev = G.evals[i-1];
      let txt = CLS[c.k].label + '.';
      if (BAD.has(c.k) && prev?.best) txt += ` ${sanOf(G.positions[i-1].fen, prev.best)} was best.`;
      comm.push(txt);
    }
    if (comm.length) t += ` { ${comm.join(' ')} }`;
    if (c && BAD.has(c.k) && G.evals[i-1]?.pv?.length){
      const pf = G.positions[i-1].fen; t += ` (${uciLineToSan(pf, G.evals[i-1].pv, 6).replace(/…/g, '...')})`;
      if (m.color === 'w') t += ` ${num}...`;
    }
    toks.push(t);
    if (m.color === 'b') num++;
  }
  out += toks.join(' ') + ' ' + (H.Result || '*');
  return out;
}

/* =============== events =============== */
$('go').onclick = analyse;
$('stop').onclick = () => { runId++; poolPromise?.then(p => p.cancel()); analysing = false; $('go').disabled = false; setStatus('Stopped'); render(); };
$('first').onclick = () => { if (retry) return; go(0); };
$('prev').onclick = () => {
  if (retry || !G) return;
  if (vari){ if (vari.idx >= 0){ vari.idx--; selected = null; render(); refreshLive(); } else { const p = vari.fromPly; go(p - 1 >= 0 ? p - 1 : 0); } return; }
  go(ply - 1);
};
$('next').onclick = () => {
  if (retry || !G) return;
  if (vari){ if (vari.idx < vari.moves.length - 1){ vari.idx++; selected = null; render(); refreshLive(); } return; }
  go(ply + 1);
};
$('last').onclick = () => { if (retry || !G) return; if (vari){ vari.idx = vari.moves.length-1; render(); refreshLive(); return; } go(G.positions.length-1); };
$('flip').onclick = () => { flipped = !flipped; render(); };
$('exitVar').onclick = () => { if (vari) go(vari.fromPly); };
$('varline').addEventListener('click', e => { const s = e.target.closest('[data-vi]'); if (s){ vari.idx = +s.dataset.vi; render(); refreshLive(); } });
$('moves').addEventListener('click', e => { const t = e.target.closest('.mv'); if (t && !retry) go(+t.dataset.ply); });
$('keymoments').addEventListener('click', e => { const t = e.target.closest('[data-ply]'); if (t && !retry) go(+t.dataset.ply); });
$('graph').addEventListener('click', e => { if (!G || retry) return; const r = e.currentTarget.getBoundingClientRect(); go(Math.round((e.clientX - r.left)/r.width * (G.positions.length-1))); });
$('elines').addEventListener('click', e => { const l = e.target.closest('[data-uci]'); if (l){ const u = l.dataset.uci; playMove(u.slice(0,2), u.slice(2,4), u[4]); } });
$('verdictCard').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act; const km = keyMoments();
  if (a === 'retry') startRetry(ply);
  else if (a === 'nextkey'){ const n = km.find(i => i > ply); if (n) go(n); }
  else if (a === 'prevkey'){ const n = [...km].reverse().find(i => i < ply); if (n) go(n); }
  else if (a === 'rhint') retryHint();
  else if (a === 'rsol') retrySolution();
  else if (a === 'rnext') retryNext();
  else if (a === 'rexit') exitRetry();
});
$('practice').onclick = () => { const list = mistakesFor(mySide()); if (list.length){ const [f, ...rest] = list; startRetry(f, rest); window.scrollTo({ top: $('main').offsetTop - 8, behavior: 'smooth' }); } };
$('copyPgn').onclick = async () => {
  const txt = annotatedPGN();
  try { await navigator.clipboard.writeText(txt); $('copyPgn').textContent = 'Copied ✓'; setTimeout(() => $('copyPgn').textContent = 'Copy annotated PGN', 1500); }
  catch { $('modalText').value = txt; $('modal').classList.remove('hidden'); $('modalText').select(); }
};
$('modalClose').onclick = () => $('modal').classList.add('hidden');
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('tabs').children) x.classList.toggle('on', x === b); for (const t of ['summary','moves','history']) $('tab-'+t).classList.toggle('hidden', t !== b.dataset.tab); if (b.dataset.tab === 'moves') renderMoves(); });
$('liveOn').onchange = e => { settings.live = e.target.checked; try { localStorage.setItem('gr_live', settings.live ? '1' : '0'); } catch {} render(); refreshLive(); };
$('threats').onchange = e => { settings.threats = e.target.checked; threat = null; render(); refreshLive(); };
$('history').addEventListener('click', historyClick); $('history2').addEventListener('click', historyClick);
$('me').addEventListener('change', () => { try { localStorage.setItem('gr_me', $('me').value); } catch {} renderHistory(); if (G) render(); });
document.addEventListener('keydown', e => {
  if (!G || ['TEXTAREA','INPUT','SELECT'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowLeft'){ $('prev').click(); e.preventDefault(); }
  else if (e.key === 'ArrowRight'){ $('next').click(); e.preventDefault(); }
  else if (e.key === 'Home') $('first').click();
  else if (e.key === 'End') $('last').click();
  else if (e.key === 'f' || e.key === 'F') $('flip').click();
  else if (e.key === 'Escape'){ if (retry) exitRetry(); else if (vari) go(vari.fromPly); }
});
$('glist').addEventListener('click', e => { const g = e.target.closest('.gi'); if (g) openCCGame(+g.dataset.k); });
$('latest').onclick = () => openCCGame(0);
$('reloadGames').onclick = loadCCGames;
$('ccUser').addEventListener('change', loadCCGames);
$('sample').onclick = () => {
  $('pgn').value = `[Event "Paris Opera"]
[Site "Paris FRA"]
[Date "1858.11.02"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7
8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7
14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`;
};
initBoardEvents();
try {
  const p = localStorage.getItem('gr_pgn'); if (p) $('pgn').value = p;
  const m = localStorage.getItem('gr_me'); if (m) $('me').value = m;
  if (localStorage.getItem('gr_live') === '0'){ settings.live = false; $('liveOn').checked = false; }
} catch {}
try { const u = localStorage.getItem('gr_cc'); if (u) $('ccUser').value = u; } catch {}
if (!$('me').value.trim()) $('me').value = $('ccUser').value;
renderHistory();
loadCCGames();
getPool().catch(() => {});

window.CR={getPool,pieceSVG,openSaved};
