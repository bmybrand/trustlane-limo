/* Log in, register, reset a password. Sample only: nothing typed here is kept or sent. */
(function () {
  const form = document.getElementById('login'), $ = (s) => form.querySelector(s), { icon, fieldError } = UI;
  const field = (id, label, ic, attrs) => `<div class="field"><label for="${id}">${label}</label><div class="box">${icon(ic + '-18')}<input id="${id}" ${attrs}></div></div>`;
  const email = (auto) => field('l-email', 'Email', 'mail', `type="email" placeholder="you@example.com" autocomplete="${auto}"`);
  const VIEWS = {
    login: `<h1 tabindex="-1">Log in</h1><p>See your bookings and payment history.</p>${email('username')}${field('l-pass', 'Password', 'lock', 'type="password" placeholder="••••••••••" autocomplete="current-password"')}
      <button type="button" class="forgot" data-view="reset">Forgot password?</button><button class="btn orange" type="submit">Log in</button><button class="btn line" type="button" data-view="register">Create an account</button>
      <p class="small">You do not need an account to book. If you reset your password, the link works once and expires after 30 minutes.</p>`,
    register: `<h1 tabindex="-1">Create an account</h1><p>Keep your bookings and receipts in one place.</p>${field('l-name', 'Full name', 'user', 'placeholder="Your full name" autocomplete="name"')}${email('email')}${field('l-phone', 'Phone', 'phone', 'type="tel" placeholder="Your phone number" autocomplete="tel"')}${field('l-pass', 'Password, at least 10 characters', 'lock', 'type="password" autocomplete="new-password"')}
      <button class="btn orange" type="submit">Create an account</button><button class="btn line" type="button" data-view="login">I already have an account</button>`,
    reset: `<h1 tabindex="-1">Reset your password</h1><p>We will email you a link that works once and expires after 30 minutes.</p>${email('username')}<button class="btn orange" type="submit">Email me the link</button><button class="btn line" type="button" data-view="login">Back to log in</button>`,
    sent: `<h1 tabindex="-1">Check your email</h1><p>If that address has an account, a reset link is on its way. It works once and expires after 30 minutes.</p><button class="btn line" type="button" data-view="login">Back to log in</button>`
  };
  let view;
  const show = (v, focus = true) => { view = v; form.innerHTML = VIEWS[v]; if (focus) $('h1').focus(); };
  form.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) show(b.dataset.view); });
  form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) fieldError(e.target, ''); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const need = (id, test, msg) => { const f = $(id); if (f) fieldError(f, test(f.value) ? '' : msg); };
    need('#l-name', (v) => v.trim(), 'Enter your full name.');
    need('#l-email', (v) => /^\S+@\S+\.\S+$/.test(v), 'Enter an email like name@example.com.');
    need('#l-phone', (v) => v.replace(/\D/g, '').length >= 10, 'Enter a phone number with area code.');
    need('#l-pass', (v) => (view === 'register' ? v.length >= 10 : v), view === 'register' ? 'Use at least 10 characters.' : 'Enter your password.');
    const bad = $('[aria-invalid=true]');
    if (bad) return bad.focus();
    if (view === 'reset') show('sent'); else location.href = 'account.html';
  });
  show(location.hash === '#register' ? 'register' : 'login', false);
  addEventListener('hashchange', () => show(location.hash === '#register' ? 'register' : 'login'));
})();
