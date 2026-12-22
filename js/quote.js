/* Request a quote. The live site emails the office; this preview only shows the reply. */
(function () {
  const $ = (id) => document.getElementById(id), err = UI.fieldError, form = $('quote'), want = new URLSearchParams(location.search).get('type');
  form.querySelectorAll('[name=type]').forEach((r) => { if (r.value === want) r.checked = true; });
  const at = { date: '', time: '' };
  UI.when(document.querySelector('[data-when=q-when]'), { onChange: (d, t) => { at.date = d; at.time = t; err($('q-when'), ''); } });
  form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) err(e.target, ''); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    err($('q-name'), v('q-name') ? '' : 'Enter your full name.');
    err($('q-phone'), v('q-phone').replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code.');
    err($('q-email'), /^\S+@\S+\.\S+$/.test(v('q-email')) ? '' : 'Enter an email like name@example.com.');
    err($('q-from'), v('q-from') ? '' : 'Enter a pickup.');
    err($('q-to'), v('q-to') ? '' : 'Enter a drop-off.');
    err($('q-when'), at.date ? '' : 'Choose a date.');
    err($('q-pax'), +v('q-pax') > 0 ? '' : 'Enter how many people are riding.');
    const bad = form.querySelector('[aria-invalid=true]');
    if (bad) return bad.focus();
    form.outerHTML = `<div class="card sent" tabindex="-1"><h2>We have your request</h2><p>This preview doesn't send anything. On the live site, your details go to the Trustlane office and an acknowledgment goes to ${UI.esc(v('q-email'))}.</p><p><a class="btn line" href="index.html">Back to home</a></p></div>`;
    document.querySelector('.sent').focus();
  });
})();
