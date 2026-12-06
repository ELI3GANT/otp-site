(() => {
  const picker = document.querySelector('.picker');
  const items = [...document.querySelectorAll('.menu-list li')];
  const list = document.querySelector('.menu-list');
  const status = document.getElementById('menu-status');
  const seasonal = document.querySelector('[data-show-seasonal]');
  if (!picker || !list || !status || !items.length) return;
  const buttons = [...picker.querySelectorAll('[data-filter]')];
  const select = button => {
    if (!button) return;
    const { filter } = button.dataset;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    items.forEach(item => { item.hidden = filter !== 'all' && item.dataset.kind !== filter; });
    list.dataset.active = filter;
    const count = items.filter(item => !item.hidden).length;
    status.textContent = `${button.textContent.trim()}: ${count} ${count === 1 ? 'item' : 'items'}.`;
  };
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  if (seasonal) {
    seasonal.addEventListener('click', () => {
      const espresso = buttons.find(button => button.dataset.filter === 'espresso');
      select(espresso);
      espresso?.focus({ preventScroll: true });
      picker.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
    seasonal.hidden = false;
  }
  picker.hidden = false;
})();
