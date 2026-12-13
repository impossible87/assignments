(() => {
  'use strict';
  const veil = document.querySelector('.atlas-turn-veil');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!veil || !window.gsap) { delete root.dataset.atlasArriving; return; }
  const $ = selector => veil.querySelector(selector);
  const $$ = selector => [...veil.querySelectorAll(selector)];
  const entries = JSON.parse($('#atlas-turn-data').textContent);
  const image = $('.atlas-turn-scene-back img');
  const waves = $$('.atlas-turn-wave');
  const backPlane = $('.atlas-turn-scene-back');
  const frontPlane = $('.atlas-turn-scene-front');
  const planes = [backPlane, frontPlane];
  const aperture = $('#atlas-turn-aperture path');
  const view = { opening: 0 };
  const stage = $('.atlas-turn-stage');
  const heading = $('[data-turn-title]');
  const caption = $('.atlas-turn-caption');
  const meta = $('.atlas-turn-meta');
  const rule = $('.atlas-turn-caption-line');
  const state = waves.map(() => ({ progress: 0 }));
  const normalizedPath = location.pathname.replace(/index\.html$/, '');
  const base = new URL(entries.some(e => e.slug && normalizedPath.endsWith('/' + e.slug + '/')) ? '../' : './', location.href);
  const urls = entries.map(entry => new URL(entry.slug ? entry.slug + (entry.slug.endsWith('.html') ? '' : '/') : './', base));
  const currentIndex = urls.findIndex(url => url.pathname === normalizedPath);
  const bodyTarget = document.querySelector('.atlas-intro-copy,.atlas-home .hero>div,.about h1');
  let timeline = null;
  let phase = 'idle';
  let pending = null;
  let deadline = 0;
  const warmed = new Set();

  function wavePath(progress, index) {
    const y = 1000 - 1020 * progress;
    const bend = Math.sin(progress * Math.PI) * (150 + index * 22);
    return `M0 ${y} C240 ${y + bend} 760 ${y - bend} 1000 ${y} L1000 1010 L0 1010 Z`;
  }
  function paintWave(index) { waves[index].setAttribute('d', wavePath(state[index].progress, index)); }
  function paintAperture() {
    const p = view.opening;
    const top = .5 - .51 * p, bottom = .5 + .51 * p;
    const bend = Math.sin(p * Math.PI) * .055;
    aperture.setAttribute('d', `M0 ${top} C.24 ${top+bend} .76 ${top-bend} 1 ${top} L1 ${bottom} C.76 ${bottom-bend} .24 ${bottom+bend} 0 ${bottom} Z`);
  }
  const fallback = image.src;
  const art = i => new URL('volume-'+(i+1)+'.webp',fallback).href;
  const layer = document.createElementNS('http://www.w3.org/2000/svg','svg');
  layer.setAttribute('viewBox','0 0 1000 360');
  layer.setAttribute('preserveAspectRatio','xMidYMid slice');
  layer.setAttribute('class','ink-lines');
  $('.atlas-turn-paintings').append(layer);
  const routes=[
    ['M245 156L390 104L474 161L586 88L710 142L809 65'],
    ['M280 300Q330 250 488 256T630 201Q504 181 636 142L780 83'],
    ['M460 228Q550 180 620 225T962 162'],
    ['M316 117h228v158H316Z','M359 96h228v158H359Z','M402 75h228v158H402Z'],
    Array.from({length:10},(_,j)=>'M'+(516+260*Math.cos(j*.628))+' '+(180+130*Math.sin(j*.628))+'L516 180'),
    ['M255 203 Q479 145 741 201','M741 219 Q479 307 255 219'],
    Array.from({length:13},(_,j)=>'M'+(345+j*24)+' 111l-22 145'),
    ['M567 82 Q545 163 596 223T693 322']
  ];
  function draw(i) {
    layer.innerHTML='';
    if(i>=8){delete veil.dataset.book;image.src=fallback;return}
    veil.dataset.book=i;
    image.onerror=()=>{image.onerror=null;image.src=fallback;if(phase==='leaving')navigate()};
    image.src=art(i);
    layer.innerHTML=routes[i].map(d=>'<path d="'+d+'"/>').join('');
    if(i===0||i===1)layer.innerHTML+=(i===0?[[245,156],[390,104],[474,161],[586,88],[710,142],[809,65]]:[[280,300],[488,256],[630,201],[780,83]]).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('');
    if(i===7)layer.innerHTML+='<circle cx="567" cy="82" r="9"/>';
  }
  function story(i,tl){
    if(i>=8)return;
    const marks=layer.querySelectorAll('path'),lights=layer.querySelectorAll('circle');
    const times=[.08,.13,0,.09,.018,.32,.03,0];
    marks.forEach((path,j)=>{
      const len=path.getTotalLength();
      tl.fromTo(path,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:i===5?.34:.56,ease:'power2.inOut'},.33+j*times[i]);
    });
    if(lights.length)tl.fromTo(lights,{scale:0,transformOrigin:'center'},{scale:1,stagger:.095,duration:.24,ease:'back.out(2)'},.32);
    if(i===2)tl.fromTo(backPlane,{clipPath:'inset(0 56% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.67},.32);
    if(i===3)tl.from(marks,{y:-55,x:j=>55-j*55,stagger:.09,duration:.46},.36);
    if(i===4)tl.fromTo(layer,{scale:1.3,transformOrigin:'50% 50%'},{scale:1,duration:.7},.33);
    if(i===7)tl.to(backPlane,{opacity:.46,duration:.35,yoyo:true,repeat:1},.38);
    tl.to(layer,{opacity:.9,duration:.16},1.04);
  }

  function setDestination(index) {
    gsap.set([layer,backPlane],{clearProps:"clipPath,opacity,transform"});draw(index);
    const entry = entries[index];
    if (!entry) return;
    heading.textContent = entry.title;
    $('[data-turn-volume]').textContent = entry.slug ? '卷 ' + entry.volume : '八篇研习';
    $('[data-turn-motif-label]').textContent = entry.motif;
    $('[data-turn-subtitle]').textContent = entry.subtitle;
    const template = $(`[data-turn-motif="${index < 8 ? index : 0}"]`);
    if (template) $('.atlas-turn-glyph').replaceChildren(template.content.cloneNode(true));
    veil.style.setProperty('--turn-accent', entry[root.dataset.theme === 'dark' ? 'dark' : 'light']);
    veil.style.setProperty('--turn-framing', (index < 8 ? [64,58,50,52,51,53,53,59][index] : 50) + '%');
  }
  function direction(index) { return index === 8 || (currentIndex < 8 && index < currentIndex) ? 'back' : 'forward'; }
  function reset() {
    timeline?.kill(); timeline = null;
    clearTimeout(deadline);
    phase = 'idle'; pending = null;
    delete root.dataset.atlasArriving;
    gsap.set(veil, { visibility: 'hidden' });
    gsap.set([stage, heading, meta, caption, rule, ...planes], { clearProps: 'transform,opacity,visibility,willChange' });
    view.opening = 0; paintAperture();
    if (bodyTarget) gsap.set(bodyTarget, { clearProps: 'transform,opacity' });
    state.forEach((item, index) => { item.progress = 0; paintWave(index); });
    try { sessionStorage.removeItem('atlas:arrival'); } catch (_) {}
  }
  function warm(index) {
    if (reduce.matches || navigator.connection?.saveData || warmed.has(index) || warmed.size >= 2) return;
    if(index<8)new Image().src=art(index);
    const link = document.createElement('link');
    link.rel = 'prefetch'; link.as = 'document'; link.href = urls[index].href;
    document.head.append(link); warmed.add(index);
  }
  function navigate() {
    if (!pending) return;
    const destination = pending;
    phase = 'navigating';
    try { sessionStorage.setItem('atlas:arrival', JSON.stringify({ version: 2, path: destination.url.pathname, time: Date.now(), direction: veil.dataset.direction })); } catch (_) {}
    location.assign(destination.url.href);
    deadline = setTimeout(reset, 3500);
  }
  function leave(index, url) {
    pending = { index, url };
    setDestination(index);
    if (phase === 'leaving' || phase === 'navigating') return;
    const interruptedArrival = phase === 'arriving';
    timeline?.kill();
    phase = 'leaving';
    veil.dataset.direction = direction(index);
    gsap.set(veil, { visibility: 'visible' });
    gsap.set([stage, ...planes], { willChange: 'transform,opacity' });
    if (!interruptedArrival) {
      state.forEach((item, i) => { item.progress = 0; paintWave(i); });
      gsap.set(stage, { opacity: 1 });
      gsap.set([meta, caption], { opacity: 0, y: 12 });
      gsap.set(heading, { yPercent: 110 });
      gsap.set(rule, { scaleX: 0 });
      view.opening = 0; paintAperture();
      gsap.set(backPlane, { scale: 1.08, xPercent: -2 });
      gsap.set(frontPlane, { scale: 1.16, xPercent: 3, yPercent: 5 });
    }
    timeline = gsap.timeline({ id: 'atlas-page-turn', defaults: { ease: 'power3.inOut' }, onComplete: navigate });
    state.forEach((item, i) => timeline.to(item, { progress: 1, duration: .48, onUpdate: () => paintWave(i) }, i * .018));
    timeline.to([meta, caption], { opacity: 1, y: 0, duration: .28 }, .22)
      .to(heading, { yPercent: 0, duration: .36, ease: 'power3.out' }, .22)
      .to(view, { opening: 1, duration: .44, onUpdate: paintAperture }, .25)
      .to(backPlane, { scale: 1.02, xPercent: 0, duration: .46 }, .23)
      .to(frontPlane, { scale: 1, xPercent: 0, yPercent: 0, duration: .46 }, .23)
      .to(rule, { scaleX: 1, duration: .2 }, .4);
    story(index,timeline);
  }
  function arrive(arrival) {
    phase = 'arriving';
    veil.dataset.direction = arrival.direction === 'back' ? 'back' : 'forward';
    setDestination(currentIndex >= 0 ? currentIndex : 8);
    state.forEach((item, i) => { item.progress = 1; paintWave(i); });
    gsap.set(veil, { visibility: 'visible' });
    gsap.set([stage, meta, caption], { opacity: 1, y: 0 });
    gsap.set([heading, ...planes], { xPercent: 0, yPercent: 0 });
    gsap.set(backPlane, { scale: 1.02 });
    gsap.set(frontPlane, { scale: 1 });
    view.opening = 1; paintAperture();
    const back = veil.dataset.direction === 'back';
    timeline = gsap.timeline({ id: 'atlas-page-turn', defaults: { ease: 'power3.inOut' }, onComplete: reset });
    timeline.to(heading, { yPercent: back ? 110 : -110, duration: .28 }, .06)
      .to([meta, caption], { y: back ? 12 : -12, opacity: 0, duration: .25 }, .08)
      .to(view, { opening: 0, duration: .44, onUpdate: paintAperture }, .04)
      .to(backPlane, { scale: .98, xPercent: -1.5, duration: .5 }, .04)
      .to(frontPlane, { scale: 1.12, xPercent: 2, yPercent: 3, duration: .5 }, .04);
    state.forEach((item, i) => timeline.to(item, { progress: 0, duration: .48, onUpdate: () => paintWave(i) }, .12 + (2 - i) * .018));
    if (bodyTarget && !location.hash) timeline.fromTo(bodyTarget, { y: 16, opacity: .45 }, { y: 0, opacity: 1, duration: .4, ease: 'power2.out' }, .26);
  }

  let arrival = null;
  try { arrival = JSON.parse(sessionStorage.getItem('atlas:arrival') || 'null'); } catch (_) {}
  if (arrival?.version === 2 && arrival.path === location.pathname && Date.now() - arrival.time < 12000 && !reduce.matches && root.hasAttribute('data-atlas-arriving')) arrive(arrival);
  else reset();
  function target(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || url.pathname === location.pathname) return null;
    const index = urls.findIndex(candidate => candidate.pathname === url.pathname);
    return index >= 0 ? { link, url, index } : null;
  }
  document.addEventListener('pointerover', event => { const found = target(event); if (found) warm(found.index); }, { passive: true });
  document.addEventListener('focusin', event => { const found = target(event); if (found) warm(found.index); });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduce.matches || document.hidden || !image.complete || !image.naturalWidth) return;
    const found = target(event); if (!found) return;
    event.preventDefault(); warm(found.index); leave(found.index, found.url);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && phase === 'leaving') {timeline?.kill(); navigate()} else if (event.key === 'Escape' && phase === 'arriving') reset(); });
  reduce.addEventListener('change', () => { if (reduce.matches) { const destination = pending; reset(); if (destination) location.assign(destination.url.href); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (phase === 'leaving') navigate(); else if (phase === 'arriving') reset(); } });
  addEventListener('pageshow', event => { if (event.persisted) reset(); });
  addEventListener('pagehide', () => { timeline?.kill(); clearTimeout(deadline); });
  window.AtlasTurn = { snapshot: () => ({ phase, destination: pending?.url.pathname || null, direction: veil.dataset.direction, progress: state.map(item => item.progress) }) };
})();
