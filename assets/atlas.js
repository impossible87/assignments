(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const directory = $('#atlas-directory');
  const menuDetails = $$('.atlas-header details');
  let openingControl = null;
  let sectionObserver = null;
  let motifTimeline = null;
  let zoomScale = 1;
  let zoomSvg = null;
  let zoomBaseWidth = 0;
  let currentId = '';
  let applyingTheme = false;
  let sharedTheme = null;
  const preferredTheme = matchMedia('(prefers-color-scheme: dark)');

  // Existing per-page keys are kept; the shared preference is only written
  // after an explicit theme action, never by a page's initialization.
  function syncThemeLabels() {
    const dark = root.dataset.theme === 'dark';
    const button = $('#theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? '切换浅色主题' : '切换深色主题');
    }
    if ($('#atlas-home-theme')) $('#atlas-home-theme').textContent = dark ? '切换浅色主题 ◐' : '切换深色主题 ◐';
    const selectedMode = sharedTheme === 'system' ? 'system' : dark ? 'dark' : 'light';
    $$('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === selectedMode)));
  }
  function persistExplicitTheme(mode) {
    if (applyingTheme) return;
    sharedTheme = mode === 'system' ? 'system' : root.dataset.theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem('atlas:theme', sharedTheme); } catch (_) {}
    syncThemeLabels();
  }
  try {
    const theme = localStorage.getItem('atlas:theme');
    if (theme === 'dark' || theme === 'light' || theme === 'system') {
      sharedTheme = theme;
      applyingTheme = true;
      root.dataset.theme = theme === 'system' ? preferredTheme.matches ? 'dark' : 'light' : theme;
      applyingTheme = false;
    }
  } catch (_) {}
  $('#atlas-home-theme')?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    persistExplicitTheme();
  });
  document.addEventListener('click', event => {
    const themeAction = event.target.closest('#theme-toggle,[data-mode]');
    if (themeAction) queueMicrotask(() => persistExplicitTheme(themeAction.dataset.mode));
    for (const detail of menuDetails) if (!detail.contains(event.target)) detail.open = false;
  });
  new MutationObserver(syncThemeLabels).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  syncThemeLabels();
  preferredTheme.addEventListener('change', () => {
    if (sharedTheme === 'system') root.dataset.theme = preferredTheme.matches ? 'dark' : 'light';
  });
  menuDetails.forEach(detail => detail.addEventListener('toggle', () => {
    if (detail.open) menuDetails.forEach(other => { if (other !== detail) other.open = false; });
  }));

  function closeDirectory() {
    if (!directory?.open) return;
    directory.close();
  }
  if (directory) {
    directory.setAttribute('aria-label', '本篇目录');
    $('[data-atlas-open-index]')?.addEventListener('click', event => {
      openingControl = event.currentTarget;
      directory.showModal();
      $('input[type=search]', directory)?.focus();
    });
    $('[data-atlas-close-index]', directory)?.addEventListener('click', closeDirectory);
    directory.addEventListener('close', () => openingControl?.focus({ preventScroll: true }));
    directory.addEventListener('click', event => {
      const link = event.target.closest('[data-atlas-target]');
      if (!link) return;
      const target = document.getElementById(link.dataset.atlasTarget);
      closeDirectory();
      if (target) {
        const heading = $('h2,h3', target) || target;
        heading.tabIndex = -1;
        requestAnimationFrame(() => heading.focus({ preventScroll: true }));
      }
    });
  }

  // Search filters the outline rather than changing or hiding lesson content.
  $$('.atlas-sidebar,.atlas-directory').forEach(container => {
    const input = $('input[type=search]', container);
    input?.addEventListener('input', () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      $$('[data-atlas-target]', container).forEach(link => {
        const match = !query || link.textContent.toLocaleLowerCase().includes(query);
        link.hidden = !match;
        if (match) visible++;
      });
      $$('.atlas-index-group', container).forEach(group => {
        const count = $$('[data-atlas-target]', group).filter(link => !link.hidden).length;
        group.hidden = count === 0;
        if (query && count) group.open = true;
      });
      const empty = $('.atlas-index-empty', container);
      if (empty) empty.hidden = visible > 0;
    });
  });

  function activate(id) {
    if (id === currentId) return;
    currentId = id;
    let label = '';
    let position = 0;
    const desktopLinks = $$('.atlas-sidebar [data-atlas-target]');
    $$('[data-atlas-target]').forEach(link => {
      const active = link.dataset.atlasTarget === id;
      if (active) {
        link.setAttribute('aria-current', 'location');
        const group = link.closest('details');
        if (group) group.open = true;
        label = link.querySelector('span:nth-child(2)')?.textContent || '';
      } else link.removeAttribute('aria-current');
    });
    position = desktopLinks.findIndex(link => link.dataset.atlasTarget === id) + 1;
    const counter = $('.atlas-index-position');
    if (counter && position) counter.textContent = `${String(position).padStart(2, '0')} / ${String(desktopLinks.length).padStart(2, '0')}`;
    if ($('.atlas-mobile-current') && label) $('.atlas-mobile-current').textContent = label;
  }
  const sectionIds = [...new Set($$('.atlas-sidebar [data-atlas-target]').map(link => link.dataset.atlasTarget))];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
  if (sections.length) {
    let ticking = false;
    function updateSection() {
      const offset = innerWidth <= 950 ? 150 : 125;
      let active = sections[0];
      for (const section of sections) if (section.getBoundingClientRect().top <= offset) active = section;
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 20) active = sections.at(-1);
      activate(active.id);
      ticking = false;
    }
    addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(updateSection); ticking = true; }
    }, { passive: true });
    addEventListener('resize', updateSection, { passive: true });
    addEventListener('hashchange', () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (sectionIds.includes(id)) activate(id);
    });
    updateSection();
  }

  // Keep tables locally scrollable without clipping the whole page.
  $$('main.atlas-document table').forEach(table => {
    if (table.closest('.table-wrap,.table-scroll,.scroll-table,.atlas-table-region,.matrix,.matrix-wrap')) return;
    const region = document.createElement('div');
    region.className = 'atlas-table-region';
    region.tabIndex = 0;
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', '可横向滚动的数据表格');
    table.before(region);
    region.append(table);
  });

  const zoomDialog = document.createElement('dialog');
  zoomDialog.className = 'atlas-dialog';
  zoomDialog.id = 'atlas-figure-dialog';
  zoomDialog.setAttribute('aria-labelledby', 'atlas-figure-title');
  zoomDialog.innerHTML = '<div class="atlas-dialog-head"><strong id="atlas-figure-title">放大当前图示</strong><button type="button" data-zoom-close aria-label="关闭图示">关闭 ×</button></div><div class="atlas-zoom-controls"><button type="button" data-zoom-out aria-label="缩小图示">－</button><button type="button" data-zoom-in aria-label="放大图示">＋</button><button type="button" data-zoom-reset>恢复大小</button><span data-zoom-value>100%</span></div><div class="atlas-zoom-scroll"></div><p class="atlas-zoom-note">这里放大当前图示的静态状态；返回原位可继续操作。</p>';
  let zoomOpener = null;
  if (document.body.classList.contains('atlas-page')) document.body.append(zoomDialog);
  function zoomTo(scale) {
    zoomScale = Math.max(.7, Math.min(3, scale));
    if (zoomSvg) zoomSvg.style.width = Math.round(zoomBaseWidth * zoomScale) + 'px';
    $('[data-zoom-value]', zoomDialog).textContent = Math.round(zoomScale * 100) + '%';
    $('[data-zoom-out]', zoomDialog).disabled = zoomScale <= .7;
    $('[data-zoom-in]', zoomDialog).disabled = zoomScale >= 3;
  }
  $('[data-zoom-in]', zoomDialog)?.addEventListener('click', () => zoomTo(zoomScale + .2));
  $('[data-zoom-out]', zoomDialog)?.addEventListener('click', () => zoomTo(zoomScale - .2));
  $('[data-zoom-reset]', zoomDialog)?.addEventListener('click', () => zoomTo(1));
  $('[data-zoom-close]', zoomDialog)?.addEventListener('click', () => zoomDialog.close());
  zoomDialog.addEventListener('close', () => zoomOpener?.focus({ preventScroll: true }));
  $$('main.atlas-document svg[viewBox],main.atlas-document svg[viewbox]').forEach((svg, index) => {
    if (svg.closest('.atlas-intro,.atlas-header,.mini-flow,.katex,math') || svg.classList.contains('icon')) return;
    const viewBox = (svg.getAttribute('viewBox') || svg.getAttribute('viewbox') || '').trim().split(/[ ,]+/).map(Number);
    if (viewBox.length !== 4 || viewBox[2] < 450 || viewBox[3] < 100) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'atlas-zoom-trigger';
    trigger.textContent = '放大当前图示 ↗';
    const figureHost = svg.closest('.dgm-wrap,.svg-scroll,.diagram-scroll') || svg;
    figureHost.after(trigger);
    if (figureHost !== svg) {
      figureHost.tabIndex = 0;
      figureHost.setAttribute('role', 'region');
      figureHost.setAttribute('aria-label', '可横向滚动的图示');
      const hint = document.createElement('p');
      hint.className = 'atlas-scroll-hint';
      hint.textContent = '可横向滑动查看完整图示，也可在下方放大。';
      figureHost.before(hint);
      const refreshHint = () => { hint.hidden = figureHost.scrollWidth <= figureHost.clientWidth + 1; };
      requestAnimationFrame(refreshHint);
      addEventListener('resize', refreshHint, { passive: true });
    }
    trigger.addEventListener('click', () => {
      zoomOpener = trigger;
      const scroll = $('.atlas-zoom-scroll', zoomDialog);
      scroll.replaceChildren();
      zoomSvg = svg.cloneNode(true);
      const ids = new Map();
      $$('[id]', zoomSvg).forEach(node => { const old = node.id; const next = 'atlas-zoom-' + index + '-' + old; ids.set(old, next); node.id = next; });
      if (zoomSvg.id) zoomSvg.id = 'atlas-zoom-root-' + index;
      [zoomSvg, ...$$('*', zoomSvg)].forEach(node => {
        for (const attribute of [...node.attributes]) {
          let value = attribute.value;
          ids.forEach((next, old) => { value = value.replaceAll('url(#' + old + ')', 'url(#' + next + ')'); if (value === '#' + old) value = '#' + next; });
          if (value !== attribute.value) node.setAttribute(attribute.name, value);
        }
        node.removeAttribute('tabindex');
        if (node.getAttribute('role') === 'button') node.removeAttribute('role');
      });
      scroll.append(zoomSvg);
      zoomDialog.showModal();
      zoomBaseWidth = Math.max(viewBox[2], scroll.clientWidth - 38);
      zoomTo(1);
      scroll.scrollTo(0, 0);
    });
  });

  const topicData = $('#atlas-topic-data');
  if (topicData) {
    const topics = JSON.parse(topicData.textContent);
    function previewTopic(index) {
      const topic = topics[index];
      $$('.topic').forEach((link, i) => link.classList.toggle('is-preview', i === index));
      $('#feature-no').textContent = '选读 / ' + topic[1];
      $('#feature-title').textContent = topic[2];
      $('#feature-desc').textContent = topic[4];
      $('#enter').href = topic[0] + '/';
      const preview = $('.atlas-home-motif');
      const template = $('#atlas-motif-' + index);
      if (preview && template) {
        preview.replaceChildren(template.content.cloneNode(true));
        $('.atlas-cover-stage').classList.add('has-preview');
        document.body.dataset.atlasTopic = topic[0];
      }
      if (!reduced.matches && window.gsap) gsap.fromTo('.featured', { opacity: .65, y: 4 }, { opacity: 1, y: 0, duration: .22, overwrite: true, clearProps: 'transform,opacity' });
    }
    $$('.topic').forEach((link, index) => {
      link.addEventListener('mouseenter', () => previewTopic(index));
      link.addEventListener('focus', () => previewTopic(index));
    });
  }

  let media = null;
  // The artwork is a short veil over normal multi-page navigation.
  // No interception for in-page anchors, downloads, new tabs or reduced motion.
  const veil = $('.atlas-turn-veil');
  const veilImage = veil?.querySelector('img');
  let turnTween = null;
  let pendingURL = null;
  let leaving = false;
  function resetTurn() {
    turnTween?.kill();
    turnTween = null;
    pendingURL = null;
    leaving = false;
    delete root.dataset.atlasArriving;
    if (veil && window.gsap) gsap.set(veil, { xPercent: 100, x: 0, visibility: 'hidden', clearProps: 'willChange' });
    try { sessionStorage.removeItem('atlas:arrival'); } catch (_) {}
  }
  if (veil && window.gsap) {
    if (root.hasAttribute('data-atlas-arriving') && !reduced.matches) {
      gsap.set(veil, { xPercent: 0, x: 0, visibility: 'visible', willChange: 'transform' });
      turnTween = gsap.to(veil, { xPercent: -100, duration: .28, ease: 'power2.inOut', onComplete: resetTurn });
    } else resetTurn();
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target !== '_self') || reduced.matches) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || url.pathname === location.pathname || !/\/$|\.html$/.test(url.pathname)) return;
      if (!veilImage.complete || !veilImage.naturalWidth) return;
      event.preventDefault();
      pendingURL = url.href;
      if (leaving) return;
      leaving = true;
      turnTween?.kill();
      gsap.set(veil, { xPercent: 100, x: 0, visibility: 'visible', willChange: 'transform' });
      turnTween = gsap.to(veil, { xPercent: 0, duration: .2, ease: 'power2.inOut', onComplete: () => {
        const destination = pendingURL;
        try { sessionStorage.setItem('atlas:arrival', JSON.stringify({ path: new URL(destination).pathname, time: Date.now() })); } catch (_) {}
        location.assign(destination);
        setTimeout(resetTurn, 1800);
      } });
    });
    addEventListener('pageshow', event => { if (event.persisted) resetTurn(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && leaving) resetTurn(); });
    reduced.addEventListener('change', () => {
      if (reduced.matches) { const destination = pendingURL; resetTurn(); if (destination) location.assign(destination); }
    });
  } else delete root.dataset.atlasArriving;
  if (window.gsap) {
    media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const motif = $('.atlas-intro-art .mountain,.illustration .mountain');
      if (motif) motifTimeline = gsap.to(motif, { y: -3, duration: 2.5, repeat: 1, yoyo: true, ease: 'sine.inOut', clearProps: 'transform' });
      return () => { motifTimeline?.kill(); motifTimeline = null; };
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) motifTimeline?.pause();
    else if (!reduced.matches) motifTimeline?.resume();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') menuDetails.forEach(detail => { if (detail.open) { detail.open = false; $('summary', detail)?.focus(); } });
  });
  addEventListener('pagehide', () => { media?.revert(); sectionObserver?.disconnect(); });
  window.AtlasUI = { version: '2026.12.06', sections: sectionIds, current: () => currentId };
})();
