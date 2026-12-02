import { CHAPTERS } from './chapters.js';
import { createCosmicAudio } from './audio.js';
import { createCosmicUniverse } from './universe.js';

(function initAscensionV2() {
  const root = document.getElementById('otp-genesis');
  if (!root) return;

  const canvasHost = root.querySelector('.genesis-canvas-host');
  const fallbackLayer = root.querySelector('.genesis-fallback-layer');
  const codeEl = root.querySelector('[data-genesis-code]');
  const nameEl = root.querySelector('[data-genesis-name]');
  const statementEl = root.querySelector('[data-genesis-statement]');
  const subtitleEl = root.querySelector('[data-genesis-subtitle]');
  const progressFill = root.querySelector('.genesis-progress-fill');
  const scrollCue = root.querySelector('.genesis-scroll-cue');
  const endActions = root.querySelector('.genesis-end-actions');
  const chapterBtns = [...root.querySelectorAll('.genesis-chapter-btn')];
  const motionBtn = root.querySelector('[data-genesis-motion-toggle]');
  const audioBtn = root.querySelector('[data-genesis-audio]');
  const skipBtn = root.querySelector('[data-genesis-skip]');
  const replayBtn = document.querySelector('[data-ascension-replay]');

  const SEEN_KEY = 'otp_ascension_v2_seen';
  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const isMobile = window.innerWidth <= 800;

  function storageGet(key) {
    try { return window.localStorage?.getItem(key) || ''; } catch { return ''; }
  }
  function storageSet(key, val) {
    try { window.localStorage?.setItem(key, val); } catch {}
  }

  let universe = null;
  const audio = createCosmicAudio();
  let activeChapter = 0;
  let userPaused = false;

  if (!reducedMotion && canvasHost) {
    universe = createCosmicUniverse(canvasHost, { isMobile, reducedMotion });
  }

  if (!universe) {
    if (fallbackLayer) fallbackLayer.hidden = false;
    root.classList.add('is-fallback');
  }

  function applyChapter(idx) {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    const ch = CHAPTERS[clamped];
    if (clamped !== activeChapter) {
      activeChapter = clamped;
      audio.chime(clamped);
    }
    root.dataset.genesisChapter = ch.id;
    if (codeEl) codeEl.textContent = ch.code;
    if (nameEl) nameEl.textContent = ch.name;
    if (statementEl && statementEl.textContent !== ch.statement) {
      statementEl.classList.add('is-swapping');
      statementEl.textContent = ch.statement;
      requestAnimationFrame(() => statementEl.classList.remove('is-swapping'));
    }
    if (subtitleEl) subtitleEl.textContent = ch.subtitle;

    chapterBtns.forEach((btn, i) => {
      const active = i === clamped;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'step' : 'false');
    });

    const isEnd = clamped === CHAPTERS.length - 1;
    endActions?.classList.toggle('is-visible', isEnd);
    scrollCue?.classList.toggle('is-hidden', isEnd);
    if (isEnd) storageSet(SEEN_KEY, '1');
  }

  function computeScrollProgress() {
    const rect = root.getBoundingClientRect();
    const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
    const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
    return raw;
  }

  function syncFromScroll() {
    const p = computeScrollProgress();
    root.style.setProperty('--genesis-progress', p.toFixed(4));
    if (progressFill) {
      progressFill.style.transform = `scaleY(${Math.max(0.04, p).toFixed(4)})`;
    }
    universe?.setProgress(p);
    const idx = Math.min(CHAPTERS.length - 1, Math.floor(p * (CHAPTERS.length - 0.01)));
    applyChapter(idx);
  }

  function jumpToChapter(idx) {
    const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
    const targetP = idx / Math.max(1, CHAPTERS.length - 1);
    const top = root.offsetTop + targetP * scrollable;
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  chapterBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => jumpToChapter(idx));
  });

  skipBtn?.addEventListener('click', () => {
    storageSet(SEEN_KEY, '1');
    audio.setEnabled(false);
    if (audioBtn) {
      audioBtn.setAttribute('aria-pressed', 'false');
      audioBtn.textContent = 'Sound off';
    }
    const hero = document.getElementById('home-hero');
    hero?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  replayBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    applyChapter(0);
  });

  motionBtn?.addEventListener('click', () => {
    userPaused = !userPaused;
    motionBtn.setAttribute('aria-pressed', String(userPaused));
    motionBtn.textContent = userPaused ? 'Resume motion' : 'Pause motion';
    universe?.setPaused(userPaused);
    if (userPaused) audio.setEnabled(false);
  });

  audioBtn?.addEventListener('click', () => {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    audioBtn.setAttribute('aria-pressed', String(next));
    audioBtn.textContent = next ? 'Sound on' : 'Sound off';
  });

  // Pointer parallax
  root.addEventListener('pointermove', (e) => {
    if (!universe || userPaused) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    universe.setPointer(nx, ny);
  }, { passive: true });

  // Scroll & resize listeners
  window.addEventListener('scroll', syncFromScroll, { passive: true });
  window.addEventListener('resize', () => {
    universe?.resize();
    syncFromScroll();
  }, { passive: true });

  // Pause rendering when hidden or offscreen
  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    universe?.setVisible(!hidden);
    if (hidden && audio.isEnabled()) {
      audio.setEnabled(false);
      if (audioBtn) {
        audioBtn.setAttribute('aria-pressed', 'false');
        audioBtn.textContent = 'Sound off';
      }
    }
  });

  if (typeof window.IntersectionObserver === 'function') {
    const obs = new window.IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      universe?.setVisible(entry.isIntersecting && !document.hidden);
    }, { threshold: 0.02 });
    obs.observe(root);
  }

  // React to theme changes
  const themeObs = new MutationObserver(() => universe?.applyTheme());
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // If returning visitor already skipped/completed, show final actions immediately if scrolled near bottom, or keep subtle
  if (storageGet(SEEN_KEY) === '1' && window.scrollY === 0) {
    root.dataset.genesisReturning = 'true';
  }

  syncFromScroll();

  window.__OTP_ASCENSION_V2__ = {
    version: '2.0.0',
    chapters: CHAPTERS.map((c) => c.name),
    getActiveChapter: () => CHAPTERS[activeChapter],
    getFps: () => universe ? universe.getFps() : 0,
    jumpToChapter
  };
})();
