// Hero motion for Image Boutique: a small envelope beside the hero copy whose flap lifts as the pointer nears; a click presses a wax seal on it (click again to break it).
(() => {
  // the hero is rendered by React and re-mounted on route changes, so attach to each new copy of it.
  // shortcut: each mount adds a visibilitychange/reduced-motion listener that is never removed; fine for a handful of route changes, use an AbortController if it ever matters.
  const scan = () => { const el = document.querySelector('.paper-studio-shell:not([data-motion])'); if (el) init(el); };
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();

  function init(hero) {
    hero.dataset.motion = '1';
    const canvas = document.createElement('canvas');
    canvas.className = 'site-motion';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
    hero.style.position = 'relative';
    hero.style.isolation = 'isolate';
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, inside: false };
    let w = 0, h = 0, raf = 0, visible = true;
    const color = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    // --- subject-specific state and drawing ---
    const copy = hero.querySelector('.paper-studio-copy') || hero;
    let open = 0.15, sealed = false, stamp = 0;

    // returns true while something is still moving; the shop's design is calm, so the loop sleeps when settled
    function draw() {
      const gold = color('--accent-gold', '#a68243'), crimson = color('--accent-crimson', '#ae3322');
      const soft = color('--bg-soft', '#efeae0'), surface = color('--bg-surface', '#ffffff');
      ctx.clearRect(0, 0, w, h);
      const hr = hero.getBoundingClientRect(), cr = copy.getBoundingClientRect();
      const rtl = getComputedStyle(hero).direction === 'rtl';
      // top inline-end corner of the copy pane: away from the headline start and never over the product photo
      const ew = Math.min(Math.max(cr.width * 0.2, 70), 120), eh = ew * 0.64;
      const ex = rtl ? cr.left - hr.left + 16 : cr.right - hr.left - 16 - ew, ey = cr.top - hr.top + 14;
      const near = pointer.inside && Math.hypot(pointer.x - ex - ew / 2, pointer.y - ey - eh / 2) < ew * 1.4;
      const target = sealed ? 0 : near ? 1 : 0.15;
      open += (target - open) * 0.12;
      if (reduced.matches || Math.abs(target - open) < 0.002) open = target;
      if (sealed && open < 0.1 && stamp > 0) stamp = reduced.matches ? 0 : Math.max(0, stamp - 0.05);
      ctx.save();
      ctx.translate(ex + ew / 2, ey + eh / 2); ctx.rotate(rtl ? -0.05 : 0.05); ctx.translate(-ew / 2, -eh / 2);
      ctx.lineWidth = 1; ctx.strokeStyle = gold;
      // letter card, rising out of the envelope as the flap opens
      const ly = eh * 0.12 - open * eh * 0.5;
      ctx.globalAlpha = 0.3; ctx.fillStyle = surface; ctx.fillRect(ew * 0.08, ly, ew * 0.84, eh * 0.8);
      ctx.globalAlpha = 0.25; ctx.strokeRect(ew * 0.08, ly, ew * 0.84, eh * 0.8);
      ctx.fillStyle = gold; ctx.fillRect(ew * 0.3, ly + eh * 0.12, ew * 0.52, 1.5); ctx.fillRect(ew * 0.45, ly + eh * 0.22, ew * 0.37, 1.5);
      // envelope body, pocket folds and flap
      ctx.globalAlpha = 0.3; ctx.fillStyle = soft; ctx.fillRect(0, 0, ew, eh);
      ctx.globalAlpha = 0.28; ctx.strokeRect(0, 0, ew, eh);
      ctx.beginPath(); ctx.moveTo(0, eh); ctx.lineTo(ew / 2, eh * 0.5); ctx.lineTo(ew, eh); ctx.stroke();
      const apex = eh * 0.55 - open * eh * 1.05;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ew / 2, apex); ctx.lineTo(ew, 0); ctx.closePath();
      ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 0.28; ctx.stroke();
      if (sealed && open < 0.1) {
        const r = ew * 0.09;
        ctx.globalAlpha = 0.32 * (1 - stamp * 0.6); ctx.fillStyle = crimson;
        ctx.beginPath(); ctx.arc(ew / 2, apex, r * (1 + stamp * 0.8), 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.25; ctx.strokeStyle = surface;
        ctx.beginPath(); ctx.arc(ew / 2, apex, r * 0.6, 0, Math.PI * 2); ctx.stroke();
        if (stamp > 0 && stamp < 1) {
          ctx.globalAlpha = 0.3 * stamp; ctx.strokeStyle = gold;
          ctx.beginPath(); ctx.arc(ew / 2, apex, r * (1 + (1 - stamp) * 2.2), 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      return open !== target || (sealed && stamp > 0);
    }

    function loop() {
      raf = 0;
      if (!visible || document.hidden || reduced.matches) return;
      if (draw()) raf = requestAnimationFrame(loop);
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

    hero.addEventListener('pointermove', e => {
      const b = hero.getBoundingClientRect();
      pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; pointer.inside = true;
      start();
    });
    hero.addEventListener('pointerleave', () => { pointer.inside = false; start(); });
    hero.addEventListener('pointerdown', e => {
      if (e.target.closest('a, button')) return;
      sealed = !sealed; stamp = sealed ? 1 : 0;
      if (reduced.matches) draw(); else start();
    });
    new ResizeObserver(resize).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
    document.addEventListener('visibilitychange', start);
    reduced.addEventListener('change', () => { draw(); start(); });
    // the loop sleeps when settled, so redraw on theme or language (direction) switches
    new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'dir'] });
    resize(); start();
  }
})();
