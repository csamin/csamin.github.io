/* Progressive enhancement: theme and compact navigation. */
(() => {
  'use strict';
  const root = document.documentElement;
  const theme = document.getElementById('theme-toggle');
  const menu = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');
  const header = document.querySelector('.site-header');
  const system = window.matchMedia('(prefers-color-scheme: light)');
  const compact = window.matchMedia('(max-width: 1050px)');
  const storageKey = 'syc-portfolio-theme';
  const currentTheme = () => root.dataset.theme || (system.matches ? 'light' : 'dark');
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch (_) { /* A blocked storage API must not disable navigation. */ }
  function updateThemeLabel() {
    const label = `Switch to ${currentTheme() === 'dark' ? 'light' : 'dark'} mode`;
    theme.setAttribute('aria-label', label);
    theme.title = label;
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(storageKey, root.dataset.theme); } catch (_) {}
    updateThemeLabel();
  });
  if (system.addEventListener) system.addEventListener('change', updateThemeLabel);
  else if (system.addListener) system.addListener(updateThemeLabel);
  updateThemeLabel();
  theme.hidden = false;
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.title = open ? 'Close navigation' : 'Open navigation';
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && compact.matches) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      if (compact.matches) menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('is-open') && !header.contains(event.target)) setMenu(false);
  });
  if (compact.addEventListener) compact.addEventListener('change', () => setMenu(false));
  else if (compact.addListener) compact.addListener(() => setMenu(false));
  menu.hidden = false;
  root.classList.add('js-ready');
  header.classList.add('enhanced');
  // Highlight the current section without a scrolling event loop.
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  function highlight(id) {
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  highlight(location.hash.slice(1) || 'about');
  window.addEventListener('hashchange', () => highlight(location.hash.slice(1) || 'about'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (visible.length) highlight(visible[0].target.id);
    }, { rootMargin: '-85px 0px -55% 0px', threshold: 0 });
    sections.forEach(section => observer.observe(section));
  }
})();
