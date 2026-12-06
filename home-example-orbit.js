(() => {
  const cards = [...document.querySelectorAll('#home-examples .af-card')];
  if (!cards.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const state = new Map();
  const trace = card => {
    if (!reduce.matches && !document.hidden && state.get(card)?.ready && !card.classList.contains('has-home-orbit')) {
      card.classList.add('has-home-orbit');
    }
  };
  const entry = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const {target,intersectionRatio} of entries) {
      const s = state.get(target);
      if (!s) continue;
      if (intersectionRatio < .12) {
        s.entered = false;
        target.classList.remove('has-home-orbit');
      } else if (intersectionRatio >= .4 && !s.entered && !reduce.matches) {
        trace(target);
        s.entered = true;
      }
    }
  }, {threshold:[.12,.4]}) : null;
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(rows => rows.forEach(row => state.get(row.target)?.size())) : null;
  for (const card of cards) {
    const ring = document.createElementNS(ns,'svg');
    ring.setAttribute('aria-hidden','true');
    ring.setAttribute('focusable','false');
    ring.setAttribute('preserveAspectRatio','none');
    ring.classList.add('home-example-orbit');
    for (const label of ['home-orbit-halo','home-orbit-mid','home-orbit-core']) {
      const rect = document.createElementNS(ns,'rect');
      rect.setAttribute('pathLength','100');
      rect.classList.add(label);
      ring.append(rect);
    }
    const s = {ready:false,entered:false,size:() => {
      const w=card.clientWidth,h=card.clientHeight;
      if (w<12||h<12) return;
      ring.setAttribute('viewBox',`0 0 ${w} ${h}`);
      const radius=Math.max(0,(parseFloat(getComputedStyle(card).borderTopLeftRadius)||17)-3);
      for(const rect of ring.children) {
        rect.setAttribute('x','3');rect.setAttribute('y','3');
        rect.setAttribute('width',String(w-6));rect.setAttribute('height',String(h-6));
        rect.setAttribute('rx',String(radius));
      }
      s.ready=true;
    }};
    state.set(card,s);card.append(ring);s.size();resize?.observe(card);entry?.observe(card);
    ring.addEventListener('animationend',e=>{if(e.target.classList.contains('home-orbit-core'))card.classList.remove('has-home-orbit');});
    card.addEventListener('focus',()=>trace(card));
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')trace(card);});
    if(!entry)trace(card);
  }
  reduce.addEventListener?.('change',()=>{if(reduce.matches)cards.forEach(card=>card.classList.remove('has-home-orbit'));});
})();
