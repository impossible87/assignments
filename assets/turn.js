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
  const paintings = $('.atlas-turn-paintings');
  const shutters=['top','bottom'].map(edge=>{
    const panel=document.createElement('div');
    panel.className='paper-shutter '+edge;
    paintings.append(panel);
    return panel;
  });
  const stage = $('.atlas-turn-stage');
  const heading = $('[data-turn-title]');
  const caption = $('.atlas-turn-caption');
  const meta = $('.atlas-turn-meta');
  const rule = $('.atlas-turn-caption-line');

  const normalizedPath = location.pathname.replace(/index\.html$/, '');
  const base = new URL(entries.some(e => e.slug && normalizedPath.endsWith('/' + e.slug + '/')) ? '../' : './', location.href);
  const urls = entries.map(entry => new URL(entry.slug ? entry.slug + (entry.slug.endsWith('.html') ? '' : '/') : './', base));
  const currentIndex = urls.findIndex(url => url.pathname === normalizedPath);
  const bodyTarget = document.querySelector('.atlas-intro-copy,.atlas-home .folio,.about h1');
  let timeline = null;
  let phase = 'idle';
  let pending = null;
  let deadline = 0;
  const warmed = new Set();

  // Rasterize the curved paper edges once and slide the whole sheet on the compositor.
  const sheet=$('.atlas-turn-waves');
  let sweep=null;
  function paper(opening){
    sweep?.cancel();
    const reverse=veil.dataset.direction==='back';
    const offset=reverse?-1:1;
    const transform=y=>'translate3d(0,'+(y*offset)+'%,0) scaleY('+offset+')';
    const frames=[{transform:transform(110)},{transform:transform(-9)}];
    sweep=sheet.animate(opening?frames:frames.reverse(),{duration:opening?485:400,easing:'cubic-bezier(.55,0,.23,1)',fill:'both'});
  }
  waves.forEach((wave,i)=>{
    const y=i*18;
    wave.setAttribute('d','M0 '+y+' C240 '+(y+150)+' 760 '+(y-150)+' 1000 '+y+' V1160 H0Z');
  });
  const fallback = image.src;
  if(currentIndex>=0&&currentIndex<8&&!reduce.matches) {
    const prepare=()=>{if(phase==='idle'&&!reduce.matches&&movie.src==='')prime(currentIndex)};
    if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1800});
  }
  const art = i => new URL('opening-'+(i+1)+'.webp',fallback).href;
  // Keep a single active decoder. Poster and timeline never wait on the network.
  const movie=document.createElement('video');
  movie.className='atlas-living-scene';
  movie.muted=true;
  movie.playsInline=true;
  movie.preload='auto';
  movie.setAttribute('aria-hidden','true');
  backPlane.append(movie);
  let playing=-1;
  const clip=i=>new URL('motion-'+(i+1)+'.mp4?v=261214a',fallback).href;
  function prime(i){
    if(movie.parentElement!==backPlane||i>=8||i<0||navigator.connection?.saveData||movie.src===clip(i))return;
    movie.src=clip(i);
  }
  function draw(i){
    playing=i;
    movie.pause();
    movie.style.opacity=0;
    if(i>=8){delete veil.dataset.book;image.src=fallback;return}
    veil.dataset.book=i;
    image.src=art(i);
    if(phase!=='arriving')prime(i);
  }
  function story(i,tl){
    if(i>=8){
      tl.to(stage,{opacity:0,duration:.21},.68);
      return;
    }
    const duration=[1.98,2.12,1.96,2.1,2.08,2.2,2.12,2.14][i];
    tl.call(()=>{
      if(movie.src!==clip(i))return;
      if(movie.currentTime>0)movie.currentTime=0;
      movie.play().then(()=>{
        if(tl!==timeline||phase!=='leaving'||playing!==i)return;
        if(tl.time()>.83){movie.pause();return}
        movie.style.opacity=1;
      }).catch(()=>{});
    },[],.29);
    // Resolve to the same paper surface on both sides of the document boundary.
    tl.to(stage,{opacity:0,y:-9,duration:.29,ease:'power2.inOut'},duration+.19);
    tl.to(backPlane,{scale:1.035,duration:duration-.35,ease:'sine.inOut'},.69);
  }

  function setDestination(index) {
    gsap.set(backPlane,{clearProps:"clipPath,opacity,transform"});draw(index);
    const entry = entries[index];
    if (!entry) return;
    heading.textContent = entry.title;
    $('[data-turn-volume]').textContent = entry.slug ? '卷 ' + entry.volume : '八篇研习';
    $('[data-turn-motif-label]').textContent = entry.motif;
    $('[data-turn-subtitle]').textContent = entry.subtitle;
    const template = $(`[data-turn-motif="${index < 8 ? index : 0}"]`);
    if (template) $('.atlas-turn-glyph').replaceChildren(template.content.cloneNode(true));
    veil.style.setProperty('--turn-accent', entry[root.dataset.theme === 'dark' ? 'dark' : 'light']);
    veil.style.setProperty('--turn-framing', (index < 8 ? [69,68,42,52,64,53,53,61][index] : 50) + '%');
  }
  function direction(index) { return index === 8 || (currentIndex < 8 && index < currentIndex) ? 'back' : 'forward'; }
  function reset() {
    skip.hidden=true;
    timeline?.kill(); timeline = null; playing=-1;movie.pause();movie.style.opacity=0;
    clearTimeout(deadline);delete veil.dataset.wait;
    phase = 'idle'; pending = null;
    delete root.dataset.atlasArriving;
    gsap.set(veil, { visibility: 'hidden' });
    gsap.set([stage, heading, meta, caption, rule, ...planes], { clearProps: 'transform,opacity,visibility,willChange' });
    gsap.set(shutters,{yPercent:0});
    if (bodyTarget) gsap.set(bodyTarget, { clearProps: 'transform,opacity' });
    sweep?.cancel(); sweep=null;
    try { sessionStorage.removeItem('atlas:arrival'); } catch (_) {}
  }
  function warm(index) {
    if(reduce.matches||navigator.connection?.saveData||phase!=='idle')return;
    prime(index);
    if(warmed.has(index))return;
    if(index<8)new Image().src=art(index);
    const link = document.createElement('link');
    link.rel = 'prefetch'; link.as = 'document'; link.href = urls[index].href;
    document.head.append(link); warmed.add(index);
  }
  function navigate() {
    skip.hidden=true;
    if(pending?.index<8)try{localStorage.setItem('atlas:viewed:motion-v3:'+entries[pending.index].slug,'1')}catch{}
    if (!pending) {reset();return;}
    const destination = pending;
    phase = 'navigating'; movie.pause();veil.dataset.wait='';
    try { sessionStorage.setItem('atlas:arrival', JSON.stringify({ version: 2, path: destination.url.pathname, time: Date.now(), direction: veil.dataset.direction })); } catch (_) {}
    location.assign(destination.url.href);
    deadline = setTimeout(reset, 3500);
  }
  const skip=document.createElement('button');
  skip.className='skip-turn';
  skip.textContent='跳过动画　→';
  skip.hidden=true;
  document.body.append(skip);
  skip.onclick=()=>{if(phase==='leaving'){timeline.kill();navigate()}};
  function seen(i) {
    try {return localStorage.getItem('atlas:viewed:motion-v3:'+entries[i].slug)==='1'} catch {return false}
  }
  function leave(index, url, replay=false) {
    if (phase === 'navigating') return;
    if (phase === 'arriving') reset();
    if (phase === 'leaving') { pending={index,url}; timeline.kill(); navigate(); return; }
    pending = { index, url };
    if(!replay && (index>=8 || seen(index))){
      phase='leaving';
      gsap.set(stage,{opacity:0});
      gsap.set(veil,{visibility:'visible'});
      paper(true);
      sweep.playbackRate=2;
      timeline=gsap.timeline({onComplete:navigate}).to(veil,{duration:.21});
      return;
    }
    skip.hidden=false;
    setDestination(index);
    timeline?.kill();
    phase = 'leaving';
    veil.dataset.direction = direction(index);
    gsap.set(veil, { visibility: 'visible' });
    gsap.set([stage, ...planes], { willChange: 'transform,opacity' });
    {
      paper(true);
      gsap.set(stage, { opacity: 1, y:0 });
      gsap.set([meta, caption], { opacity: 0, y: 12 });
      gsap.set(heading, { yPercent: 110 });
      gsap.set(rule, { scaleX: 0 });
      gsap.set(shutters,{yPercent:0});
      gsap.set(backPlane, { scale: 1.08, xPercent: -2 });
      gsap.set(frontPlane, { scale: 1.16, xPercent: 3, yPercent: 5 });
    }
    timeline = gsap.timeline({ id: 'atlas-page-turn', defaults: { ease: 'power3.inOut' }, onComplete: navigate });

    timeline.to([meta, caption], { opacity: 1, y: 0, duration: .28 }, .22)
      .to(heading, { yPercent: 0, duration: .36, ease: 'power3.out' }, .22)
      .to(shutters, { yPercent:i=>i?102:-102, duration:.44, force3D:true }, .25)
      .to(backPlane, { scale: 1.02, xPercent: 0, duration: .46 }, .23)
      .to(frontPlane, { scale: 1, xPercent: 0, yPercent: 0, duration: .46 }, .23)
      .to(rule, { scaleX: 1, duration: .2 }, .4);
    story(index,timeline);
  }
  function arrive(arrival) {
    phase = 'arriving';
    veil.dataset.direction = arrival.direction === 'back' ? 'back' : 'forward';
    movie.pause();
    gsap.set(stage,{opacity:0});
    paper(false);
    gsap.set(veil,{visibility:'visible'});
    timeline=gsap.timeline({id:'atlas-page-turn',defaults:{ease:'power2.inOut'},onComplete:reset});
    timeline.to(veil,{duration:.41});
  }

  let arrival = null;
  try { arrival = JSON.parse(sessionStorage.getItem('atlas:arrival') || 'null'); } catch (_) {}
  if (arrival?.version === 2 && arrival.path === location.pathname && Date.now() - arrival.time < 12000 && !reduce.matches && root.hasAttribute('data-atlas-arriving')) arrive(arrival);
  else reset();
  if(currentIndex>=0 && currentIndex<8 && !location.hash && !arrival && !reduce.matches && !seen(currentIndex) && !document.hidden){
    try{localStorage.setItem('atlas:viewed:motion-v3:'+entries[currentIndex].slug,'1')}catch{}
    replayScene();
  }
  function replayScene(){
    leave(currentIndex,new URL(location.href),true);
    timeline.eventCallback('onComplete',()=>{skip.hidden=true;arrive({direction:'forward'})});
    pending=null;
  }
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-scene-replay]'))return;
    if(phase!=='idle'||reduce.matches||currentIndex<0||currentIndex>=8)return;
    replayScene();
  });
  function target(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || url.pathname === location.pathname) return null;
    const index = urls.findIndex(candidate => candidate.pathname === url.pathname);
    return index >= 0 ? { link, url, index } : null;
  }
  let intent;
  document.addEventListener('pointerover',event=>{
    clearTimeout(intent);
    if(event.target.closest('[data-scene-replay]')&&!reduce.matches&&phase==='idle'){
      prime(currentIndex);return;
    }
    const found=target(event);
    if(found)intent=setTimeout(()=>warm(found.index),130);
  },{passive:true});
  document.addEventListener('pointerdown',event=>{
    const found=target(event);if(found)warm(found.index);
  },{passive:true});
  document.addEventListener('focusin', event => { const found = target(event); if (found) warm(found.index); });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduce.matches || document.hidden) return;
    const found = target(event); if (!found) return;
    event.preventDefault(); warm(found.index); leave(found.index, found.url);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && phase === 'leaving') {timeline?.kill(); gsap.set(stage,{opacity:0});navigate()} else if (event.key === 'Escape' && phase === 'arriving') reset(); });
  reduce.addEventListener('change', () => { if (reduce.matches) { const destination = pending; reset(); if (destination) location.assign(destination.url.href); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (phase === 'leaving') navigate(); else if (phase === 'arriving') reset(); } });
  addEventListener('pageshow', event => { if (event.persisted) reset(); });
  addEventListener('pagehide', () => { movie.pause();timeline?.kill(); clearTimeout(deadline);delete veil.dataset.wait; });
  window.AtlasTurn = { snapshot: () => ({ phase, destination: pending?.url.pathname || null, direction: veil.dataset.direction, progress: waves.map(()=>sweep?.effect.getComputedTiming().progress||0) }) };
})();
