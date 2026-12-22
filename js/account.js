/* My account. Sample rides plus any booked in this tab; there is no server behind it yet. */
(function () {
  const box = document.getElementById('acc-view'), title = document.getElementById('acc-title'), { icon, money, fmtDate, fmtTime, esc, store, fieldError, CONTACT } = UI;
  const SAMPLE = [
    { no: 'TL-270122-0057', date: '2027-01-22', time: '09:00', what: 'Downtown Houston to Hobby (HOU)', car: 'Chevrolet Suburban', status: 'Confirmed', paid: 9725, tip: 0 },
    { no: 'TL-270117-0049', date: '2027-01-17', time: '13:00', what: 'Hourly, 3 hours', car: 'Executive Sedan', status: 'Cancelled', paid: 32400, tip: 0 },
    { no: 'TL-270114-0042', date: '2027-01-14', time: '15:30', what: 'IAH to Downtown Houston', car: 'Cadillac Escalade', status: 'Completed', paid: 16906, tip: 2205 }
  ];
  const day = (r) => fmtDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' });
  const row = (r, main, sub, badge = '') => `<li class="ride"><p class="r-when"><b>${day(r)}</b>${fmtTime(r.time)}</p><p class="r-what"><b>${main}</b>${sub}</p>${badge}<p class="r-paid">${money(r.paid)}</p></li>`;
  const ride = (r) => row(r, esc(r.what), `${r.no}, ${esc(r.car)}`, `<span class="status ${r.status.toLowerCase()}">${r.status}</span>`);
  const pay = (r) => row(r, r.status === 'Cancelled' ? 'Paid, then cancelled' : 'Paid by card', `${r.no}, ${r.tip ? `includes ${money(r.tip)} tip` : 'no tip'}`);
  const list = (rows) => `<ul class="rides">${rows.join('')}</ul>`;
  const field = (id, label, ic, attrs) => `<div class="field"><label for="${id}">${label}</label><div class="box">${icon(ic + '-18')}<input id="${id}" ${attrs}></div></div>`;
  const mine = () => [...(store.get('tl-mine') || []).map((r) => ({ ...r, status: 'Confirmed' })), ...SAMPLE];
  const VIEWS = {
    bookings: ['My bookings', () => `<section><h2>Upcoming</h2>${list(mine().filter((r) => r.status === 'Confirmed').map(ride))}<p class="hint">${icon('alert-18')}<span>To request a change, email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> or text <a href="${CONTACT.smsHref}">${CONTACT.sms}</a>.</span></p></section><section><h2>Past</h2>${list(mine().filter((r) => r.status !== 'Confirmed').map(ride))}</section>`],
    payments: ['Payment history', () => `<section>${list(mine().map(pay))}</section>`],
    profile: ['Profile', () => `<form class="card" novalidate><div class="two">${field('u-name', 'Full name', 'user', 'value="Daniel Reyes" autocomplete="name"')}${field('u-phone', 'Phone', 'phone', 'type="tel" value="713-555-0148" autocomplete="tel"')}</div>${field('u-email', 'Email', 'mail', 'type="email" value="daniel@example.com" autocomplete="email"')}<p><button class="btn orange" type="submit">Save changes</button></p><p role="status"></p></form>`],
    password: ['Password', () => `<form class="card" novalidate>${field('u-old', 'Current password', 'lock', 'type="password" autocomplete="current-password"')}${field('u-new', 'New password, at least 10 characters', 'lock', 'type="password" autocomplete="new-password"')}<p><button class="btn orange" type="submit">Change password</button></p><p role="status"></p></form>`]
  };
  const tabs = [...document.querySelectorAll('.acc-menu button')];
  const show = (v) => { title.textContent = VIEWS[v][0]; box.innerHTML = VIEWS[v][1](); tabs.forEach((t) => (t.dataset.view === v ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'))); };
  tabs.forEach((t) => t.addEventListener('click', () => { history.replaceState(null, '', '#' + t.dataset.view); show(t.dataset.view); }));
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = (id) => box.querySelector(id), need = (id, test, msg) => { const x = f(id); if (x) fieldError(x, test(x.value) ? '' : msg); };
    need('#u-name', (v) => v.trim(), 'Enter your full name.'); need('#u-phone', (v) => v.replace(/\D/g, '').length >= 10, 'Enter a phone number with area code.');
    need('#u-email', (v) => /^\S+@\S+\.\S+$/.test(v), 'Enter an email like name@example.com.');
    need('#u-old', (v) => v, 'Enter your current password.'); need('#u-new', (v) => v.length >= 10, 'Use at least 10 characters.');
    const bad = box.querySelector('[aria-invalid=true]');
    if (bad) return bad.focus();
    box.querySelector('[role=status]').textContent = "This preview doesn't save changes. The live site will.";
  });
  show(VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'bookings');
})();
