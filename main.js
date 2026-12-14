/* Header, footer en router.
   Routes zijn gewone hash-namen (#medialab, #into-the-deep--roadmap), zodat links ook in een Artifact werken. */
(function () {
  const S = window.SITE;
  const { h, href, reveal, lbReset, lbClose } = window.UI;
  const app = document.getElementById('app');
  const main = h('main', { id: 'main', tabindex: '-1' });
  let header = null, footer = null, menuBtn = null, current = null;

  /* ----- Header ----- */
  function makeHeader() {
    const navItems = [
      ...S.sections.map((s) => ({
        title: s.title, path: s.id, wordmark: s.id === 'hidde-suprs',
        children: s.pages ? s.pages.filter((p) => S.pages[p]).map((p) => ({ title: S.pages[p].title, path: p })) : []
      })),
      { title: 'About', path: 'about', children: [] },
      { title: 'Contact', path: 'contact', children: [] }
    ];
    const nav = h('nav', { id: 'nav', class: 'nav', 'aria-label': 'Hoofdmenu' },
      h('ul', null,
        h('li', { class: 'nav-home' }, h('a', { href: href(''), 'data-path': '' }, 'Home')),
        navItems.map((it) =>
          h('li', { class: 'nav-item' + (it.children.length ? ' has-drop' : '') },
            h('a', { href: href(it.path), 'data-path': it.path, class: it.wordmark ? 'wm' : null }, it.title),
            it.children.length
              ? h('ul', { class: 'drop' }, it.children.map((c) => h('li', null, h('a', { href: href(c.path), 'data-path': c.path }, c.title))))
              : null))));
    menuBtn = h('button', {
      class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav',
      onclick: () => setMenu(!document.body.classList.contains('menu-open'))
    }, h('span', { class: 'menu-txt' }, 'Menu'));
    return h('header', { class: 'site-header' },
      h('div', { class: 'header-in' },
        h('a', { class: 'logo', href: href(''), 'aria-label': S.wordmark + ' – home' }, S.wordmark),
        menuBtn, nav));
  }

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.firstChild.textContent = open ? 'Sluit' : 'Menu';
  }

  /* ----- Footer ----- */
  function makeFooter() {
    const c = S.contact;
    return h('footer', { class: 'site-footer' },
      h('div', { class: 'wrap' },
        h('a', { class: 'foot-mark', href: href('') }, S.wordmark),
        h('div', { class: 'foot-cols' },
          h('ul', null, S.sections.map((s) => h('li', null, h('a', { href: href(s.id) }, s.title)))),
          h('ul', null,
            h('li', null, h('a', { href: href('about') }, 'About')),
            h('li', null, h('a', { href: href('contact') }, 'Contact')),
            c.instagram ? h('li', null, h('a', { href: 'https://www.instagram.com/' + c.instagram + '/', target: '_blank', rel: 'noopener' }, 'Instagram')) : null,
            c.linkedin ? h('li', null, h('a', { href: c.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn')) : null,
            c.email ? h('li', null, h('a', { href: 'mailto:' + c.email }, c.email)) : null)),
        h('p', { class: 'copy' }, `© ${new Date().getFullYear()} ${S.name}`)));
  }

  function mountChrome() {
    const nh = makeHeader(), nf = makeFooter();
    if (header) { header.replaceWith(nh); footer.replaceWith(nf); }
    else app.append(nh, main, nf);
    header = nh; footer = nf;
    header.classList.toggle('scrolled', window.scrollY > 8);
    markActive();
  }

  /* ----- Router ----- */
  function currentPath() {
    let path = decodeURIComponent(location.hash.replace(/^#\/?/, '')).replace(/\/+$/, '').replace(/--/g, '/');
    if (path === 'home') path = '';
    return path;
  }
  function markActive() {
    const path = currentPath();
    header.querySelectorAll('a[data-path]').forEach((a) => {
      const p = a.dataset.path;
      const on = p === path || (p !== '' && path.startsWith(p + '/'));
      if (on) a.setAttribute('aria-current', p === path ? 'page' : 'true'); else a.removeAttribute('aria-current');
    });
  }

  function render(keep) {
    const path = currentPath();
    const y = window.scrollY;
    lbClose(); lbReset();
    const { node, title } = window.Pages.resolve(path);
    main.replaceChildren(node);
    document.title = title ? `${title} – ${S.wordmark}` : `${S.wordmark} – Portfolio van ${S.name}`;
    document.body.dataset.page = path === '' ? 'home' : 'inner';
    markActive();
    if (keep) { window.scrollTo(0, y); return; }
    setMenu(false);
    if (current !== null) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    current = path;
    reveal(main);
  }

  /* Voor de editor */
  window.App = {
    path: currentPath,
    go: (p) => { location.hash = '#' + (p ? p.replace(/\//g, '--') : 'home'); },
    refresh: (chrome) => { if (chrome) mountChrome(); render(true); }
  };

  /* Opgeslagen inhoud (data/content.json) gaat voor op de standaardtekst in content.js. */
  async function loadSaved() {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch('data/content.json', { signal: ctrl.signal, cache: 'no-cache' });
      clearTimeout(t);
      if (!r.ok) return;
      const saved = await r.json();
      if (saved && saved.pages && saved.sections) {
        Object.keys(S).forEach((k) => delete S[k]);
        Object.assign(S, saved);
      }
    } catch (e) { /* geen opgeslagen versie: gebruik de standaardtekst */ }
  }

  async function start() {
    await loadSaved();
    mountChrome();
    render(false);
    window.addEventListener('hashchange', () => render(false));
    window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 8), { passive: true });
    window.dispatchEvent(new Event('portfolio-ready'));
  }
  start();
})();
