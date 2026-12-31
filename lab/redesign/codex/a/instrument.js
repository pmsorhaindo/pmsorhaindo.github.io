const slider = document.querySelector('input');
const coil = document.querySelector('#coil');
slider.parentElement.hidden = false;
slider.addEventListener('input', () => {
  coil.setAttribute('transform', 'rotate(' + slider.value + ')');
  document.querySelector('output').value = slider.value + '°';
});
