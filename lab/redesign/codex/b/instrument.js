const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
canvas.hidden = false;
const buttons = document.querySelectorAll('button');
const waves = [
  x => Math.sin(x),
  x => 2 * Math.asin(Math.sin(x)) / Math.PI,
  x => Math.tanh(5 * Math.sin(x))
];
let wave = waves[0];
let phase = 0;

function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  ctx.translate(0, h / 2);
  ctx.fillStyle = '#69817a';
  for (let x = 0; x < w; x += 10) {
    const tick = x % 100 ? 2 : 8;
    ctx.fillRect(x, -tick / 2, 1, tick);
  }

  // Fan out the phase along a tapered envelope.
  for (let line = 0; line < 46; line++) {
    const t = line / 45;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      const gain = Math.sin(Math.PI * u) ** 2;
      const angle = u * 17 + phase + t * (3 + 5 * u);
      ctx.lineTo(x, wave(angle) * h * (.09 + gain * .37) * (1 - .55 * t));
    }
    ctx.strokeStyle = 'rgba(144,255,208,' + (.78 - .64 * t) + ')';
    ctx.stroke();
  }
}
buttons.forEach((button, index) => {
  button.onclick = () => {
    wave = waves[index];
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    draw();
  };
});
document.querySelector('.modes').hidden = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let pending = false;
canvas.onpointermove = event => {
  if (reduced.matches) return;
  phase = event.clientX / innerWidth * Math.PI;
  if (!pending) requestAnimationFrame(() => { draw(); pending = false; });
  pending = true;
};
new ResizeObserver(draw).observe(canvas);
draw();
