/* Kenny Huang portfolio: shared behaviour for every page
   1. Light/dark toggle, saved in localStorage under "theme".
   2. Reveal-on-scroll fallback for browsers without CSS scroll-driven animations (Safari, Firefox):
      adds .io to <html>, then .in to each [data-reveal] element as it comes into view.
   3. The phone menu (below). */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Theme toggle
  const toggle = document.querySelector('[data-theme-toggle]');
  const savedTheme = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  const syncToggle = () => {
    if (!toggle) return;
    const dark = root.classList.contains('dark');
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  if (toggle) {
    toggle.addEventListener('click', () => {
      const dark = !root.classList.contains('dark');
      root.classList.toggle('dark', dark);
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* storage blocked */ }
      syncToggle();
    });
  }
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const followSystem = (event) => {
    if (savedTheme()) return;
    root.classList.toggle('dark', event.matches);
    syncToggle();
  };
  if (systemDark.addEventListener) systemDark.addEventListener('change', followSystem);
  syncToggle();

  // 2. Reveal fallback
  const scrollDriven = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!reduceMotion && !scrollDriven && 'IntersectionObserver' in window) {
    root.classList.add('io');
    const revealer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach((el) => revealer.observe(el));
  }
})();

/* 3. Phone menu, on pages whose nav has a .nav-burger button: the drawer stays open until a link, the backdrop,
   Escape, or the button closes it */
(() => {
  const nav = document.querySelector('.nav');
  const burger = nav && nav.querySelector('.nav-burger');
  if (!burger) return;
  const menu = document.getElementById(burger.getAttribute('aria-controls'));
  const phone = window.matchMedia('(max-width: 720px)');

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-locked', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  const isOpen = () => nav.classList.contains('is-open');

  burger.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('click', (event) => {
    if (isOpen() && !menu.contains(event.target) && !burger.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) { setOpen(false); burger.focus(); }
  });
  // Tabbing out of the drawer closes it, so the keyboard never ends up behind the backdrop
  menu.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (isOpen() && next && !menu.contains(next) && next !== burger) setOpen(false);
  });
  const closeOnWiden = (event) => { if (!event.matches) setOpen(false); };
  if (phone.addEventListener) phone.addEventListener('change', closeOnWiden);
})();
