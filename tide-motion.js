(() => {
  const hero = document.querySelector('.hero-art[data-tide-fallback]');
  if (hero) {
    const fallback = () => {
      const source = hero.dataset.tideFallback;
      if (source && !hero.src.endsWith(source)) hero.src = source;
    };
    hero.addEventListener('error', fallback);
    if (hero.complete && !hero.naturalWidth) fallback();
  }
  const compare = document.querySelector('.tide-compare');
  const compareWindow = compare?.querySelector('.compare-window');
  const slider = document.getElementById('tide-compare-range');
  const readout = document.getElementById('tide-reveal-text');
  if (compare && slider && readout) {
    const updateComparison = () => {
      const value = slider.valueAsNumber;
      if (!Number.isFinite(value)) return;
      compare.style.setProperty('--reveal', (100 - value) + '%');
      const label = value + '% after';
      readout.value = label;
      slider.setAttribute('aria-valuetext', label);
    };
    slider.addEventListener('input', updateComparison);
    if (compareWindow) {
      const revealAt = (event) => {
        const {left, width} = compareWindow.getBoundingClientRect();
        if (!width) return;
        slider.value = Math.min(100, Math.max(0, Math.round(100 * (1 - (event.clientX - left) / width))));
        updateComparison();
      };
      compareWindow.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        compareWindow.setPointerCapture(event.pointerId);
        revealAt(event);
      });
      compareWindow.addEventListener('pointermove', (event) => {
        if (compareWindow.hasPointerCapture(event.pointerId)) revealAt(event);
      });
    }
    updateComparison();
  }
  const picks = [...document.querySelectorAll('.tide-pick')];
  const selection = document.getElementById('tide-selection');
  const vehicle = document.getElementById('tide-vehicle');
  const preview = document.getElementById('tide-quote-button');
  const result = document.getElementById('tide-quote-result');
  if (!selection || !vehicle || !preview || !result) return;
  let service = '';
  const syncPreview = () => {
    if (result.hidden) return;
    result.textContent = service && vehicle.value
      ? 'Sample inquiry: ' + service + ' · ' + vehicle.value + '. Nothing was sent.'
      : 'Choose a service above and a vehicle type to preview the inquiry. Nothing was sent.';
  };
  for (const pick of picks) {
    pick.addEventListener('click', () => {
      service = pick.dataset.service;
      for (const button of picks) {
        const chosen = button === pick;
        button.setAttribute('aria-pressed', String(chosen));
        button.firstChild.textContent = chosen ? 'Selected ' : 'Select ';
        button.lastElementChild.textContent = chosen ? '✓' : '＋';
      }
      selection.textContent = service;
      syncPreview();
    });
  }
  vehicle.addEventListener('change', syncPreview);
  preview.addEventListener('click', () => {
    result.hidden = false;
    syncPreview();
  });
})();
