(() => {
  const world = document.getElementById('otp-universe');
  if (!world) return;
  const summary = world.querySelector('summary');
  let bundle;
  function loadWorld() {
    if (bundle) return;
    bundle = document.createElement('script');
    bundle.src = '/genesis-experience.js?v=20261206-public-focus-v1';
    bundle.addEventListener('error', () => { bundle.remove(); bundle = null; }, { once: true });
    document.head.append(bundle);
  }
  function openWorld() {
    world.open = true;
    loadWorld();
  }
  world.addEventListener('toggle', () => { if (world.open) loadWorld(); });
  document.querySelector('[data-open-universe]')?.addEventListener('click', () => {
    openWorld();
    summary?.focus({ preventScroll: true });
  });
  function openFromHash() {
    if (location.hash === '#otp-genesis' || location.hash === '#otp-universe') {
      openWorld();
      world.scrollIntoView();
    }
  }
  world.querySelector('[data-genesis-skip]')?.addEventListener('click', () => {
    const hero = document.getElementById('home-hero');
    hero?.focus({ preventScroll: true });
    if (!window.__OTP_ASCENSION_V2__) hero?.scrollIntoView();
  });
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
