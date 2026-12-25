// Small, dependency-free interactions. Every page reads fine without this file.
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');

  // mobile menu
  const menu = document.querySelector('.menu'), list = document.querySelector('.nav ul');
  if (menu) {
    const set = open => { list.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
    menu.addEventListener('click', () => set(!list.classList.contains('open')));
    list.addEventListener('click', e => e.target.closest('a') && set(false));
    addEventListener('keydown', e => { if (e.key === 'Escape' && list.classList.contains('open')) { set(false); menu.focus(); } });
  }

  // reveal on scroll
  const items = $$('.reveal');
  if (still || !('IntersectionObserver' in window)) items.forEach(e => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach(e => io.observe(e));
  }

  // progress line, subtle parallax and current chapter
  const bar = document.querySelector('.progress'), depth = $$('[data-depth]'), toc = $$('.toc a');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? 100 * scrollY / max : 0) + '%';
    if (!still && innerWidth > 1000) depth.forEach(e => e.style.transform = `translateY(${Math.min(scrollY * +e.dataset.depth, 40)}px)`);
    if (toc.length) {
      let cur = toc[0];
      toc.forEach(a => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .35) cur = a; });
      toc.forEach(a => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // any [data-pick] group: one button pressed, its text shown in the readout
  $$('[data-pick]').forEach(group => {
    const out = document.getElementById(group.dataset.pick), buttons = $$('button[data-title]', group);
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
      out.querySelector('b').textContent = b.dataset.title;
      out.querySelector('p').textContent = b.dataset.text;
    }));
  });

  // simulation of the observed live-alert behaviour
  const sim = document.querySelector('.sim');
  if (sim) {
    let shared = true, n = 0;
    const [a, b] = $$('.chips', sim), say = sim.querySelector('[role=status]');
    const chip = box => { const s = document.createElement('span'); s.textContent = 'Alert ' + n; box.append(s); };
    const reset = () => { n = 0; a.textContent = b.textContent = ''; say.textContent = shared ? 'Current behaviour selected. Send an alert.' : 'Proposed design selected (not implemented). Send an alert.'; };
    $$('.tab', sim).forEach(t => t.addEventListener('click', () => {
      shared = t.dataset.mode === 'shared';
      $$('.tab', sim).forEach(o => o.setAttribute('aria-pressed', o === t)); reset();
    }));
    sim.querySelector('[data-send]').addEventListener('click', () => {
      if (n === 6) reset();
      n++; chip(a); if (!shared) chip(b);
      say.textContent = shared ? `Alert ${n}: Dashboard A took it off the shared list. Dashboard B never sees it.` : `Alert ${n}: each dashboard has its own queue, so both receive it.`;
    });
    sim.querySelector('[data-reset]').addEventListener('click', reset);
  }
})();
