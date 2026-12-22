/* My account: log in, register, reset a password, see rides. Sample data only; nothing typed here is kept or sent. */
(function () {
  const box = document.getElementById('account');
  const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
  const { money, fmtDate, fmtTime, fieldError, esc, store, CONTACT } = UI;
  const okMail = (v) => /^\S+@\S+\.\S+$/.test(v);
  const field = (id, label, type, auto, value = '', hint = '') => `<div class="field"><label for="${id}">${label}${hint ? `<small>${hint}</small>` : ''}</label><input id="${id}" type="${type}" autocomplete="${auto}" value="${value}"></div>`;

  const VIEWS = {
    login: () => `<div class="auth"><h2>Log in</h2><form class="form" novalidate>
        ${field('a-email', 'Email', 'email', 'username', 'jordan@example.com')}${field('a-pass', 'Password', 'password', 'current-password', 'sample-password')}
        <div><button class="btn btn-primary btn-wide" type="submit">Log in</button></div></form>
        <p class="auth-links"><button class="text-btn" type="button" data-view="reset">Forgot your password?</button><button class="text-btn" type="button" data-view="register">Create an account</button></p>
        <p class="small">This prototype opens a sample account. Please don't type a real password.</p></div>`,
    register: () => `<div class="auth"><h2>Create an account</h2><form class="form" novalidate>
        ${field('a-name', 'Full name', 'text', 'name')}${field('a-email', 'Email', 'email', 'email')}${field('a-phone', 'Mobile phone', 'tel', 'tel')}${field('a-pass', 'Password', 'password', 'new-password', '', 'At least 10 characters')}
        <div><button class="btn btn-primary btn-wide" type="submit">Create account</button></div></form>
        <p class="auth-links"><button class="text-btn" type="button" data-view="login">I already have an account</button></p></div>`,
    reset: () => `<div class="auth"><h2>Reset your password</h2><p class="lead">We'll email you a link that works once and lasts 30 minutes.</p><form class="form" novalidate>
        ${field('a-email', 'Email', 'email', 'email')}<div><button class="btn btn-primary btn-wide" type="submit">Email me the link</button></div></form>
        <p class="auth-links"><button class="text-btn" type="button" data-view="login">Back to log in</button></p></div>`,
    sent: () => `<div class="auth"><h2 tabindex="-1">Check your email</h2><p class="lead">If that address has an account, a reset link is on its way. It works once and lasts 30 minutes.</p><p class="auth-links"><button class="text-btn" type="button" data-view="login">Back to log in</button></p></div>`,
    rides: ridesView
  };

  const SAMPLE = [
    { no: 'TL-270114-0038', date: '2027-01-14', time: '16:30', from: 'George Bush Intercontinental (IAH)', to: 'The Galleria', car: 'Chevrolet Suburban', fare: 14730, tip: 2210, card: '1111' },
    { no: 'TL-261203-0021', date: '2026-12-03', time: '09:00', from: 'River Oaks District', to: 'Texas Medical Center', car: 'Sedan', fare: 8500, tip: 0, card: '1111' },
    { no: 'TL-261112-0009', date: '2026-11-12', time: '18:15', from: 'Discovery Green', to: 'William P. Hobby (HOU)', car: 'Cadillac Escalade', fare: 10773, tip: 1616, card: '1111' }
  ];
  let tab = 'next';
  function ridesView() {
    const all = [...(store.get('tl-mine') || []), ...SAMPLE], today = UI.houstonNow().slice(0, 10);
    const next = all.filter((r) => r.date >= today).sort((a, b) => a.date.localeCompare(b.date)), past = all.filter((r) => r.date < today).sort((a, b) => b.date.localeCompare(a.date));
    const when = (r) => `<p class="when">${fmtDate(r.date, { month: 'short', day: 'numeric', year: 'numeric' })}<small>${fmtTime(r.time)}</small></p>`;
    const ride = (r) => `<li>${when(r)}<p class="what">${esc(r.from)}${r.to ? ` to ${esc(r.to)}` : ''}<small>${esc(r.car)}, ${r.no}</small></p><p class="amt">${money(r.fare + r.tip)}</p></li>`;
    const paid = (r) => `<li>${when(r)}<p class="what">Card ending ${r.card}<small>${r.no}</small></p><p class="amt">${money(r.fare + r.tip)}<small>${r.tip ? `includes ${money(r.tip)} tip` : 'no tip'}</small></p></li>`;
    const list = { next: next.map(ride), past: past.map(ride), paid: all.map(paid) }[tab];
    const tabs = [['next', 'Upcoming'], ['past', 'Past rides'], ['paid', 'Payments']];
    return `<div class="form-page"><div class="main"><h2 tabindex="-1">Jordan's rides</h2>
        <div class="tabs" role="tablist" aria-label="Rides and payments">${tabs.map(([id, l]) => `<button type="button" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="tab-panel" aria-selected="${tab === id}" tabindex="${tab === id ? 0 : -1}">${l}</button>`).join('')}</div>
        <div id="tab-panel" role="tabpanel" aria-labelledby="tab-${tab}"><ul class="rides">${list.join('') || '<li><p>No rides booked yet.</p></li>'}</ul></div>
        <p class="btn-row"><a class="btn btn-primary" href="book.html">Book a ride</a><button class="btn btn-line" type="button" data-view="login">Log out</button></p></div>
      <aside class="aside"><h3>Need to change a ride?</h3><ul class="rules">
        <li><b>Change it</b><span><a href="${CONTACT.smsHref}">${CONTACT.sms}</a></span><p>Text us, or email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.</p></li>
        <li><b>Cancel it</b><span><a href="${CONTACT.tel}">${CONTACT.phone}</a></span><p>By phone. <a href="cancellation.html">See the refund rules</a>.</p></li></ul></aside></div>`;
  }

  let view = 'login';
  function show(v, focus = true) {
    view = v; box.innerHTML = VIEWS[v]();
    if (focus) { const h = $('h2'); h.tabIndex = -1; h.focus(); }
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.view) show(b.dataset.view);
    if (b.dataset.tab) { tab = b.dataset.tab; show('rides', false); $(`#tab-${tab}`).focus(); }
  });
  box.addEventListener('keydown', (e) => {
    if (!e.target.matches('[role=tab]') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const t = $$('[role=tab]'), i = t.indexOf(e.target), n = t[(i + (e.key === 'ArrowRight' ? 1 : -1) + t.length) % t.length];
    n.click();
  });
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = $('#a-email'), p = $('#a-pass');
    if ($('#a-name')) fieldError($('#a-name'), $('#a-name').value.trim() ? '' : 'Enter your full name.');
    fieldError(m, okMail(m.value) ? '' : 'Enter an email like name@example.com.');
    if ($('#a-phone')) fieldError($('#a-phone'), $('#a-phone').value.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code.');
    if (p) fieldError(p, !p.value ? 'Enter your password.' : view === 'register' && p.value.length < 10 ? 'Use at least 10 characters.' : '');
    const bad = $('[aria-invalid=true]');
    if (bad) return bad.focus();
    show(view === 'reset' ? 'sent' : 'rides');
  });
  show('login', false);
})();
