(() => {
  const cards = [...document.querySelectorAll('#home-examples .af-card')];
  if (!cards.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const sizes = new Map();
  const trace = card => {
    if (!reduce.matches && !document.hidden && sizes.get(card) && !card.classList.contains('has-home-orbit')) {
      card.classList.add('has-home-orbit');
    }
  };
  const entry = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      trace(target);
      entry.unobserve(target);
    }
  }, {threshold:.45}) : null;
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(rows => rows.forEach(row => sizes.get(row.target)?.())) : null;
  for (const card of cards) {
    const ring = document.createElementNS(ns,'svg');
    ring.setAttribute('aria-hidden','true');
    ring.setAttribute('focusable','false');
    ring.classList.add('home-example-orbit');
    for (const label of ['home-orbit-halo','home-orbit-core']) {
      const rect=document.createElementNS(ns,'rect');
      rect.setAttribute('pathLength','100');
      rect.classList.add(label);
      ring.append(rect);
    }
    const size = () => {
      const w=card.clientWidth,h=card.clientHeight;
      if (w<10||h<10) return;
      const radius=Math.max(0,(parseFloat(getComputedStyle(card).borderTopLeftRadius)||17)-2);
      for(const rect of ring.children) {
        rect.setAttribute('x','2');rect.setAttribute('y','2');
        rect.setAttribute('width',String(w-4));rect.setAttribute('height',String(h-4));
        rect.setAttribute('rx',String(radius));
      }
    };
    sizes.set(card,size);card.append(ring);size();resize?.observe(card);entry?.observe(card);
    ring.addEventListener('animationend',e=>{if(e.target.classList.contains('home-orbit-core'))card.classList.remove('has-home-orbit');});
    card.addEventListener('focus',()=>trace(card));
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')trace(card);});
    if(!entry)trace(card);
  }
  reduce.addEventListener?.('change',()=>{if(reduce.matches)cards.forEach(card=>card.classList.remove('has-home-orbit'));});
})();
