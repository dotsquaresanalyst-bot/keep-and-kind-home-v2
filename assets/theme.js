(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width:1081px)'), hover = matchMedia('(hover:hover)');
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), lerp = (a, b, t) => a + (b - a) * t;
  const gbp = (n) => '£' + n.toFixed(2);

  /* ---------- announcement: fades every 5s, with a pause button ---------- */
  const says = $$('.ann p'), pz = $('.ann button');
  let ai = 0, tick = 0;
  const turn = () => { if (document.hidden) return; says[ai].classList.remove('on'); ai = (ai + 1) % says.length; says[ai].classList.add('on'); };
  const play = (on) => { clearInterval(tick); tick = on ? setInterval(turn, 5000) : 0; pz.setAttribute('aria-label', on ? 'Pause announcements' : 'Play announcements'); $('path', pz).setAttribute('d', on ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'); };
  pz.onclick = () => play(!tick); play(!calm.matches);
  setTimeout(() => $('.logo').classList.add('star-on'), calm.matches ? 0 : 1100);

  /* ---------- mega menu: hover or click on desktop, slide-in panels on phones ---------- */
  const nav = $('#nav'), items = $$('.ni'), veil = $('.veil'), mb = $('.menu');
  let timer = 0, cur = null;
  const open = (li) => {
    clearTimeout(timer); if (li === cur) return;
    nav.classList.toggle('swap', !!(cur && li && wide.matches));
    items.forEach((x) => { x.classList.toggle('open', x === li); $('.nb', x).setAttribute('aria-expanded', x === li); });
    cur = li; veil.classList.toggle('on', !!li && wide.matches);
  };
  const later = (li, ms) => { clearTimeout(timer); timer = setTimeout(() => open(li), ms); };
  items.forEach((li) => {
    const b = $('.nb', li); let at = 0;
    li.addEventListener('pointerenter', (e) => { if (wide.matches && e.pointerType === 'mouse') { if (cur !== li) at = performance.now(); later(li, cur ? 60 : 110); } });
    li.addEventListener('pointerleave', (e) => { if (wide.matches && e.pointerType === 'mouse') later(null, 220); });
    b.onclick = () => { if (cur === li && performance.now() - at < 600) return; const on = cur !== li; open(on ? li : null); if (on && !wide.matches) $('.mback', li).focus({ preventScroll: true }); };
    $('.mback', li).onclick = () => { open(null); b.focus({ preventScroll: true }); };
  });
  nav.addEventListener('focusout', (e) => { if (wide.matches && cur && e.relatedTarget && !cur.contains(e.relatedTarget)) open(null); });
  addEventListener('pointerdown', (e) => { if (wide.matches && cur && !nav.contains(e.target)) open(null); });
  const drawer = (on) => { nav.classList.toggle('on', on); mb.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; if (!on) open(null); };
  mb.onclick = () => drawer(!nav.classList.contains('on'));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (cur) { const b = $('.nb', cur); open(null); b.focus({ preventScroll: true }); } else if (nav.classList.contains('on')) { drawer(false); mb.focus(); }
  });
  wide.addEventListener('change', () => drawer(false));

  /* ---------- carousels: arrows, mouse drag, native swipe ---------- */
  $$('.cw').forEach((cw) => {
    const rail = $('.rail', cw), prev = $('.prev', cw), next = $('.next', cw); let g = null;
    const step = () => $('.card', rail).offsetWidth + 10;
    const state = () => { prev.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4; };
    const go = (d) => rail.scrollBy({ left: d * step(), behavior: calm.matches ? 'auto' : 'smooth' });
    rail.addEventListener('scroll', state, { passive: true }); addEventListener('resize', state); state();
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    rail.addEventListener('keydown', (e) => { if (e.target === rail && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); } });
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button && !e.target.closest('button')) g = { x: e.clientX, l: rail.scrollLeft }; });
    addEventListener('pointermove', (e) => { if (!g) return; const d = e.clientX - g.x; if (Math.abs(d) > 6) rail.classList.add('drag'); if (rail.classList.contains('drag')) rail.scrollLeft = g.l - d; });
    addEventListener('pointerup', () => {
      if (!g) return; g = null; if (!rail.classList.contains('drag')) return;
      const to = Math.round(rail.scrollLeft / step()) * step(); setTimeout(() => { rail.classList.remove('drag'); rail.scrollTo({ left: to, behavior: 'smooth' }); }, 0);
    });
    rail.addEventListener('dragstart', (e) => e.preventDefault());
  });

  /* ---------- scroll: photos drift inside their tiles, the brand star turns, and the gift photo opens through the star ---------- */
  const tiles = $$('.tile'), gp = $('.gp'), bars = $$('.cb'); let queued = false;
  const frame = () => {
    queued = false; if (calm.matches) { gp.classList.remove('live'); return; }
    const vh = innerHeight;
    tiles.forEach((t) => { const r = t.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = clamp((r.top + r.height) / (vh + r.height)) - 0.5; t.style.setProperty('--y', (p * -11).toFixed(2) + '%'); t.style.setProperty('--r', (p * -110).toFixed(1) + 'deg'); });
    const r = gp.getBoundingClientRect(); if (r.top > vh * 1.2) { gp.classList.add('live'); }
    const q = clamp((vh - r.top) / (vh * 0.7)); gp.classList.toggle('live', q < 1); if (q === 1 || r.bottom < 0) return;
    const e = clamp(q / 0.6), o = e * e * (3 - 2 * e), z = clamp((q - 0.25) / 0.75), len = r.width * (0.5 + z * z * 8), th = len * lerp(0.17, 0.42, z), cx = r.width / 2, cy = Math.min(r.height / 2, Math.max(r.width * 0.32, (vh - r.top) * 0.55));
    [30 * o, 90, -30 * o].forEach((a, i) => { const b = bars[i]; b.setAttribute('x', cx - len / 2); b.setAttribute('y', cy - th / 2); b.setAttribute('width', len); b.setAttribute('height', th); b.setAttribute('transform', `rotate(${a + q * 50} ${cx} ${cy})`); });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); calm.addEventListener('change', ask); frame();

  /* ---------- bag (design prototype: in Shopify this is Dawn's cart drawer) ---------- */
  const bag = $('.bag'), cart = new Map(), FREE = 60, cnt = $('.cnt');
  const draw = () => {
    const its = [...cart.values()], sub = its.reduce((t, i) => t + i.p * i.q, 0), n = its.reduce((t, i) => t + i.q, 0);
    cnt.textContent = n; cnt.hidden = !n; $('.bagb').setAttribute('aria-label', 'Open your bag, ' + n + (n === 1 ? ' item' : ' items'));
    $('.prog p').textContent = sub >= FREE ? 'You’ve got free UK shipping' : gbp(FREE - sub) + ' away from free UK shipping';
    $('.prog i').style.transform = `scaleX(${clamp(sub / FREE)})`; $('.subt').textContent = gbp(sub); $('.bf').hidden = !n;
    const ul = $('.lines'); ul.textContent = '';
    if (!n) { const li = document.createElement('li'); li.className = 'mt0'; li.textContent = 'Nothing in here yet.'; ul.append(li); return; }
    its.forEach((i) => {
      const li = document.createElement('li'); li.innerHTML = `<img src="assets/img/${i.img}.webp" alt=""><div><b></b><span>${i.q} × ${gbp(i.p)}</span><br><button type="button">Remove</button></div><span>${gbp(i.p * i.q)}</span>`;
      $('b', li).textContent = i.n; const x = $('button', li); x.setAttribute('aria-label', 'Remove ' + i.n);
      x.onclick = () => { cart.delete(i.id); draw(); $('[data-close]').focus(); }; ul.append(li);
    });
  };
  $$('[data-add]').forEach((b) => { b.onclick = () => {
    const d = b.dataset, i = cart.get(d.add) || { id: d.add, n: d.n, p: +d.p, img: d.img, q: 0 }; i.q++; cart.set(d.add, i); draw();
    b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 900); setTimeout(() => bag.showModal(), calm.matches ? 0 : 260);
  }; });
  $('.bagb').onclick = () => bag.showModal(); $('[data-close]').onclick = () => bag.close();
  bag.addEventListener('click', (e) => { if (e.target === bag) bag.close(); }); draw();

  /* ---------- newsletter ---------- */
  $('.nl').addEventListener('submit', (e) => {
    e.preventDefault(); const em = $('#em'), ok = /^\S+@\S+\.\S+$/.test(em.value.trim());
    em.setAttribute('aria-invalid', !ok); $('.msg').textContent = ok ? 'You’re in. Look out for your 10% code by email.' : 'That email doesn’t look complete. Check for an @ and a domain.';
    if (ok) em.value = ''; else em.focus();
  });
})();
