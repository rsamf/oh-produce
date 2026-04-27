// O&H Produce — animated distribution route map.
// Hub is Oxnard. Trucks travel along quadratic-bezier curves between cities,
// fading in at origin and out at destination, looping on staggered timings.
(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const TOMATO = '#C5392E';
  const GOLD   = '#E9C46A';
  const PAPER  = '#f5efe2';
  const INK    = '#0F3D2E';

  const cities = {
    SantaBarbara: { x: 130, y: 150, label: 'SANTA BARBARA' },
    Ojai:         { x: 360, y: 170, label: 'OJAI' },
    Ventura:      { x: 320, y: 290, label: 'VENTURA' },
    Oxnard:       { x: 430, y: 380, label: 'OXNARD', hub: true },
    Camarillo:    { x: 560, y: 390, label: 'CAMARILLO' },
    ThousandOaks: { x: 700, y: 450, label: 'THOUSAND OAKS' },
    LA:           { x: 880, y: 510, label: 'LOS ANGELES' },
  };

  const routes = [
    { from: 'Oxnard',       to: 'SantaBarbara', ctrl: { x: 200, y: 230 }, dur: 6.0, offset: 0.0 },
    { from: 'SantaBarbara', to: 'Oxnard',       ctrl: { x: 240, y: 320 }, dur: 5.5, offset: 3.0 },
    { from: 'Oxnard',       to: 'Ventura',      ctrl: { x: 360, y: 360 }, dur: 3.2, offset: 1.5 },
    { from: 'Ventura',      to: 'Oxnard',       ctrl: { x: 400, y: 310 }, dur: 3.0, offset: 4.0 },
    { from: 'Oxnard',       to: 'Ojai',         ctrl: { x: 380, y: 250 }, dur: 4.5, offset: 2.0 },
    { from: 'Oxnard',       to: 'Camarillo',    ctrl: { x: 500, y: 410 }, dur: 3.0, offset: 0.6 },
    { from: 'Camarillo',    to: 'Oxnard',       ctrl: { x: 490, y: 360 }, dur: 3.0, offset: 4.5 },
    { from: 'Oxnard',       to: 'ThousandOaks', ctrl: { x: 580, y: 460 }, dur: 5.0, offset: 1.2 },
    { from: 'ThousandOaks', to: 'LA',           ctrl: { x: 800, y: 510 }, dur: 5.5, offset: 3.5 },
    { from: 'LA',           to: 'ThousandOaks', ctrl: { x: 800, y: 450 }, dur: 5.5, offset: 0.8 },
    { from: 'Oxnard',       to: 'LA',           ctrl: { x: 670, y: 510 }, dur: 8.0, offset: 5.0 },
  ];

  const el = (name, attrs = {}, parent) => {
    const node = document.createElementNS(SVG_NS, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };

  const bezier = (a, ctrl, b, t) => {
    const u = 1 - t;
    const x = u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y;
    const dx = 2 * u * (ctrl.x - a.x) + 2 * t * (b.x - ctrl.x);
    const dy = 2 * u * (ctrl.y - a.y) + 2 * t * (b.y - ctrl.y);
    return { x, y, angle: Math.atan2(dy, dx) * 180 / Math.PI };
  };

  const buildTruck = (color) => {
    const g = el('g');
    el('ellipse', { cx: 0, cy: 6, rx: 18, ry: 2, fill: INK, opacity: 0.18 }, g);
    el('rect', { x: -18, y: -9, width: 22, height: 11, fill: color }, g);
    el('rect', { x: -18, y: -9, width: 22, height: 11, fill: 'none', stroke: INK, 'stroke-width': 0.8 }, g);
    el('path', { d: 'M4 -7 L13 -7 L16 -2 L16 2 L4 2 Z', fill: color, stroke: INK, 'stroke-width': 0.8 }, g);
    el('path', { d: 'M6 -5 L12 -5 L14 -1 L6 -1 Z', fill: PAPER, opacity: 0.85 }, g);
    el('line', { x1: -12, y1: -9, x2: -12, y2: 2, stroke: INK, 'stroke-width': 0.5, opacity: 0.5 }, g);
    el('line', { x1: -6,  y1: -9, x2: -6,  y2: 2, stroke: INK, 'stroke-width': 0.5, opacity: 0.5 }, g);
    el('line', { x1: 0,   y1: -9, x2: 0,   y2: 2, stroke: INK, 'stroke-width': 0.5, opacity: 0.5 }, g);
    el('circle', { cx: -13, cy: 3, r: 2.4, fill: INK }, g);
    el('circle', { cx: -3,  cy: 3, r: 2.4, fill: INK }, g);
    el('circle', { cx: 11,  cy: 3, r: 2.4, fill: INK }, g);
    return g;
  };

  function init() {
    const routesLayer = document.getElementById('map-routes');
    const citiesLayer = document.getElementById('map-cities');
    const trucksLayer = document.getElementById('map-trucks');
    if (!routesLayer || !citiesLayer || !trucksLayer) return;

    // Route guide paths (faint, dashed)
    routes.forEach((r) => {
      const a = cities[r.from], b = cities[r.to];
      el('path', {
        d: `M ${a.x} ${a.y} Q ${r.ctrl.x} ${r.ctrl.y} ${b.x} ${b.y}`,
        fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.12, 'stroke-dasharray': '2 4',
      }, routesLayer);
    });

    // City markers + labels
    Object.values(cities).forEach((ct) => {
      const g = el('g', {}, citiesLayer);
      if (ct.hub) {
        const pulse = el('circle', { cx: ct.x, cy: ct.y, r: 22, fill: TOMATO, opacity: 0.18 }, g);
        el('animate', { attributeName: 'r', values: '18;30;18', dur: '2.4s', repeatCount: 'indefinite' }, pulse);
        el('animate', { attributeName: 'opacity', values: '0.25;0;0.25', dur: '2.4s', repeatCount: 'indefinite' }, pulse);
        el('circle', { cx: ct.x, cy: ct.y, r: 10, fill: TOMATO, stroke: INK, 'stroke-width': 1.5 }, g);
        el('circle', { cx: ct.x, cy: ct.y, r: 3.5, fill: PAPER }, g);
      } else {
        el('circle', { cx: ct.x, cy: ct.y, r: 6, fill: PAPER, stroke: INK, 'stroke-width': 1.5 }, g);
        el('circle', { cx: ct.x, cy: ct.y, r: 2, fill: INK }, g);
      }
      const label = el('text', {
        x: ct.x,
        y: ct.y - (ct.hub ? 18 : 14),
        'font-family': 'Inter, sans-serif',
        'font-size': ct.hub ? 13 : 11,
        'font-weight': ct.hub ? 800 : 700,
        'letter-spacing': '0.14em',
        'text-anchor': 'middle',
        fill: INK,
      }, g);
      label.textContent = ct.label;
      if (ct.hub) {
        const sub = el('text', {
          x: ct.x, y: ct.y + 28,
          'font-family': 'Fraunces, serif', 'font-size': 10, 'font-style': 'italic',
          'text-anchor': 'middle', fill: 'rgba(15, 61, 46, 0.47)',
        }, g);
        sub.textContent = '— HQ —';
      }
    });

    // Pre-build a truck SVG group per route (color cycles ink-tomato-gold-paper)
    const truckGroups = routes.map((_, i) => {
      const color = i % 3 === 0 ? TOMATO : i % 3 === 1 ? GOLD : PAPER;
      const g = buildTruck(color);
      g.setAttribute('opacity', '0');
      trucksLayer.appendChild(g);
      return g;
    });

    const start = performance.now();
    const tickFrame = (now) => {
      const tick = (now - start) / 1000;
      routes.forEach((r, i) => {
        const cycle = r.dur + 1.2; // pause between runs
        const localT = ((tick + r.offset) % cycle) / r.dur;
        const g = truckGroups[i];
        if (localT > 1) {
          if (g.getAttribute('opacity') !== '0') g.setAttribute('opacity', '0');
          return;
        }
        const t = Math.max(0, Math.min(1, localT));
        const a = cities[r.from], b = cities[r.to];
        const p = bezier(a, r.ctrl, b, t);
        const fade = t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1;

        // Normalize angle into [-180, 180]
        let ang = ((p.angle + 180) % 360 + 360) % 360 - 180;
        const flip = Math.abs(ang) > 90;
        // When flipped, mirror horizontally so the cab leads on the left;
        // adjust the rotation so the small tilt component remains correct.
        const renderAngle = flip ? -(ang - (ang > 0 ? 180 : -180)) : ang;
        const scaleX = flip ? -1 : 1;

        g.setAttribute(
          'transform',
          `translate(${p.x} ${p.y}) scale(${scaleX} 1) rotate(${renderAngle})`
        );
        g.setAttribute('opacity', fade.toFixed(3));
      });
      raf = requestAnimationFrame(tickFrame);
    };
    let raf = requestAnimationFrame(tickFrame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// Contact link: smooth-scroll to footer.
(() => {
  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  };

  onReady(() => {
    document.querySelectorAll('.js-scroll-contact').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = document.getElementById('contact');
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  });
})();

// Contact form: POST to Formspree, surface status inline.
(() => {
  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  };

  onReady(() => {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-form-status');
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.textContent = 'Sending…';
      status.dataset.state = 'pending';

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success !== 'false') {
          form.reset();
          status.textContent = "Got it — we'll be in touch by Monday.";
          status.dataset.state = 'ok';
        } else {
          status.textContent = data.message || 'Something went wrong. Try again or email sales@ohproduce.co.';
          status.dataset.state = 'error';
        }
      } catch {
        status.textContent = 'Network error. Try again or email sales@ohproduce.co.';
        status.dataset.state = 'error';
      }
    });
  });
})();
