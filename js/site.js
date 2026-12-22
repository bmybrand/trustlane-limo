/* Parts used on more than one page. Each block runs only where its markup is present. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { money, store, blank, quoteOf, legsOf, settleService, combo, stepper, fieldError, houstonNow, timeOptions, fmtDate, fmtTime, addHours, CONTACT } = UI;
  const R = RATES, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- the flight promise: its words ink in as it passes through the screen ---- */
  $$('[data-words]').forEach((box) => {
    if (still) return;
    const words = [];
    $$('h2, p', box).forEach((el) => {
      const text = el.textContent;
      el.innerHTML = text.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
      words.push(...$$('.w', el));
    });
    box.classList.add('live');
    const paint = () => {
      const b = box.getBoundingClientRect(), h = innerHeight;
      const p = (h * 0.86 - b.top) / (h * 0.5 + b.height * 0.5);
      const n = Math.round(Math.min(1, Math.max(0, p)) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
  });

  /* ---- pickup steps: the picture follows the step in the middle of the screen ---- */
  $$('[data-steps]').forEach((list) => {
    const items = $$('li', list), pics = $$('.steps-pic img');
    const paint = () => {
      let on = 0;
      items.forEach((li, i) => { if (li.getBoundingClientRect().top < innerHeight * 0.5) on = i; });
      items.forEach((li, i) => li.classList.toggle('on', i === on));
      pics.forEach((p, i) => p.classList.toggle('on', i === on));
    };
    addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
  });

  /* ---- services: the photograph follows the row under the pointer or in focus ---- */
  $$('[data-serve]').forEach((box) => {
    const rows = $$('.serve-list a', box), pics = $$('.serve-pic img', box);
    const on = (n) => { rows.forEach((r, i) => r.classList.toggle('on', i === n)); pics.forEach((p, i) => p.classList.toggle('on', i === n)); };
    rows.forEach((r, i) => { r.addEventListener('pointerenter', () => on(i)); r.addEventListener('focus', () => on(i)); });
  });

  /* ---- fleet fit tool ---- */
  if ($('#fit-tool')) {
    $('#fit-tool').innerHTML = stepper({ id: 'f-pax', label: 'Passengers', value: 2, min: 1, max: 10 }) + stepper({ id: 'f-bags', label: 'Checked bags', value: 2, min: 0, max: 10 });
    const fit = () => {
      const p = +$('#f-pax').value || 1, b = +$('#f-bags').value || 0;
      let any = false;
      $$('[data-car]').forEach((c) => {
        const f = Fare.fits(c.dataset.car, p, b);
        any = any || f.ok;
        c.classList.toggle('no', !f.ok);
        $('.fit', c).innerHTML = icon(f.ok ? 'check' : 'x', 18) + (f.ok ? `Room for ${p} with ${b} bag${b === 1 ? '' : 's'}` : f.reason);
      });
      const over = $('#over');
      over.hidden = any;
      over.innerHTML = any ? '' : `<div class="notice stop">${icon('circle-alert', 22)}<div><strong>Please Contact Us.</strong><p>This group needs more than one vehicle, or a Sprinter. Call <a href="${CONTACT.tel}">${CONTACT.phone}</a> or <a href="quote.html?type=Sprinter">request a quote</a>.</p></div></div>`;
    };
    $('#fit-tool').addEventListener('change', (e) => { e.target.value = Math.min(+e.target.max, Math.max(+e.target.min, +e.target.value || 0)); fit(); });
    fit();
  }
  $$('[data-vehicle]').forEach((a) => a.addEventListener('click', () => {
    const s = { ...blank(), ...(store.get('tl-booking') || {}), step: 0 };
    s.vehicles = [{ ...s.vehicles[0], type: a.dataset.vehicle }];
    store.set('tl-booking', s);
  }));

  /* ---- first-ride code ---- */
  const promo = $('#promo-form');
  if (promo) promo.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#p-name'), m = $('#p-email');
    fieldError(n, n.value.trim() ? '' : 'Enter your name.');
    fieldError(m, /^\S+@\S+\.\S+$/.test(m.value) ? '' : 'Enter an email like name@example.com.');
    const bad = $('[aria-invalid=true]', promo);
    if (bad) return bad.focus();
    const code = 'FIRST-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    store.set('tl-promo', { code, email: m.value.trim().toLowerCase(), used: false });
    promo.outerHTML = `<div class="offer-done" tabindex="-1"><h3>Your code is ready</h3><p class="code">${code}</p><p>The live site emails it to ${UI.esc(m.value)}. In this prototype, enter it at checkout.</p><p class="btn-row"><a class="btn btn-navy" href="book.html">Book your first ride</a></p></div>`;
    $('.offer-done').focus();
  });

  /* ---- fare calculator: two places, three fares, one route ---- */
  $$('[data-calc]').forEach((box) => {
    const s = { ...blank(), pickup: 'iah', dropoff: 'downtown' };
    const map = RideMap.make($('[data-map]', box), { zoom: true });
    const out = $('.calc-out', box), note = $('[data-note]', box), a = $('#k-from'), b = $('#k-to');
    const paint = () => {
      settleService(s);
      const legs = legsOf(s);
      out.innerHTML = Object.entries(Fare.NAMES).map(([t, n]) => `<li>${n}<b>${legs ? money(quoteOf(s, [t]).fare) : '—'}</b></li>`).join('');
      note.textContent = !legs ? (s.pickup && s.pickup === s.dropoff ? 'Pickup and drop-off are the same place.' : 'Choose both places from the list.')
        : `${legs[0].miles} miles at the ${s.service === 'airport' ? 'airport' : 'point-to-point'} rate.`;
      map.show([s.pickup, s.dropoff]);
    };
    combo(a, { value: s.pickup, onPick: (id) => { s.pickup = id; paint(); } });
    combo(b, { value: s.dropoff, onPick: (id) => { s.dropoff = id; paint(); } });
    $('form', box).addEventListener('submit', (e) => {
      e.preventDefault();
      fieldError(a, s.pickup ? '' : 'Choose a pickup from the list.');
      fieldError(b, !s.dropoff ? 'Choose a drop-off from the list.' : s.dropoff === s.pickup ? 'Drop-off and pickup are the same place.' : '');
      const bad = $('[aria-invalid=true]', box);
      if (bad) return bad.focus();
      store.set('tl-booking', s); location.href = 'book.html';
    });
    paint();
  });

  /* ---- hourly calculator ---- */
  $$('[data-hourcalc]').forEach((box) => {
    $('[data-hours]', box).innerHTML = stepper({ id: 'hc-hours', label: 'Hours', value: 4, min: R.hourly.weekday.minHours, max: R.hourly.maxHours });
    const f = $('#hc-hours');
    const paint = () => {
      const day = $('input[name=day]:checked', box).value, rule = R.hourly[day];
      f.min = rule.minHours; f.value = Math.min(R.hourly.maxHours, Math.max(rule.minHours, +f.value || 0));
      const date = day === 'weekday' ? '2027-01-11' : '2027-01-16';
      $('.calc-out', box).innerHTML = Object.entries(Fare.NAMES).map(([t, n]) => `<li>${n}<b>${money(Fare.quote({ service: 'hourly', date, hours: +f.value, vehicles: [t] }).fare)}</b></li>`).join('');
      $('[data-note]', box).textContent = `$${rule.rate} an hour in a Suburban, ${rule.minHours} hours minimum.`;
    };
    box.addEventListener('change', paint); paint();
  });

  /* ---- refund deadline ---- */
  if ($('#deadline')) {
    const d = $('#d-date'), t = $('#d-time');
    d.min = houstonNow().slice(0, 10); t.innerHTML = timeOptions('');
    const paint = () => {
      if (!d.value || !t.value) return;
      const at = `${d.value}T${t.value}`, last = addHours(at, -R.fullRefundHours), now = houstonNow();
      $('#d-out').textContent = at <= now ? 'That pickup time has passed.'
        : last > now ? `Call by ${fmtDate(last.slice(0, 10), { weekday: 'long', month: 'long', day: 'numeric' })} at ${fmtTime(last.slice(11))} for a full refund.`
          : `This pickup is less than ${R.fullRefundHours} hours away, so ${R.lateRefundPercent}% would be refunded.`;
    };
    d.addEventListener('change', paint); t.addEventListener('change', paint);
    $('#deadline').addEventListener('submit', (e) => e.preventDefault());
  }
})();
