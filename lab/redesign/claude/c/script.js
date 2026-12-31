// Crosspoint: preview a pin's claim in the readout and wire its row to its column.
//
// Without this file the pins are ordinary links to the claims further down.

const $ = (id) => document.getElementById(id);
const matrix = $('matrix');
const board = matrix.parentElement;
const columns = [...matrix.tHead.rows[0].cells];

// Pins carry their grid position so arrow keys can look for the nearest neighbour.
const pins = [...matrix.querySelectorAll('.pin')].map((el) => {
  const cell = el.parentElement;
  return { el, cell, row: cell.parentElement.rowIndex, col: cell.cellIndex };
});
const pinFor = (el) => pins.find((pin) => pin.el === el);

let plugged = pins.find((pin) => pin.el.hash === '#brandwatch-systems');   // stays put
let shown = null;                                                          // follows hover and focus

function show(pin) {
  if (pin === shown) return;
  const rowHead = pin.cell.parentElement.cells[0];
  const colHead = columns[pin.col];

  matrix.querySelectorAll('.lit').forEach((el) => el.classList.remove('lit'));
  shown?.el.removeAttribute('aria-current');
  rowHead.classList.add('lit');
  colHead.classList.add('lit');
  pin.el.setAttribute('aria-current', 'true');

  $('r-row').textContent = rowHead.textContent;
  $('r-col').textContent = colHead.textContent.trim();
  $('r-claim').replaceChildren(...$(pin.el.hash.slice(1)).cloneNode(true).childNodes);
  $('r-link').href = pin.el.hash;

  shown = pin;
  wire();
}

// The wires run from each label to the pin, so they share its centre.
function wire() {
  const origin = board.getBoundingClientRect();
  const cell = shown.cell.getBoundingClientRect();
  const from = {
    x: shown.cell.parentElement.cells[0].getBoundingClientRect().right,
    y: columns[shown.col].getBoundingClientRect().bottom,
  };
  // Label text can be shorter than its column; start the row wire after it.
  const text = document.createRange();
  text.selectNodeContents(shown.cell.parentElement.cells[0]);
  from.x = Math.min(from.x, text.getBoundingClientRect().right + 10);

  const x = cell.left + cell.width / 2;
  const y = cell.top + cell.height / 2;
  const set = (name, value, unit = 'px') => board.style.setProperty(name, value.toFixed(1) + unit);
  set('--x', x - origin.left - 1);
  set('--y', y - origin.top - 1);
  set('--x0', from.x - origin.left);
  set('--y0', from.y - origin.top - 8);
  set('--w', x - from.x, '');
  set('--h', y - from.y + 8, '');
}

function plug(pin) {
  plugged.el.tabIndex = -1;
  plugged = pin;
  plugged.el.tabIndex = 0;
  show(pin);
}

// Nearest pin in the direction pressed, preferring the same row or column.
function neighbour({ row, col }, key) {
  const ahead = {
    ArrowRight: (p) => [p.col - col, p.row - row],
    ArrowLeft: (p) => [col - p.col, p.row - row],
    ArrowDown: (p) => [p.row - row, p.col - col],
    ArrowUp: (p) => [row - p.row, p.col - col],
  }[key];
  return pins
    .map((pin) => ({ pin, d: ahead(pin) }))
    .filter(({ d }) => d[0] > 0)
    .sort((a, b) => a.d[0] + Math.abs(a.d[1]) * 3 - (b.d[0] + Math.abs(b.d[1]) * 3))[0]?.pin;
}

matrix.addEventListener('pointerover', (e) => {
  const el = e.target.closest('.pin');
  if (el && e.pointerType === 'mouse') show(pinFor(el));
});
matrix.addEventListener('pointerleave', () => show(plugged));
matrix.addEventListener('focusin', (e) => plug(pinFor(e.target)));

// A click plugs the pin in. The readout then offers the link the pin used to be.
matrix.addEventListener('click', (e) => {
  const el = e.target.closest('.pin');
  if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  // Enter on a focused pin has no pointer detail: follow it to the claim.
  if (e.detail === 0) location.hash = el.hash;
  else plug(pinFor(el));
});

matrix.addEventListener('keydown', (e) => {
  if (!e.key.startsWith('Arrow') || e.altKey || e.metaKey || e.ctrlKey) return;
  const next = neighbour(pinFor(e.target), e.key);
  e.preventDefault();
  next?.el.focus();
});

pins.forEach(({ el }) => { el.tabIndex = -1; });
$('readout').hidden = false;
plug(plugged);
board.classList.add('live');
new ResizeObserver(wire).observe(board);
document.fonts?.ready.then(wire);
