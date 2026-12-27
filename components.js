/* Herbruikbare componenten. Alles hangt aan window.UI. */
(function () {
  const S = window.SITE;

  /* ---------- helper: element maken ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach((c) => {
      if (c == null || c === false) return;
      el.append(c.nodeType ? c : document.createTextNode(c));
    });
    return el;
  }

  /* ---------- data-helpers ---------- */
  const isImage = (m) => m && m.type === 'image';
  function youtubeId(m) {
    if (m.id) return m.id;
    const u = m.url || '';
    const r = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/);
    return r ? r[1] : '';
  }
  function coverOf(page, section) {
    const src = (section && section.cover) || (page && (page.cover || page.hero));
    if (src) return src;
    const all = [];
    if (page) {
      (page.media || []).forEach((m) => all.push(m));
      (page.projects || []).forEach((p) => (p.media || []).forEach((m) => all.push(m)));
      (page.experiments || []).forEach((p) => (p.media || []).forEach((m) => all.push(m)));
    }
    return all.find(isImage) || null;
  }
  const href = (path) => '#' + (path ? path.replace(/\//g, '--') : 'home');

  /* ---------- reveal bij scrollen ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;
  function reveal(root) {
    const els = root.querySelectorAll('[data-rv]');
    if (reduce || !('IntersectionObserver' in window)) return;
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    els.forEach((el) => { el.classList.add('rv'); io.observe(el); });
  }

  /* ---------- lightbox (volledig scherm) ---------- */
  const LB = { items: [], i: 0, el: null, opener: null };
  function lbReset() { LB.items = []; }
  function lbRegister(item) { LB.items.push(item); return LB.items.length - 1; }

  function lbBuild() {
    const img = h('img', { alt: '' });
    const cap = h('p', { class: 'lb-cap' });
    const count = h('span', { class: 'lb-count' });
    const btn = (cls, label, fn, txt) => h('button', { class: 'lb-btn ' + cls, type: 'button', 'aria-label': label, onclick: fn }, txt);
    const el = h('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Foto op groot formaat', hidden: true },
      h('div', { class: 'lb-top' }, count,
        h('div', { class: 'lb-tools' },
          btn('lb-fs', 'Volledig scherm', lbFullscreen, 'Volledig scherm'),
          btn('lb-close', 'Sluiten', lbClose, 'Sluiten'))),
      h('div', { class: 'lb-stage', onclick: (e) => { if (e.target === e.currentTarget) lbClose(); } }, img),
      btn('lb-prev', 'Vorige foto', () => lbGo(-1), '‹'),
      btn('lb-next', 'Volgende foto', () => lbGo(1), '›'),
      cap);
    el._img = img; el._cap = cap; el._count = count;

    let x0 = null;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) lbGo(dx < 0 ? 1 : -1);
      x0 = null;
    });
    document.body.append(el);
    return el;
  }
  function lbShow() {
    const it = LB.items[LB.i];
    LB.el._img.src = it.src;
    LB.el._img.alt = it.alt || '';
    LB.el._cap.textContent = it.caption || '';
    LB.el._count.textContent = LB.items.length > 1 ? `${LB.i + 1} / ${LB.items.length}` : '';
    LB.el.classList.toggle('single', LB.items.length < 2);
  }
  function lbOpen(i, opener) {
    if (!LB.el) LB.el = lbBuild();
    LB.i = i; LB.opener = opener || null;
    lbShow();
    LB.el.hidden = false;
    document.body.classList.add('no-scroll');
    LB.el.querySelector('.lb-close').focus();
    document.addEventListener('keydown', lbKey);
  }
  function lbClose() {
    if (!LB.el || LB.el.hidden) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    LB.el.hidden = true;
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', lbKey);
    if (LB.opener) LB.opener.focus();
  }
  function lbGo(d) {
    const n = LB.items.length;
    if (n < 2) return;
    LB.i = (LB.i + d + n) % n;
    lbShow();
  }
  function lbFullscreen() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (LB.el.requestFullscreen) LB.el.requestFullscreen();
    } catch (e) { /* niet ondersteund: lightbox vult al het scherm */ }
  }
  function lbKey(e) {
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowRight') lbGo(1);
    else if (e.key === 'ArrowLeft') lbGo(-1);
    else if (e.key === 'Tab') {
      const f = [...LB.el.querySelectorAll('button:not([hidden])')].filter((b) => b.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /* ---------- losse onderdelen ---------- */
  function Placeholder(text, ratio) {
    if (!S.showPlaceholders) return null;
    return h('div', { class: 'placeholder', style: ratio ? `aspect-ratio:${ratio}` : null }, h('span', null, text || 'Beeld volgt'));
  }

  /* Eén media-item: foto, YouTube of eigen video */
  function Media(m, opts) {
    opts = opts || {};
    if (isImage(m)) {
      const idx = lbRegister(m);
      const img = h('img', { src: m.src, alt: m.alt || '', loading: 'lazy', decoding: 'async' });
      const b = h('button', {
        class: 'media-btn', type: 'button', 'aria-label': 'Bekijk foto op volledig scherm' + (m.alt ? ': ' + m.alt : ''),
        onclick: (e) => lbOpen(idx, e.currentTarget)
      }, img);
      return h('figure', { class: 'media media-image', 'data-rv': true }, b, m.caption ? h('figcaption', null, m.caption) : null);
    }
    if (m.type === 'link') {
      const isDoc = /\.pdf$/i.test(m.url || '') && !/^https?:\/\//i.test(m.url);
      if (!isDoc && !/^https?:\/\//i.test(m.url || '')) return null;
      let host = '';
      if (isDoc) host = 'PDF-document';
      else { try { host = new URL(m.url).hostname.replace(/^www\./, ''); } catch (e) { /* laat leeg */ } }
      return h('figure', { class: 'media media-link', 'data-rv': true },
        h('a', { href: m.url, target: '_blank', rel: 'noopener' },
          h('span', { class: 'ml-title' }, m.caption || 'Bekijk de video'),
          h('span', { class: 'ml-host' }, host)));
    }
    if (m.type === 'youtube') {
      const id = youtubeId(m);
      if (!id) return null;
      return h('figure', { class: 'media media-video', 'data-rv': true },
        h('div', { class: 'embed' },
          h('iframe', {
            src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, title: m.title || 'YouTube-video', loading: 'lazy',
            allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
            allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin'
          })),
        m.caption ? h('figcaption', null, m.caption) : null);
    }
    if (m.type === 'video') {
      return h('figure', { class: 'media media-video', 'data-rv': true },
        h('div', { class: 'embed' },
          h('video', { src: m.src, poster: m.poster, controls: true, playsinline: true, preload: 'metadata' })),
        m.caption ? h('figcaption', null, m.caption) : null);
    }
    return null;
  }

  /* Galerij: foto's in kolommen, video's op volle breedte */
  function Gallery(items, emptyText) {
    items = items || [];
    if (!items.length) return Placeholder(emptyText || 'Beeld volgt', '16 / 9');
    const photos = items.filter(isImage);
    const wrap = h('div', { class: 'gallery' + (items.length === 1 ? ' one' : '') });
    let run = [];
    const flush = () => {
      if (!run.length) return;
      wrap.append(h('div', { class: 'cols' + (run.length === 1 ? ' one' : '') }, run.map((m) => Media(m))));
      run = [];
    };
    items.forEach((m) => {
      if (isImage(m)) run.push(m);
      else { flush(); const el = Media(m); if (el) wrap.append(h('div', { class: 'wide' }, el)); }
    });
    flush();
    return wrap;
  }

  /* Grote aanklikbare kaart */
  function Card(o) {
    const cover = o.cover;
    let media;
    if (cover && isImage(cover)) media = h('img', { src: cover.src, alt: cover.alt || '', loading: 'lazy', decoding: 'async' });
    else media = Placeholder('Beeld volgt') || h('div', { class: 'placeholder quiet' });
    return h('a', { class: 'card', href: href(o.path), 'data-rv': true },
      h('div', { class: 'card-media' }, media),
      h('div', { class: 'card-body' },
        h('h3', { class: 'card-title' }, o.title),
        o.text ? h('p', { class: 'card-text' }, o.text) : null));
  }

  /* Sectie met label links, inhoud rechts */
  function Section(label, content, opts) {
    opts = opts || {};
    return h('section', { class: 'sec' + (opts.full ? ' sec-full' : ''), 'data-rv': true },
      h('h2', { class: 'sec-label' }, label),
      h('div', { class: 'sec-body' + (opts.body ? ' ' + opts.body : '') }, content));
  }
  const Paras = (arr) => (arr || []).map((t) => h('p', null, t));

  /* Links naar de andere pagina's binnen hetzelfde onderdeel */
  function SubNav(section, activePath) {
    if (!section || !section.pages) return null;
    return h('nav', { class: 'subnav', 'aria-label': section.title },
      h('a', { href: href(section.id), 'aria-current': activePath === section.id ? 'page' : null }, 'Overzicht'),
      section.pages.map((p) => h('a', { href: href(p), 'aria-current': p === activePath ? 'page' : null }, S.pages[p].title)));
  }

  /* Vorige / volgende binnen een reeks */
  function PrevNext(chain, path) {
    const i = chain.indexOf(path);
    if (i < 0) return null;
    const prev = chain[i - 1], next = chain[i + 1];
    const cell = (p, dir) => p
      ? h('a', { class: 'pn pn-' + dir, href: href(p) },
          h('span', { class: 'pn-dir' }, dir === 'prev' ? 'Vorige' : 'Volgende'),
          h('span', { class: 'pn-title' }, S.pages[p].title))
      : h('span');
    return h('nav', { class: 'prevnext', 'aria-label': 'Vorige en volgende pagina' }, cell(prev, 'prev'), cell(next, 'next'));
  }

  window.UI = { h, Media, Gallery, Card, Section, Paras, Placeholder, SubNav, PrevNext, reveal, coverOf, href, lbReset, lbClose, isImage };
})();
