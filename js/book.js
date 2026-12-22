/* Booking flow: Trip, Vehicle, Details, Tip and pay, Confirmation */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { money, esc, store, blank, quoteOf, legsOf, settleService, combo, stepper, timeOptions, houstonNow, place, fmtDate, fmtTime, addHours, fieldError, CONTACT } = UI;
  const R = RATES;
  const STEPS = ['Trip', 'Vehicle', 'Details', 'Tip and pay'];
  const CARS = {
    suburban: ['Chevrolet Suburban', 'fleet-suburban-1000.webp'],
    escalade: ['Cadillac Escalade', 'fleet-escalade-1000.webp'],
    sedan: ['Sedan', 'fleet-sedan-1000.webp']
  };

  const S = { ...blank(), ...(store.get('tl-booking') || {}) };
  const want = new URLSearchParams(location.search).get('service');
  if (['airport', 'p2p', 'hourly'].includes(want)) {
    Object.assign(S, { service: want, step: 0 });
    if (want !== 'airport' && S.pickup && place(S.pickup).airport && !S.dropoff) S.pickup = null;
  }
  const save = () => store.set('tl-booking', S);
  const panel = $('#panel');
  const map = RideMap.make($('#ride-map'), { dots: ['iah', 'hou', 'katy', 'woodlands', 'sugar-land', 'pearland'], zoom: true });
  let shown = null;
  let switched = false;

  /* ---- rules shared by the steps ---- */
  const hourly = () => S.service === 'hourly';
  const isAir = (id) => !!id && place(id).airport;
  const pickupStamp = () => `${S.date}T${S.time}`;
  const fitOf = (v) => Fare.fits(v.type, v.pax, v.bags);
  const anyFits = (v) => Object.keys(CARS).some((t) => Fare.fits(t, v.pax, v.bags).ok);
  const status = () => (S.date ? Fare.dateStatus(S.date, S.time, houstonNow()) : 'ok');
  const blocked = () => ['lastminute', 'quote', 'blocked'].includes(status()) ||
    (S.round && S.rdate && ['quote', 'blocked'].includes(Fare.dateStatus(S.rdate, S.rtime, houstonNow())));
  const callBtn = `<a class="btn btn-primary" href="${CONTACT.tel}">${icon('phone')}Call ${CONTACT.phone}</a>`;
  const notice = (cls, ic, title, text, extra = '') => `<div class="notice ${cls}" ${cls ? 'role="alert"' : 'role="status"'}>${icon(ic, 22)}<div><strong>${title}</strong>${text ? `<p>${text}</p>` : ''}${extra}</div></div>`;

  function dateNotice(st) {
    if (st === 'lastminute') return notice('stop', 'circle-alert', 'Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.', `Online booking closes ${R.cutoffHours} hours before pickup.`, callBtn);
    if (st === 'quote') return notice('stop', 'circle-alert', 'This date is priced by quote', "Holidays and special dates can't be booked online. Send your trip details and we'll reply with a price.", '<a class="btn btn-primary" href="quote.html">Request a Quote</a>');
    if (st === 'blocked') return notice('stop', 'circle-alert', 'Online booking is closed for this date', 'Choose another date, or call us about this one.', callBtn);
    return '';
  }

  /* ---- step 1: trip ---- */
  const tripView = () => `
    <h1 tabindex="-1">Where and when?</h1>
    <div class="group">
      <div class="seg" role="radiogroup" aria-label="Service">
        ${[['airport', 'Airport'], ['p2p', 'Point-to-point'], ['hourly', 'Hourly']].map(([v, l]) => `<label><input type="radio" name="service" value="${v}"${S.service === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}
      </div>
      <div id="switch-note"></div>
      <div class="route-fields${hourly() ? ' single' : ''}" id="route">
        <div class="field"><label for="pickup">Pickup</label><input id="pickup" placeholder="Airport or address"></div>
        ${hourly() ? '' : `<div id="stops" class="stops"></div>
        <div class="field end"><label for="dropoff">Drop-off</label><input id="dropoff" placeholder="Airport or address"></div>`}
      </div>
      ${hourly() ? '' : `<div><button class="text-btn" type="button" id="add-stop">${icon('plus', 18)}Add a stop</button></div>`}
      <div class="two">
        <div class="field"><label for="date">Pickup date</label><input id="date" type="date" min="${houstonNow().slice(0, 10)}" value="${S.date}"></div>
        <div class="field"><label for="time">Pickup time</label><select id="time">${timeOptions(S.time)}</select></div>
      </div>
      ${hourly() ? `<div>${stepper({ id: 'hours', label: 'Hours', value: S.hours, min: Fare.hourlyRule(S.date).minHours, max: R.hourly.maxHours })}</div><p class="small" id="hours-note"></p>` : ''}
      <div id="date-note"></div>
    </div>
    ${hourly() ? '' : `<div class="group">
      <label class="check"><input type="checkbox" id="round"${S.round ? ' checked' : ''}><span>Add a return ride<small>Both rides are paid together.</small></span></label>
      <div class="two" id="return-fields"${S.round ? '' : ' hidden'}>
        <div class="field"><label for="rdate">Return date</label><input id="rdate" type="date" min="${S.date || houstonNow().slice(0, 10)}" value="${S.rdate}"></div>
        <div class="field"><label for="rtime">Return pickup time</label><select id="rtime">${timeOptions(S.rtime)}</select></div>
      </div>
      <div id="rdate-note"></div>
    </div>`}`;

  function stopsView() {
    const box = $('#stops');
    if (!box) return;
    box.innerHTML = S.stops.map((id, i) => `<div class="field"><label for="stop${i}">Stop ${i + 1}</label><div class="stop-row"><div class="rel"><input id="stop${i}" placeholder="Address"></div><button class="icon-btn" type="button" data-unstop="${i}" aria-label="Remove stop ${i + 1}">${icon('x', 18)}</button></div></div>`).join('');
    S.stops.forEach((id, i) => combo($(`#stop${i}`), { value: id, onPick: (v) => { S.stops[i] = v; changed(); } }));
    $('#add-stop').hidden = S.stops.length >= 3;
  }
  function bindTrip() {
    const picked = (key) => (id) => {
      S[key] = id;
      if (settleService(S)) { switched = true; $$('input[name=service]').forEach((r) => { r.checked = r.value === S.service; }); }
      else if (!id) switched = false;
      tripNotes(); changed();
    };
    combo($('#pickup'), { value: S.pickup, onPick: picked('pickup') });
    if (!hourly()) { combo($('#dropoff'), { value: S.dropoff, onPick: picked('dropoff') }); stopsView(); }
    tripNotes();
  }
  function tripNotes() {
    const air = S.service === 'airport';
    $('#switch-note').innerHTML = switched
      ? notice('', air ? 'plane' : 'map-pin', air ? 'This is an airport ride' : 'This is a point-to-point ride',
        air ? 'The airport fare applies, with flight monitoring and no waiting charge.' : 'Neither address is an airport, so the point-to-point fare applies.') : '';
    $('#date-note').innerHTML = dateNotice(status());
    if ($('#rdate-note')) $('#rdate-note').innerHTML = S.round && S.rdate ? dateNotice(['quote', 'blocked'].includes(Fare.dateStatus(S.rdate, S.rtime, houstonNow())) ? Fare.dateStatus(S.rdate, S.rtime, houstonNow()) : '') : '';
    if (hourly()) {
      const rule = Fare.hourlyRule(S.date), f = $('#hours');
      S.hours = Math.max(S.hours, rule.minHours); f.min = rule.minHours; f.value = S.hours;
      $('#hours-note').textContent = S.date
        ? `${fmtDate(S.date, { weekday: 'long' })} is $${rule.rate} an hour in a Suburban, ${rule.minHours} hours minimum.`
        : `$${R.hourly.weekday.rate} an hour Monday to Thursday (${R.hourly.weekday.minHours} hours minimum), $${R.hourly.weekend.rate} Friday to Sunday (${R.hourly.weekend.minHours} hours minimum).`;
    }
  }
  function checkTrip() {
    fieldError($('#pickup'), S.pickup ? '' : 'Choose a pickup from the list.');
    if (!hourly()) {
      fieldError($('#dropoff'), !S.dropoff ? 'Choose a drop-off from the list.' : S.dropoff === S.pickup ? 'Drop-off and pickup are the same place.' : '');
      S.stops.forEach((id, i) => fieldError($(`#stop${i}`), id ? '' : 'Choose an address from the list, or remove this stop.'));
    }
    fieldError($('#date'), S.date ? '' : 'Choose a pickup date.');
    fieldError($('#time'), !S.time ? 'Choose a pickup time.' : status() === 'past' ? 'This time has passed. Choose a later one.' : '');
    if (S.round && !hourly()) {
      fieldError($('#rdate'), S.rdate ? '' : 'Choose a return date.');
      const early = S.rdate && S.rtime && S.date && S.time && `${S.rdate}T${S.rtime}` <= pickupStamp();
      fieldError($('#rtime'), !S.rtime ? 'Choose a return time.' : early ? 'The return must be after the first pickup.' : '');
    }
    return !blocked();
  }

  /* ---- step 2: vehicle ---- */
  const vehicleView = () => `
    <h1 tabindex="-1">Choose your vehicle</h1>
    <div id="vehicles">${S.vehicles.map(vehicleBlock).join('')}</div>
    <div><button class="text-btn" type="button" id="add-veh"${S.vehicles.length >= 4 ? ' hidden' : ''}>${icon('plus', 18)}Add another vehicle</button></div>
    <div class="group">
      <div>${stepper({ id: 'seats', label: 'Child seats', hint: `$${R.childSeat.price} each, ${R.childSeat.max} at most, subject to availability`, value: S.seats.length, max: R.childSeat.max })}</div>
      ${S.seats.length ? `<div class="two">${S.seats.map((a, i) => `<div class="field"><label for="age${i}">Child ${i + 1} age</label><select id="age${i}" data-age="${i}"><option value="">Select</option>${['Under 1', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => `<option${String(x) === a ? ' selected' : ''}>${x}</option>`).join('')}</select></div>`).join('')}</div>` : ''}
    </div>`;
  function vehicleBlock(v, i) {
    const many = S.vehicles.length > 1, fit = fitOf(v);
    const cards = Object.entries(CARS).map(([t, [name, img]]) => {
      const f = Fare.fits(t, v.pax, v.bags), q = quoteOf(S, [t]), on = v.type === t;
      return `<label class="vc${f.ok ? '' : ' no'}"><input type="radio" name="type${i}" value="${t}" data-type="${i}"${on ? ' checked' : ''}${f.ok || on ? '' : ' disabled'}>
        <img src="img/${img}" width="1000" height="${t === 'sedan' ? 570 : 625}" alt=""><span><b>${name}</b><span class="vf">${f.ok ? `Up to ${f.maxBags} checked bags for ${v.pax === 1 ? '1 passenger' : v.pax + ' passengers'}` : f.reason}</span></span><span class="vp">${q ? money(q.fare) : ''}</span></label>`;
    }).join('');
    const over = fit.ok ? '' : notice('stop', 'circle-alert', 'Please Contact Us.',
      anyFits(v) ? `${fit.reason} in this vehicle. Choose a larger one, add another vehicle, or call us.` : 'This group is too large for one vehicle. Add another vehicle, or call us.', callBtn);
    return `<section class="veh" aria-label="Vehicle ${i + 1}">
      ${many ? `<div class="veh-head"><h2>Vehicle ${i + 1}</h2><button class="text-btn" type="button" data-unveh="${i}">Remove</button></div>` : ''}
      <div class="three">
        ${stepper({ id: `pax${i}`, label: 'Passengers', value: v.pax, min: 1 })}
        ${stepper({ id: `bags${i}`, label: 'Checked bags', value: v.bags })}
        ${stepper({ id: `carry${i}`, label: 'Carry-ons', value: v.carry })}
      </div>
      <div class="veh-cards" role="radiogroup" aria-label="Vehicle ${i + 1} type">${cards}</div>${over}</section>`;
  }
  const checkVehicle = () => {
    $$('[data-age]').forEach((f) => fieldError(f, f.value ? '' : "Choose the child's age."));
    return S.vehicles.every((v) => fitOf(v).ok);
  };

  /* ---- step 3: details ---- */
  const field = (id, label, o = {}) => `<div class="field"><label for="${id}">${label}${o.hint ? `<small>${o.hint}</small>` : ''}</label><input id="${id}" data-key="${id}" type="${o.type || 'text'}" autocomplete="${o.auto || 'off'}" value="${esc(S[id])}"${o.ph ? ` placeholder="${o.ph}"` : ''}></div>`;
  const airLeg = () => !hourly() && S.service === 'airport';
  const detailsView = () => `
    <h1 tabindex="-1">Your details</h1>
    <div class="group">
      ${field('name', 'Full name', { auto: 'name' })}
      <div class="two">${field('email', 'Email', { type: 'email', auto: 'email' })}${field('phone', 'Mobile phone', { type: 'tel', auto: 'tel' })}</div>
      <label class="check"><input type="checkbox" id="other"${S.other ? ' checked' : ''}><span>I'm booking for someone else<small>You get the confirmation. The chauffeur contacts the passenger.</small></span></label>
      <div class="two" id="other-fields"${S.other ? '' : ' hidden'}>${field('pname', "Passenger's name")}${field('pphone', "Passenger's phone", { type: 'tel' })}</div>
    </div>
    ${airLeg() ? `<div class="group">
      ${isAir(S.pickup) ? field('flight', 'Flight number', { hint: 'We use it to adjust your pickup if your flight changes.', ph: 'UA 1234' }) : field('flight', 'Flight number (optional)', { ph: 'UA 1234' })}
      ${S.round && isAir(S.dropoff) ? field('rflight', 'Return flight number', { hint: `For your ${fmtDate(S.rdate)} pickup at ${place(S.dropoff).name}.`, ph: 'UA 1234' }) : ''}
    </div>` : ''}
    <div class="group">
      <div class="field"><label for="notes">Special requests (optional)</label><textarea id="notes" data-key="notes" maxlength="300">${esc(S.notes)}</textarea><small class="small" id="left"></small></div>
    </div>`;
  function checkDetails() {
    const phoneOk = (v) => v.replace(/\D/g, '').length >= 10;
    fieldError($('#name'), S.name.trim() ? '' : 'Enter your full name.');
    fieldError($('#email'), /^\S+@\S+\.\S+$/.test(S.email) ? '' : 'Enter an email like name@example.com.');
    fieldError($('#phone'), phoneOk(S.phone) ? '' : 'Enter a phone number with area code.');
    if (S.other) {
      fieldError($('#pname'), S.pname.trim() ? '' : "Enter the passenger's name.");
      fieldError($('#pphone'), phoneOk(S.pphone) ? '' : "Enter the passenger's phone number with area code.");
    }
    const flightOk = (v) => /^[a-z0-9]{2}\s?\d{1,4}$/i.test(v.trim());
    if (airLeg() && isAir(S.pickup)) fieldError($('#flight'), flightOk(S.flight) ? '' : 'Enter your flight number, like UA 1234. Airport pickups need one.');
    if ($('#rflight')) fieldError($('#rflight'), flightOk(S.rflight) ? '' : 'Enter your return flight number, like UA 1234.');
    return true;
  }

  /* ---- step 4: tip and pay ---- */
  const payView = () => {
    const due = quoteOf({ ...S, tip: null }).due;
    const tip = (v, label, sub) => `<label class="tip"><input type="radio" name="tip" value="${v}"${String(S.tip) === String(v) ? ' checked' : ''}><span>${label}${sub ? `<small>${sub}</small>` : ''}</span></label>`;
    return `
    <h1 tabindex="-1">Tip and pay</h1>
    <div class="group">
      <div><h2 id="tip-h">Add a tip for your chauffeur</h2></div>
      <div class="tips" role="radiogroup" aria-labelledby="tip-h">
        ${tip(0, 'No Tip')}${R.tips.map((p) => tip(p, p + '%', money(Math.round((due * p) / 100)))).join('')}${tip('custom', 'Custom $')}
      </div>
      <div class="field narrow" id="custom-wrap"${S.tip === 'custom' ? '' : ' hidden'}><label for="tipCustom">Tip amount in dollars</label><input id="tipCustom" type="number" inputmode="decimal" min="0" step="1" value="${esc(S.tipCustom)}"></div>
    </div>
    <div class="group">
      <div class="inline"><div class="field"><label for="promo">First-ride code (optional)</label><input id="promo" value="${esc(S.promo)}" autocomplete="off" placeholder="FIRST-XXXX"${S.promoOk ? ' readonly' : ''}></div>
      <button class="btn btn-line" type="button" id="promo-btn">${S.promoOk ? 'Remove' : 'Apply'}</button></div>
      <div id="promo-msg" aria-live="polite">${S.promoOk ? `<p class="good">${icon('check')}${R.promo.percent}% off applied</p>` : ''}</div>
    </div>
    <div class="group">
      <h2>Card</h2>
      <div class="card-box">
        <div class="field"><label for="card">Card number</label><input id="card" readonly value="4111 1111 1111 1111"></div>
        <div class="two"><div class="field"><label for="exp">Expires</label><input id="exp" readonly value="12 / 29"></div><div class="field"><label for="cvv">CVV</label><input id="cvv" readonly value="111"></div></div>
      </div>
      <p class="small">This prototype uses a fixed test card, so nobody can enter a real one. The live site shows Square's card form here.</p>
      <label class="check"><input type="checkbox" id="decline"><span>Show what a declined card looks like</span></label>
    </div>
    <div class="group">
      <p>${cancelText()}</p>
      <label class="check"><input type="checkbox" id="agree"${S.agree ? ' checked' : ''}><span>I agree to the <a href="terms.html" target="_blank">Terms &amp; Conditions</a>, <a href="privacy.html" target="_blank">Privacy Policy</a> and <a href="cancellation.html" target="_blank">Cancellation Policy</a></span></label>
      <div id="pay-msg"></div>
    </div>`;
  };
  function cancelText() {
    const last = addHours(pickupStamp(), -R.fullRefundHours);
    return last > houstonNow()
      ? `Cancel by ${fmtDate(last.slice(0, 10))} at ${fmtTime(last.slice(11))} for a full refund. After that, ${R.lateRefundPercent}% is refunded. No-shows aren't refunded.`
      : `This pickup is less than ${R.fullRefundHours} hours away, so a cancellation is refunded at ${R.lateRefundPercent}%. No-shows aren't refunded.`;
  }
  function applyPromo() {
    const box = $('#promo'), saved = store.get('tl-promo');
    if (S.promoOk) { S.promoOk = false; S.promo = ''; return render(false); }
    const code = box.value.trim().toUpperCase();
    const before = (store.get('tl-rides') || []).includes(S.email.trim().toLowerCase());
    const msg = !code ? 'Enter your code.' : before ? 'This code is only valid for a first booking.'
      : !saved || saved.code !== code ? "We don't recognize this code. Check it and try again."
        : saved.used ? 'This code has already been used.' : '';
    fieldError(box, msg);
    if (msg) return box.focus();
    S.promo = code; S.promoOk = true; render(false); $('#promo-btn').focus();
  }
  function checkPay() {
    if (S.tip === 'custom') fieldError($('#tipCustom'), Number(S.tipCustom) > 0 ? '' : 'Enter an amount, or choose No Tip.');
    fieldError($('#agree'), S.agree ? '' : 'Tick this box to pay.');
    return true;
  }
  function pay() {
    const btns = $$('#next, #mb-next'), fail = $('#decline').checked;
    btns.forEach((b) => { b.disabled = true; b.textContent = 'Paying…'; });
    $('#pay-msg').innerHTML = '';
    setTimeout(() => {
      btns.forEach((b) => { b.disabled = false; });
      if (fail) {
        $('#pay-msg').innerHTML = notice('bad', 'circle-alert', 'Your card was declined', 'No payment was taken. Check the card details or use another card.');
        changed(); $('#pay-msg').scrollIntoView({ block: 'center' }); return;
      }
      const n = (store.get('tl-count') || 41) + 1;
      store.set('tl-count', n);
      store.set('tl-rides', [...(store.get('tl-rides') || []), S.email.trim().toLowerCase()]);
      if (S.promoOk) store.set('tl-promo', { ...store.get('tl-promo'), used: true });
      confirmation(Fare.reservation(S.date, n));
    }, 1100);
  }

  /* ---- ride ticket ---- */
  const routeList = () => {
    const li = (id, cls, empty) => `<li class="${cls}${id ? '' : ' empty'}">${id ? esc(place(id).name) : empty}</li>`;
    return hourly() ? `<ul class="sum-route one">${li(S.pickup, '', 'Pickup')}</ul>`
      : `<ul class="sum-route">${li(S.pickup, '', 'Pickup')}${S.stops.filter(Boolean).map((x) => li(x, 'via')).join('')}${li(S.dropoff, '', 'Drop-off')}</ul>`;
  };
  const when = (d, t) => `${fmtDate(d)}${t ? ' at ' + fmtTime(t) : ''}`;
  const metaList = () => {
    const out = [];
    if (S.date) out.push((S.round && !hourly() ? 'Out: ' : '') + when(S.date, S.time));
    if (S.round && !hourly() && S.rdate) out.push('Return: ' + when(S.rdate, S.rtime));
    if (hourly()) out.push(`${S.hours} hours`);
    if (S.step > 0) S.vehicles.forEach((v) => out.push(`${CARS[v.type][0]}, ${v.pax} passenger${v.pax > 1 ? 's' : ''}, ${v.bags} checked bag${v.bags === 1 ? '' : 's'}`));
    return out.length ? `<div class="sum-meta">${out.map((x) => `<p>${x}</p>`).join('')}</div>` : '';
  };
  const lineList = (q) => {
    const groups = S.vehicles.length > 1 || (S.round && !hourly());
    let key = '', html = '';
    q.lines.forEach((l) => {
      if (groups && l.leg !== undefined) {
        const k = [S.round && !hourly() ? (l.leg ? 'Return' : 'Out') : '', S.vehicles.length > 1 ? Fare.NAMES[l.vehicle] : ''].filter(Boolean).join(', ');
        const id = `${l.leg}-${l.vehicleNo}`;
        if (id !== key) { html += `<p class="gh">${k}</p>`; key = id; }
      }
      html += `<div class="ln${l.key === 'tip' ? ' tipline' : ''}"><span>${l.label}</span><span>${money(l.cents)}</span></div>`;
    });
    return `<div class="sum-lines">${html}</div>`;
  };
  function ticket() {
    const q = quoteOf(S);
    const path = hourly() ? [S.pickup] : [S.pickup, ...S.stops, S.dropoff].filter(Boolean);
    if (path.join() !== shown) { shown = path.join(); map.show(path); }
    $('#ticket-body').innerHTML = `<div class="ticket-main">${routeList()}${metaList()}${q ? lineList(q) : ''}</div>
      <div class="ticket-stub"><p class="fare-line"><span>Total</span><strong aria-live="polite">${q ? money(q.total) : '—'}</strong></p>
      <p class="fare-note">${q ? 'Tax, tolls and parking are included.' : 'Your fare appears once the trip is filled in.'}</p></div>`;
    $('#mb-total').textContent = q ? money(q.total) : '—';
    return q;
  }

  /* ---- rendering ---- */
  const VIEWS = [tripView, vehicleView, detailsView, payView];
  const CHECKS = [checkTrip, checkVehicle, checkDetails, checkPay];
  function changed() {
    save();
    const q = ticket();
    const stop = S.step === 0 ? blocked() : S.step === 1 ? !S.vehicles.every((v) => fitOf(v).ok) : false;
    $$('#next, #mb-next').forEach((b) => {
      b.hidden = stop;
      b.textContent = S.step === 3 ? `Pay ${q ? money(q.total) : ''}` : 'Continue';
    });
    const left = $('#left');
    if (left) left.textContent = `${300 - S.notes.length} characters left`;
  }
  function steps() {
    $('#steps').innerHTML = STEPS.map((n, i) => `<li class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}"${i === S.step ? ' aria-current="step"' : ''}>${i < S.step ? `<button type="button" data-go="${i}">${n}</button>` : n}</li>`).join('');
  }
  function render(focus = true, keep) {
    steps();
    panel.innerHTML = VIEWS[S.step]() + `<div class="actions">${S.step ? '<button class="text-btn" type="button" id="back">Back</button>' : '<span></span>'}<button class="btn btn-primary" type="submit" id="next">Continue</button></div>`;
    if (S.step === 0) bindTrip();
    changed();
    if (keep) { const el = $(keep); if (el) el.focus({ preventScroll: true }); }
    if (focus) { scrollTo({ top: 0, behavior: 'instant' }); $('h1', panel).focus({ preventScroll: true }); }
  }
  const go = (i) => { S.step = i; sheet(false); render(); };
  function next() {
    const ok = CHECKS[S.step]();
    const bad = $('[aria-invalid=true]', panel);
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center' }); return; }
    if (!ok) return;
    if (S.step === 3) pay(); else go(S.step + 1);
  }

  /* ---- events ---- */
  panel.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  $('#steps').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'back') go(S.step - 1);
    if (b.id === 'add-stop') { S.stops.push(null); stopsView(); changed(); $(`#stop${S.stops.length - 1}`).focus(); }
    if (b.dataset.unstop) { S.stops.splice(+b.dataset.unstop, 1); stopsView(); changed(); $('#add-stop').focus(); }
    if (b.id === 'add-veh') { S.vehicles.push({ type: 'suburban', pax: 1, bags: 0, carry: 0 }); render(false, `#pax${S.vehicles.length - 1}`); }
    if (b.dataset.unveh) { S.vehicles.splice(+b.dataset.unveh, 1); render(false, '#add-veh'); }
    if (b.id === 'promo-btn') applyPromo();
  });
  panel.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.key) { S[t.dataset.key] = t.value; if (t.hasAttribute('aria-invalid')) fieldError(t, ''); changed(); }
    if (t.id === 'tipCustom') { S.tipCustom = t.value; changed(); }
  });
  panel.addEventListener('change', (e) => {
    const t = e.target, clamp = () => Math.min(+t.max, Math.max(+t.min, Math.round(+t.value) || 0));
    if (t.name === 'service') {
      S.service = t.value; switched = false;
      if (t.value === 'p2p') { if (isAir(S.pickup)) S.pickup = null; if (isAir(S.dropoff)) S.dropoff = null; }
      if (t.value === 'airport' && !isAir(S.pickup) && !isAir(S.dropoff)) { if (!S.pickup) S.pickup = 'iah'; else S.dropoff = null; }
      render(false, `input[name=service][value=${t.value}]`);
    }
    if (['date', 'time', 'rdate', 'rtime'].includes(t.id)) {
      S[t.id] = t.value;
      if (t.value) fieldError(t, '');
      if (t.id === 'date' && $('#rdate')) $('#rdate').min = t.value;
      tripNotes(); changed();
    }
    if (t.id === 'hours') { S.hours = clamp(); t.value = S.hours; changed(); }
    if (t.id === 'round') { S.round = t.checked; $('#return-fields').hidden = !t.checked; tripNotes(); changed(); }
    const num = t.id.match(/^(pax|bags|carry)(\d)$/);
    if (num) { S.vehicles[+num[2]][num[1]] = clamp(); render(false, '#' + t.id); }
    if (t.dataset.type) { S.vehicles[+t.dataset.type].type = t.value; render(false, `input[name=${t.name}][value=${t.value}]`); }
    if (t.id === 'seats') { const n = clamp(); S.seats = Array.from({ length: n }, (_, i) => S.seats[i] || ''); render(false, '#seats'); }
    if (t.dataset.age) { S.seats[+t.dataset.age] = t.value; if (t.value) fieldError(t, ''); save(); }
    if (t.id === 'other') { S.other = t.checked; $('#other-fields').hidden = !t.checked; changed(); }
    if (t.name === 'tip') { S.tip = t.value === 'custom' ? 'custom' : +t.value; $('#custom-wrap').hidden = S.tip !== 'custom'; changed(); if (S.tip === 'custom') $('#tipCustom').focus(); }
    if (t.id === 'agree') { S.agree = t.checked; fieldError(t, ''); save(); }
  });
  const sheet = (open) => { $('#summary').classList.toggle('open', open); $('.mb-total').setAttribute('aria-expanded', open); };
  $('.mb-total').addEventListener('click', () => sheet(!$('#summary').classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#summary, .mb-total')) sheet(false); });

  /* ---- confirmation ---- */
  function confirmation(no) {
    const q = quoteOf(S), air = airLeg() && isAir(S.pickup), who = S.other ? esc(S.pname) : esc(S.name);
    const rows = [
      [`Confirmation sent to ${esc(S.email)}`, "We'll send a reminder 24 hours before pickup."],
      air ? ['Meet your chauffeur at baggage claim', `We monitor flight ${esc(S.flight.toUpperCase())} and adjust your pickup time if it changes.`]
        : ['Your chauffeur will contact ' + (S.other ? who : 'you'), 'They call or text the passenger directly before pickup.'],
      ['Need to change or cancel?', `${cancelText()} To cancel, call <a href="${CONTACT.tel}">${CONTACT.phone}</a>. For changes, email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> or text <a href="${CONTACT.smsHref}">${CONTACT.sms}</a>.`]
    ];
    if (hoursAhead() < 24) rows[0][1] = `Questions? Call ${CONTACT.phone}.`;
    $('#trip-line').hidden = true; $('#mobile-bar').hidden = true;
    store.set('tl-mine', [...(store.get('tl-mine') || []), { no, date: S.date, time: S.time, from: place(S.pickup).name, to: hourly() ? '' : place(S.dropoff).name, car: CARS[S.vehicles[0].type][0], fare: q.due, tip: q.tip, card: '1111' }]);
    $('#book-grid').outerHTML = `<div class="wrap done-grid">
      <div><h1 tabindex="-1">Your ride is booked</h1>
        <ul class="route-list">${rows.map(([h, p]) => `<li><h2>${h}</h2><p>${p}</p></li>`).join('')}</ul>
        <p class="btn-row"><a class="btn btn-navy" href="account.html">See my rides</a><a class="btn btn-line" href="index.html">Back to home</a></p></div>
      <div class="ticket"><div class="ticket-main"><div class="res"><span>Reservation number</span><b>${no}</b></div>${routeList()}${metaList()}
        <div class="sum-meta"><p>Passenger: ${who}</p></div></div>
        <div class="ticket-stub">${q.tip ? `<div class="paid-lines"><div class="ln"><span>Fare</span><span>${money(q.due)}</span></div><div class="ln"><span>Tip</span><span>${money(q.tip)}</span></div></div>` : ''}
        <p class="fare-line"><span>Paid</span><strong>${money(q.total)}</strong></p></div></div></div>`;
    store.del('tl-booking');
    scrollTo({ top: 0, behavior: 'instant' });
    $('.done-grid h1').focus({ preventScroll: true });
    document.title = `${no} | Trustlane Limo`;
  }
  const hoursAhead = () => Fare.hoursBetween(houstonNow(), pickupStamp());

  /* ---- start ---- */
  if (S.step > 0 && !(quoteOf(S) && S.date && S.time && status() === 'ok')) S.step = 0;
  const check = S.checkNow; delete S.checkNow;
  render(false);
  if (check) { checkTrip(); const bad = $('[aria-invalid=true]', panel); if (bad) bad.focus(); }
})();
