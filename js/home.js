/* Home page: the photographs behind the headline, and the fare finder over them */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { money, store, blank, quoteOf, legsOf, settleService, combo, timeOptions, houstonNow, place, CONTACT } = UI;
  const R = RATES;

  /* ---- photographs: change every 7 seconds until the visitor picks one or pauses ---- */
  const slides = $$('.slide'), picks = $$('.slide-nav [aria-pressed]'), pause = $('#slide-pause');
  let at = 0, timer = null, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (i) => {
    at = i;
    slides.forEach((s, n) => s.classList.toggle('on', n === i));
    picks.forEach((t, n) => t.setAttribute('aria-pressed', n === i));
  };
  const play = (on) => {
    playing = on; clearInterval(timer);
    if (on) timer = setInterval(() => { if (!document.hidden) show((at + 1) % slides.length); }, 7000);
    pause.innerHTML = icon(on ? 'pause' : 'play', 18);
    pause.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
  };
  picks.forEach((t, i) => t.addEventListener('click', () => { show(i); play(false); }));
  pause.addEventListener('click', () => play(!playing));
  play(playing);

  /* ---- fare finder ---- */
  const s = { ...blank(), ...(store.get('tl-booking') || {}), step: 0 };
  const form = $('#finder'), pick = $('#h-pickup'), drop = $('#h-dropoff'), date = $('#h-date'), time = $('#h-time'), hrs = $('#h-hrs'), go = $('#h-go'), out = $('#h-out');
  date.min = houstonNow().slice(0, 10); date.value = s.date; time.innerHTML = timeOptions(s.time);

  const refresh = () => {
    const hourly = s.service === 'hourly', rule = Fare.hourlyRule(s.date);
    form.classList.toggle('hourly', hourly);
    $$('input[name=service]').forEach((r) => { r.checked = r.value === s.service; });
    $('#c-drop').hidden = $('#h-swap').hidden = hourly; $('#c-hours').hidden = !hourly;
    if (hourly) {
      s.hours = Math.max(s.hours, rule.minHours);
      hrs.innerHTML = Array.from({ length: R.hourly.maxHours - rule.minHours + 1 }, (_, i) => i + rule.minHours).map((n) => `<option value="${n}"${n === s.hours ? ' selected' : ''}>${n} hours</option>`).join('');
    }
    const status = s.date ? Fare.dateStatus(s.date, s.time, houstonNow()) : 'ok';
    const q = (t) => quoteOf(s, [t]);
    const fares = () => Object.entries(Fare.NAMES).map(([t, n]) => `<span>${n}<b>${money(q(t).fare)}</b></span>`).join('');
    go.dataset.status = status;
    go.textContent = { lastminute: 'Call us', blocked: 'Call us', quote: 'Get a quote' }[status] || 'Book now';
    const warn = { lastminute: 'Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.', quote: 'Rides on this date are priced by quote.', blocked: 'Online booking is closed for this date. Please contact us.', past: 'This pickup time has passed. Choose a later one.' }[status];
    if (warn) out.innerHTML = `<span class="warn">${warn}</span>`;
    else if (q('suburban')) out.innerHTML = fares() + `<span class="note">${hourly ? `${s.hours} hours` : `${legsOf(s)[0].miles} miles`}, tax, tolls and parking included</span>`;
    else if (hourly) out.innerHTML = `<span class="note">$${R.hourly.weekday.rate} an hour Monday to Thursday, $${R.hourly.weekend.rate} Friday to Sunday, tax and tolls included.</span>`;
    else { const r = R[s.service]; out.innerHTML = `<span class="note">$${r.base} plus $${r.perMile.toFixed(2)} a mile in a Suburban, tax and tolls included. Add ${s.pickup ? 'a drop-off' : 'both places'} to see your fare.</span>`; }
  };

  combo(pick, { value: s.pickup, onPick: (id) => { s.pickup = id; settleService(s); refresh(); } });
  combo(drop, { value: s.dropoff, onPick: (id) => { s.dropoff = id; settleService(s); refresh(); } });
  $('#h-swap').addEventListener('click', () => {
    [s.pickup, s.dropoff] = [s.dropoff, s.pickup];
    [pick.value, drop.value] = [drop.value, pick.value];
    refresh();
  });
  $$('input[name=service]').forEach((r) => r.addEventListener('change', () => {
    s.service = r.value;
    const air = (id) => id && place(id).airport;
    if (r.value === 'p2p') {
      if (air(s.pickup)) { s.pickup = null; pick.value = ''; }
      if (air(s.dropoff)) { s.dropoff = null; drop.value = ''; }
    }
    if (r.value === 'airport' && !air(s.pickup) && !air(s.dropoff)) { s.pickup = 'iah'; pick.value = place('iah').name; }
    if (r.value === 'hourly' && air(s.pickup) && !s.dropoff) { s.pickup = null; pick.value = ''; }
    refresh();
  }));
  hrs.addEventListener('change', () => { s.hours = +hrs.value; refresh(); });
  date.addEventListener('change', () => { s.date = date.value; refresh(); });
  time.addEventListener('change', () => { s.time = time.value; refresh(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = go.dataset.status;
    if (st === 'lastminute' || st === 'blocked') { location.href = CONTACT.tel; return; }
    if (st === 'quote') { location.href = 'quote.html?type=Holiday+or+special+date'; return; }
    const ready = st === 'ok' && s.date && s.time && s.pickup && (s.service === 'hourly' || quoteOf(s));
    store.set('tl-booking', { ...s, step: ready ? 1 : 0, checkNow: !ready });
    location.href = 'book.html';
  });
  refresh();
})();
