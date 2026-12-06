'use strict';
const box = document.querySelector('.hyh-compare');
if (box) {
  const controls = box.querySelector('.hyh-control');
  const input = controls.querySelector('input');
  const divider = box.querySelector('.hyh-divider');
  const presets = [...box.querySelectorAll('button[data-position]')];
  const render = () => {
    const n = Number(input.value);
    box.style.setProperty('--split', n + '%');
    input.setAttribute('aria-valuetext', n === 100 ? 'Before only' : n === 0 ? 'Rebuild only' : n + ' percent before');
    divider.hidden = n === 0 || n === 100;
    presets.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.position) === n)));
  };
  input.addEventListener('input', render);
  presets.forEach(button => button.addEventListener('click', () => { input.value = button.dataset.position; render(); }));
  box.setAttribute('data-compare-ready', '');
  controls.hidden = false;
  render();
}
