(function initArchive(root) {
  'use strict';
  const library = root.OTP_PROJECT_LIBRARY;
  const projectRoot = document.querySelector('[data-archive-projects]');
  if (!library || !projectRoot) return;
  const order = ['floivation', 'hyh-architecture-design', 'weatheros', 'otp-os', 'otp-fixline', 'protocol', 'song-wars'];
  const projects = library.getProjects().filter(project => project.id !== 'floorops').sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const state = { collection: 'Everything', search: '', category: '', status: '', year: '', technology: '' };
  const controls = Object.fromEntries(Object.keys(state).filter((key) => key !== 'collection').map((key) => [key, document.querySelector(`[data-archive-${key}]`)]));
  const buttons = [...document.querySelectorAll('[data-archive-collection]')];
  const count = document.querySelector('[data-archive-result-count]');
  const empty = document.querySelector('[data-archive-empty]');
  const blurbs = {
    'hyh-architecture-design': 'A new frame for architecture. Website, visual direction, and a clearer path into the work.',
    weatheros: 'Atmospheric weather, visual forecasts, and an interface with room to breathe.',
    floorops: 'Warehouse exception management: 45-second dock reporting, quarantine hold enforcement, and defensible carrier sign-offs.',
    'otp-fixline': 'A structured starting point for understanding a business’s digital presence.',
    protocol: 'Music, identity, and a digital release world for ELI3GANT.',
    'song-wars': 'Song Wars 2026 winner: KawaiiBoyDamani. Explore the official spotlight and original campaign.',
    'otp-os': 'The private operational system behind OTP’s client work, documents, and delivery.',
    floivation: 'A live site for FLOIVATION’s streetwear, fitness, and community.'
  };
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const safeHref = (value, fallback = document.body.dataset.archiveLinkOrigin || root.location.origin) => {
    try {
      const url = new URL(value, fallback);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  };
  function createAction(label, url, className) {
    const href = safeHref(url);
    const arrow = /\s*↗\s*$/.test(label);
    const action = node(href ? 'a' : 'span', className, arrow ? label.replace(/\s*↗\s*$/, '') : label);
    if (arrow) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox','0 0 16 16');
      svg.setAttribute('aria-hidden','true');
      svg.setAttribute('focusable','false');
      svg.setAttribute('class','arc-action-arrow');
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d','M4 12 12 4M6 4h6v6');
      svg.append(path);
      action.append(svg);
    }
    if (href) action.href = href;
    else action.setAttribute('aria-disabled', 'true');
    return action;
  }
  function createProjectCard(project) {
    const card = node('article', `archive-case-study-card${project.id === order[0] ? ' is-featured' : ''}`);
    card.dataset.projectId = project.id;
    const titleId = `archive-project-${project.id}`;
    card.setAttribute('aria-labelledby', titleId);
    const proofOnly = project.id === 'protocol';
    const featureUrl = project.id === 'song-wars' ? project.projectUrl : project.caseStudyUrl;
    const mediaClass = 'archive-project-media' + (project.heroFit === 'contain' ? ' is-contain' : '');
    const media = proofOnly ? node('div', mediaClass) : createAction('', featureUrl, mediaClass);
    if (!proofOnly) media.setAttribute('aria-label', 'Explore ' + project.title);
    const img = document.createElement('img');
    const artwork = {
      'otp-os': { src: '/assets/otp-os-case/cover-v2.jpg', alt: 'OTP OS cover with a close-up of the real sample client workspace', width: 1440, height: 840 },
      'otp-fixline': { src: '/assets/archive/fixline-gallery-v3.jpg', alt: 'FIXLINE cover showing the real public review intake' },
      protocol: { src: '/assets/archive/protocol-website.jpg', alt: 'PROTOCOL’s public music release page' }
    }[project.id] || project.heroImage;
    img.src = safeHref(artwork.src, root.location.origin);
    img.alt = artwork.alt;
    img.width = artwork.width || project.heroImage.width;
    img.height = artwork.height || project.heroImage.height;
    img.loading = order.indexOf(project.id) < 2 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => { img.hidden = true; media.append(node('span', 'archive-image-unavailable', `${project.title} · Image unavailable`)); }, { once: true });
    media.append(img);
    if (project.id === 'floorops') {
      // Product-specific visual: never fall back to the parent-company OTP logo.
      const scene = node('div', 'archive-floorops-scene');
      scene.setAttribute('aria-hidden', 'true');
      const top = node('div', 'archive-floorops-scene-top');
      top.append(node('span', 'archive-floorops-brand', 'FLOOROPS / DOCKGUARD'));
      top.append(node('span', 'archive-floorops-live', 'LIVE SHOWROOM'));
      const center = node('div', 'archive-floorops-scene-center');
      const headline = node('div', 'archive-floorops-headline');
      headline.append(node('span', 'archive-floorops-eyebrow', 'WAREHOUSE EXCEPTION MANAGEMENT'));
      const heading = node('strong', 'archive-floorops-bigline', 'CATCH THE ISSUE.');
      heading.append(node('span', '', 'CLEAR THE DOCK.'));
      headline.append(heading, node('span', 'archive-floorops-caption', 'From dock report to supervisor decision.'));
      const panel = node('div', 'archive-floorops-mini-panel');
      panel.append(node('span', 'archive-floorops-mini-title', 'SAMPLE / EXCEPTION FLOW'));
      [['01', 'Damage reported', '●'], ['02', 'Evidence attached', '●'], ['03', 'Supervisor review', '✓']].forEach(([num, label, status]) => {
        const item = node('div', 'archive-floorops-mini-row');
        item.append(node('span', 'archive-floorops-mini-num', num), node('span', 'archive-floorops-mini-label', label), node('span', 'archive-floorops-mini-status', status));
        panel.append(item);
      });
      center.append(headline, panel);
      const foot = node('div', 'archive-floorops-scene-foot');
      foot.append(node('span', '', 'CAPTURE  /  DOCUMENT  /  RESOLVE'), node('span', '', 'EXPLORE THE PLATFORM ↗'));
      scene.append(top, center, foot);
      media.append(scene);
    }
    const serial = node('span', 'archive-project-index', String(order.indexOf(project.id) + 1).padStart(2, '0'));
    serial.setAttribute('aria-hidden', 'true');
    media.append(serial);
    card.append(media);
    const content = node('div', 'archive-project-content');
    const meta = node('div', 'archive-project-meta');
    meta.append(node('span', '', project.category), node('span', '', proofOnly ? 'Past release' : project.status));
    if (project.id === order[0]) meta.append(node('span', 'archive-project-newest', 'Newest'));
    content.append(meta);
    const title = node('h2', 'archive-project-title');
    title.id = titleId;
    title.append(proofOnly ? document.createTextNode(project.title) : createAction(project.title, featureUrl, ''));
    content.append(title, node('p', 'archive-project-summary', blurbs[project.id] || project.shortDescription));
    if (proofOnly) { card.append(content); return card; }
    const actions = node('div', 'archive-project-actions');
    const primaryLabel = project.id === 'song-wars'
      ? 'Meet the winner ↗'
      : project.id === 'floivation'
        ? `${project.caseStudyCtaLabel || 'Read Case Study'} ↗`
        : 'Explore project ↗';
    const primary = createAction(primaryLabel, project.id === 'song-wars' ? project.projectUrl + '#winner' : project.caseStudyUrl, 'archive-project-action-primary');
    primary.setAttribute('aria-label', primaryLabel.replace(/\s*↗\s*$/, '') + ': ' + project.title);
    actions.append(primary);
    const booking = createAction(project.bookingCtaLabel, project.bookingUrl, 'archive-project-action-conversion');
    if (project.id === 'otp-fixline') booking.dataset.fixlineEvent = 'audit_cta_selected';
    actions.append(booking);
    if (project.id === 'floivation' && project.liveUrl) {
      const live = createAction('Live site ↗', project.liveUrl, 'archive-project-action-live');
      live.target = '_blank';
      live.rel = 'noopener noreferrer';
      actions.append(live);
    }
    content.append(actions);
    card.append(content);
    return card;
  }
  function matches(project) {
    const creative = project.collections.some((value) => ['Music', 'Events'].includes(value));
    const collection = state.collection === 'Everything' || (state.collection === 'Creative' ? creative : project.collections.includes(state.collection));
    const haystack = [project.title, project.type, project.shortDescription, ...project.categories, ...project.disciplines, ...project.services, ...project.technology, ...project.tags].join(' ').toLowerCase();
    return collection && (!state.search || haystack.includes(state.search.toLowerCase()))
      && (!state.category || project.categories.includes(state.category))
      && (!state.status || project.status === state.status)
      && (!state.year || String(project.year) === state.year)
      && (!state.technology || project.technology.includes(state.technology));
  }

  const options = {
    category: [...new Set(projects.flatMap((p) => p.categories))].sort(),
    status: [...new Set(projects.map((p) => p.status))],
    year: library.getYears(),
    technology: library.getTechnologies()
  };

  function parseUrlParams() {
    const nextState = { collection: 'Everything', search: '', category: '', status: '', year: '', technology: '' };
    try {
      if (!root.location || !root.location.search) return nextState;
      const params = new URLSearchParams(root.location.search);

      const col = params.get('collection');
      if (col) {
        const matchedCol = buttons.map((b) => b.dataset.archiveCollection).find((c) => c.toLowerCase() === col.trim().toLowerCase());
        if (matchedCol) nextState.collection = matchedCol;
      }

      const q = params.get('search');
      if (q) nextState.search = q.trim();

      const cat = params.get('category');
      if (cat) {
        const matchedCat = options.category.find((c) => c.toLowerCase() === cat.trim().toLowerCase());
        if (matchedCat) nextState.category = matchedCat;
      }

      const stat = params.get('status');
      if (stat) {
        const matchedStat = options.status.find((s) => s.toLowerCase() === stat.trim().toLowerCase());
        if (matchedStat) nextState.status = matchedStat;
      }

      const yr = params.get('year');
      if (yr) {
        const matchedYear = options.year.map(String).find((y) => y === yr.trim());
        if (matchedYear) nextState.year = matchedYear;
      }

      const tech = params.get('technology');
      if (tech) {
        const matchedTech = options.technology.find((t) => t.toLowerCase() === tech.trim().toLowerCase());
        if (matchedTech) nextState.technology = matchedTech;
      }
    } catch (_) {
      // Safe fallback on any malformed input
    }
    return nextState;
  }

  function buildCanonicalQueryString(targetState) {
    const params = new URLSearchParams();
    if (targetState.collection && targetState.collection !== 'Everything') {
      params.set('collection', targetState.collection);
    }
    if (targetState.category) {
      params.set('category', targetState.category);
    }
    if (targetState.status) {
      params.set('status', targetState.status);
    }
    if (targetState.year) {
      params.set('year', targetState.year);
    }
    if (targetState.technology) {
      params.set('technology', targetState.technology);
    }
    if (targetState.search) {
      params.set('search', targetState.search);
    }
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }

  function syncUrl(action = 'none') {
    if (!root.history || !root.location) return;
    const newQs = buildCanonicalQueryString(state);
    const targetUrl = root.location.pathname + newQs + (root.location.hash || '');
    const currentUrl = root.location.pathname + (root.location.search || '') + (root.location.hash || '');

    if (targetUrl === currentUrl) return;

    if (action === 'push' && typeof root.history.pushState === 'function') {
      root.history.pushState({ otpArchive: true }, '', targetUrl);
    } else if (action === 'replace' && typeof root.history.replaceState === 'function') {
      root.history.replaceState({ otpArchive: true }, '', targetUrl);
    }
  }

  function syncControlsFromState() {
    if (controls.search) controls.search.value = state.search;
    if (controls.category) controls.category.value = state.category;
    if (controls.status) controls.status.value = state.status;
    if (controls.year) controls.year.value = state.year;
    if (controls.technology) controls.technology.value = state.technology;

    const hasRefine = Boolean(state.category || state.status || state.year || state.technology);
    const refineDetails = document.querySelector('.archive-refine');
    if (refineDetails && hasRefine) {
      refineDetails.open = true;
    }
  }

  function render(historyAction = 'none') {
    const selected = projects.filter(matches);
    projectRoot.replaceChildren(...selected.map(createProjectCard));
    projectRoot.setAttribute('aria-busy', 'false');
    count.textContent = `${String(selected.length).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')} projects`;
    empty.hidden = selected.length > 0;
    buttons.forEach((button) => {
      const active = button.dataset.archiveCollection === state.collection;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (historyAction === 'push' || historyAction === 'replace') {
      syncUrl(historyAction);
    }
  }

  function reset() {
    Object.assign(state, { collection: 'Everything', search: '', category: '', status: '', year: '', technology: '' });
    Object.values(controls).forEach((control) => { if (control) control.value = ''; });
    render('push');
  }

  Object.entries(options).forEach(([key, values]) => values.forEach((value) => {
    const option = node('option', '', value);
    option.value = value;
    if (controls[key]) controls[key].append(option);
  }));

  buttons.forEach((button) => button.addEventListener('click', () => {
    if (state.collection === button.dataset.archiveCollection) return;
    state.collection = button.dataset.archiveCollection;
    render('push');
  }));

  ['category', 'status', 'year', 'technology'].forEach((key) => {
    if (controls[key]) {
      controls[key].addEventListener('change', () => {
        state[key] = controls[key].value.trim();
        render('push');
      });
    }
  });

  let searchDebounceTimer = null;
  if (controls.search) {
    controls.search.addEventListener('input', () => {
      state.search = controls.search.value.trim();
      render('none');
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        syncUrl('replace');
      }, 150);
    });

    controls.search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(searchDebounceTimer);
        state.search = controls.search.value.trim();
        render('replace');
      }
    });
  }

  document.querySelectorAll('[data-archive-clear], [data-archive-reset]').forEach((button) => button.addEventListener('click', reset));

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('popstate', () => {
      const parsed = parseUrlParams();
      Object.assign(state, parsed);
      syncControlsFromState();
      render('none');
    });
  }

  const timeline = document.querySelector('[data-archive-timeline]');
  if (timeline) {
    [...projects].sort((a, b) => (Date.parse(a.launchDate || `${a.year}-12-31`) || 0) - (Date.parse(b.launchDate || `${b.year}-12-31`) || 0)).forEach((project) => {
      const row = node('li', 'archive-timeline-item');
      const date = project.launchDate
        ? node('time', '', new Date(`${project.launchDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }))
        : node('span', '', String(project.year));
      if (project.launchDate) date.dateTime = project.launchDate;
      row.append(date, project.id === 'protocol' ? node('strong', '', project.title) : createAction(project.title, project.caseStudyUrl, ''), node('span', '', project.category));
      timeline.append(row);
    });
  }

  // Initialize state from URL params
  const initialParams = parseUrlParams();
  Object.assign(state, initialParams);
  syncControlsFromState();
  render('none');
  syncUrl('replace');
})(typeof window !== 'undefined' ? window : globalThis);
