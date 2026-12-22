/* Shared by every page: header, sample places, address picker, saved booking. */
(function () {
  const CONTACT = {
    phone: '858-695-4229', tel: 'tel:+18586954229', wa: 'https://wa.me/18586954229',
    sms: '346-495-0240', smsHref: 'sms:+13464950240',
    email: 'info@trustlanelimo.com'
  };

  /* SAMPLE DATA. The live site uses Google Places and driving distance instead. */
  const PLACES = [
    ['iah', 'George Bush Intercontinental (IAH)', 'Airport, North Houston', 29.9902, -95.3368, true],
    ['hou', 'William P. Hobby (HOU)', 'Airport, Southeast Houston', 29.6454, -95.2789, true],
    ['downtown', 'Discovery Green', 'Downtown Houston', 29.7531, -95.3594],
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
  const fmtDate = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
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
        ? hits.map((p, i) => `<li role="option" id="${id}-${i}" aria-selected="false">${icon(p.airport ? 'plane' : 'map-pin', 18)}<span>${esc(p.name)}<small>${esc(p.area)}</small></span></li>`).join('')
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
  const stepper = ({ id, label, value, min = 0, max = 14, hint = '' }) => `
    <div class="num">
      <label for="${id}">${label}${hint ? `<small>${hint}</small>` : ''}</label>
      <div class="num-box">
        <button type="button" data-step="-1" data-for="${id}" aria-label="Fewer: ${label}">${icon('minus', 18)}</button>
        <input id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${value}">
        <button type="button" data-step="1" data-for="${id}" aria-label="More: ${label}">${icon('plus', 18)}</button>
      </div>
    </div>`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const f = document.getElementById(b.dataset.for);
    f.value = Math.min(+f.max, Math.max(+f.min, (+f.value || 0) + +b.dataset.step));
    f.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* Header: the services panel opens on hover, click or Enter; on small screens the menu is a sheet */
  const head = document.querySelector('.head');
  if (head) {
    const btn = head.querySelector('.menu-btn'), item = head.querySelector('.has-mega'), top = item.firstElementChild;
    const wide = matchMedia('(min-width: 1181px)');
    const panel = (on) => { item.classList.toggle('open', on); top.setAttribute('aria-expanded', on); };
    const sheet = (on) => {
      head.classList.toggle('open', on); btn.setAttribute('aria-expanded', on);
      btn.setAttribute('aria-label', on ? 'Close menu' : 'Menu'); btn.innerHTML = icon(on ? 'x' : 'menu', 24);
      document.body.style.overflow = on ? 'hidden' : '';
    };
    let t;
    item.addEventListener('pointerenter', (e) => { if (wide.matches && e.pointerType === 'mouse') { clearTimeout(t); panel(true); } });
    item.addEventListener('pointerleave', (e) => { if (wide.matches && e.pointerType === 'mouse') t = setTimeout(() => panel(false), 180); });
    top.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && wide.matches) { e.preventDefault(); panel(true); item.querySelector('.mega a').focus(); } });
    item.addEventListener('focusin', () => { if (wide.matches && item.matches(':has(:focus-visible)')) panel(true); });
    item.addEventListener('focusout', (e) => { if (wide.matches && !item.contains(e.relatedTarget)) panel(false); });
    btn.addEventListener('click', () => sheet(!head.classList.contains('open')));
    wide.addEventListener('change', () => { sheet(false); panel(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (head.classList.contains('open')) { sheet(false); btn.focus(); }
      if (item.classList.contains('open')) { if (item.contains(document.activeElement)) top.focus(); panel(false); }
    });
  }

  /* One message under its own field; an empty message clears it */
  function fieldError(input, msg) {
    const id = input.id + '-err', box = input.closest('.field, .num, .check') || input.parentElement;
    const old = document.getElementById(id);
    if (old) old.remove();
    if (!msg) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
    input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id);
    box.insertAdjacentHTML(box.matches('.check') ? 'afterend' : 'beforeend', `<p class="error" id="${id}">${icon('circle-alert', 18)}<span>${esc(msg)}</span></p>`);
  }

  window.UI = { fieldError, CONTACT, PLACES, place, miles, houstonNow, money, esc, fmtDate, fmtTime, addHours, timeOptions, store, blank, settleService, legsOf, quoteOf, combo, stepper };
})();
