// Chart recorder: scrolling feeds the paper, scroll speed drives the pen.
//
// The trace is stored per slice of document height, so it stays where it was
// written. Reading down is one layer, going back up is a second, fainter one.

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
root.classList.add('js');

const canvas = $('ink');
const ctx = canvas.getContext('2d');
const chart = canvas.parentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const SLICE = 2;                       // document pixels per stored sample
const PEN = { stiffness: 900, damping: 0.28 };   // a light galvanometer: quick, rings a little
const REST = 0.5;                      // resting position across the lane
const COLOUR = { pen: '#1f35ff', back: '#8d9bff', arm: '#1b2559' };

let down = [];                         // [low, high] deflection for each slice
let up = [];
let size = { w: 0, h: 0, page: 0 };
let pen = { y: 0, x: 0, v: 0, force: 0 };
let running = false;
let last = 0;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ---------- Geometry ---------- */

// The pen sits high in the window at the top of the page and low at the end,
// so the record starts under the header and finishes at the foot.
function penHeight() {
  const travel = Math.max(1, size.page - size.h);
  const progress = clamp(scrollY / travel, 0, 1);
  return scrollY + size.h * (0.62 + 0.3 * progress);
}

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  const page = document.body.offsetHeight;
  if (size.page && page !== size.page) {      // text reflowed: stretch the record to fit
    down = stretch(down, page / size.page);
    up = stretch(up, page / size.page);
  }
  size = { w: canvas.clientWidth, h: canvas.clientHeight, page };
  canvas.width = size.w * scale;
  canvas.height = size.h * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  pen.y = penHeight();
  draw();
}

function stretch(layer, ratio) {
  const out = [];
  for (let i = 0; i < layer.length * ratio; i++) out[i] = layer[Math.floor(i / ratio)];
  return out;
}

/* ---------- Writing ---------- */

function mark(layer, y, x) {
  const i = Math.max(0, Math.round(y / SLICE));
  const slice = layer[i];
  if (!slice) layer[i] = [x, x];
  else { slice[0] = Math.min(slice[0], x); slice[1] = Math.max(slice[1], x); }
}

// A recorder is calibrated before use: three square pulses of known height.
function calibrate(end) {
  let before = 0;
  for (let y = 0; y < end; y += SLICE) {
    const t = y / end;
    const pulse = t > 0.3 && t < 0.65 && Math.floor((t - 0.3) / 0.07) % 2 === 0;
    const x = pulse && !reduced ? 0.5 : 0;
    mark(down, y, x);
    if (x !== before) mark(down, y, before);     // the vertical edge of the pulse
    before = x;
  }
}

function step(dt) {
  const a = PEN.stiffness * (pen.force - pen.x) - 2 * PEN.damping * Math.sqrt(PEN.stiffness) * pen.v;
  pen.v += a * dt;
  pen.x = clamp(pen.x + pen.v * dt, -1, 1);
}

function frame(now) {
  const dt = clamp((now - last) / 1000, 0.001, 0.05);
  last = now;
  const from = pen.y;
  const to = penHeight();
  const speed = (to - from) / dt;                       // pixels a second
  pen.force = reduced ? 0 : Math.tanh(speed / 1700) * 0.9;

  // Fast scrolling skips many slices per frame, so simulate between them.
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) / SLICE));
  const layer = to < from ? up : down;
  for (let i = 1; i <= steps; i++) {
    if (!reduced) step(dt / steps);
    mark(layer, from + ((to - from) * i) / steps, pen.x);
  }
  pen.y = to;
  draw();

  const still = Math.abs(speed) < 1 && Math.abs(pen.x) < 0.002 && Math.abs(pen.v) < 0.02;
  if (still) running = false;
  else requestAnimationFrame(frame);
}

function wake() {
  if (running) return;
  running = true;
  last = performance.now() - 16;
  requestAnimationFrame(frame);
}

/* ---------- Drawing ---------- */

function draw() {
  const { w, h } = size;
  const px = (x) => w * REST + x * w * 0.46;
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = 'round';

  const first = Math.max(0, Math.floor(scrollY / SLICE) - 1);
  const final = Math.ceil((scrollY + h) / SLICE) + 1;
  for (const [layer, colour, width] of [[up, COLOUR.back, 1], [down, COLOUR.pen, 1.75]]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    let joined = false;
    let at = 0;
    for (let i = first; i <= final; i++) {
      const slice = layer[i];
      if (!slice) { joined = false; continue; }
      const y = i * SLICE - scrollY;
      // Enter each slice at whichever end is nearer, so vertical edges stay square.
      const flip = joined && Math.abs(slice[1] - at) < Math.abs(slice[0] - at);
      const [near, far] = flip ? [slice[1], slice[0]] : slice;
      ctx[joined ? 'lineTo' : 'moveTo'](px(near), y);
      if (far !== near) ctx.lineTo(px(far), y);
      at = far;
      joined = true;
    }
    ctx.stroke();
  }

  // The arm reaches in from the right edge.
  const y = pen.y - scrollY;
  const x = px(pen.x);
  ctx.strokeStyle = ctx.fillStyle = COLOUR.arm;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w, y);
  ctx.lineTo(x + 9, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 11, y - 4.5);
  ctx.lineTo(x + 11, y + 4.5);
  ctx.fill();
}

/* ---------- Input ---------- */

const visit = { start: performance.now(), paper: 0, turns: 0, pause: 0, moved: performance.now(), y: scrollY, turn: scrollY, way: 1 };

addEventListener('scroll', () => {
  const now = performance.now();
  const delta = scrollY - visit.y;
  visit.paper += Math.abs(delta);
  visit.pause = Math.max(visit.pause, now - visit.moved);
  visit.moved = now;
  visit.y = scrollY;
  // A turn counts once you have gone 80 px the other way.
  if ((scrollY - visit.turn) * visit.way > 0) visit.turn = scrollY;
  else if (Math.abs(scrollY - visit.turn) > 80) { visit.way *= -1; visit.turn = scrollY; visit.turns++; }
  wake();
}, { passive: true });

if (!reduced) {
  // The bench is not perfectly still: cursor movement and focus reach the pen too.
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pen.v = clamp(pen.v + (e.movementX / innerWidth) * 22, -14, 14);
    wake();
  }, { passive: true });
  addEventListener('focusin', () => { pen.v += 9; wake(); });
}

/* ---------- The visitor's own reading ---------- */

function report() {
  const now = performance.now();
  const seconds = Math.floor((now - visit.start) / 1000);
  const screens = visit.paper / innerHeight;
  $('v-time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  $('v-paper').textContent = `${screens.toFixed(1)} screens`;
  $('v-turns').textContent = visit.turns;
  $('v-pause').textContent = `${Math.round(Math.max(visit.pause, now - visit.moved) / 1000)} s`;
}

$('visit').hidden = false;
if (reduced) $('how').textContent = 'The chart marks how far you have read. The pen is held still because you prefer reduced motion.';
let timer;
new IntersectionObserver(([entry]) => {
  clearInterval(timer);
  if (!entry.isIntersecting) return;
  report();
  timer = setInterval(report, 1000);
}).observe($('visit'));

/* ---------- Start ---------- */

new ResizeObserver(resize).observe(chart);
resize();
calibrate(pen.y);
if (!reduced) pen.v = 12;
wake();
