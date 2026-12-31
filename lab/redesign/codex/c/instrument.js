// Project sampled surfaces onto a dot grid. Keep the SVGs without JS.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slider = document.querySelector("input");
const phase = () => slider.value * Math.PI / 180;
document.querySelectorAll('article svg').forEach((svg, index) => {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 600;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  svg.replaceWith(canvas);
  ctx.translate(450, 300);
  ctx.fillStyle = '#164bea';

  function draw(angle) {
    ctx.clearRect(-450, -300, 900, 600);
    for (let i = -24; i <= 24; i++) {
      for (let j = -17; j <= 17; j++) {
        const u = i / 24;
        const v = j / 17;
        const z = [
          Math.sin(4 * u + 2 * v + angle),
          Math.cos(9 * Math.hypot(u, v) + angle),
          Math.sin(6 * u + angle) * Math.cos(4 * v)
        ][index];
        ctx.beginPath();
        ctx.arc(320 * u - 103 * v, 130 * v + 50 * u - 100 * z,
          4.7 + 2.8 * z, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
  slider.parentElement.hidden = false;
  slider.addEventListener("input", () => draw(phase()));
  draw(phase());
  canvas.onpointermove = event => {
    if (!reduced.matches) draw(phase() + 4 * (event.offsetX / canvas.clientWidth - .5));
  };
  canvas.onpointerleave = () => draw(phase());
});
