/* Booking: Trip, Vehicle, then Details and payment on one page, then the confirmation */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { icon, money, esc, store, blank, quoteOf, settleService, combo, stepper, timeOptions, houstonNow, place, fmtDate, fmtTime, fieldError, CONTACT } = UI;
  const R = RATES, root = $('#book'), CARS = { suburban: 'Chevrolet Suburban', escalade: 'Cadillac Escalade', sedan: 'Executive Sedan' };
  const S = { ...blank(), ...(store.get('tl-booking') || {}) }, url = new URLSearchParams(location.search);
  if (['airport', 'p2p', 'hourly'].includes(url.get('service'))) {
    Object.assign(S, { service: url.get('service'), step: 0 });
    if (S.service !== 'airport' && S.pickup && place(S.pickup).airport && !S.dropoff) S.pickup = null;
  }
  if (CARS[url.get('vehicle')]) S.vehicles[0].type = url.get('vehicle');
  if (S.step > 2) S.step = 2;
  const save = () => store.set('tl-booking', S);

  /* ---- rules shared by the steps ---- */
  const hourly = () => S.service === 'hourly', isAir = (id) => !!id && place(id).airport, round = () => S.round && !hourly();
  const stamp = () => `${S.date}T${S.time}`, fitOf = (v) => Fare.fits(v.type, v.pax, v.bags);
  const status = () => (S.date ? Fare.dateStatus(S.date, S.time, houstonNow()) : 'ok');
  const rstatus = () => (round() && S.rdate ? Fare.dateStatus(S.rdate, S.rtime, houstonNow()) : 'ok');
  const stopReason = () => (['lastminute', 'quote', 'blocked'].includes(status()) ? status() : ['quote', 'blocked'].includes(rstatus()) ? rstatus() : '');
  const field = (id, label, ic, input) => `<div class="field"><label for="${id}">${label}</label><div class="box">${icon(ic + '-18')}${input}</div></div>`;
  const text = (id, label, ic, attrs = '') => field(id, label, ic, `<input id="${id}" data-key="${id}" value="${esc(S[id])}" ${attrs}>`);
  // the visible value sits under the browser's own date field, which stays in charge of the calendar and the keyboard
  const dateField = (id, label, min) => field(id, label, 'calendar', `<span class="val" id="${id}-v">${S[id] ? fmtDate(S[id]) : 'Select a date'}</span><input class="cover" id="${id}" type="date" min="${min}" value="${S[id]}">`);
  const timeField = (id, label) => field(id, label, 'clock', `<select id="${id}">${timeOptions(S[id]).replace('>Select<', '>Select a time<')}</select>`);
  const check = (id, on, label, sub = '') => `<label class="check"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span><b>${label}</b>${sub && `<small>${sub}</small>`}</span></label>`;

  const TITLES = ['Book your ride', 'Choose your vehicle', 'Details and payment'], NAMES = ['Trip', 'Vehicle', 'Details', 'Payment'], NEXT = ['Choose a vehicle', 'Continue to details'];
  const progress = () => {
    const now = [0, 1, 3][S.step];
    return `<p class="step-n">Step ${now + 1} of 4</p><h1 tabindex="-1">${TITLES[S.step]}</h1><ol class="progress">${NAMES.map((n, i) => {
      const dot = i < now ? icon('step-done-30') : `<i>${i + 1}</i>`, go = i < now && i < 2;
      return `${i ? `<li class="bar-l${i <= now ? ' on' : ''}" aria-hidden="true"></li>` : ''}<li class="${i <= now ? 'on' : ''}"${i === now ? ' aria-current="step"' : ''}>${go ? `<button type="button" data-go="${i}">${dot}${n}</button>` : `<span>${dot}${n}</span>`}</li>`;
    }).join('')}</ol>`;
  };

  /* ---- step 1: trip ---- */
  const KINDS = [['airport', 'plane', 'Airport', 'IAH or Hobby'], ['p2p', 'car', 'Point-to-point', 'Local or intercity'], ['hourly', 'clock', 'Hourly', 'Car stays with you']];
  const band = (msg, btn) => `<div class="band" id="band" tabindex="-1">${icon('alert-26')}<p>${msg}</p>${btn}</div>`;
  const call = `<a class="btn navy" href="${CONTACT.tel}">Call ${CONTACT.phone}</a>`;
  const bandFor = (st) => ({
    lastminute: () => band('Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.', call),
    quote: () => band('Holidays and special dates are priced by quote.', '<a class="btn navy" href="quote.html?type=Holiday+or+special+date">Request a Quote</a>'),
    blocked: () => band('Online booking is closed for this date. Please contact us.', call)
  }[st] || (() => ''))();
  const today = () => houstonNow().slice(0, 10);
  const tripView = () => `<section class="card"><h2>Where are you going?</h2>
      <div class="kinds" role="radiogroup" aria-label="Service">${KINDS.map(([v, i, h, p]) => `<label class="opt"><input type="radio" name="service" value="${v}"${S.service === v ? ' checked' : ''}><span>${icon(i + '-24')}<b>${h}</b><small>${p}</small></span></label>`).join('')}</div>
      <div class="two">${field('pickup', 'Pickup location', isAir(S.pickup) || S.service === 'airport' ? 'plane' : 'pin', '<input id="pickup" placeholder="Airport or address">')}${hourly()
        ? `<div class="field"><label for="hours">Hours</label><div class="box">${icon('clock-18')}<select id="hours"></select></div></div>` : field('dropoff', 'Drop-off location', 'pin', '<input id="dropoff" placeholder="Airport or address">')}</div>
      ${S.stops.length && !hourly() ? `<div class="stops">${S.stops.map((_, i) => field('stop' + i, `Stop ${i + 1}`, 'pin', `<input id="stop${i}" placeholder="Address"><button type="button" data-unstop="${i}" aria-label="Remove stop ${i + 1}">${icon('x-18')}</button>`)).join('')}</div>` : ''}
      <div class="two">${dateField('date', 'Date', today())}${timeField('time', 'Pickup time')}</div>
      ${hourly() ? '<p class="small" id="hours-note"></p>' : `<div class="opts">${check('round', S.round, 'Add a return trip', 'Both legs are paid in one checkout')}<button class="btn line add" type="button" id="add-stop"${S.stops.length >= 3 ? ' disabled' : ''}>${icon('plus-18')}Add a stop</button></div>
      ${S.round ? `<div class="two">${dateField('rdate', 'Return date', S.date || today())}${timeField('rtime', 'Return pickup time')}</div>` : ''}`}</section>
    <div id="band-slot" aria-live="polite"></div>`;
  function bindTrip() {
    const picked = (key) => (id) => {
      S[key] = id; const before = S.service;
      settleService(S);
      if (S.service !== before) $$('input[name=service]').forEach((r) => { r.checked = r.value === S.service; });
      if (id) fieldError($('#' + key), '');
      changed();
    };
    combo($('#pickup'), { value: S.pickup, onPick: picked('pickup') });
    if (!hourly()) { combo($('#dropoff'), { value: S.dropoff, onPick: picked('dropoff') }); S.stops.forEach((id, i) => combo($(`#stop${i}`), { value: id, onPick: (v) => { S.stops[i] = v; if (v) fieldError($(`#stop${i}`), ''); changed(); } })); }
  }
  function tripNotes() {
    $('#band-slot').innerHTML = bandFor(stopReason());
    if (!hourly()) return;
    const rule = Fare.hourlyRule(S.date);
    S.hours = Math.max(S.hours, rule.minHours);
    $('#hours').innerHTML = Array.from({ length: R.hourly.maxHours - rule.minHours + 1 }, (_, i) => i + rule.minHours).map((n) => `<option value="${n}"${n === S.hours ? ' selected' : ''}>${n} hours</option>`).join('');
    $('#hours-note').textContent = `Monday to Thursday is $${R.hourly.weekday.rate} per hour with a ${R.hourly.weekday.minHours}-hour minimum. Friday to Sunday is $${R.hourly.weekend.rate} per hour with a ${R.hourly.weekend.minHours}-hour minimum.`;
  }
  function checkTrip() {
    fieldError($('#pickup'), S.pickup ? '' : 'Choose a pickup from the list.');
    if (!hourly()) {
      fieldError($('#dropoff'), !S.dropoff ? 'Choose a drop-off from the list.' : S.dropoff === S.pickup ? 'Drop-off and pickup are the same place.' : '');
      S.stops.forEach((id, i) => fieldError($(`#stop${i}`), id ? '' : 'Choose an address from the list, or remove this stop.'));
    }
    fieldError($('#date'), S.date ? '' : 'Choose a pickup date.');
    fieldError($('#time'), !S.time ? 'Choose a pickup time.' : status() === 'past' ? 'This time has passed. Choose a later one.' : '');
    if (round()) {
      fieldError($('#rdate'), S.rdate ? '' : 'Choose a return date.');
      const early = S.rdate && S.rtime && S.date && S.time && `${S.rdate}T${S.rtime}` <= stamp();
      fieldError($('#rtime'), !S.rtime ? 'Choose a return time.' : early ? 'The return must be after the first pickup.' : '');
    }
  }

  /* ---- step 2: vehicle ---- */
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const DESC = {
    suburban: (v, f) => (f.ok ? `2024 or newer, up to ${f.maxBags} checked bags` : '2024 or newer, up to 6 passengers'),
    escalade: (v, f) => (f.ok ? `Up to ${f.maxBags} checked bags with ${plural(v.pax, 'passenger')}` : 'Up to 6 passengers'),
    sedan: () => 'Up to 2 passengers and 2 checked bags'
  };
  const over = (t, v) => (v.bags > Math.max(...Object.values(R.capacity[t])) || R.capacity[t][v.pax] !== undefined ? plural(v.bags, 'bag') : plural(v.pax, 'passenger'));
  const vehiclePair = (v, i) => {
    const many = S.vehicles.length > 1, last = i === S.vehicles.length - 1, n = many ? `, vehicle ${i + 1}` : '';
    return `<section class="card"><h2>Passengers and bags${n}</h2>
      <div class="nums${i ? ' three' : ''}">${stepper({ id: `pax${i}`, label: 'Passengers', value: v.pax, min: 1 })}${stepper({ id: `bags${i}`, label: 'Checked bags', value: v.bags })}${stepper({ id: `carry${i}`, label: 'Carry-ons', value: v.carry })}${i ? '' : stepper({ id: 'seats', label: `Child seats<span>, $${R.childSeat.price} each</span>`, value: S.seats.length, max: R.childSeat.max })}</div>
      ${!i && S.seats.length ? `<div class="two ages">${S.seats.map((a, k) => field('age' + k, S.seats.length > 1 ? `Age of child ${k + 1}` : 'Age of child', 'baby', `<select id="age${k}" data-age="${k}"><option value="">Select an age</option>${['Under 1 year', '1 year', ...Array.from({ length: 11 }, (_, x) => `${x + 2} years`)].map((x) => `<option${x === a ? ' selected' : ''}>${x}</option>`).join('')}</select>`)).join('')}<p class="small">Up to ${R.childSeat.max} seats, subject to availability.</p></div>` : ''}</section>
    <section class="card cars"><h2>Vehicle${many ? ` ${i + 1}` : ''}</h2><div class="car-list" role="radiogroup" aria-label="Vehicle${many ? ` ${i + 1}` : ''}">${Object.entries(CARS).map(([t, name]) => {
      const f = Fare.fits(t, v.pax, v.bags), q = quoteOf(S, [t]), on = v.type === t;
      return `<label class="opt pick-car${f.ok ? '' : ' no'}"><input type="radio" name="type${i}" value="${t}" data-type="${i}"${on ? ' checked' : ''}${f.ok || on ? '' : ' disabled'}><span><img src="img/${t}-photo-640.webp" width="248" height="140" alt=""><span class="pc"><span class="pc-t"><b>${name}</b><small>${DESC[t](v, f)}</small></span>${f.ok
        ? `<span class="pc-p"><b>${q ? money(q.fare) : ''}</b><i></i></span>` : `<span class="pc-no"><b>Please Contact Us.</b><small>Over capacity for ${over(t, v)}</small></span>`}</span></span></label>`;
    }).join('')}</div>${fitOf(v).ok ? '' : `<p class="error">This vehicle is over capacity. Choose a larger one, add another vehicle, or call <a href="${CONTACT.tel}">${CONTACT.phone}</a>.</p>`}
      ${last || many ? `<div class="opts start">${last && S.vehicles.length < 4 ? `<button class="btn line add" type="button" id="add-veh">${icon('plus-18')}Add another vehicle</button>` : ''}${many ? `<button class="btn line add" type="button" data-unveh="${i}">Remove vehicle ${i + 1}</button>` : ''}</div>` : ''}</section>`;
  };
  const vehicleView = () => S.vehicles.map(vehiclePair).join('') + '<div class="m-lines" id="m-lines"></div>';
  const checkVehicle = () => {
    $$('[data-age]').forEach((f) => fieldError(f, f.value ? '' : "Choose the child's age."));
    return S.vehicles.every((v) => fitOf(v).ok);
  };

  /* ---- step 3: details and payment ---- */
  const airLeg = () => !hourly() && S.service === 'airport';
  const payView = () => `<section class="card"><h2>Passenger details</h2>
      <div class="two">${text('name', 'Full name', 'user', 'autocomplete="name" placeholder="Your full name"')}${text('email', 'Email', 'mail', 'type="email" autocomplete="email" placeholder="you@example.com"')}</div>
      <div class="two">${text('phone', 'Phone', 'phone', 'type="tel" autocomplete="tel" placeholder="Your phone number"')}${airLeg() ? text('flight', isAir(S.pickup) ? 'Flight number, required for airport pickups' : 'Flight number, optional', 'plane', 'placeholder="UA 1234"') : ''}${round() && airLeg() && isAir(S.dropoff) ? text('rflight', 'Return flight number, required for airport pickups', 'plane', 'placeholder="UA 1234"') : ''}</div>
      ${check('other', S.other, 'I am booking for someone else')}
      ${S.other ? `<div class="two">${text('pname', "Passenger's full name", 'user')}${text('pphone', "Passenger's phone", 'phone', 'type="tel"')}</div>` : ''}
      <div class="field"><label for="notes" class="count">Special requests, optional<span id="left">${S.notes.length} / 300</span></label><div class="box area"><textarea id="notes" data-key="notes" maxlength="300" placeholder="Anything your chauffeur should know">${esc(S.notes)}</textarea></div></div></section>
    <section class="card"><h2 id="tip-h">Add a tip</h2><div class="tips" role="radiogroup" aria-labelledby="tip-h">${[[0, 'No Tip'], ...R.tips.map((p) => [p, p + '%']), ['custom', 'Custom $']].map(([v, l]) => `<label class="opt"><input type="radio" name="tip" value="${v}"${String(S.tip) === String(v) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>
      ${S.tip === 'custom' ? `<div class="two">${field('tipCustom', 'Tip amount in dollars', 'card', `<input id="tipCustom" type="number" inputmode="decimal" min="0" step="1" value="${esc(S.tipCustom)}">`)}</div>` : ''}<p class="small">Tips are optional.</p></section>
    <section class="card" id="card-box"><h2>Card payment</h2>
      ${field('card', 'Card number', 'card', '<input id="card" data-card readonly placeholder="1234 1234 1234 1234">')}
      <div class="three-f">${field('exp', 'Expiry', 'calendar', '<input id="exp" data-card readonly placeholder="MM / YY">')}${field('cvv', 'CVV', 'lock', '<input id="cvv" data-card readonly placeholder="CVV">')}${field('zip', 'ZIP code', 'pin', '<input id="zip" data-card readonly placeholder="ZIP">')}</div>
      <p class="sq">${icon('lock-muted-18')}<span id="sq">Processed by Square. We never see or store your card number.</span></p><hr>
      <label class="check"><input type="checkbox" id="agree"${S.agree ? ' checked' : ''}><span>I agree to the <a href="terms.html" target="_blank">Terms &amp; Conditions</a>, <a href="privacy.html" target="_blank">Privacy Policy</a> and <a href="cancellation.html" target="_blank">Cancellation Policy</a></span></label>
      <div id="pay-msg" role="alert" hidden></div>
      <button class="btn orange pay" type="submit" id="next">Pay</button></section>`;
  const TEST = { card: '4111 1111 1111 1111', exp: '12 / 29', cvv: '111', zip: '77002' }; // a published test number, never a real card
  const fillCard = () => { if (!$('#card') || $('#card').value) return; Object.entries(TEST).forEach(([k, v]) => { const f = $('#' + k); f.value = v; fieldError(f, ''); }); $('#sq').textContent = "This preview fills in a test card, so nobody enters a real one. Square's card form goes here on the live site."; };
  function applyPromo() {
    if (S.promoOk) { S.promoOk = false; S.promo = ''; changed(); return; }
    const box = $('#promo'), saved = store.get('tl-promo'), code = box.value.trim().toUpperCase(), before = (store.get('tl-rides') || []).includes(S.email.trim().toLowerCase());
    const msg = !code ? 'Enter your code.' : before ? 'This code is only valid for a first booking.' : !saved || saved.code !== code ? "We don't recognize this code. Check it and try again." : saved.used ? 'This code has already been used.' : '';
    if (msg) { $('#promo-msg').textContent = msg; $('#promo-msg').hidden = false; box.setAttribute('aria-invalid', 'true'); box.focus(); return; }
    S.promo = code; S.promoOk = true; changed(); $('#promo-btn').focus();
  }
  function checkPay() {
    const phoneOk = (v) => v.replace(/\D/g, '').length >= 10, flightOk = (v) => /^[a-z0-9]{2}\s?\d{1,4}$/i.test(v.trim());
    fieldError($('#name'), S.name.trim() ? '' : 'Enter your full name.');
    fieldError($('#email'), /^\S+@\S+\.\S+$/.test(S.email) ? '' : 'Enter an email like name@example.com.');
    fieldError($('#phone'), phoneOk(S.phone) ? '' : 'Enter a phone number with area code.');
    if (S.other) { fieldError($('#pname'), S.pname.trim() ? '' : "Enter the passenger's name."); fieldError($('#pphone'), phoneOk(S.pphone) ? '' : "Enter the passenger's phone number with area code."); }
    if (airLeg()) fieldError($('#flight'), (isAir(S.pickup) || S.flight.trim()) && !flightOk(S.flight) ? 'Enter your flight number, like UA 1234.' : '');
    if ($('#rflight')) fieldError($('#rflight'), flightOk(S.rflight) ? '' : 'Enter your return flight number, like UA 1234.');
    if (S.tip === 'custom') fieldError($('#tipCustom'), Number(S.tipCustom) > 0 ? '' : 'Enter an amount, or choose No Tip.');
    fieldError($('#card'), $('#card').value ? '' : 'Select this field to fill in the test card.');
    fieldError($('#agree'), S.agree ? '' : 'Tick this box to pay.');
    return true;
  }
  let paying = false;
  function pay() {
    paying = true; changed(); $('#pay-msg').hidden = true;
    setTimeout(() => {
      paying = false;
      if (url.get('card') === 'declined') { // book.html?card=declined shows this state
        $('#pay-msg').hidden = false; $('#pay-msg').innerHTML = band('Your card was declined. No payment was taken. Check the details or use another card.', '');
        changed(); $('#pay-msg').scrollIntoView({ block: 'center' }); return;
      }
      const n = (store.get('tl-count') || 41) + 1;
      store.set('tl-count', n); store.set('tl-rides', [...(store.get('tl-rides') || []), S.email.trim().toLowerCase()]);
      if (S.promoOk) store.set('tl-promo', { ...store.get('tl-promo'), used: true });
      confirmation(Fare.reservation(S.date, n));
    }, 1100);
  }

  /* ---- trip summary ---- */
  const at = (d, t) => `${fmtDate(d)}${t ? ' at ' + fmtTime(t) : ''}`;
  const fact = (ic, label, val) => `<li>${icon(ic + '-20')}<span><small>${label}</small><b>${val}</b></span></li>`;
  const facts = () => `<ul class="facts">${[
    fact(!S.pickup || isAir(S.pickup) ? 'plane' : 'pin', 'Pickup', S.pickup ? esc(place(S.pickup).name) : 'Not chosen yet'),
    ...(hourly() ? [] : S.stops.filter(Boolean).map((x, i) => fact('pin', `Stop ${i + 1}`, esc(place(x).name)))),
    hourly() ? '' : fact(isAir(S.dropoff) ? 'plane' : 'pin', 'Drop-off', S.dropoff ? esc(place(S.dropoff).name) : 'Not chosen yet'),
    fact('calendar', 'Pickup time', S.date ? at(S.date, S.time) + (hourly() ? `, ${S.hours} hours` : '') : 'Not chosen yet'),
    round() && S.rdate ? fact('calendar', 'Return pickup time', at(S.rdate, S.rtime)) : ''].join('')}</ul>`;
  const line = (label, c, cls = '') => `<div class="${cls}"><span>${label}</span><b>${money(c)}</b></div>`;
  const lines = (q, tip) => {
    const many = S.vehicles.length > 1 || round(); let last = '', html = '';
    q.lines.forEach((l) => {
      const id = `${l.leg}-${l.vehicleNo}`;
      if (many && l.leg !== undefined && id !== last) { last = id; html += `<p>${[round() ? (l.leg ? 'Return' : 'Outbound') : '', S.vehicles.length > 1 ? Fare.NAMES[l.vehicle] : ''].filter(Boolean).join(', ')}</p>`; }
      html += line(l.label, l.cents, l.key);
    });
    return `<div class="lines">${html}${tip && !q.tip ? line('Tip', 0) : ''}</div>`;
  };
  function summary() {
    const q = S.step ? quoteOf(S) : null, end = S.step === 2;
    const promo = end ? `<div class="promo"><div class="box">${UI.icon('tag-16')}<input id="promo" aria-label="First-ride code" placeholder="Promo code" autocomplete="off" value="${esc(S.promo)}"${S.promoOk ? ' readonly' : ''}></div><button type="button" id="promo-btn"${S.promoOk ? ' aria-label="Applied. Remove this code"' : ''}>${S.promoOk ? 'Applied' : 'Apply'}</button></div><p class="error" id="promo-msg" hidden></p>` : '';
    $('#sum').innerHTML = `<h2>Your trip</h2>${facts()}<hr>${promo}${q ? `${lines(q, end)}<hr><p class="total"><span>Total</span><strong>${money(q.total)}</strong></p>` : ''}<p class="small">${!q ? 'Your fare appears after you choose a vehicle. Tolls, parking and tax are always included.' : end ? 'Fare and tip are charged together in one payment. Tolls, parking and tax included.' : 'Tolls, parking and tax included'}</p>`;
    if ($('#m-lines')) $('#m-lines').innerHTML = q ? lines(q) : '';
    return q || quoteOf(S);
  }

  /* ---- rendering ---- */
  const VIEWS = [tripView, vehicleView, payView], CHECKS = [checkTrip, checkVehicle, checkPay];
  function changed() {
    save();
    if (S.step === 0) tripNotes();
    const q = summary(), next = $('#next'), stick = $('#sticky-next');
    const label = S.step === 2 ? (paying ? 'Paying…' : `Pay ${money(q.total)}`) : NEXT[S.step];
    next.textContent = label; stick.textContent = S.step === 2 ? (paying ? 'Paying…' : 'Pay') : 'Continue';
    [next, stick].forEach((b) => { b.disabled = paying; });
    next.classList.toggle('wait', S.step === 2 && !S.agree);
    $('#sticky-total').textContent = q ? money(q.total) : '$0.00';
    $('#sticky').classList.toggle('none', !q);
    if ($('#left')) $('#left').textContent = `${S.notes.length} / 300`;
  }
  function render(focus = true, keep) {
    root.innerHTML = `${progress()}<div class="book-grid"><form id="form" novalidate>${VIEWS[S.step]()}${S.step === 2 ? '' : `<div class="nav-row">${S.step ? '<button class="btn line" type="button" data-go="0">Back</button>' : ''}<button class="btn orange" type="submit" id="next"></button></div>`}</form><aside class="sum" id="sum" aria-label="Your trip"></aside></div>`;
    if (S.step === 0) bindTrip();
    changed(); document.title = `${TITLES[S.step]} | Trustlane Limo, Houston`;
    if (keep) { const el = $(keep); if (el) el.focus({ preventScroll: true }); }
    if (focus) { scrollTo({ top: 0, behavior: 'instant' }); $('h1', root).focus({ preventScroll: true }); }
  }
  const go = (i) => { S.step = i; render(); };

  /* ---- events ---- */
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    if (paying) return;
    const ok = CHECKS[S.step](), bad = $('[aria-invalid=true]', $('#form'));
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center' }); return; }
    if (S.step === 0 && stopReason()) { $('#band').focus(); return; }
    if (ok === false) return;
    if (S.step === 2) pay(); else go(S.step + 1);
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) go(+b.dataset.go);
    if (b.id === 'add-stop') { S.stops.push(null); render(false, `#stop${S.stops.length - 1}`); }
    if (b.dataset.unstop) { S.stops.splice(+b.dataset.unstop, 1); render(false, '#add-stop'); }
    if (b.id === 'add-veh') { S.vehicles.push({ type: 'suburban', pax: 1, bags: 0, carry: 0 }); render(false, `#pax${S.vehicles.length - 1}`); $(`#pax${S.vehicles.length - 1}`).scrollIntoView({ block: 'center' }); }
    if (b.dataset.unveh) { S.vehicles.splice(+b.dataset.unveh, 1); render(false, '#add-veh'); }
    if (b.id === 'promo-btn') applyPromo();
  });
  root.addEventListener('focusin', (e) => { if (e.target.matches('[data-card]')) fillCard(); });
  root.addEventListener('pointerdown', (e) => { const d = e.target.closest('input[type=date]'); if (d && d.showPicker) setTimeout(() => { try { d.showPicker(); } catch { /* the field still works */ } }); });
  root.addEventListener('keydown', (e) => { if (e.target.id === 'promo' && e.key === 'Enter') { e.preventDefault(); applyPromo(); } });
  root.addEventListener('input', (e) => {
    const t = e.target, typing = document.activeElement;
    if (t.dataset.key) { S[t.dataset.key] = t.value; if (t.hasAttribute('aria-invalid')) fieldError(t, ''); save(); if (t.id === 'notes') $('#left').textContent = `${S.notes.length} / 300`; }
    if (t.id === 'tipCustom') { S.tipCustom = t.value; changed(); typing.focus(); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target, clamp = () => Math.min(+t.max, Math.max(+t.min, Math.round(+t.value) || 0));
    if (t.name === 'service') {
      S.service = t.value;
      if (t.value === 'p2p') { if (isAir(S.pickup)) S.pickup = null; if (isAir(S.dropoff)) S.dropoff = null; }
      if (t.value === 'airport' && !isAir(S.pickup) && !isAir(S.dropoff)) { if (!S.pickup) S.pickup = 'iah'; else S.dropoff = null; }
      render(false, `input[name=service][value=${t.value}]`);
    }
    if (['date', 'time', 'rdate', 'rtime'].includes(t.id)) {
      S[t.id] = t.value; if (t.value) fieldError(t, '');
      if ($(`#${t.id}-v`)) $(`#${t.id}-v`).textContent = t.value ? fmtDate(t.value) : 'Select a date';
      if (t.id === 'date' && $('#rdate')) $('#rdate').min = t.value;
      changed();
    }
    if (t.id === 'hours') { S.hours = +t.value; changed(); }
    if (t.id === 'round') { S.round = t.checked; render(false, '#round'); }
    const num = t.id.match(/^(pax|bags|carry)(\d)$/);
    if (num) { S.vehicles[+num[2]][num[1]] = clamp(); render(false, '#' + t.id); }
    if (t.dataset.type) { S.vehicles[+t.dataset.type].type = t.value; render(false, `input[name=${t.name}][value=${t.value}]`); }
    if (t.id === 'seats') { const n = clamp(); S.seats = Array.from({ length: n }, (_, i) => S.seats[i] || ''); render(false, '#seats'); }
    if (t.dataset.age) { S.seats[+t.dataset.age] = t.value; if (t.value) fieldError(t, ''); save(); }
    if (t.id === 'other' || t.name === 'tip') { // the card stays filled in while the page redraws
      if (t.id === 'other') S.other = t.checked; else S.tip = t.value === 'custom' ? 'custom' : +t.value;
      const had = $('#card').value;
      render(false, t.id === 'other' ? '#other' : S.tip === 'custom' ? '#tipCustom' : `input[name=tip][value="${t.value}"]`);
      if (had) fillCard();
    }
    if (t.id === 'agree') { S.agree = t.checked; fieldError(t, ''); changed(); }
  });

  /* ---- confirmation ---- */
  function confirmation(no) {
    const q = quoteOf(S), air = airLeg() && isAir(S.pickup), v = S.vehicles, sum = (k) => v.reduce((n, x) => n + x[k], 0);
    const soon = Fare.hoursBetween(houstonNow(), stamp()) < 24, pair = (l, x) => `<div><small>${l}</small><b>${x}</b></div>`;
    store.set('tl-mine', [...(store.get('tl-mine') || []), { no, date: S.date, time: S.time, what: hourly() ? `Hourly, ${S.hours} hours` : `${place(S.pickup).name} to ${place(S.dropoff).name}`, car: v.length > 1 ? `${v.length} vehicles` : CARS[v[0].type], paid: q.total, tip: q.tip }]);
    root.innerHTML = `<h1 tabindex="-1">Your ride is confirmed</h1><div class="book-grid"><div class="done"><section class="card"><h2>Reservation ${no}</h2>
        <p class="soft">A confirmation is on its way to ${esc(S.email)}.${soon ? '' : ' We will send a reminder 24 hours before pickup.'}</p><hr>
        <div class="two pairs">${pair('Passenger', esc(S.other ? S.pname : S.name))}${pair('Vehicle', v.map((x) => CARS[x.type]).join(', '))}</div>
        <div class="two pairs">${pair('Passengers and bags', `${plural(sum('pax'), 'passenger')}, ${sum('bags')} checked, ${sum('carry')} carry-on`)}${S.flight && airLeg() ? pair('Flight', esc(S.flight.toUpperCase())) : pair('Phone', esc(S.other ? S.pphone : S.phone))}</div><hr>
        <div class="meet">${icon(air ? 'plane-24' : 'car-24')}<div><h3>Meeting your chauffeur</h3><p>${air ? 'Your chauffeur meets you at baggage claim and will contact you directly. We monitor your flight and adjust your pickup time accordingly, at no additional charge.' : 'Your chauffeur will contact the passenger directly before pickup and meet you at the pickup address.'}</p></div></div></section>
        <p class="done-act"><a class="btn orange" href="login.html#register">Create an account</a><a class="btn line" href="cancellation.html">Read the cancellation policy</a></p></div>
      <aside class="sum" aria-label="Your trip"><h2>Your trip</h2>${facts()}<hr><div class="lines">${line('Fare', q.due)}${line(q.tip && S.tip !== 'custom' ? `Tip, ${S.tip}%` : 'Tip', q.tip)}</div><hr><p class="total"><span>Paid</span><strong>${money(q.total)}</strong></p><p class="small">To request a change, email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> or text <a href="${CONTACT.smsHref}">${CONTACT.sms}</a>.</p></aside></div>`;
    $('#sticky').remove(); store.del('tl-booking');
    scrollTo({ top: 0, behavior: 'instant' }); $('h1', root).focus({ preventScroll: true });
    document.title = `${no} | Trustlane Limo`;
  }

  /* ---- start ---- */
  if (S.step > 0 && !(quoteOf(S) && S.date && S.time && status() === 'ok')) S.step = 0;
  const now = S.checkNow; delete S.checkNow;
  render(false);
  if (now) { checkTrip(); const bad = $('[aria-invalid=true]', root); if (bad) bad.focus(); }
})();
