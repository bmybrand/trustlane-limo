/* Request a quote. The live site emails the office; this prototype only shows the reply. */
(function () {
  const $ = (id) => document.getElementById(id), err = UI.fieldError, type = $('q-type');
  const want = new URLSearchParams(location.search).get('type');
  if (want && [...type.options].some((o) => o.value === want)) type.value = want;
  $('quote').addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) err(e.target, ''); });
  $('quote').addEventListener('submit', (e) => {
    e.preventDefault();
    err(type, type.value ? '' : 'Choose what you need.');
    err($('q-name'), $('q-name').value.trim() ? '' : 'Enter your full name.');
    err($('q-email'), /^\S+@\S+\.\S+$/.test($('q-email').value) ? '' : 'Enter an email like name@example.com.');
    err($('q-phone'), $('q-phone').value.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code.');
    err($('q-trip'), $('q-trip').value.trim() ? '' : 'Tell us about the trip.');
    const bad = document.querySelector('#quote [aria-invalid=true]');
    if (bad) return bad.focus();
    $('quote-box').innerHTML = `<h2 tabindex="-1">We have your request</h2>
      <p class="lead after">This prototype doesn't send anything. On the live site, your details go to the Trustlane office and a copy goes to ${UI.esc($('q-email').value)}.</p>
      <p class="btn-row"><a class="btn btn-line" href="index.html">Back to home</a></p>`;
    document.querySelector('#quote-box h2').focus();
  });
})();
