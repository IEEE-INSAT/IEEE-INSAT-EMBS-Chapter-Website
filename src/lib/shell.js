// The menu and the links. Ported from the "Menu" and "Links" parts of home.js in the approved design.
// React Router changes the page; go(name) then does what the design did once a page is open: marks the menu,
// moves to the right place (or the right stop of the lab) and closes the phone menu.
import { PLACE, urlOf, nameOf } from './places.js';
import { shared } from './shared.js';

const TITLES = { home: 'IEEE EMBS INSAT Student Branch Chapter', about: 'About us · IEEE EMBS INSAT', events: 'Events · IEEE EMBS INSAT', activities: 'Activities · IEEE EMBS INSAT' };

export function startShell(s, navigate) {
  const $ = id => document.getElementById(id);

  /* ---------- Menu ---------- */
  const nav = $('nav'), burger = $('burger');
  const toggle = (btn, box, on) => { btn.setAttribute('aria-expanded', on); box.classList.toggle('open', on); };
  const closeMenus = () => { toggle(burger, nav, false); };
  burger.onclick = () => toggle(burger, nav, !nav.classList.contains('open'));
  s.on(document, 'click', e => { if (!nav.contains(e.target)) closeMenus(); });
  s.on(document, 'keydown', e => { if (e.key === 'Escape') closeMenus(); });

  /* The highlight glides to the name of the page that opens. After a resize, or when the phone menu opens, it is simply put in place. */
  const names = $('menu'), here = names.querySelector('.here');
  function mark(glide) {
    const a = names.querySelector('.on'); here.classList.toggle('glide', glide && here.offsetWidth > 0);
    if (!a || !a.offsetWidth) { here.style.opacity = 0; return; }
    Object.assign(here.style, { width: a.offsetWidth + 'px', height: a.offsetHeight + 'px', transform: `translate(${a.offsetLeft}px,${a.offsetTop}px)`, opacity: 1 });
  }
  s.observe(new MutationObserver(all => { if (all.some(m => m.target !== here)) mark(true); })).observe(names, { attributes: true, attributeFilter: ['class'], subtree: true });
  let menuSize = ''; s.observe(new ResizeObserver(() => { const z = names.offsetWidth + ' ' + names.offsetHeight; if (z !== menuSize) { menuSize = z; mark(false); } })).observe(names);
  document.fonts.ready.then(() => { if (s.alive) mark(false); });

  /* ---------- Links: every address is a page, or a place inside one ---------- */
  let current = '', wanted = '';
  function go(name, move = true) {
    if (!PLACE[name]) name = 'home';
    wanted = name;
    const view = PLACE[name], changed = view !== current, target = name === view ? null : $(name);
    if (changed) {
      current = view; shared.view = view;
      document.body.dataset.page = view;
      document.title = TITLES[view];
      document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === view));
    }
    if (view === 'home' && changed) shared.openHome?.(name !== 'home');
    else if (view === 'home' && name !== 'home') shared.openHome?.(true);   // the address changed while the intro was playing: end the intro first
    closeMenus(); onScroll();
    if (!move) return;

    // "Contact" in the menu, and every other link to the contact section (from contact.js in the design):
    // glides down to it on Home; from another page it opens the section at once.
    if (name === 'contact-us' && target) {
      if (changed) { const land = () => target.scrollIntoView({ behavior: 'instant' }); land(); shared.spot?.(); s.timeout(land, 80); return; }   // the second landing is for pictures that loaded meanwhile
      const away = target.getBoundingClientRect().top;
      if (Math.abs(away) > innerHeight * 1.5) scrollTo({ top: scrollY + away - innerHeight * .9, behavior: 'instant' });
      s.timeout(() => target.scrollIntoView(), 80); return;
    }
    if (view === 'home' && shared.stage && shared.stage.go(name, changed)) return;
    if (view === 'home' && !target && name !== 'home' && !shared.stage && shared.prepareLab) {   // the lab is still loading: go there as soon as it is ready
      if (changed) scrollTo({ top: 0, behavior: 'instant' });
      shared.prepareLab().then(() => {
        if (!s.alive || current !== 'home' || wanted !== name) return;
        if (shared.stage) shared.stage.go(name, true); else document.querySelector(`[data-stop=${name === 'team' ? 'crew' : name}]`)?.scrollIntoView();
      });
      return;
    }
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else scrollTo({ top: 0, behavior: changed ? 'instant' : 'auto' });
    if (changed && view !== 'home') document.querySelector(`[data-view=${view}] h1`)?.focus({ preventScroll: true });
  }

  // Every link inside the site goes through the router, without reloading the page.
  s.on(document, 'click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href); if (url.origin !== location.origin) return;
    const name = nameOf(url.pathname, url.hash); if (!name) return;
    e.preventDefault();
    const to = urlOf(name);
    if (location.pathname + location.hash === to) go(name);   // already there: go there again, as in the design
    else navigate(to);
  });

  function onScroll() {
    nav.classList.toggle('solid', scrollY > 40);
    const join = $('join');
    nav.classList.toggle('in-lab', current === 'home' && !!join && join.getBoundingClientRect().top > innerHeight * 1.4);
    nav.classList.toggle('past-hero', current !== 'home' || scrollY > innerHeight * 0.6);
  }
  s.on(window, 'scroll', onScroll, { passive: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  return { go };
}
