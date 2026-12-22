/* Shared by every page: header, sample places, address picker, saved booking. */
(function () {
  const CONTACT = {
    phone: '858-695-4229', tel: 'tel:+18586954229', wa: 'https://wa.me/18586954229',
    sms: '346-495-0240', smsHref: 'sms:+13464950240',
    email: 'info@trustlanelimo.com'
  };

  /* icon('plane-18') is img/icons/plane-18.svg, 18px square */
  const icon = (name) => { const n = name.match(/\d+$/)[0]; return `<img src="img/icons/${name}.svg" width="${n}" height="${n}" alt="">`; };

  /* SAMPLE DATA. The live site uses Google Places and driving distance instead. */
  const PLACES = [
    ['iah', 'Bush Intercontinental (IAH)', 'George Bush airport, North Houston', 29.9902, -95.3368, true],
    ['hou', 'Hobby (HOU)', 'William P. Hobby airport, Southeast Houston', 29.6454, -95.2789, true],
    ['downtown', 'Main Street, Downtown Houston', 'Downtown', 29.7531, -95.3594],
    ['galleria', 'The Galleria', 'Uptown Houston', 29.739, -95.4634],
    ['medical', 'Texas Medical Center', 'South Houston', 29.7079, -95.401],
    ['river-oaks', 'River Oaks District', 'River Oaks', 29.75, -95.435],
    ['energy', 'Energy Corridor', 'West Houston', 29.7836, -95.635],
    ['memorial', 'Memorial City', 'West Houston', 29.7818, -95.541],
    ['nrg', 'NRG Stadium', 'South Houston', 29.6847, -95.4107],
    ['woodlands', 'The Woodlands Waterway', 'The Woodlands', 30.1658, -95.4613],
    ['sugar-land', 'Sugar Land Town Square', 'Sugar Land', 29.5968, -95.6217],
    ['katy', 'Katy Mills', 'Katy', 29.7765, -95.811],
    ['pearland', 'Pearland Town Center', 'Pearland', 29.556, -95.393],
    ['spring', 'Old Town Spring', 'Spring', 30.0799, -95.4172],
    ['cypress', 'Cypress Towne Center', 'Cypress', 29.9691, -95.6572],
    ['nasa', 'Space Center Houston', 'Clear Lake', 29.5519, -95.0981],
    ['kemah', 'Kemah Boardwalk', 'Kemah', 29.5466, -95.02],
    ['galveston', 'Port of Galveston cruise terminal', 'Galveston', 29.3087, -94.7966]
  ].map(([id, name, area, lat, lng, airport]) => ({ id, name, area, lat, lng, airport: !!airport }));
  const place = (id) => PLACES.find((p) => p.id === id) || null;

  /* Driving miles between two sample places (js/map-data.js) */
  function miles(a, b) {
    const D = window.MAPDATA, i = D.ids.indexOf(a), j = D.ids.indexOf(b);
    return i < 0 || j < 0 ? 0 : D.miles[i][j];
  }

  /* Houston wall clock, whatever time zone the visitor is in */
  function houstonNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }

  const money = (c) => (c < 0 ? '−' : '') + '$' + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (d, o = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const addHours = (stamp, n) => new Date(Date.parse(stamp + 'Z') + n * 36e5).toISOString().slice(0, 16);

  const timeOptions = (sel) => '<option value="">Select</option>' + Array.from({ length: 96 }, (_, i) => {
    const t = `${String(Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`;
    return `<option value="${t}"${t === sel ? ' selected' : ''}>${fmtTime(t)}</option>`;
  }).join('');

  /* Saved booking, kept for this tab only */
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch { /* private mode */ } }
  };
  const blank = () => ({
    step: 0, service: 'airport', pickup: 'iah', dropoff: null, stops: [], date: '', time: '', hours: 2,
    round: false, rdate: '', rtime: '', vehicles: [{ type: 'suburban', pax: 1, bags: 0, carry: 0 }], seats: [],
    name: '', email: '', phone: '', other: false, pname: '', pphone: '', flight: '', rflight: '', notes: '',
    promo: '', promoOk: false, tip: null, tipCustom: '', agree: false
  });

  /* A trip with an airport at either end is an airport trip; anything else is point-to-point. */
  function settleService(s) {
    if (s.service === 'hourly' || !s.pickup || !s.dropoff) return false;
    const want = place(s.pickup).airport || place(s.dropoff).airport ? 'airport' : 'p2p';
    const changed = want !== s.service;
    s.service = want;
    return changed;
  }
  function legsOf(s) {
    if (!s.pickup || !s.dropoff || s.pickup === s.dropoff) return null;
    const direct = miles(s.pickup, s.dropoff);
    const path = [s.pickup, ...s.stops.filter(Boolean), s.dropoff];
    const via = path.slice(1).reduce((sum, p, i) => sum + miles(path[i], p), 0);
    const legs = [{ miles: direct, stopMiles: Math.max(0, Math.round((via - direct) * 10) / 10) }];
    if (s.round) legs.push({ miles: miles(s.dropoff, s.pickup), stopMiles: 0 });
    return legs;
  }
  function quoteOf(s, vehicles) {
    const v = vehicles || s.vehicles.map((x) => x.type);
    const extras = vehicles ? {} : { seats: s.seats.length, promo: s.promoOk, tip: s.tip, tipCustom: s.tipCustom };
    if (s.service === 'hourly') return s.date ? Fare.quote({ service: 'hourly', date: s.date, hours: s.hours, vehicles: v, ...extras }) : null;
    const legs = legsOf(s);
    return legs && Fare.quote({ service: s.service, legs, vehicles: v, ...extras });
  }

  /* Address picker (accessible combobox) */
  let comboId = 0;
  function combo(input, { value, onPick }) {
    const id = 'combo' + ++comboId;
    const list = document.createElement('ul');
    list.id = id; list.className = 'combo-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
    list.setAttribute('aria-label', 'Places');
    input.after(list);
    Object.entries({ role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list', autocomplete: 'off' })
      .forEach(([k, v]) => input.setAttribute(k, v));
    let hits = [], at = -1;
    if (value) input.value = place(value).name;
    const close = () => { list.hidden = true; at = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const mark = () => {
      [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === at));
      if (at >= 0) { input.setAttribute('aria-activedescendant', `${id}-${at}`); list.children[at].scrollIntoView({ block: 'nearest' }); }
    };
    const open = (q) => {
      const t = q.trim().toLowerCase();
      hits = PLACES.filter((p) => !t || (p.name + ' ' + p.area).toLowerCase().includes(t));
      list.innerHTML = hits.length
        ? hits.map((p, i) => `<li role="option" id="${id}-${i}" aria-selected="false">${icon(p.airport ? 'plane-18' : 'pin-18')}<span>${esc(p.name)}<small>${esc(p.area)}</small></span></li>`).join('')
        : '<li class="none" role="option" aria-disabled="true">No match in the sample places. Try "Galleria" or "Katy".</li>';
      at = t && hits.length ? 0 : -1;
      list.hidden = false; input.setAttribute('aria-expanded', 'true'); mark();
    };
    const pick = (i) => { const p = hits[i]; if (!p) return; input.value = p.name; close(); onPick(p.id); };
    input.addEventListener('focus', () => { input.select(); open(''); });
    input.addEventListener('click', () => { if (list.hidden) open(''); });
    input.addEventListener('input', () => { onPick(null); open(input.value); });
    input.addEventListener('blur', () => setTimeout(close, 120));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) return open('');
        at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); mark();
      } else if (e.key === 'Enter' && !list.hidden && at >= 0) { e.preventDefault(); pick(at); }
      else if (e.key === 'Escape') close();
    });
    list.addEventListener('mousedown', (e) => { e.preventDefault(); const li = e.target.closest('li'); if (li) pick([...list.children].indexOf(li)); });
  }

  /* Number field with minus and plus */
  const stepper = ({ id, label, value, min = 0, max = 14 }) => `
    <div class="num"><label for="${id}">${label}</label><div class="num-box">
      <button type="button" data-step="-1" data-for="${id}" aria-label="Fewer: ${label}">${icon('minus-18')}</button>
      <input id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${value}">
      <button type="button" data-step="1" data-for="${id}" aria-label="More: ${label}">${icon('plus-18')}</button></div></div>`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const f = document.getElementById(b.dataset.for);
    f.value = Math.min(+f.max, Math.max(+f.min, (+f.value || 0) + +b.dataset.step));
    f.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* One control for a date and a time: a button that opens a small panel. The box holds its icon already. */
  function when(box, { date = '', time = '', onChange = () => {} } = {}) {
    const id = box.dataset.when, v = { date, time };
    box.insertAdjacentHTML('beforeend', `<button type="button" class="when-btn" id="${id}" aria-expanded="false" aria-labelledby="${id}-lb ${id}"></button>
      <div class="when-pop" hidden><div class="field"><label for="${id}-d">Date</label><div class="box"><input type="date" id="${id}-d" min="${houstonNow().slice(0, 10)}" value="${date}"></div></div>
      <div class="field"><label for="${id}-t">Time</label><div class="box"><select id="${id}-t">${timeOptions(time)}</select></div></div><button type="button" class="btn orange">Done</button></div>`);
    const btn = box.querySelector('.when-btn'), pop = box.querySelector('.when-pop'), d = pop.querySelector('input'), t = pop.querySelector('select');
    const text = () => { btn.textContent = v.date ? fmtDate(v.date, { month: 'short', day: 'numeric', year: 'numeric' }) + (v.time ? ' at ' + fmtTime(v.time) : '') : 'Select date and time'; };
    const open = (on) => { pop.hidden = !on; btn.setAttribute('aria-expanded', on); if (on) d.focus(); };
    btn.addEventListener('click', () => open(pop.hidden));
    pop.addEventListener('change', () => { v.date = d.value; v.time = t.value; text(); onChange(v.date, v.time); });
    pop.querySelector('.btn').addEventListener('click', () => { open(false); btn.focus(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { open(false); btn.focus(); } });
    document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !box.contains(e.target)) open(false); });
    text();
    return { btn, open };
  }

  const head = document.querySelector('.head');
  /* The header leaves on the way down and comes back on the way up */
  if (head) {
    const at = () => Math.min(Math.max(0, scrollY), document.documentElement.scrollHeight - innerHeight); // ignores the rubber band on phones
    let last = at();
    const set = (away) => head.classList.toggle('away', away && !head.classList.contains('open'));
    const stuck = () => head.classList.toggle('stuck', at() > 8);
    addEventListener('scroll', () => {
      const y = at();
      stuck();
      if (y < 60) { set(false); last = y; return; }
      if (Math.abs(y - last) < 6) return; // small jitters don't count
      set(y > last);
      last = y;
    }, { passive: true });
    head.addEventListener('focusin', () => set(false)); // reached with the Tab key
    stuck(); set(last > 200);
  }

  /* On small screens the menu is a sheet under the header */
  if (head) {
    const btn = head.querySelector('.menu-btn');
    const sheet = (on) => { head.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); btn.setAttribute('aria-label', on ? 'Close menu' : 'Menu'); document.body.style.overflow = on ? 'hidden' : ''; };
    btn.addEventListener('click', () => sheet(!head.classList.contains('open')));
    matchMedia('(min-width: 1101px)').addEventListener('change', () => sheet(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && head.classList.contains('open')) { sheet(false); btn.focus(); } });
  }

  /* One message under its own field; an empty message clears it */
  function fieldError(input, msg) {
    const id = input.id + '-err', box = input.closest('.field, .num, .check, .cell, .pf') || input.parentElement;
    const old = document.getElementById(id);
    if (old) old.remove();
    if (!msg) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
    input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id);
    box.insertAdjacentHTML(box.matches('.check') ? 'afterend' : 'beforeend', `<p class="error" id="${id}">${esc(msg)}</p>`);
  }

  window.UI = { icon, when, fieldError, CONTACT, PLACES, place, miles, houstonNow, money, esc, fmtDate, fmtTime, addHours, timeOptions, store, blank, settleService, legsOf, quoteOf, combo, stepper };
})();
