{
  // "Played" and "Want to play" marks stay in this browser only.
  const KEY = 'topgames-marks';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const paint = () => {
    const m = load();
    for (const p of document.querySelectorAll('.marks'))
      for (const b of p.querySelectorAll('button'))
        b.setAttribute('aria-pressed', m[p.dataset.game] === b.dataset.m);
    for (const p of document.querySelectorAll('.prog')) {
      const v = Object.entries(m).filter(([k]) => k.startsWith(p.dataset.plat + '/')).map(([, x]) => x);
      const n = s => v.filter(x => x === s).length;
      p.textContent = v.length ? `${n('played')} of ${p.dataset.n || 10} played, ${n('want')} marked to play` : '';
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.marks button');
    if (!b) return;
    const m = load(), id = b.parentElement.dataset.game;
    if (m[id] === b.dataset.m) delete m[id]; else m[id] = b.dataset.m;
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { b.title = 'This browser blocks saved marks.'; }
    paint();
  });
  addEventListener('pageshow', paint);
  paint();

  // Cover bar: show one game at a time. The address keeps the game, so links and the Back button work.
  const picks = [...document.querySelectorAll('.pick')], area = document.getElementById('games'), row = document.querySelector('.strip ol');
  const pick = (id, jump) => {
    const on = picks.find(x => x.id === id);
    if (!on) return false;
    for (const x of picks) x.classList.toggle('on', x === on);
    for (const a of row.querySelectorAll('a')) {
      const y = a.hash === '#' + id;
      if (y) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (y) row.scrollLeft += a.getBoundingClientRect().left + a.offsetWidth / 2 - row.getBoundingClientRect().left - row.clientWidth / 2;
    }
    if (jump) scrollTo({ top: area.getBoundingClientRect().top + scrollY - document.querySelector('nav.top').offsetHeight, behavior: 'instant' });
    return true;
  };
  if (picks.length) {
    const start = picks[0].id;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !pick(a.hash.slice(1), true)) return;
      e.preventDefault();
      if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    });
    addEventListener('popstate', () => { if (!pick(location.hash.slice(1), true) && !location.hash) pick(start); });
    if (!pick(location.hash.slice(1), true)) pick(start);
    else addEventListener('load', () => pick(location.hash.slice(1), true));
  }

  // The links in the bar also open the section that they go to, if there is only one section.
  const show = h => { if (['#system', '#timeline', '#more', '#appendix'].includes(h)) { const x = document.querySelectorAll(h + ' .acc>details'); if (x.length === 1) x[0].open = true; } };
  addEventListener('hashchange', () => show(location.hash));
  for (const l of document.querySelectorAll('.links a')) l.addEventListener('click', () => show(l.hash));
  show(location.hash);
  // A printed page shows all sections.
  addEventListener('beforeprint', () => { for (const x of document.querySelectorAll('.acc>details,.worth details')) x.open = true; });

  // Systems menu: a click outside or Escape closes it. With a mouse, a short rest on a maker opens its list.
  const menu = document.querySelector('.menu');
  if (menu) {
    const makers = [...menu.querySelectorAll('.makers>details')];
    const only = d => { for (const o of makers) o.open = o === d; };
    for (const d of makers) d.addEventListener('toggle', () => { if (d.open) only(d); });
    document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
    if (matchMedia('(hover:hover) and (min-width:561px)').matches) {
      let t;
      for (const d of makers) {
        const s = d.querySelector('summary');
        s.addEventListener('mouseenter', () => { t = setTimeout(() => only(d), 120); });
        s.addEventListener('mouseleave', () => clearTimeout(t));
        s.addEventListener('click', e => { if (d.open && e.detail) e.preventDefault(); });
      }
    }
  }

  // Search and maker filter on the main page.
  const q = document.getElementById('q');
  if (q) {
    let fam = '';
    const run = () => {
      const s = q.value.trim().toLowerCase();
      let shown = 0;
      const ok = (el, f) => { const y = (!fam || f === fam) && (!s || el.dataset.k.includes(s)); el.hidden = !y; if (y) shown++; return y; };
      for (const el of document.querySelectorAll('.plat')) ok(el, el.dataset.family);
      for (const d of document.querySelectorAll('.fams>div'))
        d.hidden = [...d.querySelectorAll('li')].filter(li => ok(li, d.dataset.family)).length === 0;
      const plan = document.querySelector('.plan');
      if (plan) plan.hidden = !plan.querySelector('.fams>div:not([hidden])');
      document.getElementById('none').hidden = shown > 0;
    };
    q.addEventListener('input', run);
    for (const b of document.querySelectorAll('[data-f]')) b.addEventListener('click', () => {
      fam = b.dataset.f;
      for (const o of document.querySelectorAll('[data-f]')) o.setAttribute('aria-pressed', o === b);
      run();
    });
  }
}
