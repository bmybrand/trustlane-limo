/* Home page: vehicle switcher, booking bar, fleet picker, first-ride offer */
(function () {
  const $ = (id) => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { money, store, blank, quoteOf, legsOf, settleService, combo, stepper, timeOptions, houstonNow, place, when, icon, esc, fieldError, CONTACT } = UI;
  const R = RATES, NAMES = { suburban: 'Chevrolet Suburban', escalade: 'Cadillac Escalade', sedan: 'Executive Sedan' };
  const s = { ...blank(), ...(store.get('tl-booking') || {}), step: 0 }, v = s.vehicles[0];
  if (!store.get('tl-booking')) v.pax = 2;

  /* ---- vehicle switcher: changes the hero picture and the booking bar together ---- */
  const sw = $('switch'), tab = sw.querySelector('.switch-tab');
  const setCar = (c) => {
    v.type = c; $('hero').dataset.car = c; $('b-car').value = c;
    $$('.hero-cars img').forEach((i) => i.classList.toggle('on', i.dataset.car === c));
    $$('input[name=hero-car]').forEach((r) => { r.checked = r.value === c; });
    refresh();
  };
  tab.addEventListener('click', () => { const on = sw.classList.toggle('open'); tab.setAttribute('aria-expanded', on); tab.setAttribute('aria-label', on ? 'Hide vehicle names' : 'Show vehicle names'); });
  $$('input[name=hero-car]').forEach((r) => r.addEventListener('change', () => setCar(r.value)));
  $('b-car').addEventListener('change', (e) => setCar(e.target.value));

  /* ---- booking bar ---- */
  const from = $('b-from'), to = $('b-to'), hrs = $('b-hrs'), go = $('b-go'), note = $('b-note'), extra = $('b-extra');
  const statusOf = () => (s.date ? Fare.dateStatus(s.date, s.time, houstonNow()) : 'ok');
  function refresh() {
    const hourly = s.service === 'hourly', rule = Fare.hourlyRule(s.date), st = statusOf();
    $$('input[name=service]').forEach((r) => { r.checked = r.value === s.service; });
    $('b-to-c').hidden = $('b-swap').hidden = $('b-round-l').hidden = $('b-stop').hidden = hourly; $('b-hrs-c').hidden = !hourly;
    $('b-stop').disabled = s.stops.length >= 3;
    $('b-from').previousElementSibling.src = `img/icons/${!s.pickup || place(s.pickup).airport ? 'plane-20' : 'bar-pin-20'}.svg`;
    if (hourly) {
      s.hours = Math.max(s.hours, rule.minHours);
      hrs.innerHTML = Array.from({ length: R.hourly.maxHours - rule.minHours + 1 }, (_, i) => i + rule.minHours).map((n) => `<option value="${n}"${n === s.hours ? ' selected' : ''}>${n} hours</option>`).join('');
    }
    $('b-pax-n').textContent = v.pax; $('b-bags-n').textContent = v.bags;
    const fit = Fare.fits(v.type, v.pax, v.bags), q = quoteOf(s, [v.type]), r = R[s.service], car = Fare.NAMES[v.type], a = v.type === 'escalade' ? 'an' : 'a';
    const warn = { lastminute: 'Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.', quote: 'Rides on this date are priced by quote.', blocked: 'Online booking is closed for this date. Please contact us.', past: 'This pickup time has passed. Choose a later one.' }[st];
    go.dataset.status = st;
    go.textContent = { lastminute: 'Call us', blocked: 'Call us', quote: 'Get a quote' }[st] || (q ? 'Book now' : 'See my fare');
    note.classList.toggle('warn', !!warn || !fit.ok);
    if (warn) note.textContent = warn;
    else if (!fit.ok) note.textContent = `${fit.reason} in the ${car}. Choose another vehicle or call ${CONTACT.phone}.`;
    else if (q) note.innerHTML = `<b>${money(q.fare)}</b>${car}, ${hourly ? `${s.hours} hours` : `${legsOf(s)[0].miles} miles${s.round ? ' each way' : ''}`}, tax and tolls included.`;
    else if (hourly) note.textContent = `$${R.hourly.weekday.rate} an hour Monday to Thursday, $${R.hourly.weekend.rate} Friday to Sunday in a Suburban, tax and tolls included.`;
    else {
      const k = 1 + R.vehicleAdjust[v.type] / 100, m = (n) => `$${(n * k).toFixed(2).replace(/\.00$/, '')}`;
      note.textContent = `${m(r.base)} plus $${(r.perMile * k).toFixed(2)} a mile in ${a} ${car}, tax and tolls included. Add ${s.pickup ? 'a drop-off' : s.dropoff ? 'a pickup' : 'both places'} to see your fare.`;
    }
  }
  function extras() { // extra stops and the return ride open a second row
    const hourly = s.service === 'hourly';
    extra.hidden = hourly || !(s.round || s.stops.length);
    extra.innerHTML = hourly ? '' : s.stops.map((_, i) => `<div class="cell"><label for="b-stop${i}">Stop ${i + 1}</label><div class="line">${icon('pin-18')}<input id="b-stop${i}" placeholder="Enter an address or hotel"><button type="button" data-unstop="${i}" aria-label="Remove stop ${i + 1}">${icon('x-18')}</button></div></div>`).join('')
      + (s.round ? `<div class="cell"><span class="lb" id="b-back-lb">Return date and time</span><div class="line when" data-when="b-back">${icon('calendar-18')}</div></div>` : '');
    if (hourly) return;
    s.stops.forEach((id, i) => combo($(`b-stop${i}`), { value: id, onPick: (x) => { s.stops[i] = x; refresh(); } }));
    if (s.round) when(extra.querySelector('.when'), { date: s.rdate, time: s.rtime, onChange: (d, t) => { s.rdate = d; s.rtime = t; refresh(); } });
  }
  combo(from, { value: s.pickup, onPick: (id) => { s.pickup = id; settleService(s); fieldError(from, ''); refresh(); } });
  combo(to, { value: s.dropoff, onPick: (id) => { s.dropoff = id; settleService(s); fieldError(to, ''); refresh(); } });
  const pickWhen = when(document.querySelector('[data-when=b-when]'), { date: s.date, time: s.time, onChange: (d, t) => { s.date = d; s.time = t; fieldError($('b-when'), ''); refresh(); } });
  $('b-swap').addEventListener('click', () => { [s.pickup, s.dropoff] = [s.dropoff, s.pickup]; [from.value, to.value] = [to.value, from.value]; refresh(); });
  $$('input[name=service]').forEach((r) => r.addEventListener('change', () => {
    s.service = r.value;
    const air = (id) => id && place(id).airport;
    if (r.value === 'p2p') { if (air(s.pickup)) { s.pickup = null; from.value = ''; } if (air(s.dropoff)) { s.dropoff = null; to.value = ''; } }
    if (r.value === 'airport' && !air(s.pickup) && !air(s.dropoff)) { s.pickup = 'iah'; from.value = place('iah').name; }
    if (r.value === 'hourly' && air(s.pickup) && !s.dropoff) { s.pickup = null; from.value = ''; }
    extras(); refresh();
  }));
  hrs.addEventListener('change', () => { s.hours = +hrs.value; refresh(); });
  $('b-round').checked = s.round;
  $('b-round').addEventListener('change', (e) => { s.round = e.target.checked; extras(); refresh(); });
  $('b-stop').addEventListener('click', () => { s.stops.push(null); extras(); refresh(); $(`b-stop${s.stops.length - 1}`).focus(); });
  extra.addEventListener('click', (e) => { const b = e.target.closest('[data-unstop]'); if (b) { s.stops.splice(+b.dataset.unstop, 1); extras(); refresh(); $('b-stop').focus(); } });

  const pop = $('b-pax-pop'), paxBtn = $('b-pax');
  pop.innerHTML = stepper({ id: 'b-p', label: 'Passengers', value: v.pax, min: 1 }) + stepper({ id: 'b-b', label: 'Checked bags', value: v.bags });
  const openPax = (on) => { pop.hidden = !on; paxBtn.setAttribute('aria-expanded', on); };
  paxBtn.addEventListener('click', () => openPax(pop.hidden));
  pop.addEventListener('change', () => { v.pax = Math.max(1, +$('b-p').value || 1); v.bags = Math.max(0, +$('b-b').value || 0); refresh(); });
  document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !e.target.closest('.pax')) openPax(false); });
  pop.parentElement.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { openPax(false); paxBtn.focus(); } });

  $('bar').addEventListener('submit', (e) => {
    e.preventDefault();
    const st = statusOf(), hourly = s.service === 'hourly';
    if (st === 'lastminute' || st === 'blocked') { location.href = CONTACT.tel; return; }
    if (st === 'quote') { location.href = 'quote.html?type=Holiday+or+special+date'; return; }
    fieldError(from, s.pickup ? '' : 'Choose a pickup from the list.');
    if (!hourly) fieldError(to, s.dropoff && s.dropoff !== s.pickup ? '' : s.dropoff ? 'Same place as the pickup.' : 'Choose a drop-off from the list.');
    const bad = document.querySelector('#bar [aria-invalid=true]');
    if (bad) return bad.focus();
    if (!s.date || !s.time || st === 'past') { fieldError($('b-when'), st === 'past' ? 'Choose a later time.' : 'Choose a date and time.'); pickWhen.open(true); return; }
    const ready = quoteOf(s) && s.stops.every(Boolean) && (hourly || !s.round || (s.rdate && s.rtime && `${s.rdate}T${s.rtime}` > `${s.date}T${s.time}`));
    store.set('tl-booking', { ...s, step: ready ? 1 : 0, checkNow: !ready });
    location.href = 'book.html';
  });
  extras(); setCar(v.type);

  /* ---- flight promise: a light runs through the sentence with the scroll, and back again on the way up ---- */
  const promise = document.querySelector('.promise');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('h2, p', promise).forEach((el) => { el.innerHTML = el.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); });
    const words = $$('span', promise), total = words.reduce((n, w) => n + w.textContent.length, 0), SOFT = 5; // letters in the soft edge
    let now = 0, frame = 0;
    const goal = () => { // starts as the heading comes into view, done when the text reaches the middle of the screen
      const top = words[0].getBoundingClientRect().top + scrollY, end = words[words.length - 1].getBoundingClientRect().bottom + scrollY;
      const a = Math.max(0, top - innerHeight * 0.88), b = Math.max(a + 240, (top + end) / 2 - innerHeight * 0.52);
      return Math.min(1, Math.max(0, (scrollY - a) / (b - a)));
    };
    const paint = () => {
      const edge = now * (total + SOFT);
      let at = 0;
      words.forEach((w) => {
        const n = w.textContent.length;
        w.style.setProperty('--a', `${((edge - SOFT - at) / n) * 100}%`);
        w.style.setProperty('--b', `${((edge - at) / n) * 100}%`);
        at += n;
      });
    };
    const run = () => {
      const to = goal(), gap = to - now;
      now = Math.abs(gap) < 0.002 ? to : now + gap * 0.16;
      paint();
      frame = now === to ? 0 : requestAnimationFrame(run);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(run); };
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    paint(); wake();
  }

  /* ---- how it works: choose a vehicle in the first card; each card plays when it comes into view ---- */
  const how = document.querySelector('.how'), panes = $$('.pane', how), moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let chosen = '';
  $$('input[name=how-car]', how).forEach((r) => r.addEventListener('change', () => {
    chosen = r.value;
    if (moving) r.parentElement.querySelector('img').animate([{ transform: 'translateX(-16px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }));
  how.querySelector('.how-act .btn').addEventListener('click', () => { if (chosen) store.set('tl-booking', { ...s, vehicles: [{ ...v, type: chosen }], step: 0 }); });

  if (moving && 'IntersectionObserver' in window) {
    const OUT = 'cubic-bezier(.2, .7, .2, 1)', [itin, meet, trip] = panes, seen = new Set();
    const rise = (el, delay, from = 'translateY(14px)') => el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 480, delay, easing: OUT, fill: 'backwards' });

    const playItin = () => {
      $$('.stop, .ex', itin).forEach((el, i) => rise(el, i * 130, 'translateX(-14px)'));
      $$('li', itin).forEach((el, i) => rise(el, 420 + i * 130));
      itin.querySelector('ul').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 960, easing: 'ease-out', fill: 'backwards', pseudoElement: '::before' });
      rise(itin.querySelector('.rev'), 900, 'none');
    };

    // the arrivals board turns over letter by letter, then the name sign is held up
    $$('.board li span', meet).forEach((el) => {
      const text = el.textContent;
      el.innerHTML = `<span aria-hidden="true">${[...text].map((c) => (c === ' ' ? ' ' : `<span class="flap">${c}</span>`)).join('')}</span><span class="sr">${text}</span>`;
    });
    let meeting = false;
    const playMeet = () => {
      if (meeting) return;
      meeting = true;
      $$('.board li', meet).forEach((row, r) => $$('.flap', row).forEach((f, i) => f.animate([{ transform: 'rotateX(-90deg)', opacity: 0 }, { transform: 'rotateX(25deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: r * 260 + i * 38, easing: 'ease-out', fill: 'backwards' })));
      meet.querySelector('.sign').animate([{ opacity: 0, transform: 'translateY(90px) rotate(-7deg)' }, { opacity: 1, transform: 'translateY(-6px) rotate(5deg)', offset: 0.65 }, { opacity: 1, transform: 'rotate(3deg)' }], { duration: 780, delay: 950, easing: OUT, fill: 'backwards' }).onfinish = () => { meeting = false; };
    };
    meet.addEventListener('pointerenter', () => { if (!meet.classList.contains('wait')) playMeet(); });

    // the car drives the route while the line follows it; repeats only while the card is on screen
    const way = trip.querySelector('.j-way'), car = trip.querySelector('.j-car'), halo = trip.querySelector('.j-halo');
    const stops = [[134.848, 330.667], [134.848, 256], [298.084, 256], [298.084, 128], [425.834, 128], [425.834, 81.0667]];
    const far = stops.map((p, i) => (i ? Math.hypot(p[0] - stops[i - 1][0], p[1] - stops[i - 1][1]) : 0)).reduce((a, d) => [...a, (a[a.length - 1] || 0) + d], []);
    const path = stops.map(([x, y], i) => ({ transform: `translate(${x - 352.5}px, ${y - 128}px)`, offset: far[i] / far[far.length - 1] })); // 352.5, 128 is where the design leaves the car
    let driving = false;
    const drive = async () => {
      if (driving) return;
      driving = true;
      way.setAttribute('stroke-dasharray', '1 1');
      while (seen.has(trip)) {
        const time = { duration: 3400, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'forwards' };
        const line = way.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], time), ride = car.animate(path, time);
        await ride.finished;
        await halo.animate([{ transform: 'scale(1)', opacity: 0.13 }, { transform: 'scale(1.7)', opacity: 0.3, offset: 0.4 }, { transform: 'scale(1)', opacity: 0.13 }], { duration: 900, iterations: 2, easing: 'ease-in-out' }).finished;
        await Promise.all([way, car].map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 900, easing: 'ease-in' }).finished));
        line.cancel(); ride.cancel();
      }
      way.removeAttribute('stroke-dasharray');
      driving = false;
    };

    const play = new Map([[itin, playItin], [meet, playMeet], [trip, drive]]);
    panes.forEach((p) => p.classList.add('wait'));
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) { seen.delete(e.target); return; }
      seen.add(e.target);
      const first = e.target.classList.contains('wait');
      e.target.classList.remove('wait');
      if (first || e.target === trip) play.get(e.target)();
    }), { threshold: 0.35 });
    panes.forEach((p) => io.observe(p));
  }

  /* ---- fleet picker ---- */
  const FLEET = {
    suburban: ['Executive SUV', 'Travel in comfort and style with the Chevrolet Suburban. Enjoy a spacious interior, generous luggage capacity, and a comfortable ride for airport transfers, business travel, and special occasions.', ['Spacious Interior', 'Premium Comfort', 'Airport Transfers', 'Professional Chauffeur Service'], '~18.9 ft'],
    escalade: ['Luxury SUV', 'The same space with a more formal arrival. The Cadillac Escalade suits business guests, weddings and special occasions, at 15% over the Suburban fare.', ['Spacious Interior', 'Premium Comfort', 'Weddings and Events', 'Professional Chauffeur Service']],
    sedan: ['Executive Sedan', 'For one or two travelers with light luggage. The Executive Sedan takes 10% off the Suburban fare on every ride.', ['Premium Comfort', 'Airport Transfers', 'Professional Chauffeur Service']]
  };
  const pax = $('f-pax'), bags = $('f-bags'), radios = $$('input[name=fleet-car]');
  function detail(c) {
    const [title, text, tags, len] = FLEET[c], cap = R.capacity[c], spec = (i, b, l) => `<li><img src="img/icons/spec-${i}-38.svg" width="38" height="38" alt=""><span><b>${b}</b><small>${l}</small></span></li>`;
    $('detail').innerHTML = `<div class="detail-t"><small>${NAMES[c]}</small><h3>${title}</h3><p>${text}</p><ul class="chips2">${tags.map((t) => `<li>${t}</li>`).join('')}</ul>
      <ul class="specs">${spec('passengers', `Up to ${Math.max(...Object.keys(cap))}`, 'Passengers')}${spec('bags', `Up to ${Math.max(...Object.values(cap))}`, 'Checked Bags')}${len ? spec('length', len, 'Vehicle length') : ''}</ul>
      <a class="btn orange" href="book.html?vehicle=${c}">Book this vehicle</a></div><img src="img/${c}.webp" width="776" height="437" alt="${NAMES[c]}">`;
    $('detail').querySelector('.btn').addEventListener('click', () => store.set('tl-booking', { ...s, vehicles: [{ ...v, type: c, pax: +pax.value, bags: +bags.value }], step: 0 }));
  }
  function fits() {
    const clamp = (f) => { f.value = Math.min(+f.max, Math.max(+f.min, Math.round(+f.value) || 0)); return +f.value; }, p = clamp(pax), b = clamp(bags);
    const ok = radios.filter((r) => { const f = Fare.fits(r.value, p, b).ok; r.closest('label').classList.toggle('no', !f); return f; });
    const cur = radios.find((r) => r.checked);
    if (ok.length && !ok.includes(cur)) { ok[0].checked = true; detail(ok[0].value); }
    $('f-over').hidden = !!ok.length;
    if (!ok.length) $('f-over').innerHTML = `This group needs more than one vehicle. <a href="book.html">Book several together</a>, or <a href="quote.html?type=Sprinter">ask about a Sprinter</a>.`;
  }
  radios.forEach((r) => r.addEventListener('change', () => { $('f-over').hidden = true; detail(r.value); const f = Fare.fits(r.value, +pax.value, +bags.value); if (!f.ok) { $('f-over').hidden = false; $('f-over').textContent = `${NAMES[r.value]}: ${f.reason.toLowerCase()}.`; } }));
  pax.addEventListener('change', fits); bags.addEventListener('change', fits);
  detail('suburban'); fits();

  /* ---- first-ride offer: the form, and the popup once per visit ---- */
  $('promo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('p-name'), m = $('p-email');
    fieldError(n, n.value.trim() ? '' : 'Enter your name.');
    fieldError(m, /^\S+@\S+\.\S+$/.test(m.value) ? '' : 'Enter an email like name@example.com.');
    const bad = e.target.querySelector('[aria-invalid=true]');
    if (bad) return bad.focus();
    const saved = store.get('tl-promo') || { code: 'FIRST-' + Array.from({ length: 4 }, () => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 31)]).join(''), used: false };
    store.set('tl-promo', saved);
    e.target.outerHTML = `<div class="code" tabindex="-1"><b>${saved.code}</b><p>In this preview the code shows here. On the live site it goes to ${esc(m.value)}. Enter it when you pay.</p><a class="btn navy" href="book.html">Book your first ride</a></div>`;
    document.querySelector('.code').focus();
  });
  const box = $('popup'), close = () => box.close();
  box.querySelector('.pop-x').addEventListener('click', close);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  $('pop-go').addEventListener('click', () => { close(); $('offer').scrollIntoView({ block: 'center' }); ($('p-name') || document.querySelector('.code')).focus({ preventScroll: true }); });
  if (!store.get('tl-pop') && !store.get('tl-promo')) setTimeout(() => {
    const busy = document.activeElement && document.activeElement.matches('input, select, .when-btn');
    if (!busy && !document.querySelector('.head.open')) { box.showModal(); store.set('tl-pop', 1); }
  }, 12000);
})();
