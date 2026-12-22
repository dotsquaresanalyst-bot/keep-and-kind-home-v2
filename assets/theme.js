(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), lerp = (a, b, t) => a + (b - a) * t;
  const OUT = 'cubic-bezier(.16,1,.3,1)', IO = 'cubic-bezier(.76,0,.24,1)';
  const gbp = (n) => '£' + n.toFixed(2);

  /* ---------- scroll scenes: measured once per resize, one frame per scroll ---------- */
  const dock = $('.dock'), slot = $('.slot'), hlogo = $('.hlogo .mk'), win = $('.win'), bars = $$('.cb'), cap = $('.cap'), winh = $('.win h2'), bigm = $('.bigm');
  let G = {}, queued = false;
  const top = (el) => el.getBoundingClientRect().top + scrollY;

  function measure() {
    root.classList.toggle('docking', !calm.matches);
    const s = slot.getBoundingClientRect(), cs = getComputedStyle(slot), h = hlogo.getBoundingClientRect(), hd = $('.hd').getBoundingClientRect();
    const w = s.width - parseFloat(cs.paddingLeft) * 2;
    dock.style.width = calm.matches ? '' : w + 'px';
    const pin = $('.pin');
    G = {
      vh: innerHeight, x0: s.left + parseFloat(cs.paddingLeft), y0: s.top + scrollY + parseFloat(cs.paddingTop), w,
      x1: h.left, y1: h.top - hd.top, k: h.width / w,
      win: top(win), winH: win.offsetHeight - pin.offsetHeight, pw: pin.offsetWidth, ph: pin.offsetHeight, hh: hd.height,
      foot: top(bigm), bh: bigm.offsetHeight,
      drift: $$('.pane img, .ph img').map((el) => ({ el, panel: el.closest('.panel'), i: [...el.parentNode.parentNode.children].indexOf(el.parentNode) }))
    };
    frame();
  }

  function frame() {
    queued = false;
    if (calm.matches) return;
    const y = scrollY;
    /* the wordmark travels with the page, shrinking until it becomes the header logo */
    const p = clamp(y / (G.y0 - G.y1)), k = lerp(1, G.k, p);
    dock.style.transform = `translate(${lerp(G.x0, G.x1, p)}px,${lerp(G.y0, G.y1, p)}px) scale(${k})`;

    for (const d of G.drift) {
      if (!d.panel) { d.el.style.setProperty('--y', (y * (0.03 + d.i * 0.025)).toFixed(1) + 'px'); continue; }
      const t = d.panel.getBoundingClientRect().top / G.vh;
      if (t < 1.1) d.el.style.setProperty('--y', (clamp(t, 0, 1) * (6 + d.i * 5)).toFixed(2) + '%');
    }

    /* the plus opens into the brand star, then grows past the edges of the screen */
    if (y > G.win - G.vh * 1.2 && y < G.win + G.winH + G.vh) {
      const q = clamp((y - G.win + G.hh) / (G.winH * 0.82)), open = clamp(q / 0.45), e = open * open * (3 - 2 * open), z = clamp((q - 0.12) / 0.88);
      const base = Math.min(G.pw, G.ph) * 0.62, len = base * (1 + z * z * z * 11), th = len * lerp(0.2, 0.42, z), cx = G.pw / 2, cy = G.ph * 0.56;
      [30 * e, 90, -30 * e].forEach((a, i) => {
        const b = bars[i];
        b.setAttribute('x', cx - len / 2); b.setAttribute('y', cy - th / 2); b.setAttribute('width', len); b.setAttribute('height', th);
        b.setAttribute('transform', `rotate(${a + q * 40} ${cx} ${cy})`);
      });
      winh.style.transform = `translateY(${-Math.pow(clamp((q - 0.34) / 0.3), 2) * 160}%)`;
      cap.classList.toggle('in', q > 0.86);
    }

    const f = clamp((y + G.vh - G.foot) / (G.bh * 1.6));
    $$('.lt', bigm).forEach((l, i) => l.style.setProperty('--ty', (Math.pow(1 - clamp(f * 1.9 - i * 0.1), 3) * 440).toFixed(1) + 'px'));
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  calm.addEventListener('change', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
  setTimeout(() => $$('.dock,.hlogo,.bigm').forEach((m) => m.classList.add('star')), calm.matches ? 0 : 1500);

  /* ---------- rotating announcement ---------- */
  const says = $$('.ann p'), pz = $('.ann button');
  let ai = 0, tick = 0;
  const turn = () => { if (document.hidden) return; says.forEach((p) => p.classList.remove('off')); says[ai].classList.replace('on', 'off'); ai = (ai + 1) % says.length; says[ai].classList.add('on'); };
  const play = (on) => { clearInterval(tick); tick = on ? setInterval(turn, 4500) : 0; pz.setAttribute('aria-label', on ? 'Pause announcements' : 'Play announcements'); $('path', pz).setAttribute('d', on ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'); };
  pz.onclick = () => play(!tick); play(!calm.matches);

  /* ---------- menu ---------- */
  const mb = $('.menu'), nav = $('#mnav');
  const menu = (on) => { nav.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
  mb.onclick = () => menu(!nav.classList.contains('open'));
  nav.addEventListener('click', (e) => e.target.closest('a') && menu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); mb.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', () => menu(false));

  /* ---------- product rail: arrows, drag, progress ---------- */
  const rail = $('.rail'), thumb = $('.pg i'), ars = $$('.new .ar');
  const prog = () => {
    const max = rail.scrollWidth - rail.clientWidth, r = max > 0 ? rail.scrollLeft / max : 0;
    thumb.style.transform = `translateX(${r * 150}%)`;
    ars[0].disabled = r < 0.01; ars[1].disabled = r > 0.99;
  };
  rail.addEventListener('scroll', prog, { passive: true }); prog();
  ars.forEach((b) => { b.onclick = () => rail.scrollBy({ left: b.dataset.dir * $('.card').offsetWidth * 2, behavior: calm.matches ? 'auto' : 'smooth' }); });
  let grab = null;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.target.closest('button')) grab = { x: e.clientX, l: rail.scrollLeft }; });
  addEventListener('pointermove', (e) => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 6) rail.classList.add('drag'); if (rail.classList.contains('drag')) rail.scrollLeft = grab.l - d; });
  addEventListener('pointerup', () => { grab = null; setTimeout(() => rail.classList.remove('drag'), 0); });
  rail.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- category tabs jump to their panel (sticky panels confuse native anchors) ---------- */
  const panels = $$('.panel');
  panels.forEach((p, i) => $('h2 a', p).addEventListener('click', (e) => {
    e.preventDefault();
    const tab = $('.tab', p).offsetHeight, y = top($('.deck')) + panels.slice(0, i).reduce((t, q) => t + q.offsetHeight, 0);
    scrollTo({ top: y - $('.hd').offsetHeight - i * tab, behavior: calm.matches ? 'auto' : 'smooth' });
  }));

  /* ---------- gifts ---------- */
  const rows = $$('.gr'), stage = $('.gst'), pic = $('.gst img'), burst = $('.burst');
  let cur = null, spin = 0;
  const show = (r) => {
    if (r === cur) return;
    cur = r; rows.forEach((x) => x.classList.toggle('on', x === r));
    stage.style.backgroundColor = r.dataset.c; pic.src = r.dataset.img; burst.style.rotate = (spin += 60) + 'deg';
    if (!calm.matches) pic.animate([{ transform: 'translateY(46%) rotate(-14deg) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: OUT });
  };
  rows.forEach((r) => { r.addEventListener('pointerenter', () => show(r)); r.addEventListener('focusin', () => show(r)); });
  const budget = (max) => {
    $$('.bud button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.max === max));
    let n = 0;
    rows.forEach((r) => {
      r.hidden = +r.dataset.price >= max;
      if (!r.hidden) { if (!calm.matches && cur) r.animate([{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: n * 40, easing: OUT, fill: 'backwards' }); n++; }
    });
    $('#g-n').textContent = n + ' gifts shown';
    if (!cur || cur.hidden) show(rows.find((r) => !r.hidden));
    measure();
  };
  $$('.bud button').forEach((b) => { b.onclick = () => budget(+b.dataset.max); });
  budget(20);

  /* ---------- world slider ---------- */
  const sls = $('.sls'), slides = $$('.sl'), roll = $('.roll');
  let at = 0;
  const go = (d) => {
    const from = slides[at]; at = (at + d + slides.length) % slides.length; const to = slides[at];
    slides.forEach((s) => { s.classList.remove('was'); s.classList.toggle('on', s === to); s.inert = s !== to; s.getAnimations({ subtree: true }).forEach((a) => a.cancel()); });
    from.classList.add('was'); roll.innerHTML = '<span>' + (at + 1) + '</span>';
    if (calm.matches) return;
    const o = { duration: 950, easing: IO, fill: 'backwards' };
    to.animate([{ clipPath: d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], o);
    $('.slp img', to).animate([{ transform: `translateX(${d * 34}%) scale(1.2)` }, { transform: 'none' }], o);
    $('.slp img', from).animate([{ transform: 'none' }, { transform: `translateX(${d * -22}%)` }], o);
    [...$('.slt', to).children].forEach((c, i) => c.animate([{ transform: `translateX(${d * 90}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 330 + i * 80, easing: OUT, fill: 'backwards' }));
    roll.firstChild.animate([{ transform: `translateY(${d * 100}%)` }, { transform: 'none' }], { duration: 600, delay: 200, easing: OUT, fill: 'backwards' });
  };
  $$('[data-w]').forEach((b) => { b.onclick = () => go(+b.dataset.w); });
  let sx = null;
  sls.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  sls.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(e.clientX < sx ? 1 : -1); sx = null; });
  sls.addEventListener('pointercancel', () => { sx = null; });
  sls.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- bag (design prototype: in Shopify this is Dawn's cart drawer) ---------- */
  const bag = $('.bag'), cart = new Map(), FREE = 60, cnt = $('.cnt');
  const draw = () => {
    const items = [...cart.values()], sub = items.reduce((t, i) => t + i.p * i.q, 0), n = items.reduce((t, i) => t + i.q, 0);
    cnt.textContent = n; cnt.hidden = !n; $('.bagb').setAttribute('aria-label', 'Open your bag, ' + n + (n === 1 ? ' item' : ' items'));
    $('.prog p').textContent = sub >= FREE ? 'You’ve got free UK shipping' : gbp(FREE - sub) + ' away from free UK shipping';
    $('.prog i').style.transform = `scaleX(${clamp(sub / FREE)})`;
    $('.subt').textContent = gbp(sub); $('.bf').hidden = !n;
    const ul = $('.lines'); ul.textContent = '';
    if (!n) { const li = document.createElement('li'); li.className = 'mt'; li.innerHTML = 'Nothing in here yet. <a class="ul" href="#gifts">Find a gift</a>'; ul.append(li); $('a', li).onclick = () => bag.close(); return; }
    items.forEach((i) => {
      const li = document.createElement('li'); li.innerHTML = `<img src="assets/img/${i.img}.webp" alt=""><div><b></b><span class="price">${i.q} × ${gbp(i.p)}</span><br><button type="button">Remove</button></div><span class="price">${gbp(i.p * i.q)}</span>`;
      $('b', li).textContent = i.n; $('button', li).setAttribute('aria-label', 'Remove ' + i.n);
      $('button', li).onclick = () => { cart.delete(i.id); draw(); $('[data-close]').focus(); }; ul.append(li);
    });
  };
  $$('[data-add]').forEach((b) => { b.onclick = () => {
    const d = b.dataset, i = cart.get(d.add) || { id: d.add, n: d.n, p: +d.p, img: d.img, q: 0 }; i.q++; cart.set(d.add, i); draw();
    b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 900); setTimeout(() => bag.showModal(), calm.matches ? 0 : 260);
  }; });
  $('.bagb').onclick = () => bag.showModal(); $('[data-close]').onclick = () => bag.close();
  bag.addEventListener('click', (e) => { if (e.target === bag) bag.close(); });
  draw();

  /* ---------- newsletter ---------- */
  $('.nl form').addEventListener('submit', (e) => {
    e.preventDefault(); const em = $('#em'), ok = /^\S+@\S+\.\S+$/.test(em.value.trim());
    em.setAttribute('aria-invalid', !ok); $('.msg').textContent = ok ? 'You’re in. Look out for your 10% code by email.' : 'That email doesn’t look complete. Check for an @ and a domain.';
    if (ok) em.value = ''; else em.focus();
  });
})();
