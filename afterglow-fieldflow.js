'use strict';
(() => {
  const states = ['New', 'Assigned', 'In progress', 'Complete'];
  const actions = ['Assign', 'Start', 'Complete', 'Done'];
  const jobs = [...document.querySelectorAll('.job')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const metrics = [...document.querySelectorAll('.stat strong')];
  const search = document.querySelector('#dispatch-search');
  const feedback = document.querySelector('#dispatch-feedback');
  const count = document.querySelector('#dispatch-count');
  const empty = document.querySelector('#dispatch-empty');
  const reset = document.querySelector('#dispatch-reset');
  const undo = document.querySelector('#dispatch-undo');
  let filter = 'all';
  let lastMove = null;

  for (const job of jobs) {
    const crew = job.querySelector('[data-crew]');
    job.initialCrew = crew.textContent;
    const action = job.querySelector('.advance');
    action.addEventListener('click', () => {
      const stage = Number(job.dataset.index);
      if (stage >= states.length - 1) return;
      lastMove = { job, stage };
      job.dataset.index = String(stage + 1);
      render();
      const title = job.querySelector('h3').textContent;
      feedback.textContent = title + ' moved to ' + states[stage + 1] + '.';
      if (job.hidden || action.disabled) undo.focus({ preventScroll: true });
      if (!job.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && job.animate) {
        job.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 220, easing: 'ease-out' });
      }
    });
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const totals = [0, 0, 0, 0];
    let visible = 0;
    for (const job of jobs) {
      const index = Number(job.dataset.index);
      const title = job.querySelector('h3').textContent;
      const crew = job.querySelector('[data-crew]');
      const badge = job.querySelector('.status');
      const action = job.querySelector('.advance');
      const symbol = action.querySelector('use');
      totals[index]++;
      crew.textContent = index > 0 && job.initialCrew === 'Not assigned' ? 'Crew Alpha' : job.initialCrew;
      badge.dataset.status = badge.textContent = states[index];
      job.dataset.stage = String(index);
      action.querySelector('span').textContent = actions[index];
      action.setAttribute('aria-label', actions[index] + ' ' + title);
      action.disabled = index === 3;
      symbol.setAttribute('href', index === 3 ? '#i-check' : '#i-arrow');
      const haystack = [job.dataset.id, title, job.querySelector('.meta').textContent, states[index]].join(' ').toLowerCase();
      job.hidden = (filter !== 'all' && filter !== String(index)) || !haystack.includes(query);
      if (!job.hidden) visible++;
    }
    for (const button of filters) {
      const key = button.dataset.filter;
      button.setAttribute('aria-pressed', String(key === filter));
      button.querySelector('span').textContent = key === 'all' ? jobs.length : totals[Number(key)];
    }
    [totals[0], totals[1] + totals[2], totals[3]].forEach((number, index) => { metrics[index].textContent = number; });
    count.textContent = 'Showing ' + visible + ' of ' + jobs.length;
    empty.hidden = visible !== 0;
    undo.disabled = !lastMove;
  }

  for (const button of filters) button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
    feedback.textContent = filter === 'all' ? 'Showing all sample jobs.' : 'Filtered to ' + states[Number(filter)] + ' jobs. ' + count.textContent + '.';
  });
  search.addEventListener('input', render);
  reset.addEventListener('click', () => {
    search.value = '';
    filter = 'all';
    lastMove = null;
    for (const job of jobs) job.dataset.index = job.dataset.initial;
    render();
    feedback.textContent = 'Sample queue reset.';
  });
  undo.addEventListener('click', () => {
    if (!lastMove) return;
    const { job, stage } = lastMove;
    lastMove = null;
    job.dataset.index = String(stage);
    render();
    feedback.textContent = 'Restored ' + job.querySelector('h3').textContent + ' to ' + states[stage] + '.';
    if (!job.hidden) job.querySelector('.advance').focus({ preventScroll: true });
    else search.focus({ preventScroll: true });
  });
  render();
})();
