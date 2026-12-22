/* Airport fares map on the home page. The picture from the design shows IAH to Galleria; any other choice is drawn here in the same frame. */
(function () {
  const D = window.MAPDATA, sec = document.getElementById('fares');
  if (!sec) return;
  const $ = (id) => document.getElementById(id);
  const SHORT = { iah: 'IAH', hou: 'Hobby', downtown: 'Downtown', galleria: 'Galleria', medical: 'Medical Center', woodlands: 'The Woodlands', katy: 'Katy', galveston: 'Galveston' };
  const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
  const raw = (id) => { const p = UI.place(id); return [(p.lng - D.lon0) * D.scale, (D.y1 - merc(p.lat)) * D.scale]; };
  // where the design places IAH and Galveston, in its 950 x 989 frame
  const [ax, ay] = raw('iah'), [bx, by] = raw('galveston'), k = (901.394 - 272.906) / (by - ay), tx = 496.153 - ax * k, ty = 272.906 - ay * k;
  const at = (id) => { const [x, y] = raw(id); return [x * k + tx, y * k + ty]; };
  let to = 'galleria';
  const from = () => sec.querySelector('input[name=from]:checked').value;
  const fare = (id) => Fare.quote({ service: 'airport', legs: [{ miles: UI.miles(from(), id), stopMiles: 0 }], vehicles: ['suburban'] }).fare;
  const pin = (el, id) => { const [x, y] = at(id); el.textContent = SHORT[id]; const w = x > 800 ? -1 : 1; el.style.left = `${((x + 15) / 950) * 100}%`; el.style.top = `${((y - 5) / 989) * 100}%`; el.style.transform = w < 0 ? 'translateX(calc(-100% - 30px))' : ''; };

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let seen = still.matches || !('IntersectionObserver' in window), drawn = '';

  function draw() {
    const a = from(), same = a === 'iah' && to === 'galleria', key = `${a}|${to}`;
    if (key === drawn) return;
    $('fmap-base').hidden = true; $('fmap-live').hidden = false;
    pin($('fmap-a'), a); pin($('fmap-b'), to);
    if (same) { $('fmap-a').style.cssText = 'left:53.79%;top:25.18%'; $('fmap-b').style.cssText = 'left:42.84%;top:50.56%'; }
    const back = !D.routes[key], d = D.routes[key] || D.routes[`${to}|${a}`], dot = (id) => { const [x, y] = at(id); return `<circle cx="${x}" cy="${y}" r="5.16" fill="#6D88BA"/>`; };
    const [x1, y1] = at(a), [x2, y2] = at(to);
    $('fmap-live').innerHTML = `<svg viewBox="0 0 950 989" fill="none" aria-hidden="true"><g transform="translate(${tx} ${ty}) scale(${k})" stroke-linejoin="round" stroke-linecap="round"><path d="${D.roads}" stroke="#3A5288" stroke-width="${1.5 / k}"/><path class="way" pathLength="1" d="${d}" stroke="#060C1A" stroke-width="${9 / k}"/><path class="way" pathLength="1" d="${d}" stroke="#FF8A1F" stroke-width="${4 / k}"/></g>
      ${Object.keys(SHORT).filter((x) => x !== a && x !== to).map(dot).join('')}<circle cx="${x1}" cy="${y1}" r="11" fill="#091329" stroke="#FF8A1F" stroke-width="3"/><circle class="end" cx="${x2}" cy="${y2}" r="11" fill="#FF8A1F" stroke="#091329" stroke-width="3"/></svg>`;
    if (seen) { drawn = key; if (!still.matches) travel(back); }
    else { $('fmap-live').querySelectorAll('.way, .end').forEach((n) => { n.style.opacity = 0; }); $('fmap-b').style.opacity = 0; }
  }

  // the line runs from the airport to the destination, then the destination lands
  let landing;
  function travel(back) {
    const ways = [...$('fmap-live').querySelectorAll('.way')], ms = Math.round(Math.min(1700, 700 + ways[0].getTotalLength() * k * 1.4));
    ways.forEach((w) => {
      w.setAttribute('stroke-dasharray', '1 1');
      w.animate([{ strokeDashoffset: back ? -1 : 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.45, .05, .2, 1)' }).onfinish = () => w.removeAttribute('stroke-dasharray');
    });
    const land = { duration: 260, delay: ms - 180, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' }, end = $('fmap-live').querySelector('.end');
    end.style.cssText = 'transform-box:fill-box;transform-origin:center';
    end.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], land);
    if (landing) landing.cancel();
    landing = $('fmap-b').animate([{ opacity: 0 }, { opacity: 1 }], land);
  }
  if (!seen) {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); seen = true; draw(); }, { threshold: 0.35 });
    io.observe(sec.querySelector('.fmap'));
  }
  function paint() {
    sec.querySelectorAll('#flist button').forEach((b) => {
      b.querySelector('small').textContent = UI.miles(from(), b.dataset.id).toFixed(1) + ' miles';
      b.querySelector('b').textContent = UI.money(fare(b.dataset.id));
      b.setAttribute('aria-pressed', b.dataset.id === to);
    });
    draw();
  }
  $('flist').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { to = b.dataset.id; paint(); } });
  sec.querySelectorAll('input[name=from]').forEach((r) => r.addEventListener('change', paint));
  $('fbook').addEventListener('click', () => UI.store.set('tl-booking', { ...UI.blank(), ...(UI.store.get('tl-booking') || {}), service: 'airport', pickup: from(), dropoff: to, stops: [], step: 0 }));
  paint();
})();
