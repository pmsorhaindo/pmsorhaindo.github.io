// Regulator: a second-order control loop holds the width axis of the heading.
//
//   acceleration = stiffness * (setPoint - x) - 2 * damping * sqrt(stiffness) * velocity
//
// x runs from 0 to 1 and maps to the font's width axis (62 to 125).
// The same response is sampled into a CSS linear() easing for the rest of the page.

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
root.classList.add('js');

const plant = $('name');
const canvas = $('trace');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dark = matchMedia('(prefers-color-scheme: dark)');

const STEP = 1 / 240;        // seconds per simulation step
const SAMPLES = 480;         // four seconds of history at 120 samples a second
const toWidth = (x) => 62 + x * 63;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const loop = { set: 0.62, stiffness: 140, damping: 0.42, x: 0.62, v: 0 };
let history = [];            // [set point, measured] pairs, oldest first
let running = false;
let last = 0;
let owed = 0;
let tick = 0;

function advance(s) {
  const a = s.stiffness * (s.set - s.x) - 2 * s.damping * Math.sqrt(s.stiffness) * s.v;
  s.v += a * STEP;
  s.x += s.v * STEP;
}

function record() {
  history.push([loop.set, loop.x]);
  if (history.length > SAMPLES) history.shift();
}

function settled() {
  return Math.abs(loop.set - loop.x) < 0.0008 && Math.abs(loop.v) < 0.004;
}

/* ---------- Output ---------- */

function show() {
  const x = clamp(loop.x, 0, 1);
  const error = Math.round(toWidth(loop.set)) - Math.round(toWidth(x));
  plant.style.setProperty('--width', toWidth(x).toFixed(2));
  $('now').textContent = Math.round(toWidth(x));
  $('err').textContent = error > 0 ? `+${error}` : String(error).replace('-', '\u2212');
  draw();
}

let colour = {};
function readColours() {
  const css = getComputedStyle(root);
  for (const name of ['ink', 'hair', 'signal']) colour[name] = css.getPropertyValue(`--${name}`).trim();
}

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}

function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const px = (i) => w - (history.length - 1 - i) * (w / (SAMPLES - 1));
  const py = (x) => h - 10 - x * (h - 20);

  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = colour.hair;
  ctx.beginPath();
  for (let i = 1; i < 8; i++) { const x = Math.round((w * i) / 8) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let i = 1; i < 4; i++) { const y = Math.round((h * i) / 4) + 0.5; ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();

  for (const [column, stroke, width] of [[0, colour.signal, 1], [1, colour.ink, 2]]) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    history.forEach((pair, i) => ctx.lineTo(px(i), py(pair[column])));
    ctx.stroke();
  }
}

/* ---------- Running the loop ---------- */

function frame(now) {
  owed += Math.min((now - last) / 1000, 0.05);
  last = now;
  while (owed >= STEP) {
    advance(loop);
    if (tick++ % 2 === 0) record();
    owed -= STEP;
  }
  if (settled()) { loop.x = loop.set; loop.v = 0; running = false; }
  show();
  if (running) requestAnimationFrame(frame);
}

function wake() {
  if (reduced.matches) return solve();
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

// Reduced motion: compute the whole response at once and show the result, not the movement.
function solve() {
  for (let i = 0; i < 240 * 3; i++) {
    advance(loop);
    if (i % 2 === 0) record();
  }
  loop.x = loop.set;
  loop.v = 0;
  show();
}

/* ---------- The page borrows the loop's response ---------- */

function publishEasing() {
  const s = { ...loop, set: 1, x: 0, v: 0 };
  const curve = [0];
  let quiet = 0;
  while (quiet < 24 && curve.length < 480) {   // stop after 0.1 s inside 0.5 %
    advance(s);
    curve.push(s.x);
    quiet = Math.abs(1 - s.x) < 0.005 ? quiet + 1 : 0;
  }
  const points = Array.from({ length: 41 }, (_, i) => curve[Math.round((i / 40) * (curve.length - 1))]);
  points[40] = 1;
  root.style.setProperty('--ease', `linear(${points.map((p) => +p.toFixed(3)).join(',')})`);
  root.style.setProperty('--time', `${Math.round(curve.length * STEP * 1000)}ms`);
}

/* ---------- Input ---------- */

$('set').addEventListener('input', (e) => {
  loop.set = e.target.value / 100;
  $('set-out').textContent = Math.round(toWidth(loop.set));
  wake();
});
$('stiff').addEventListener('input', (e) => {
  loop.stiffness = +e.target.value;
  $('stiff-out').textContent = e.target.value;
  publishEasing();
  wake();
});
$('damp').addEventListener('input', (e) => {
  loop.damping = e.target.value / 100;
  $('damp-out').textContent = loop.damping.toFixed(2);
  publishEasing();
  wake();
});

function knock(force) {
  loop.v = clamp(loop.v + force, -6, 6);
  wake();
}
$('knock').addEventListener('click', () => knock(loop.set > 0.5 ? -5 : 5));

// A cursor crossing the name pushes it in the direction of travel.
if (!reduced.matches) {
  plant.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') knock((e.movementX / innerWidth) * 14);
  });
}

// Work titles start narrow and settle to their set width when they arrive.
if (!reduced.matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('waiting');
      seen.unobserve(target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.work article').forEach((article) => {
    if (article.getBoundingClientRect().top < innerHeight) return;
    article.classList.add('waiting');
    seen.observe(article);
  });
}

/* ---------- Start ---------- */

// Browsers restore slider positions on reload, so read them rather than assume defaults.
for (const id of ['set', 'stiff', 'damp']) $(id).dispatchEvent(new Event('input'));
readColours();
dark.addEventListener('change', () => { readColours(); draw(); });
new ResizeObserver(resize).observe(canvas);

// One step response on arrival: from narrow to the set point.
history = Array.from({ length: 60 }, () => [0.2, 0.2]);
loop.x = 0.2;
wake();
