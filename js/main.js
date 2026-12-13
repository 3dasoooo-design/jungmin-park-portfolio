/* ==========================================================================
   JUNGMIN PARK — INTERACTIONS & DYNAMIC RENDERING
   Restrained motion: Preloader, Scroll Reveal, Header Contrast, Filter, Detail
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeader();
  initMobileNav();
  initScrollReveal();
  initEmailCopy();
  initAboutAccordion();
  initAllProjectsDrawer();
  initProjectsArchive();
  initProjectDetail();
});

/* ---------- 1. Preloader (0 -> 100 once per session) ---------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  const counterEl = document.getElementById('preloader-counter');
  const barEl = document.getElementById('preloader-bar');
  const alreadyLoaded = sessionStorage.getItem('jmp_loaded');

  if (alreadyLoaded) {
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
    return;
  }

  document.body.classList.add('is-loading');
  let progress = 0;

  const tick = () => {
    progress += Math.floor(Math.random() * 14) + 6;
    if (progress >= 100) {
      progress = 100;
      if (counterEl) counterEl.textContent = '100';
      if (barEl) barEl.style.width = '100%';
      sessionStorage.setItem('jmp_loaded', '1');
      setTimeout(() => {
        preloader.classList.add('is-hidden');
        document.body.classList.remove('is-loading');
      }, 260);
      return;
    }

    if (counterEl) counterEl.textContent = String(progress).padStart(2, '0');
    if (barEl) barEl.style.width = `${progress}%`;
    setTimeout(tick, 42);
  };

  setTimeout(tick, 90);
}

/* ---------- 2. Header Scroll & Dark Section Awareness ---------- */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const darkSections = Array.from(document.querySelectorAll('[data-header-theme="dark"]'));

  const updateHeader = () => {
    const scrollY = window.scrollY;
    header.classList.toggle('is-scrolled', scrollY > 16);

    const headerMid = header.offsetHeight * 0.5;
    let onDark = false;
    for (const sec of darkSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= headerMid && rect.bottom >= headerMid) {
        onDark = true;
        break;
      }
    }
    header.classList.toggle('is-dark', onDark);
  };

  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader, { passive: true });
  updateHeader();
}

/* ---------- 3. Mobile Navigation ---------- */
function initMobileNav() {
  const btn = document.getElementById('menu-btn');
  const nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    btn.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ---------- 4. Restrained Scroll Reveal ---------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

/* ---------- 5. Copy Email Interaction ---------- */
function initEmailCopy() {
  const copyTriggers = document.querySelectorAll('[data-copy-email]');
  const toast = document.getElementById('toast');
  if (!copyTriggers.length) return;

  copyTriggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      const email = el.getAttribute('data-copy-email');
      if (!email || !navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(email).then(() => {
        if (toast) {
          toast.textContent = `COPIED — ${email}`;
          toast.classList.add('is-visible');
          setTimeout(() => toast.classList.remove('is-visible'), 2200);
        }
      });
    });
  });
}

/* ---------- 6. About Capabilities Accordion ---------- */
function initAboutAccordion() {
  const items = document.querySelectorAll('.capability-item');
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector('.capability-trigger');
    const toggle = item.querySelector('.capability-toggle');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      if (toggle) toggle.textContent = isOpen ? '—' : '+';
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });
}

/* ---------- 6b. Home Page All Projects Collapsible Drawer ---------- */
function initAllProjectsDrawer() {
  const trigger = document.getElementById('all-projects-trigger');
  const panel = document.getElementById('all-projects-panel');
  const hint = document.getElementById('all-projects-hint');
  const plus = document.getElementById('all-projects-plus');
  if (!trigger || !panel) return;

  trigger.addEventListener('click', () => {
    const isOpen = panel.classList.toggle('is-open');
    trigger.classList.toggle('is-open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
    if (hint) hint.textContent = isOpen ? 'CLOSE LIST' : 'OPEN LIST';
    if (plus) plus.textContent = isOpen ? '—' : '+';
  });
}

/* ---------- 7. Projects Archive Render & Filter ---------- */
function initProjectsArchive() {
  const listEl = document.getElementById('archive-list');
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!listEl || !window.PORTFOLIO_PROJECTS) return;

  const renderCards = () => {
    listEl.innerHTML = window.PORTFOLIO_PROJECTS.map(
      (p) => `
      <a href="project.html?id=${p.id}" class="archive-card reveal is-visible" data-category="${p.categoryKey}">
        <div class="archive-card__media">
          ${
            p.heroImage
              ? `<img src="${p.heroImage}" alt="${p.displayTitle}" loading="lazy" />`
              : `<div class="media-placeholder"><span>${p.displayTitle}</span><small>IMAGES &amp; DRAWINGS — COMING SOON</small></div>`
          }
          <span class="archive-card__year">(${p.yearShort})</span>
        </div>
        <div class="archive-card__info">
          <div>
            <span class="archive-card__cat">${p.index} — ${p.categoryLabel}</span>
            <h2 class="archive-card__title">${p.displayTitle}</h2>
            <p class="archive-card__subtitle">${p.meta.type}</p>
            <p class="archive-card__summary">${p.summary}</p>
          </div>
          <div class="archive-card__meta">
            <div>DATE<strong>${p.meta.date}</strong></div>
            <div>LOCATION<strong>${p.meta.location}</strong></div>
          </div>
        </div>
      </a>
    `
    ).join('');
  };

  renderCards();

  const applyFilter = (category) => {
    filterBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-filter') === category);
    });
    listEl.querySelectorAll('.archive-card').forEach((card) => {
      const match = category === 'all' || card.getAttribute('data-category') === category;
      card.classList.toggle('is-hidden', !match);
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  // Support URL query ?category=spatial|exhibition|fabrication
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('category');
  if (initialCat && ['spatial', 'exhibition', 'fabrication'].includes(initialCat)) {
    applyFilter(initialCat);
  }
}

/* ---------- 8. Dynamic Project Detail Page ---------- */
function initProjectDetail() {
  const root = document.getElementById('project-detail-root');
  if (!root || !window.PORTFOLIO_PROJECTS) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'offprint-exhibition';
  const projects = window.PORTFOLIO_PROJECTS;
  const idx = Math.max(
    0,
    projects.findIndex((p) => p.id === requestedId)
  );
  const project = projects[idx];
  const prevProject = projects[(idx - 1 + projects.length) % projects.length];
  const nextProject = projects[(idx + 1) % projects.length];

  document.title = `${project.displayTitle} — JUNGMIN PARK`;

  const tagsHtml = project.tags.map((t) => `<span class="pp-tag">${t}</span>`).join('');

  const galleryHtml = project.gallery
    .map((item) => {
      if (item.voidNote) {
        return `<div class="pp-void-cell">${item.voidNote.replace(/\n/g, '<br>')}</div>`;
      }
      let cls = 'pp-figure pp-figure--portrait';
      if (item.layout === 'wide') cls = 'pp-figure pp-figure--wide';
      else if (item.layout === 'landscape') cls = 'pp-figure pp-figure--landscape';
      else if (item.layout === 'natural') cls = 'pp-figure pp-figure--natural';
      else if (item.layout === 'drawing') cls = 'pp-figure pp-figure--drawing';
      else if (item.layout === 'drawing-wide' || item.layout === 'panel') cls = 'pp-figure pp-figure--panel';
      const frameCls = item.mono ? 'pp-figure__frame pp-figure__frame--mono' : 'pp-figure__frame';
      return `
        <figure class="${cls}">
          <div class="${frameCls}">
            <img src="${item.src}" alt="${item.caption}" loading="lazy" />
          </div>
          <figcaption class="pp-figure__caption">
            <span>${item.fig}</span>
            <span>${item.caption}</span>
          </figcaption>
        </figure>
      `;
    })
    .join('');

  const sectionsHtml = project.customSections
    ? project.customSections
        .map(
          (sec) => `
          <div class="pp-chapter">
            <div class="pp-chapter__label">${sec.num} / ${sec.en}<strong>${sec.ko}</strong></div>
            <p class="pp-chapter__text">${sec.text}</p>
          </div>`
        )
        .join('')
    : `
          <div class="pp-chapter">
            <div class="pp-chapter__label">01 / OVERVIEW<strong>개요</strong></div>
            <p class="pp-chapter__text">${project.sections.overview}</p>
          </div>
          <div class="pp-chapter">
            <div class="pp-chapter__label">02 / SITE & CONTEXT<strong>대지 · 맥락</strong></div>
            <p class="pp-chapter__text">${project.sections.context}</p>
          </div>
          <div class="pp-chapter">
            <div class="pp-chapter__label">03 / CONCEPT<strong>컨셉</strong></div>
            <p class="pp-chapter__text">${project.sections.concept}</p>
          </div>
          <div class="pp-chapter">
            <div class="pp-chapter__label">04 / SPATIAL ORGANIZATION<strong>공간 구성</strong></div>
            <p class="pp-chapter__text">${project.sections.spatial}</p>
          </div>`;

  const galleryIndex = String((project.customSections ? project.customSections.length : 4) + 1).padStart(2, '0');

  root.innerHTML = `
    <section class="pp-hero">
      <div class="container">
        <div class="pp-hero__top">
          <a href="projects.html" class="pp-hero__back">← BACK TO ARCHIVE</a>
          <span class="pp-hero__year">(${project.yearShort}) · ${project.index} / 0${projects.length}</span>
        </div>
        <h1 class="pp-hero__title">${project.displayTitle}</h1>
        <p class="pp-hero__oneliner">${project.oneLiner}</p>
        <div class="pp-tags">${tagsHtml}</div>
        <div class="pp-hero__media">
          ${
            project.heroImage
              ? `<img src="${project.heroImage}" alt="${project.displayTitle}" />`
              : `<div class="media-placeholder media-placeholder--hero"><span>${project.displayTitle}</span><small>IMAGES &amp; DRAWINGS TO BE ADDED</small></div>`
          }
        </div>
      </div>
    </section>

    <section class="pp-meta-section">
      <div class="container">
        <div class="pp-meta-grid">
          <div class="pp-meta-cell">
            <span class="pp-meta-cell__label">TYPE</span>
            <p class="pp-meta-cell__value">${project.meta.type}</p>
          </div>
          <div class="pp-meta-cell">
            <span class="pp-meta-cell__label">DATE</span>
            <p class="pp-meta-cell__value">${project.meta.date}</p>
          </div>
          <div class="pp-meta-cell">
            <span class="pp-meta-cell__label">LOCATION</span>
            <p class="pp-meta-cell__value">${project.meta.location}</p>
          </div>
          <div class="pp-meta-cell">
            <span class="pp-meta-cell__label">TOOLS</span>
            <p class="pp-meta-cell__value">${project.meta.tools}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="pp-body-section">
      <div class="container">
        <div class="pp-sequence">
          ${sectionsHtml}
        </div>
      </div>
    </section>

    <section class="pp-gallery-section">
      <div class="container">
        <span class="section-eyebrow">${galleryIndex} / ARCHIVE — IMAGES & DRAWINGS</span>
        <div class="pp-gallery">${galleryHtml}</div>
      </div>
    </section>

    <nav class="pp-nav" aria-label="Project navigation">
      <a href="project.html?id=${prevProject.id}" class="pp-nav__item">
        <span class="pp-nav__dir">← PREVIOUS WORK</span>
        <span class="pp-nav__title">${prevProject.displayTitle}</span>
      </a>
      <a href="project.html?id=${nextProject.id}" class="pp-nav__item">
        <span class="pp-nav__dir">NEXT WORK →</span>
        <span class="pp-nav__title">${nextProject.displayTitle}</span>
      </a>
    </nav>
  `;
}
