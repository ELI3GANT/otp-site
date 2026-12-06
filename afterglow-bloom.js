(() => {
  const hero = document.querySelector('[data-fallback]');
  if (hero) {
    const fallback = () => {
      if (hero.getAttribute('src') !== hero.dataset.fallback) hero.setAttribute('src', hero.dataset.fallback);
      else hero.hidden = true;
    };
    hero.addEventListener('error', fallback);
    if (hero.complete && !hero.naturalWidth) fallback();
  }

  const buttons = [...document.querySelectorAll('.picker button')];
  const picked = document.querySelector('.picked');
  const title = picked?.querySelector('h3');
  const description = picked?.querySelector('p');
  const selectionText = picked?.querySelector('.selection-text');
  const paletteInput = document.getElementById('palette-preview');
  const brief = document.getElementById('consult-result');
  if (!picked || !title || !description || !selectionText || !paletteInput || !brief) return;

  const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
  let animationFrame = 0;
  function activate(button) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    picked.dataset.palette = button.dataset.palette;
    title.textContent = button.dataset.title;
    description.textContent = button.dataset.description;
    cancelAnimationFrame(animationFrame);
    selectionText.classList.remove('changed');
    if (!motionOff.matches) {
      animationFrame = requestAnimationFrame(() => {
        animationFrame = requestAnimationFrame(() => selectionText.classList.add('changed'));
      });
    }
  }

  buttons.forEach(button => button.addEventListener('click', () => activate(button)));
  document.querySelector('[data-carry-palette]')?.addEventListener('click', () => {
    paletteInput.value = title.textContent;
    brief.hidden = true;
    brief.textContent = '';
  });

  [...document.querySelectorAll('input[name="occasion"]'), paletteInput].forEach(control => {
    control.addEventListener('change', () => {
      brief.hidden = true;
      brief.textContent = '';
    });
  });

  document.getElementById('preview-consultation')?.addEventListener('click', () => {
    const occasion = document.querySelector('input[name="occasion"]:checked')?.value;
    if (!occasion) return;
    brief.hidden = false;
    brief.textContent = `Your sample brief: ${occasion}, in the ${paletteInput.value} palette. Nothing was sent or booked.`;
  });
})();
