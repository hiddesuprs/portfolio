/* Pagina's. Elke functie geeft een DOM-element terug. */
(function () {
  const S = window.SITE;
  const { h, Media, Gallery, Card, Section, Paras, Placeholder, SubNav, PrevNext, coverOf, href } = window.UI;

  const sectionOf = (path) => S.sections.find((s) => s.id === path || s.direct === path || (s.pages || []).includes(path));
  const chainOf = (path) => {
    const own = S.sections.find((s) => s.id === 'hidde-suprs');
    const chains = [
      ['into-the-deep/i-product', 'into-the-deep/roadmap', 'medialab', 'exploring-digital-media/screens', 'exploring-digital-media/mixed-reality', 'exploring-digital-media/creative-technology'],
      own ? own.pages : []
    ];
    return chains.find((c) => c.includes(path)) || [];
  };

  /* ----- Home ----- */
  function Home() {
    /* Gesplitste hero: foto links, grote naam over beide helften */
    const goCards = () => { const el = document.getElementById('schoolopdrachten'); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
    const c = S.contact;
    const arrow = '<svg viewBox="0 0 34 46" aria-hidden="true" focusable="false"><path d="M17 0v44M1 28l16 16 16-16"/></svg>';
    const hero = h('section', { class: 'hs' },
      h('div', { class: 'hs-photo' },
        S.home.portrait && S.home.portrait.src
          ? h('img', { src: S.home.portrait.src, alt: S.home.portrait.alt || 'Portret van ' + S.name, decoding: 'async' })
          : h('div', { class: 'hs-ph' }, S.showPlaceholders ? 'Portret volgt' : '')),
      h('h1', { class: 'hs-name' }, h('span', { class: 'line' }, h('span', null, S.wordmark))),
      h('div', { class: 'hs-foot' },
        h('button', { class: 'hs-arrow', type: 'button', 'aria-label': 'Naar schoolopdrachten', onclick: goCards, html: arrow }),
        h('ul', { class: 'hs-links' },
          h('li', null, h('button', { type: 'button', onclick: goCards }, 'Schoolopdrachten')),
          h('li', null, h('a', { href: href('hidde-suprs') }, 'Eigen werk')),
          h('li', null, h('a', { href: href('about') }, 'About')),
          h('li', null, h('a', { href: href('contact') }, 'Contact'))),
        c.instagram ? h('a', { class: 'hs-ig', href: 'https://www.instagram.com/' + c.instagram + '/', target: '_blank', rel: 'noopener' }, '@' + c.instagram) : h('span')));

    const statement = h('section', { class: 'statement wrap' },
      h('p', { class: 'statement-text', 'data-rv': true }, S.home.intro),
      h('div', { class: 'pill-row', 'data-rv': true },
        h('a', { class: 'pill', href: href('about') }, 'Meer over mij'),
        h('a', { class: 'pill-arrow', href: href('about'), 'aria-label': 'Naar About' }, '→')));

    const cards = h('section', { class: 'wrap block', id: 'schoolopdrachten', 'aria-label': 'Schoolopdrachten' },
      h('h2', { class: 'statement-title', 'data-rv': true }, 'Schoolopdrachten'),
      h('div', { class: 'cards three' }, S.sections.filter((s) => s.id !== 'hidde-suprs').map((s) => {
        const first = s.direct ? S.pages[s.direct] : S.pages[s.pages[0]];
        return Card({ path: s.id, title: s.title, text: s.blurb, cover: s.cover || (s.direct ? coverOf(S.pages[s.direct]) : coverOf(first)) });
      })));

    const own = S.sections.find((s) => s.id === 'hidde-suprs');
    const ownWork = own ? h('section', { class: 'wrap block', 'aria-label': 'Eigen werk' },
      h('h2', { class: 'statement-title', 'data-rv': true }, 'Eigen werk'),
      h('div', { class: 'cards wide' }, Card({
        path: own.id, title: own.title, text: own.blurb,
        cover: own.cover || coverOf(S.pages[own.pages[0]]) || (own.pages.map((k) => coverOf(S.pages[k])).find(Boolean) || null)
      }))) : null;

    const heroMedia = S.home.hero ? h('div', { class: 'wrap block-s' }, Media(S.home.hero)) : null;

    const about = h('section', { class: 'band' },
      h('div', { class: 'wrap band-in' },
        h('h2', { class: 'band-title', 'data-rv': true }, 'Fotograaf, videograaf en student aan de HKU.'),
        h('div', { class: 'band-body', 'data-rv': true },
          h('p', null, (S.about.paragraphs[2] || S.about.paragraphs[0] || '')),
          h('p', { class: 'links' },
            h('a', { href: href('hidde-suprs') }, 'Eigen werk'),
            h('a', { href: href('about') }, 'Over mij'),
            h('a', { href: href('contact') }, 'Contact')))));

    return h('div', null, hero, cards, ownWork, statement, heroMedia, about);
  }

  /* ----- Overzicht van een onderdeel (Into the Deep, Exploring Digital Media, HIDDE_SUPRS) ----- */
  function Overview(section) {
    const eigen = section.id === 'hidde-suprs';
    return h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('h1', { class: 'page-title' + (eigen ? ' wordmark' : '') }, section.title),
        h('p', { class: 'page-sub' }, section.lead)),
      SubNav(section, section.id),
      h('div', { class: 'cards' + (section.pages.length % 2 ? ' odd' : '') }, section.pages.map((p) => {
        const pg = S.pages[p];
        return Card({ path: p, title: pg.title, text: pg.subtitle || pg.description, cover: coverOf(pg) });
      })));
  }

  /* ----- Blok met titel, tekst, lijst, beeld en eventueel stappen ----- */
  function block(b) {
    const body = [Paras(b.text), (b.list || []).length ? h('ul', { class: 'list' }, b.list.map((li) => h('li', null, li))) : null];
    const withMedia = (title, content, media, label) => h('div', { class: 'experiment' },
      Section(title, content),
      h('div', { class: 'sec-media' }, Gallery(media, label || 'Beeld volgt')));
    const nodes = [];
    const empty = (m, t) => Array.isArray(m) && !m.length && !(t || []).length && !S.showPlaceholders;
    if (empty(b.media, b.text) && !(b.steps || []).length) return nodes;
    if (Array.isArray(b.media)) nodes.push(withMedia(b.title, body, b.media, b.mediaLabel));
    else nodes.push(Section(b.title, body));
    (b.steps || []).forEach((st, i) => {
      const t = (i + 1) + '. ' + st.title;
      if (empty(st.media, [st.text])) return;
      const stText = [Paras(String(st.text || '').split(/\n\s*\n/).filter(Boolean)), (st.list || []).length ? h('ul', { class: 'list' }, st.list.map((li) => h('li', null, li))) : null];
      if (Array.isArray(st.media) && (st.media.length || S.showPlaceholders)) nodes.push(Section(t, [h('div', { class: 'side-text' }, stText), h('div', { class: 'side-media' }, Gallery(st.media, st.mediaLabel))], { body: 'side-split' }));
      else if (Array.isArray(st.media)) nodes.push(withMedia(t, stText, st.media, st.mediaLabel));
      else nodes.push(Section(t, stText));
    });
    return nodes;
  }

  /* ----- Schoolproject ----- */
  function Project(path) {
    const p = S.pages[path];
    const section = sectionOf(path);
    const parent = section && section.pages ? section : null;
    const out = h('div', { class: 'wrap page' });

    out.append(h('header', { class: 'page-head' },
      parent ? h('a', { class: 'crumb', href: href(parent.id) }, parent.title) : h('a', { class: 'crumb', href: href('') }, 'Home'),
      h('h1', { class: 'page-title' }, p.title),
      p.subtitle ? h('p', { class: 'page-sub' }, p.subtitle) : null,
      p.tagline ? h('p', { class: 'page-tag' }, p.tagline) : null,
      (p.facts || []).length ? h('dl', { class: 'pfacts' }, p.facts.map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))) : null));
    if (parent) out.append(SubNav(parent, path));

    const media = p.media || [];
    if (p.hero) out.append(h('div', { class: 'hero-media' }, Media(p.hero)));
    else if (S.showPlaceholders && !media.length && !p.experiments && path !== 'exploring-digital-media/creative-technology') out.append(h('div', { class: 'hero-media' }, Placeholder('Beeld volgt', '16 / 9')));

    if ((p.intro || []).length) out.append(Section('Inleiding', Paras(p.intro)));
    if (p.note) out.append(Section('Status', h('p', { class: 'note' }, p.note)));

    (p.blocks || []).forEach((b) => block(b).forEach((n) => out.append(n)));

    (p.experiments || []).forEach((ex) => {
      out.append(h('div', { class: 'experiment' },
        Section(ex.title, h('p', null, ex.text)),
        ex.planned && !(ex.media || []).length ? null : h('div', { class: 'sec-media' }, Gallery(ex.media, 'Beeld volgt'))));
    });

    if (!p.experiments && (media.length || (S.showPlaceholders && p.mediaTitle))) {
      out.append(h('div', { class: 'experiment' },
        Section(p.mediaTitle || 'Beeld', h('p', { class: 'muted' }, media.length ? '' : 'Beeldmateriaal volgt.')),
        h('div', { class: 'sec-media' }, Gallery(media, 'Beeld volgt'))));
    }

    if (p.learned && ((p.learned.text || []).length || (p.learned.list || []).length)) {
      out.append(Section('Wat heb ik geleerd?', [
        Paras(p.learned.text),
        p.learned.list ? h('ul', { class: 'list' }, p.learned.list.map((li) => h('li', null, li))) : null
      ]));
    }
    if ((p.reflection && p.reflection.length) || p.reflectionVideo) {
      out.append(Section('Reflectie', [h('div', { class: 'refl-text' }, Paras(p.reflection)), p.reflectionVideo ? h('div', { class: 'refl-video' }, Media(p.reflectionVideo)) : null],
        { body: p.reflectionVideo ? 'refl-split' : '' }));
    }

    out.append(PrevNext(chainOf(path), path));
    return out;
  }

  /* ----- Categorie eigen werk ----- */
  function Category(path) {
    const p = S.pages[path];
    const section = sectionOf(path);
    const out = h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('a', { class: 'crumb', href: href(section.id) }, section.title),
        h('h1', { class: 'page-title' }, p.title),
        p.description ? h('p', { class: 'page-sub' }, p.description) : null),
      SubNav(section, path));

    const folders = (p.projects || []).filter((pr) => pr.folder);
    const plain = (p.projects || []).filter((pr) => !pr.folder);
    if (folders.length) {
      out.append(h('div', { class: 'cards folders' }, folders.map((f) => Card({
        path: path + '/' + f.id, title: f.title, text: f.text,
        cover: f.cover || (f.media || []).find((m) => m.type === 'image') || null
      }))));
    }
    const hasProjects = plain.length || folders.length;
    if ((p.media || []).length || !hasProjects) out.append(h('div', { class: 'gallery-block' }, Gallery(p.media, 'Foto’s en video’s volgen')));
    /* Project dat gekoppeld is aan een andere pagina: de video's daar worden hier automatisch getoond */
    const linkedMedia = (src) => {
      const page = S.pages[src];
      const out2 = [];
      ((page && page.experiments) || []).forEach((ex) => (ex.media || []).forEach((m) => {
        if (!['link', 'youtube', 'video'].includes(m.type)) return;
        const label = m.caption && m.caption !== 'Bekijk de video' ? m.caption : ex.title.replace(/^Experiment \d+\s*[–:-]\s*/, '');
        out2.push(Object.assign({}, m, { caption: label }));
      }));
      return out2;
    };
    plain.forEach((pr) => {
      out.append(h('div', { class: 'experiment' },
        Section(pr.title, [
          Paras(pr.text ? [pr.text] : []),
          pr.source && S.pages[pr.source] ? h('p', null, h('a', { class: 'textlink', href: href(pr.source) }, 'Naar de opdracht: ' + S.pages[pr.source].title)) : null
        ]),
        h('div', { class: 'sec-media' }, Gallery(pr.source ? linkedMedia(pr.source) : pr.media, 'Beeld volgt'))));
    });
    out.append(PrevNext(chainOf(path), path));
    return out;
  }

  /* ----- Mapje binnen een categorie ----- */
  function Folder(catPath, f) {
    const cat = S.pages[catPath];
    const out = h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('a', { class: 'crumb', href: href(catPath) }, cat.title),
        h('h1', { class: 'page-title' }, f.title),
        f.text ? h('p', { class: 'page-sub' }, f.text) : null));
    out.append(h('div', { class: 'gallery-block' }, Gallery(f.media, 'Foto’s volgen')));
    out.append(h('p', { class: 'folder-back' }, h('a', { class: 'textlink', href: href(catPath) }, 'Terug naar ' + cat.title)));
    return out;
  }

  /* ----- About ----- */
  function About() {
    const a = S.about;
    return h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('h1', { class: 'page-title' }, 'About'),
        h('p', { class: 'page-lead' }, a.lead)),
      h('div', { class: 'about-grid' },
        h('div', { class: 'about-text', 'data-rv': true }, Paras(a.paragraphs)),
        h('div', { class: 'about-side' },
          a.photo ? Media(a.photo) : Placeholder('Portret volgt', '4 / 5'),
          h('dl', { class: 'facts', 'data-rv': true }, a.facts.map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))))));
  }

  /* ----- Contact ----- */
  function Contact() {
    const c = S.contact;
    const row = (label, value, url, fallback) =>
      h('li', { 'data-rv': true },
        h('span', { class: 'c-label' }, label),
        value && !url ? h('span', { class: 'c-value' }, value)
        : value
          ? h('a', { class: 'c-value', href: url, target: url.startsWith('http') ? '_blank' : null, rel: url.startsWith('http') ? 'noopener' : null }, value)
          : (S.showPlaceholders ? h('span', { class: 'c-value c-empty' }, fallback) : null));
    return h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('h1', { class: 'page-title' }, 'Contact'),
        h('p', { class: 'page-sub' }, 'Wil je samenwerken of iets vragen? Je vindt me hier.')),
      h('ul', { class: 'contact-list' },
        row('Naam', S.name, null, ''),
        row('E-mail', c.email, 'mailto:' + c.email, 'E-mailadres volgt'),
        row('Instagram', c.instagram ? '@' + c.instagram : '', 'https://www.instagram.com/' + c.instagram + '/', 'Volgt'),
        row('LinkedIn', c.linkedin ? 'Hidde Suppers' : '', c.linkedin, 'LinkedIn volgt')));
  }

  function NotFound() {
    return h('div', { class: 'wrap page' },
      h('header', { class: 'page-head' },
        h('h1', { class: 'page-title' }, 'Pagina niet gevonden'),
        h('p', { class: 'page-sub' }, 'Deze pagina bestaat niet. ', h('a', { href: href('') }, 'Terug naar home'), '.')));
  }

  /* ----- Routes ----- */
  function resolve(path) {
    if (path === '') return { node: Home(), title: '' };
    if (path === 'about') return { node: About(), title: 'About' };
    if (path === 'contact') return { node: Contact(), title: 'Contact' };
    const parts = path.split('/');
    if (parts.length === 3) {
      const cp = parts[0] + '/' + parts[1];
      const f = S.pages[cp] && (S.pages[cp].projects || []).find((x) => x.folder && x.id === parts[2]);
      if (f) return { node: Folder(cp, f), title: f.title };
    }
    const sec = S.sections.find((s) => s.id === path && s.pages);
    if (sec) return { node: Overview(sec), title: sec.title };
    if (S.pages[path]) {
      if (path.startsWith('hidde-suprs/')) return { node: Category(path), title: S.pages[path].title };
      return { node: Project(path), title: S.pages[path].title };
    }
    return { node: NotFound(), title: 'Niet gevonden' };
  }

  window.Pages = { resolve, sectionOf };
})();
