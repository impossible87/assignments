(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-casebook]').forEach(book => {
    const panels = [...book.querySelectorAll('[data-case-panel]')];
    const switches = [...book.querySelectorAll('[data-case-switch]')];
    let active = 0;
    let motion = [];
    function stop() {
      motion.forEach(tween => tween.kill()); motion = [];
      panels.forEach(panel => {
        const feedback = panel.querySelector('.case-response');
        if (window.gsap) gsap.set(feedback, { clearProps: 'transform,opacity' });
        panel.querySelector('.case-route-active').style.strokeDashoffset = panel.hasAttribute('data-answered') ? '0' : '1';
      });
    }
    function show(index) {
      stop(); active = index;
      panels.forEach((panel, i) => { panel.hidden = i !== index; });
      switches.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    switches.forEach((button, index) => button.addEventListener('click', () => show(index)));
    panels.forEach(panel => {
      const response = panel.querySelector('.case-response');
      const route = panel.querySelector('.case-route-active');
      const answers = [...panel.querySelectorAll('[data-case-answer]')];
      answers.forEach(button => button.addEventListener('click', () => {
        stop();
        const matched = button.dataset.correct === 'true';
        answers.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        panel.setAttribute('data-answered', '');
        response.dataset.tone = matched ? 'matched' : 'reconsider';
        panel.querySelector('[data-case-verdict]').textContent = matched ? '这个判断有依据。' : '先重查一个条件。';
        panel.querySelector('[data-case-reason]').textContent = button.dataset.reason;
        panel.querySelector('[data-case-action]').textContent = '下一步：' + button.dataset.action;
        panel.querySelector('[data-case-route-end]').textContent = matched ? '形成可验判断' : '回到条件核对';
        if (window.gsap && !reduced.matches && !document.hidden) {
          motion.push(gsap.fromTo(response, { y: 7, opacity: .5 }, { y: 0, opacity: 1, duration: .28, ease: 'power2.out', clearProps: 'transform,opacity' }));
          motion.push(gsap.fromTo(route, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .44, ease: 'power2.inOut' }));
        } else route.style.strokeDashoffset = '0';
      }));
    });
    reduced.addEventListener('change', () => { if (reduced.matches) stop(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    addEventListener('pagehide', stop);
    show(active);
  });
})();
