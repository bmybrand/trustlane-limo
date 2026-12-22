import { readFileSync } from 'node:fs';
/* Home page, from the 1920px "Home" frame. */
import { R, icon, img, btn, brand, TEL, PHONE, SMS, SMSH, MAIL } from './kit.mjs';
const { airport, p2p, hourly } = R;
const CARS = [['suburban', 'Chevrolet Suburban', 6], ['escalade', 'Cadillac Escalade', 6], ['sedan', 'Executive Sedan', 2]];
const thumb = (c, w, h) => img(c + '-small', w, h, '', '');

const hero = `
<section class="hero" id="hero" data-car="suburban">
  <div class="hero-sky" aria-hidden="true"></div>
  <img class="hero-jet" src="img/jet.webp" width="287" height="182" alt="">
  <div class="hero-cars">${CARS.map(([c, n], i) => `<img src="img/${c}.webp" width="1140" height="641" alt="${n}" data-car="${c}"${i ? ' loading="lazy"' : ' class="on" fetchpriority="high"'}>`).join('')}</div>
  <div class="hero-text"><h1>Your Trust, Our Priority.</h1><p>Private rides to and from IAH and Hobby, with your full fare shown before you pay.</p>
    <div>${btn('book.html', 'BOOK NOW')}${btn('quote.html', 'REQUEST A QUOTE', 'glass')}</div></div>

  <div class="switch" id="switch">
    <button class="switch-tab" type="button" aria-expanded="false" aria-label="Show vehicle names">${icon('switch-chevrons', 13, 12)}</button>
    <div role="radiogroup" aria-label="Vehicle">${CARS.map(([c, n, p], i) => `<label><input type="radio" name="hero-car" value="${c}"${i ? '' : ' checked'}><span class="card3">${thumb(c, 112, 63)}<span class="card3-t"><b>${n}</b><small>Up to ${p} passengers</small></span><span class="sr">${n}</span></span></label>`).join('')}</div>
  </div>

  <form class="bar" id="bar" novalidate>
    <div class="bar-top">
      <div class="seg" role="radiogroup" aria-label="Service">${[['airport', 'Airport transfer'], ['p2p', 'Point-to-point'], ['hourly', 'Hourly']].map(([v, l], i) => `<label><input type="radio" name="service" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div>
      <div class="bar-opts">
        <label class="mini-check" id="b-round-l"><input type="checkbox" id="b-round">Add a return trip</label>
        <button type="button" id="b-stop">${icon('plus-18')}Add a stop</button>
        <div class="pax"><button type="button" id="b-pax" aria-expanded="false" aria-controls="b-pax-pop" aria-label="Passengers and checked bags">${icon('bar-person', 13, 20)}<span id="b-pax-n">2</span>${icon('bar-bag', 14, 20)}<span id="b-bags-n">0</span>${icon('bar-chevron', 11, 20)}</button><div class="pax-pop" id="b-pax-pop" hidden></div></div>
      </div>
    </div>
    <div class="bar-row">
      <div class="cell c-car"><label for="b-car">Vehicle</label><div class="line">${icon('bar-car-20')}<select id="b-car">${CARS.map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select></div></div>
      <i class="rule"></i>
      <div class="cell c-from"><label for="b-from">Pickup</label><div class="line">${icon('plane-20')}<input id="b-from" placeholder="Enter an address or hotel"></div></div>
      <button class="swap" type="button" id="b-swap" aria-label="Swap pickup and drop-off">${icon('bar-swap', 57, 49)}</button>
      <div class="cell c-to" id="b-to-c"><label for="b-to">Drop-off</label><div class="line">${icon('bar-pin-20')}<input id="b-to" placeholder="Enter an address or hotel"></div></div>
      <div class="cell c-to" id="b-hrs-c" hidden><label for="b-hrs">Hours</label><div class="line">${icon('bar-calendar-20')}<select id="b-hrs"></select></div></div>
      <i class="rule"></i>
      <div class="cell c-when"><span class="lb" id="b-when-lb">Date and time</span><div class="line when" data-when="b-when">${icon('bar-calendar-20')}</div></div>
      <button class="btn orange" type="submit" id="b-go">See my fare</button>
    </div>
    <div class="bar-extra" id="b-extra" hidden></div>
    <p class="bar-note" id="b-note" aria-live="polite">$${airport.base} plus $${airport.perMile} a mile in a Suburban, tax and tolls included. Add a drop-off to see your fare.</p>
  </form>
</section>`;

const promise = `
<section class="promise in"><h2>Complimentary Flight Monitoring —</h2><p>We monitor your flight and adjust your pickup time accordingly, at no additional charge.</p></section>`;

const greet = `
<section class="greet in">${img('airport-dusk', 1536, 1024)}<div><h2 class="h56">We meet you at baggage claim.</h2><p>You never wait for your ride. We wait for you.</p></div></section>`;

const mini = (n) => `<span class="mini">${icon('mini-person-12')}${n}</span><span class="mini">${icon('mini-bag-12')}${n}</span>`;
// the journey map sits in the page, not in an <img>, so its route can be drawn and driven
const journey = readFileSync(new URL('../img/journey-map.svg', import.meta.url), 'utf8').trim()
  .replace('<svg ', '<svg aria-hidden="true" preserveAspectRatio="xMinYMid slice" ')
  .replace('stroke-width="4" stroke-linecap="round"', 'class="j-way" pathLength="1" $&')
  .replace('<path opacity="0.13"', '<path class="j-halo" opacity="0.13"')
  .replace('<path d="M352.5 134', '<path class="j-car" d="M352.5 134');
const how = `
<section class="how in"><div class="split"><h2 class="h56">How it works</h2><p>A few simple steps. A smoother journey.</p></div>
<ol>
  <li><div class="pane pane-1"><div class="itin">
      <p class="stop a">Washington Dulles Airport</p><p class="stop b">Downtown Washington, DC</p><p class="ex">Example itinerary · 2 guests</p>
      <ul>${[['sedan', 'Executive Sedan', 3], ['suburban', 'Chevrolet Suburban', 6], ['escalade', 'Cadillac Escalade', 6]].map(([c, n, k], i) => `<li><label><input type="radio" name="how-car" value="${c}"${i ? '' : ' checked'}>${thumb(c, 70, 40)}<span><b>${n}</b><span class="minis">${mini(k)}</span></span></label></li>`).join('')}</ul>
      <p class="rev">Review your quote before booking</p></div></div>
    <h3>1.Book your ride</h3><p>Choose your pickup, destination, travel time and preferred vehicle. Review your quote and confirm your reservation.</p></li>
  <li><div class="pane pane-2"><div class="board"><p><span>Arrivals</span><span>Example</span></p><ul><li class="now"><span>NEW YORK</span><span>LANDED</span></li><li><span>CHICAGO</span><span>13:50</span></li><li><span>MIAMI</span><span>14:05</span></li></ul></div>
      <div class="sign"><small>Trustlane Limo</small><b>M. Johnson</b><small>Meet &amp; greet · example</small></div></div>
    <h3>2.Meet your chauffeur</h3><p>Follow the confirmed pickup instructions and meet your professional chauffeur at the agreed location.</p></li>
  <li><div class="pane pane-3">${journey}<div><b>Washington, DC</b><small>Illustrative route · Private transfer</small></div></div>
    <h3>3.Enjoy your journey</h3><p>Relax in your private vehicle while your chauffeur takes you to your destination.</p></li>
</ol>
<p class="how-act">${btn('book.html', 'BOOK YOUR RIDE')}<a href="contact.html">Contact reservations</a></p></section>`;

const card = (cls, pic, h, p, price, sub, href, label = 'BOOK NOW', kind = 'orange', art = '') => `
  <article class="${cls}">${pic ? img(pic, ...(pic === 'service-airport' ? [1792, 768] : [1024, 1280])) : ''}${art}<div class="cap"><h3>${h}</h3><p>${p}</p></div><div class="foot-r"><p><b>${price}</b><small>${sub}</small></p>${btn(href, label, kind)}</div></article>`;
const services = `
<section class="serve"><div class="in"><div class="split"><div><span class="tag">SERVICES</span><h2 class="h56">Where Can We Take You?</h2></div><p>Rates shown are for the Chevrolet Suburban. Tolls, parking and tax are included.</p></div>
<div class="cards">${
  card('c1', 'service-airport', 'Airport Transfers', 'To and from Bush Intercontinental (IAH) and Hobby (HOU), with flight monitoring included.', `$${airport.base} + $${airport.perMile} per mile`, 'No waiting fee', 'book.html?service=airport')}${
  card('c2', 'houston-skyline', 'Point-to-Point and Intercity', 'Across Houston or on to another city.', `$${p2p.base} + $${p2p.perMile.toFixed(2)}`, `per mile, $${p2p.minimum} minimum`, 'book.html?service=p2p')}${
  card('c3', 'cabin-night', 'Hourly', `Keep one vehicle for as long as you need it. Friday to Sunday is $${hourly.weekend.rate} per hour, ${hourly.weekend.minHours}-hour minimum.`, `$${hourly.weekday.rate} / hour`, `Mon to Thu, ${hourly.weekday.minHours}-hour min.`, 'book.html?service=hourly')}${
  card('c3', 'wedding', 'Weddings and Events', 'Arrivals, photos and the ride home, all at our hourly rates.', `From $${hourly.weekday.rate} / hour`, `$${hourly.weekend.rate} Fri to Sun`, 'book.html?service=hourly')}${
  card('c3 bus', '', 'Sprinter and Party Bus', 'Larger groups and nights out. Tell us your plans and we will price them.', 'By quote', 'Also for holidays', 'quote.html?type=Sprinter', 'GET A QUOTE', 'white', `<div class="buses">${img('party-bus', 283, 160)}${img('sprinter', 197, 111)}</div>`)}
</div></div></section>`;

const step = (id, label, v, min, max) => `<div class="fit"><label for="${id}">${label}</label><div><button type="button" data-step="-1" data-for="${id}" aria-label="Fewer: ${label}">${icon('fit-minus', 52, 50)}</button><input id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}"><button type="button" data-step="1" data-for="${id}" aria-label="More: ${label}">${icon('fit-plus', 52, 50)}</button></div></div>`;
const fleet = `
<section class="pick" id="fleet"><div class="pick-in">
  <div class="pick-head"><span class="tag">OUR FLEET</span><h2>Which vehicle fits your group?</h2><p>Set your passengers and checked bags to see what has room.</p></div>
  <div class="tabs"><div role="radiogroup" aria-label="Vehicle">${CARS.map(([c, n, p], i) => `<label><input type="radio" name="fleet-car" value="${c}"${i ? '' : ' checked'}><span class="card3">${thumb(c, 112, 63)}<span class="card3-t"><b>${n}</b><small>Up to ${p} passengers</small></span></span></label>`).join('')}</div>
    <div class="fits">${step('f-pax', 'Passengers', 6, 1, 14)}${step('f-bags', 'Checked bags', 4, 0, 14)}</div></div>
  <p class="over" id="f-over" role="status" hidden></p>
  <div class="detail" id="detail"></div>
</div></section>`;

const DEST = [['downtown', 'Downtown'], ['galleria', 'Galleria'], ['medical', 'Medical Center'], ['woodlands', 'The Woodlands'], ['katy', 'Katy'], ['galveston', 'Galveston']];
const fares = `
<section class="fares" id="fares">
  <div class="fmap"><img src="img/houston-fares.svg" width="950" height="989" alt="" id="fmap-base"><div id="fmap-live" hidden></div><span class="pin" id="fmap-a" style="left:53.79%;top:25.18%">IAH</span><span class="pin to" id="fmap-b" style="left:42.84%;top:50.56%">Galleria</span></div>
  <div class="ftext"><h2>Airport fares around Houston</h2><p class="flead">Choose an airport and a destination to see the route and what it costs.</p>
    <fieldset><legend>From</legend><div class="seg2">${[['iah', 'IAH'], ['hou', 'Hobby']].map(([v, l], i) => `<label><input type="radio" name="from" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div></fieldset>
    <ul id="flist">${DEST.map(([id, n]) => `<li><button type="button" data-id="${id}" aria-pressed="${id === 'galleria'}"><i></i><span>${n}</span><small></small><b></b></button></li>`).join('')}</ul>
    <p class="fnote">Suburban fares, with tax, tolls and parking included. An Escalade adds ${R.vehicleAdjust.escalade}%. A sedan takes ${-R.vehicleAdjust.sedan}% off.</p>
    <p class="fact"><a class="btn amber" href="book.html" id="fbook">Book this ride</a>${btn('fares.html', 'All fares', 'blue')}</p></div>
</section>`;

const signup = `
<section class="signup in" id="offer"><div class="offer-t"><span>Only valid for first booking</span><h2>Get 15% Off Your First Ride</h2><p>We email you a single-use code. On a round trip, the 15% comes off the combined fare.</p></div>
  <form id="promo-form" novalidate><div><div class="pf"><label for="p-name">Name</label><input id="p-name" placeholder="Your full name" autocomplete="name"></div><div class="pf"><label for="p-email">Email address</label><input id="p-email" type="email" placeholder="you@example.com" autocomplete="email"></div></div><button class="btn navy" type="submit">Email me the code</button></form></section>`;

const FAQ = [["What's included in the fare?", 'Tax, tolls and parking. Airport rides also include flight monitoring and have no waiting charge. A tip is up to you.'],
  ['How late can I book online?', `Up to ${R.cutoffHours} hours before pickup. For anything sooner, call <a href="${TEL}">${PHONE}</a>.`],
  ['What if I need to cancel?', `Call us ${R.fullRefundHours} hours or more before pickup and you get all of it back. Inside ${R.fullRefundHours} hours, ${R.lateRefundPercent}% is refunded. No-shows aren't refunded.`],
  ['What if my flight is cancelled?', 'We reschedule your ride at no charge, subject to availability.'],
  ['Do you have child seats?', `Yes, $${R.childSeat.price} each and up to ${R.childSeat.max} per booking, subject to availability. We ask each child's age so the seat is right.`],
  ['Can I book the ride back too?', 'Yes. Add a return ride on the first step and pay for both together.']];
const faq = `
<section class="faq"><div><h2>Before you book</h2><p>Anything else? Call ${PHONE} or text <a href="${SMSH}">${SMS}</a>.</p></div><dl>${FAQ.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl></section>`;

const col = (t, l) => `<div><h3>${t}</h3>${l.map(([h, x]) => `<a href="${h}">${x}</a>`).join('')}</div>`;
const footer = `
<footer class="hfoot"><div class="in">
  <div class="close"><h2>Tell us where you're going</h2><p><a class="btn amber big" href="book.html">Book now</a><a class="btn pale big" href="quote.html">Request a quote</a></p></div>
  <div class="hcols"><div class="hc1">${brand()}<a href="${TEL}">${icon('foot-phone', 20, 31)}${PHONE}<small>Calls</small></a><a href="${SMSH}">${icon('foot-sms', 20, 31)}${SMS}<small>Texts</small></a><a href="mailto:${MAIL}">${icon('foot-mail', 20, 31)}${MAIL}</a></div>
    ${col('Services', [['services.html#airport', 'Airport transfers'], ['services.html#point-to-point', 'City and intercity rides'], ['services.html#hourly', 'Hourly chauffeur'], ['services.html#weddings', 'Weddings and events'], ['services.html#group', 'Sprinter and Party Bus']])}
    ${col('Trustlane', [['fleet.html', 'Fleet'], ['fares.html', 'Fares'], ['contact.html', 'Contact'], ['login.html', 'My account']])}
    ${col('Policies', [['cancellation.html', 'Cancellation Policy'], ['terms.html', 'Terms &amp; Conditions'], ['privacy.html', 'Privacy Policy'], ['credits.html', 'Photo and map credits']])}</div>
  <div class="hlegal"><p>Trustlane Limo is a transportation service operated by OMER 2018 LLC.</p><p>Houston, Texas</p></div>
</div></footer>`;

const popup = `
<dialog class="popup" id="popup" aria-labelledby="pop-h"><div><span class="tag light">FIRST RIDE OFFER</span><h2 id="pop-h">Get 15% Off Your First Ride</h2><p>Leave your name and email, and we will send you a single-use code. Only valid for first booking.</p>
  <div><button class="btn orange" type="button" id="pop-go">EMAIL ME THE CODE</button>${btn('fleet.html', 'SEE OUR VEHICLES', 'outline')}</div></div>
  ${img('open-door', 324, 296)}<button class="pop-x" type="button" aria-label="Close">${icon('close-32')}</button></dialog>`;

export const home = {
  home: true, cls: 'home', css: ['home'], js: ['map', 'home'],
  title: 'Trustlane Limo | Private airport and city rides in Houston',
  desc: 'Private chauffeured rides to and from IAH and Hobby in a Suburban, Escalade or sedan, with your full fare shown before you pay.',
  body: hero + promise + greet + how + services + fleet + fares + signup + faq, footer, after: popup
};
