/* Content of every page except the home page. */
import { R, icon, img, btn, brand, field, whenField, contactRows, TEL, PHONE, WA, SMS, SMSH, MAIL } from './kit.mjs';
import { createRequire } from 'node:module';
const Fare = createRequire(import.meta.url)('../js/fare.js')(R);
const { airport, p2p, hourly } = R;
const T = (t) => `${t} | Trustlane Limo, Houston`;
const top = (h, p = '') => `<div class="top"><h1>${h}</h1>${p ? `<p class="lead">${p}</p>` : ''}</div>`;

/* ---- services ---- */
const SERVICES = [
  ['airport', 'Airport transfers', 'To and from Bush Intercontinental (IAH) and Hobby (HOU).', ['Complimentary flight monitoring', 'Meet and greet at baggage claim', 'No waiting fee, even when flights are late'], `$${airport.base} + $${airport.perMile} per mile`, 'airport-luggage', 'Chauffeur loading a suitcase into an SUV at the airport', 'airport'],
  ['point-to-point', 'Point-to-point and intercity', 'A direct ride across Houston or to another city.', [`Extra stops at $${R.stopPerMile} per added mile`, `First ${R.waiting.freeMinutes} minutes of waiting are free`], `$${p2p.base} + $${p2p.perMile.toFixed(2)} per mile, $${p2p.minimum} minimum`, 'houston-skyline', 'SUV driving toward the Houston skyline at dusk', 'p2p'],
  ['hourly', 'Hourly chauffeur', 'Keep the car and driver with you for as long as you need.', [`Monday to Thursday: $${hourly.weekday.rate} per hour, ${hourly.weekday.minHours}-hour minimum`, `Friday to Sunday: $${hourly.weekend.rate} per hour, ${hourly.weekend.minHours}-hour minimum`], `From $${hourly.weekday.rate} per hour`, 'cabin-night', 'Leather back seats of an SUV at night', 'hourly'],
  ['weddings', 'Weddings and events', 'Arrivals, photo stops and the ride home on our hourly rates.', ['Book several vehicles in one checkout', 'Holidays and special dates by quote'], 'Hourly rates apply', 'wedding', 'SUV with an open door outside a lit wedding venue', 'hourly']
];
const services = {
  title: T('Services and rates'), desc: 'Airport transfers, point-to-point and intercity rides, hourly chauffeurs and weddings in Houston, with tolls, parking and tax included.',
  body: `<div class="page">${top('Services', 'Every fare includes tolls, parking and tax.')}
<div class="rows">
${SERVICES.map(([id, h, p, list, price, pic, alt, s], i) => `<section class="svc" id="${id}">
  <div class="photo">${img(pic, 1024, 1280, alt, i ? 'loading="lazy"' : 'fetchpriority="high"')}</div>
  <div class="txt"><h2>${h}</h2><p class="lead">${p}</p>
    <ul>${list.map((x) => `<li>${icon('check-18')}${x}</li>`).join('')}</ul>
    <p class="act">${btn('book.html?service=' + s, 'Book Now')}<b>${price}</b></p></div>
</section>`).join('\n')}
</div>
<section class="group" id="group">${icon('users-32')}<div><h2>Sprinter and Party Bus</h2><p>For larger groups, by quote only.</p></div>${btn('quote.html?type=Sprinter', 'Request a Quote')}</section>
</div>`
};

/* ---- fleet ---- */
const bagRows = (t) => {
  const c = R.capacity[t], out = [];
  Object.entries(c).forEach(([p, b]) => { // 1, 2 and 3 passengers share a row; 4, 5 and 6 each get one
    const g = +p <= 3 ? out.find((o) => o.b === b && +o.to <= 3) : null;
    if (g) g.to = p; else out.push({ from: p, to: p, b });
  });
  return out.map((r) => `<tr><th scope="row">${r.from === r.to ? r.from : `${r.from} to ${r.to}`}</th><td>${r.b}</td></tr>`).join('');
};
const adj = (t) => (R.vehicleAdjust[t] ? ` ${R.vehicleAdjust[t] > 0 ? '+' : '−'}${Math.abs(R.vehicleAdjust[t])}%` : '');
const fleet = {
  title: T('Our fleet'), desc: 'Chevrolet Suburban, Cadillac Escalade and Executive Sedan with a chauffeur in Houston. Passenger and checked bag limits for each.',
  body: `<div class="page">${top('Our fleet', 'Passenger counts do not include the chauffeur. Bag limits are for large checked bags.')}
<div class="rows">
${[['suburban', 'Chevrolet Suburban', '2024 or newer. Space for the whole family and their luggage.'], ['escalade', 'Cadillac Escalade', 'The same space with a more formal arrival.'], ['sedan', 'Executive Sedan', 'For one or two travelers with light luggage.']].map(([t, h, p], i) => `<section class="car" id="${t}">
  <div class="photo">${img(t + '-photo', 1536, 864, h, i ? 'loading="lazy"' : 'fetchpriority="high"')}</div>
  <div class="txt"><h2>${h}</h2><p class="lead">${p}</p>
    <table><thead><tr><th scope="col">Passengers</th><th scope="col">Max checked bags</th></tr></thead><tbody>${bagRows(t)}</tbody></table>
    <p class="act">${btn('book.html?vehicle=' + t, 'Book this vehicle')}<span>Standard fare${adj(t)}</span></p></div>
</section>`).join('\n')}
</div>
<p class="muted">Carrying more than this? <a href="contact.html">Contact us</a> before you book.</p>
</div>`
};

/* ---- quote ---- */
const quote = {
  title: T('Request a quote'), desc: 'Request a price for long-distance trips, a Sprinter or Party Bus, holidays and special dates in Houston.', js: ['quote'],
  body: `<div class="page">${top('Request a quote', 'For long-distance trips, Sprinter and Party Bus, holidays and special dates.')}
<div class="quote">
  <form class="card" id="quote" novalidate>
    <fieldset class="chips"><legend>What do you need?</legend><div>${['Long-distance', 'Sprinter', 'Party Bus', 'Holiday or special date'].map((x, i) => `<label><input type="radio" name="type" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}</div></fieldset>
    <div class="two">${field('q-name', 'Full name', 'user', 'placeholder="Your full name" autocomplete="name"')}${field('q-phone', 'Phone', 'phone', 'type="tel" placeholder="Your phone number" autocomplete="tel"')}</div>
    ${field('q-email', 'Email', 'mail', 'type="email" placeholder="you@example.com" autocomplete="email"')}
    <div class="two">${field('q-from', 'Pickup', 'pin', 'placeholder="Address or airport"')}${field('q-to', 'Drop-off', 'pin', 'placeholder="Address or airport"')}</div>
    <div class="two">${whenField('q-when', 'Date and time')}${field('q-pax', 'Passengers', 'users', 'type="number" min="1" inputmode="numeric" placeholder="How many people?"')}</div>
    <div class="field"><label for="q-notes">Notes</label><div class="box area one"><textarea id="q-notes" rows="1" placeholder="Stops, luggage, occasion or anything else"></textarea></div></div>
    <button class="btn orange" type="submit">Send my request</button>
  </form>
  <aside class="side"><h2>Prefer to talk?</h2>${contactRows()}<p>You will get an email acknowledgment as soon as you send your request.</p></aside>
</div></div>`
};

/* ---- cancellation ---- */
const cancellation = {
  title: T('Cancellation policy'), desc: 'Trustlane Limo refunds: 100% at 36 hours or more before pickup, 60% under 36 hours, none for no-shows.',
  body: `<div class="page">${top('Cancellation policy', 'Effective January 10, 2027')}
<div class="refunds">
  <div class="on"><strong>100%</strong><h2>${R.fullRefundHours} hours or more before pickup</h2><p>Full refund of your booking.</p></div>
  <div><strong>${R.lateRefundPercent}%</strong><h2>Less than ${R.fullRefundHours} hours before pickup</h2><p>Partial refund of your booking.</p></div>
  <div><strong>0%</strong><h2>No-show</h2><p>No refund if you do not meet your chauffeur.</p></div>
</div>
<div class="policy">
  <div class="prose">
    <section><h2>How to cancel</h2><p>Call <a href="${TEL}">${PHONE}</a>. Refunds go back to the card you paid with through Square.</p></section>
    <section><h2>If your flight is cancelled</h2><p>We will reschedule your ride at no charge, subject to availability.</p></section>
    <section><h2>If your flight is late</h2><p>There is nothing to do. We monitor your flight and adjust your pickup time accordingly, at no additional charge.</p></section>
    <section><h2>Changes to your booking</h2><p>Request changes by <a href="mailto:${MAIL}">email</a> or <a href="${SMSH}">text</a>. We will send an updated confirmation once a change is approved.</p></section>
  </div>
  <aside class="need"><h2>Need to cancel?</h2><p>Have your reservation number ready. It starts with TL.</p>${btn(TEL, 'Call ' + PHONE)}${btn(SMSH, 'Text ' + SMS, 'line')}</aside>
</div></div>`
};

/* ---- contact ---- */
const contact = {
  title: T('Contact us'), desc: 'Call or WhatsApp 858-695-4229, text 346-495-0240 or email info@trustlanelimo.com about a ride, a quote or a booking.',
  body: `<div class="page">${top('Contact us', 'Questions about a ride, a quote or a booking you already made.')}
<div class="contact">
  <div class="ways">${contactRows()}<p>${icon('clock-18')}<span>Pickup in less than ${R.cutoffHours} hours? Please call, so we can check vehicles for you right away.</span></p></div>
  <section class="last">${img('houston-skyline', 1024, 1280, '', 'fetchpriority="high"')}<h2>Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.</h2><p>${btn(TEL, 'Call ' + PHONE)}${btn(WA, 'Open WhatsApp', 'line')}</p></section>
</div></div>`
};

/* ---- booking, account, log in: the scripts draw the parts that change ---- */
const book = {
  title: T('Book your ride'), desc: 'Book a chauffeured Suburban, Escalade or sedan in Houston. Choose your trip, see the full fare and pay online.',
  cls: 'booking', css: ['book'], js: ['book'],
  body: `<div class="page book" id="book"></div>`,
  after: `<div class="sticky" id="sticky"><p><small>Total, tax included</small><b id="sticky-total">$0.00</b></p><button class="btn orange" type="submit" form="form" id="sticky-next">Continue</button></div>`
};
const account = {
  title: T('My bookings'), desc: 'Your upcoming and past Trustlane Limo rides and payments.', css: ['book'], js: ['account'],
  body: `<div class="page">${top('My bookings').replace('<h1>', '<h1 id="acc-title">')}<div class="account">
  <nav class="acc-menu" aria-label="Account">${[['bookings', 'menu-calendar-20', 'My bookings'], ['payments', 'menu-card-20', 'Payment history'], ['profile', 'menu-user-20', 'Profile'], ['password', 'menu-lock-20', 'Password']].map(([v, i, l]) => `<button type="button" data-view="${v}">${icon(i)}${l}</button>`).join('')}</nav>
  <div id="acc-view"></div></div></div>`
};
const login = {
  title: T('Log in'), desc: 'Log in to see your Trustlane Limo bookings and payment history.', bare: true, css: ['book'], js: ['login'],
  body: `<div class="login"><div class="login-pic">${img('cabin-night', 1024, 1280, '', 'fetchpriority="high"')}${brand()}<p>Your Trust, Our Priority.</p></div><form class="login-form" id="login" novalidate></form></div>`
};

/* ---- pages with no frame in the Figma file, built from its parts ---- */
const PLACES = [['Downtown', 21.3, 11.9], ['Galleria', 28.4, 18.5], ['Medical Center', 25.4, 11.8], ['The Woodlands', 24.2, 42.5], ['Katy', 44.7, 41.3], ['Galveston', 71.1, 42]];
const fareOf = (miles) => '$' + (Fare.quote({ service: 'airport', legs: [{ miles, stopMiles: 0 }], vehicles: ['suburban'] }).fare / 100).toFixed(2);
const table = (head, rows) => `<table class="grid"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const fares = {
  title: T('Fares'), desc: 'Chauffeur rates in Houston with tax, tolls and parking included, and sample airport fares from IAH and Hobby.',
  body: `<div class="page">${top('Fares', 'Rates are for a Chevrolet Suburban, with tax, tolls and parking included.')}
<div class="policy"><div class="prose">
  <section><h2>Rates</h2>${table(['Service', 'Rate'], [['Airport transfer', `$${airport.base} + $${airport.perMile} per mile`], ['Point-to-point', `$${p2p.base} + $${p2p.perMile.toFixed(2)} per mile, $${p2p.minimum} minimum`], ['Hourly, Monday to Thursday', `$${hourly.weekday.rate} per hour, ${hourly.weekday.minHours}-hour minimum`], ['Hourly, Friday to Sunday', `$${hourly.weekend.rate} per hour, ${hourly.weekend.minHours}-hour minimum`], ['Extra stops', `$${R.stopPerMile} per added mile`], ['Child seat', `$${R.childSeat.price} each, up to ${R.childSeat.max}`], ['Cadillac Escalade', `+${R.vehicleAdjust.escalade}%`], ['Executive Sedan', `−${-R.vehicleAdjust.sedan}%`]])}</section>
  <section><h2>Airport fares around Houston</h2>${table(['Destination', 'From IAH', 'From Hobby'], PLACES.map(([n, a, b]) => [n, fareOf(a), fareOf(b)]))}</section>
</div><aside class="need"><h2>See your exact fare</h2><p>Enter your trip and the full price shows before you pay.</p>${btn('book.html', 'Book Now')}${btn('quote.html', 'Request a Quote', 'line')}</aside></div></div>`
};
const legal = (name) => ({
  title: T(name), desc: `${name} for Trustlane Limo, a transportation service operated by OMER 2018 LLC in Houston.`,
  body: `<div class="page">${top(name, 'Effective January 10, 2027')}<div class="prose"><section><h2>Waiting for the approved text</h2><p>The owner's approved ${name} go here word for word. This page has no final wording yet.</p></section>
<section><h2>Questions</h2><p>Email <a href="mailto:${MAIL}">${MAIL}</a> or call <a href="${TEL}">${PHONE}</a>.</p></section></div></div>`
});
const privacy = legal('Privacy Policy');
privacy.body = privacy.body.replace('Privacy Policy go here', 'Privacy Policy goes here');
const credits = {
  title: T('Photo and map credits'), desc: 'Map data and picture credits for the Trustlane Limo website.',
  body: `<div class="page">${top('Photo and map credits')}<div class="prose"><section><h2>Maps and distances</h2><p>Road data <a href="https://www.openstreetmap.org/copyright" rel="noopener">© OpenStreetMap contributors</a>, under the Open Database License. Driving routes were worked out with OSRM.</p></section>
<section><h2>Pictures</h2><p>Vehicle and place pictures come from the design file and are placeholders until licensed photographs replace them.</p></section></div></div>`
};
const lost = {
  title: T('Page not found'), desc: 'This page does not exist. Book a ride or go to the Trustlane Limo home page.',
  body: `<div class="page">${top('Page not found', 'The address may have changed. These are good places to start again.')}<p class="act">${btn('book.html', 'Book Now')}${btn('index.html', 'Go to the home page', 'line')}</p></div>`
};

export const pages = {
  'services.html': services, 'fleet.html': fleet, 'quote.html': quote, 'cancellation.html': cancellation, 'contact.html': contact, 'book.html': book, 'account.html': account, 'login.html': login,
  'fares.html': fares, 'terms.html': legal('Terms &amp; Conditions'), 'privacy.html': privacy, 'credits.html': credits, '404.html': lost
};
