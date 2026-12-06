(() => {
  const section = document.querySelector('[data-archive-showcase]');
  if (!section) return;
  const nav = section.querySelector('.arc-spot-controls');
  const buttons = [...nav.querySelectorAll('button')];
  const img = section.querySelector('[data-arc-image]');
  const link = section.querySelector('[data-arc-link]');
  const title = section.querySelector('[data-arc-title]');
  const role = section.querySelector('[data-arc-role]');
  const count = section.querySelector('[data-arc-count]');
  const status = section.querySelector('[data-arc-status]');
  const shot = section.querySelector('.arc-shot');
  function select(button) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    img.src = button.dataset.image;
    img.alt = button.dataset.alt;
    shot.dataset.fit = button.dataset.fit || 'cover';
    link.href = new URL(button.dataset.href, document.body.dataset.archiveLinkOrigin || location.origin).href;
    title.textContent = button.dataset.title;
    role.textContent = button.dataset.role;
    count.textContent = '0' + (buttons.indexOf(button)+1) + ' / 0' + buttons.length;
    status.textContent = 'Showing ' + button.dataset.title;
    shot.getAnimations().forEach(animation => animation.cancel());
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shot.animate([{opacity:.62, transform:'scale(1.008)'},{opacity:1, transform:'none'}],{duration:230,easing:'ease-out'});
    }
  }
  buttons.forEach(button => button.addEventListener('click',()=>select(button)));
  nav.hidden=false;
})();
