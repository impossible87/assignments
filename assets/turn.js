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
  // Stage coordinates match the eight 800 by 450 illustration studies.
  const canvas = document.createElement('canvas');
  canvas.width=1280; canvas.height=720;
  canvas.className='atlas-living-scene';
  canvas.setAttribute('aria-hidden','true');
  backPlane.append(canvas);
  const c=canvas.getContext('2d'), {sin,cos,PI}=Math, tau=2*PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const plates=new Map();
  function plate(i){
    if(![0,1,3,5,6].includes(i))return null;
    if(!plates.has(i)){
      const bump=new Image();
      bump.src=new URL('stage-'+(i+1)+'.webp',fallback).href;
      plates.set(i,bump);
    }
    return plates.get(i);
  }
  const palette=getComputedStyle(veil);
  const paint=name=>palette.getPropertyValue('--scene-'+name).trim();
  const [gold,light,shade,red,bronze,ink,paper]=['gold','light','shade','red','bronze','dark','paper'].map(paint);
  const paths=new Map();
  function path(d){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  function local(x,y,angle,sx,sy,fn){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); c.translate(-x,-y); fn(); c.restore();
  }
  function area(d,fn){c.save(); c.clip(path(d));fn();c.restore()}
  function piece(d){area(d,()=>c.drawImage(image,0,0,800,450))}
  function oval(x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function glow(x,y,r,color,opacity){
    c.save();c.globalAlpha*=opacity;c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');oval(x,y,r,r,g);c.restore();
  }
  function shadow(x,y,rx,ry,strength){
    c.save();c.globalAlpha*=strength;c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');
    oval(0,0,1,1,g);c.restore();
  }
  function sprite(x,y,w,h,dx,dy,dw=w,dh=h){
    const sx=image.naturalWidth/800,sy=image.naturalHeight/450;
    c.drawImage(image,x*sx,y*sy,w*sx,h*sy,dx,dy,dw,dh);
  }
  function water(y,h,t){
    c.save();c.globalAlpha=.56;
    for(let k=0;k<h;k+=2){
      const shift=2.4*sin(t*17+k*.27)+1.4*cos(k*.64-t*13);
      c.drawImage(canvas,0,(y+k)*1.6,1280,3.2,shift,y+k,800,2);
    }
    c.restore();
  }
  function leaf(x,y,r,angle,color){
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;
    c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.85,r,0);c.quadraticCurveTo(0,r*.52,-r,0);c.fill();c.restore();
  }
  function falling(t){
    for(let j=0;j<14;j++){
      const u=(j*.317+t*.69)%1;
      leaf(155+272*u+71*sin(u*6+j*21),u*490-20,3+j%5,j+u*6,j%2?red:bronze);
    }
  }
  function sphere(x,y,r){
    const g=c.createRadialGradient(x-r*.34,y-r*.43,0,x,y,r);
    g.addColorStop(0,light);g.addColorStop(.55,gold);g.addColorStop(1,bronze);
    oval(x,y,r,r,g);
  }
  function armillary(t){
    const spin=ease(t)*4.5;
    c.save();c.translate(503,138);
    // Depth-sort sampled hoops, so the front and back arcs exchange places.
    const parts=[];
    for(let j=0;j<5;j++){
      const tilt=[.16,1.28,.9,1.49,.44][j],yaw=[0,spin,-spin*.64,.24,spin*.31][j];
      let last;
      for(let q=0;q<=112;q++){
        const a=tau*q/112,r=[108,99,86,123,68][j];
        const x=cos(a)*r,y=sin(a)*r*cos(tilt),z=sin(a)*r*sin(tilt);
        const p=[x*cos(yaw)+z*sin(yaw),y+.1*x,z*cos(yaw)-x*sin(yaw)];
        if(last) parts.push([p[2],last,p,j,q]);
        last=p;
      }
    }
    parts.push([0]);
    for(const [z,a,b,j,q] of parts.sort((a,b)=>a[0]-b[0])){
      if(!a){sphere(0,0,16);continue}
      const width=[8,11,5,7,2][j];
      c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=width;c.strokeStyle=z>0?bronze:ink;c.stroke();
      c.lineWidth=width*.62;c.strokeStyle=z>0?gold:bronze;c.stroke();
      if(q%4===0&&j<4)oval(b[0],b[1],1,1,light);
      if(q===20&&j>0)sphere(b[0],b[1],j===1?9:5);
    }
    c.restore();
    piece('M356 288L376 257Q365 232 390 219L380 190L425 173L430 201L408 250L478 250L480 225L552 228L553 250L600 250L573 182L603 174L638 231L648 285Z');
    for(let j=0;j<15;j++)glow(95+(j*93)%540,65+(j*37)%94,7+6*sin(j+10*t),light,.48);
    glow(503,138,58,gold,.26+.38*sin(t*PI));
  }
  function courier(t){
    const u=t*4.4*tau,dx=-68+186*t,dy=-.32*dx+2*sin(u*2);
    shadow(510+dx,303+dy,46,8,.52);
    c.save();c.translate(dx,dy);
    const scale=1.09-.21*t;
    local(506,301,0,scale,scale,()=>{
      const legs=['M494 274L502 276L500 289L508 301L502 305L494 293Z','M517 266L524 270L524 286L518 301L514 301L518 284Z','M492 274L498 277L492 292L497 312L490 316L489 295Z','M524 264L537 274L530 296L526 297L530 279L523 277Z'];
      legs.forEach((d,j)=>local(j%2?524:494,276,.61*sin(u+j*2.6+(j>1?1:0)),1,1,()=>piece(d)));
      local(494,271,.27*sin(u),1,1,()=>piece('M499 268Q485 266 474 285L464 285Q484 301 498 275Z'));
      piece('M492 283L492 266L505 247L509 232L503 227L514 221L526 228L520 232L525 244L533 238L540 242L540 259L534 260L530 254L531 273L519 280L505 277L498 285Z');
      local(515,238,.14*sin(u-1),1,1+.11*cos(u),()=>piece('M518 229L475 224L489 239L458 242L442 251L442 262L458 256L473 270Q502 264 518 238Z'));
    });
    c.restore();
    for(let j=0;j<25;j++){
      const v=(j*.38+4*t)%1;
      c.globalAlpha=.42*(1-v);oval(490+dx-v*47,306+dy-12*v*sin(j),1+v*4,1+v*3,paper);
    }
    c.globalAlpha=1;
    for(const [x,y] of [[390,114],[535,93],[671,45]])glow(x,y,18+9*sin(t*39+x),gold,.72);
  }

  function scroll(t){
    // The silk rolls back from the right, exposing a stationary painted river.
    const x=700-700*ease(t);
    const g=c.createLinearGradient(0,0,x+70,0);
    g.addColorStop(0,paper);g.addColorStop(.87,light);g.addColorStop(1,bronze);
    c.fillStyle=g;c.fillRect(0,0,x+31,450);
    c.save();c.globalAlpha=.24;sprite(100,0,540,450,0,0,x+32,450);c.restore();
    c.save();c.translate(x,0);
    shadow(51,386,100,35,.8);
    piece('M0 22 Q53 9 75 53 C8 178 34 224 86 355 Q99 412 31 420 L0 413Z');
    local(41,380,-x/39,1,1,()=>{c.beginPath();c.arc(41,380,34,0,tau);c.clip();sprite(7,346,68,68,7,346)});
    c.restore();
  }
  function desk(t){
    const sheets=['M0 287L301 231L488 255L258 337Z','M117 323L409 217L595 249L515 399Z','M127 338L312 222L566 256L474 383Z'];
    sheets.forEach((d,j)=>{
      const u=ease((t-j*.12)/.55);
      c.save();c.translate((j===1?470:-420)*(1-u),-240*(1-u));
      c.shadowColor=shade;c.shadowBlur=10+25*(1-u);c.shadowOffsetY=6+38*(1-u);
      local(349,302,(j-1.4)*(1-u)*.58,1,.64+.36*u,()=>piece(d));c.restore();
    });
    const u=ease((t-.46)/.51);
    c.save();c.translate(310*(1-u),-165*(1-u));
    shadow(553,385,109,18,.68);
    local(565,338,(1-u)*.68,1,1,()=>piece('M536 284L633 288L598 392L492 381L490 365Z'));
    c.restore();falling(t);
  }
  function stars(t){
    // Project rotating sectors back onto the perspective plane of the dial.
    for(const [r,ratio] of [[108,1],[80,-1.62],[50,2.3]]){
      c.save(); c.translate(508,181);c.scale(1,.523);
      c.beginPath();c.arc(0,0,r,0,tau);c.clip();c.rotate(ratio*ease(t)*PI);
      c.scale(1,1/.523);sprite(396,121,224,120,-112,-60);c.restore();
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4, v=ease((t-j*.025)/.69),x=508+cos(a)*220*(1-v),y=180+sin(a)*109*(1-v);
      glow(x,y,26,gold,.74);sphere(x,y,7-3*v);
    }
    const rise=ease((t-.55)/.45);
    shadow(508,184,54,16,.65*rise);glow(508,180-rise*60,28+78*rise,light,.75);
    sphere(508,180-rise*60,10+rise*18);
  }
  function ferry(t){
    water(279,99,t);
    const boats=[
      ['M252 291L262 286L272 269L282 269L283 277L313 275L324 286L335 284L328 295L275 294Z',297,294,-48+204*t,1],
      ['M483 313L501 317L511 319L514 305L524 301L568 304L579 315L585 304L582 301L593 297L602 302L597 305L604 316L598 327L609 327L598 340L517 333L496 328Z',552,334,70-233*t,-1]
    ];
    for(const [d,x,y,dx,dir] of boats){
      c.save();c.translate(dx,2*sin(t*13+dir));
      const k=dir===1?.55:1;
      for(let j=0;j<32;j++){
        const u=(j*.318+t*2.4)%1;
        c.globalAlpha=(1-u)*.74;
        oval(x-dir*(47+u*158)*k,y+u*13*sin(17*j)*k,12*k,1.2*k,light);
      }
      c.globalAlpha=1;shadow(x,y+4,90*k,9,.5);
      local(x,y,.038*sin(14*t),1,1,()=>{
        piece(d);
        if(dir<0){
          local(597,316,.43*sin(15*t),1,1,()=>piece('M589 311L599 313L635 342L631 346Z'));
          piece('M486 315L487 290L483 289L488 281L506 281L504 322L500 321L500 286L492 286L491 302L488 302Z');
        }else piece('M323 288L323 261L337 263L335 275L332 278L330 267L325 267L326 288Z');
      });
      c.restore();
    }
  }
  function bamboo(t){
    const u=ease(t), x=384*(1-u);
    shadow(454,371,212*u,30,.75);
    // Reveal each rigid slat on its own hinge as the bound roll moves.
    for(let j=0;j<18;j++){
      const q=clamp((u*19-j)/1.4);if(!q)continue;
      const a=626-j*22.7,b=572-j*16.8;
      local(a,360,0,.08+.92*q,1,()=>{
        piece('M'+a+' 369L'+b+' 218L'+(b-18)+' 218L'+(a-24)+' 379Z');
      });
    }
    c.save();c.translate(x,0);
    shadow(183,378,83,16,.75);
    piece('M126 342L188 219Q202 190 252 196Q283 199 275 246L230 363Q221 393 148 384Q117 379 126 342Z');
    c.save();c.translate(180,353);c.scale(1,.61);c.rotate(-x/52);
    c.beginPath();c.arc(0,0,44,0,tau);c.clip();sprite(136,326,88,54,-44,-44,88,88);c.restore();
    c.restore();
    if(u>.17){
      local(613,340,.19*sin(t*12)*(1-t),1,1,()=>piece('M586 252L598 255L636 337L667 347L690 425L599 421L654 357L617 352Z'));
    }
  }
  function archive(t){
    // Turn the painted folio around the book spine. Each strip has its own
    // tangent, height, texture coordinate and light as the page curls.
    const u=ease(t),angle=u*PI;
    shadow(468+119*cos(angle),337,130,21,.56*sin(angle));
    c.save();c.transform(1,0,-.65,1,447,346);
    const count=76;
    let last=0,lastY=0;
    for(let i=0;i<count;i++){
      const v=(i+1)/count,theta=angle+.5*sin(angle)*(v-.5);
      const x=200*v*cos(theta)-84*v*sin(theta),y=-144*v*sin(theta)+9*v*cos(theta)-21*sin(v*PI);
      const dx=x-last,dy=y-lastY;
      if(Math.abs(dx)>.035){
        c.save();
        c.transform(dx+Math.sign(dx)*.55,dy,0,1,last,lastY);
        sprite(521+v*151,253+v*6,2.3,78,0,-97,1,97);
        c.globalAlpha=.27*Math.abs(sin(theta));c.fillStyle=theta<PI/2?ink:paper;c.fillRect(0,-97,1,97);
        c.restore();
      }
      last=x;lastY=y;
    }
    c.restore();
    piece('M446 348L506 265L530 244L479 335Q467 350 515 358L507 371L459 365Z');
    const flame=sin(41*t);
    glow(189,273,52+flame*8,gold,.68);
    leaf(188+flame*2,268,16+flame*4,1.44+.13*flame,light);
    for(const [x,y] of [[421,46],[507,148],[606,140],[666,212]])glow(x,y,55,gold,.28+.24*cos(t*9+x));
  }

  const scenes=[armillary,courier,scroll,desk,stars,ferry,bamboo,archive];
  let playing=-1;
  function frame(i,t){
    if(i!==playing || !scenes[i] || !image.complete || !image.naturalWidth)return;
    const bg=plate(i)||image;
    if(!bg.complete||!bg.naturalWidth)return;
    c.setTransform(1.6,0,0,1.6,0,0);
    c.drawImage(bg,0,0,800,450);
    scenes[i](t);
    canvas.hidden=false;
  }
  function draw(i){
    playing=i;
    canvas.hidden=true;
    if(!scenes[i]){delete veil.dataset.book;image.src=fallback;return}
    veil.dataset.book=i;
    const bg=plate(i);
    image.src=art(i);
    if(phase==='arriving'){
      frame(i,1);
      Promise.all([image.decode(),bg?.decode()]).then(()=>{if(phase==='arriving')frame(i,1)}).catch(()=>{});
    }
  }
  function story(i,tl){
    if(!scenes[i])return;
    const bg=plate(i);
    // Hold at the edge of the aperture while the artwork decodes on a cold visit.
    tl.call(()=>{
      if(image.naturalWidth && (!bg || bg.naturalWidth))return;
      tl.pause();
      const resume=()=>{if(timeline===tl && phase==='leaving')tl.play()};
      const timer=setTimeout(resume,650);
      Promise.all([image.decode(),bg?.decode()]).catch(()=>{}).then(()=>{
        clearTimeout(timer);resume();
      });
    },[],.24);
    const cursor={t:0};
    tl.to(cursor,{t:1,duration:[1.54,1.8,1.36,1.48,1.6,1.86,1.48,1.54][i],ease:'none',onUpdate:()=>frame(i,cursor.t)},.38);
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
    timeline?.kill(); timeline = null; playing=-1;canvas.hidden=true;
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
    if(index<8){new Image().src=art(index);plate(index)}
    const link = document.createElement('link');
    link.rel = 'prefetch'; link.as = 'document'; link.href = urls[index].href;
    document.head.append(link); warmed.add(index);
  }
  function navigate() {
    if (!pending) {reset();return;}
    const destination = pending;
    phase = 'navigating';
    try { sessionStorage.setItem('atlas:arrival', JSON.stringify({ version: 2, path: destination.url.pathname, time: Date.now(), direction: veil.dataset.direction })); } catch (_) {}
    location.assign(destination.url.href);
    deadline = setTimeout(reset, 3500);
  }
  function leave(index, url) {
    if (phase === 'navigating') return;
    if (phase === 'leaving') { pending={index,url}; timeline.kill(); navigate(); return; }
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
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-scene-replay]'))return;
    if(phase!=='idle'||reduce.matches||!scenes[currentIndex])return;
    leave(currentIndex,new URL(location.href));
    timeline.eventCallback('onComplete',()=>arrive({direction:'forward'}));
    pending=null;
  });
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
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduce.matches || document.hidden) return;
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
