// Phone menu
(() => { const nav = document.getElementById('nav'), btn = document.getElementById('menuBtn'); btn.onclick = () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')); nav.querySelectorAll('ul a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); })); })();
// Live demos open in a window on top of the page.
(() => {
const win = document.getElementById('demoWin'), frame = document.getElementById('demoFrame');
// Rest the 3D scene behind the window while a demo is open.
const back = document.querySelector('.w-scan iframe'), hold = on => { if (!back) return; back.parentNode.style.paddingTop = on ? back.offsetHeight + 'px' : ''; back.style.display = on ? 'none' : ''; };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-demo]');
  if (!a || !win.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  document.getElementById('demoName').textContent = a.dataset.demo;
  frame.src = a.getAttribute('href'); win.showModal(); hold(true);
});
document.getElementById('demoClose').onclick = () => win.close();
win.addEventListener('click', e => { if (e.target === win) win.close(); });
win.addEventListener('close', () => { frame.src = 'about:blank'; hold(false); });
// The Raseef tour plays silently while it is on screen.
const vid = document.getElementById('raseefVideo');
if (vid && !matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver(e => { if (e[0].isIntersecting) vid.play().catch(() => {}); else vid.pause(); }, { threshold: .4 }).observe(vid);
// Cards lean toward the pointer.
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)
  document.querySelectorAll('.overview-card,.about-card,.door,.tile').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transition = 'transform .08s,border-color .35s,box-shadow .35s'; c.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(14px)`; });
    c.addEventListener('pointerleave', () => { c.style.transition = ''; c.style.transform = ''; });
  });
})();
