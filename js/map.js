/* Houston's freeways with a ride drawn on them. RideMap.make(box) returns { show(stops), fit(ids) }. */
(function () {
  const D = window.MAPDATA, NS = 'http://www.w3.org/2000/svg';
  const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
  const at = (id) => { const p = UI.place(id); return [(p.lng - D.lon0) * D.scale, (D.y1 - merc(p.lat)) * D.scale]; };
  const SHORT = { iah: 'IAH', hou: 'Hobby', downtown: 'Downtown', galleria: 'Galleria', medical: 'Medical Center', 'river-oaks': 'River Oaks', energy: 'Energy Corridor', memorial: 'Memorial City', nrg: 'NRG Stadium', woodlands: 'The Woodlands', 'sugar-land': 'Sugar Land', katy: 'Katy', pearland: 'Pearland', spring: 'Spring', cypress: 'Cypress', nasa: 'Clear Lake', kemah: 'Kemah', galveston: 'Galveston' };
  const el = (n, a) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); return e; };

  function make(box, { dots = [], zoom = false, shift = 0, animate = true } = {}) {
    box.classList.add('map');
    box.innerHTML = '';
    const svg = el('svg', { 'aria-hidden': 'true' }), g = el('g', {}), tags = document.createElement('div');
    const roads = el('path', { class: 'roads', d: D.roads }), ways = el('g', {}), marks = el('g', {});
    g.append(roads, ways, marks); svg.append(g);
    tags.setAttribute('aria-hidden', 'true'); box.append(svg, tags);
    let view = null, stops = [], drawn = '';

    const bounds = () => {
      const ids = zoom && stops.length ? stops : dots.concat(stops);
      const pts = ids.map(at), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };
    function layout() {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h || !(dots.length || stops.length)) return;
      let [x0, y0, x1, y1] = bounds();
      const px = Math.min(96, w * 0.16), top = 46, bot = 46, left = px + w * shift;
      const k = Math.min((w - left - px) / Math.max(x1 - x0, 60), (h - top - bot) / Math.max(y1 - y0, 60), zoom ? 1.6 : 9);
      const tx = left + (w - left - px - (x1 - x0) * k) / 2 - x0 * k, ty = top + (h - top - bot - (y1 - y0) * k) / 2 - y0 * k;
      view = { k, tx, ty, w };
      g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`);
      paint();
    }
    function paint() {
      const { k, tx, ty, w } = view, key = stops.join('|');
      roads.setAttribute('stroke-width', 1.5 / k);
      marks.innerHTML = ''; ways.innerHTML = '';
      dots.filter((d) => !stops.includes(d)).forEach((id) => { const [x, y] = at(id); marks.append(el('circle', { class: 'dot', cx: x, cy: y, r: 3.5 / k })); });
      for (let i = 1; i < stops.length; i++) {
        const [a, b] = [stops[i - 1], stops[i]], back = !D.routes[`${a}|${b}`], d = D.routes[back ? `${b}|${a}` : `${a}|${b}`];
        if (!d) continue;
        const way = el('path', { class: 'way' + (animate && key !== drawn ? ' draw' : ''), d, 'stroke-width': 4 / k, pathLength: 1 });
        if (animate && key !== drawn) { way.setAttribute('stroke-dasharray', '1 1'); way.setAttribute('stroke-dashoffset', back ? -1 : 1); }
        ways.append(el('path', { class: 'casing', d, 'stroke-width': 9 / k }), way);
      }
      drawn = key;
      tags.innerHTML = '';
      stops.forEach((id, i) => {
        const [x, y] = at(id), last = i === stops.length - 1, via = i > 0 && !last;
        marks.append(el('circle', { class: last && stops.length > 1 ? 'end' : 'start', cx: x, cy: y, r: (via ? 5 : 7.5) / k, 'stroke-width': 3 / k }));
        const t = document.createElement('span');
        t.className = 'tag' + (last ? '' : ' quiet'); t.textContent = SHORT[id];
        t.style.left = x * k + tx + 'px'; t.style.top = y * k + ty + 'px';
        tags.append(t);
        if (x * k + tx + t.offsetWidth + 22 > w) t.classList.add('left');
      });
      // two labels on the same line: send the later one to the other side
      const r = [...tags.children];
      r.forEach((t, i) => r.slice(0, i).forEach((o) => {
        const a = t.getBoundingClientRect(), b = o.getBoundingClientRect();
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) (o.classList.contains('left') ? t : o).classList.toggle('left');
      }));
    }
    new ResizeObserver(layout).observe(box);
    return { show(ids) { stops = ids.filter(Boolean); layout(); } };
  }

  /* A list of destinations beside the map: choose one and its route and fare are drawn */
  document.querySelectorAll('[data-faremap]').forEach((sec) => {
    const { service } = sec.dataset, ids = sec.dataset.to.split(' '), origins = [...sec.querySelectorAll('input[name=from]')];
    const map = make(sec.querySelector('[data-map]'), { dots: ids.concat(origins.map((o) => o.value)), shift: innerWidth > 1023 ? 0.14 : 0 });
    const list = sec.querySelector('.fare-list'), go = sec.querySelector('[data-book]');
    let to = sec.dataset.first || ids[0];
    const from = () => origins.find((o) => o.checked).value;
    const fare = (id) => Fare.quote({ service, legs: [{ miles: UI.miles(from(), id), stopMiles: 0 }], vehicles: ['suburban'] }).fare;
    const paint = () => {
      [...list.querySelectorAll('button')].forEach((b) => {
        const id = b.dataset.id;
        b.querySelector('.mi').textContent = `${UI.miles(from(), id).toFixed(1)} miles`;
        b.querySelector('.fare-t').textContent = UI.money(fare(id));
        b.setAttribute('aria-pressed', id === to);
      });
      map.show([from(), to]);
    };
    list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { to = b.dataset.id; paint(); } });
    origins.forEach((o) => o.addEventListener('change', paint));
    go.addEventListener('click', () => {
      const s = { ...UI.blank(), ...(UI.store.get('tl-booking') || {}), service, pickup: from(), dropoff: to, stops: [], step: 0 };
      UI.store.set('tl-booking', s);
    });
    paint();
  });

  window.RideMap = { make, SHORT };
})();
