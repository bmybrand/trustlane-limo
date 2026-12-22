/* The words and structure of every page. Build with: node src/build.mjs */
import { R, icon, img, SERVICES, TEL, PHONE, WA, SMS, SMSH, MAIL } from './kit.mjs';

const { airport, p2p, hourly, vehicleAdjust: adj, childSeat, stopPerMile, waiting, overtimeFreeMinutes, cutoffHours, fullRefundHours, lateRefundPercent, promo } = R;
const usd = (n) => `$${n.toFixed(2)}`;
const tel = `<a href="${TEL}">${PHONE}</a>`, mail = `<a href="mailto:${MAIL}">${MAIL}</a>`, sms = `<a href="${SMSH}">${SMS}</a>`;

/* ---------- building blocks ---------- */
const hero = ({ h1, lead, pic, alt, facts = [], btn = '' }) => `
<section class="phero"><div class="wrap grid">
  <div class="phero-copy">
    <h1>${h1}</h1>
    <p class="lead">${lead}</p>
    ${btn ? `<p class="btn-row">${btn}</p>` : ''}
    ${facts.length ? `<dl class="facts">${facts.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>` : ''}
  </div>
  <div class="phero-pic">${img(pic, alt, { sizes: '(max-width: 899px) 100vw, 50vw', eager: true })}</div>
</div></section>`;
const plain = (h1, lead) => `
<section class="phero plain"><div class="wrap grid"><div class="phero-copy"><h1>${h1}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div></div></section>`;
const rules = (rows) => `<ul class="rules">${rows.map(([b, s, p]) => `<li><b>${b}</b><span>${s}</span>${p ? `<p>${p}</p>` : ''}</li>`).join('')}</ul>`;
const split = ({ h2, lead, body = '', pic, alt, wide, id, ground = '' }) => `
<section class="sec ${ground}"${id ? ` id="${id}"` : ''}><div class="wrap split">
  <div class="split-copy"><h2>${h2}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</div>
  <div class="pic split-pic${wide ? ' wide' : ''}">${img(pic, alt, { sizes: '(max-width: 899px) 100vw, 50vw' })}</div>
</div></section>`;

const QA = {
  included: ["What's included in the fare?", `Tax, tolls and parking. Airport rides also include flight monitoring and have no waiting charge. A tip is up to you.`],
  late: ['How late can I book online?', `Up to ${cutoffHours} hours before pickup. For anything sooner, call ${tel}.`],
  cancel: ['What if I need to cancel?', `Call us ${fullRefundHours} hours or more before pickup and you get all of it back. Inside ${fullRefundHours} hours, ${lateRefundPercent}% is refunded. No-shows aren't refunded.`],
  flight: ['What if my flight is cancelled?', 'We reschedule your ride at no charge, subject to availability.'],
  seats: ['Do you have child seats?', `Yes, $${childSeat.price} each and up to ${childSeat.max} per booking, subject to availability. We ask each child's age so the seat is right.`],
  back: ['Can I book the ride back too?', 'Yes. Add a return ride on the first step and pay for both together.'],
  stops: ['Can we stop on the way?', `Yes, up to three stops. Each one adds $${stopPerMile} for every extra mile it puts on the route.`],
  wait: ['What if my chauffeur has to wait?', `The first ${waiting.freeMinutes} minutes are free on city rides, then it's $${waiting.perMinute} a minute. We send a payment link after the ride.`],
  other: ['Can I book for someone else?', "Yes. You get the confirmation, and your chauffeur contacts the passenger."],
  change: ['How do I change a booking?', `Email ${mail} or text ${sms}. Bookings can't be edited online.`]
};
const faq = (h2, keys, ground = '') => `
<section class="sec ${ground}"><div class="wrap faq">
  <div class="faq-head"><h2>${h2}</h2><p class="lead">Anything else? Call ${tel} or text ${sms}.</p></div>
  <div class="faq-list">${keys.map((k) => `<div><h3>${QA[k][0]}</h3><p>${QA[k][1]}</p></div>`).join('')}</div>
</div></section>`;

const PLACE = { downtown: 'Downtown', galleria: 'Galleria', medical: 'Medical Center', energy: 'Energy Corridor', woodlands: 'The Woodlands', katy: 'Katy', 'sugar-land': 'Sugar Land', galveston: 'Galveston', kemah: 'Kemah', cypress: 'Cypress', spring: 'Spring', pearland: 'Pearland', nasa: 'Clear Lake' };
const OSM = '<a class="osm" href="https://www.openstreetmap.org/copyright" rel="noopener">© OpenStreetMap contributors</a>';
const fareMap = ({ h2, lead, service, from, to, first, note }) => `
<section class="dark fmap" data-faremap data-service="${service}" data-to="${to.join(' ')}" data-first="${first}">
  <div class="fmap-map"><div data-map></div><div class="map-fade"></div>${OSM}</div>
  <div class="wrap fmap-grid"><div class="fmap-copy">
    <h2>${h2}</h2><p class="lead">${lead}</p>
    <fieldset class="from"><legend>From</legend><div class="seg">${from.map(([v, l], i) => `<label><input type="radio" name="from" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div></fieldset>
    <div class="fare-list" role="group" aria-label="Choose a destination">${to.map((id) => `<button type="button" data-id="${id}" aria-pressed="false"><span>${PLACE[id]}</span><span class="mi"></span><span class="fare-t"></span></button>`).join('')}</div>
    <p class="small after">${note}</p>
    <p class="btn-row"><a class="btn btn-primary" href="book.html" data-book>Book this ride</a><a class="btn btn-line" href="fares.html">All fares</a></p>
  </div></div>
</section>`;
const suvNote = `Suburban fares, with tax, tolls and parking included. An Escalade adds ${adj.escalade}%. A sedan takes ${Math.abs(adj.sedan)}% off.`;

const offer = `
<section class="offer sec" id="first-ride"><div class="wrap offer-grid">
  <div class="offer-copy"><p class="offer-big" aria-hidden="true">${promo.percent}%</p>
    <div><h2>Get ${promo.percent}% Off Your First Ride</h2><p>We email you a code to use at checkout. Only valid for first booking.</p></div></div>
  <form id="promo-form" novalidate>
    <div class="field"><label for="p-name">Name</label><input id="p-name" autocomplete="name"></div>
    <div class="field"><label for="p-email">Email</label><input id="p-email" type="email" autocomplete="email"></div>
    <button class="btn btn-navy" type="submit">Email me the code</button>
  </form>
</div></section>`;

const STEPS = [
  ['step-flight', 'A traveler watching the runway from an airport window', 'We follow your flight', 'Enter your flight number when you book. If you land early or late, your pickup time moves with the flight.'],
  ['step-baggage', 'An airport baggage claim hall', 'Your chauffeur meets you at baggage claim', 'They wait inside the terminal while you collect your bags. There is no waiting charge on airport rides.'],
  ['step-car', 'A man in a suit walking to a row of black SUVs', 'You walk straight to the car', 'Your chauffeur loads the luggage and drives you to the door. Tolls and parking are already in your fare.']
];

const CARS = [
  ['suburban', 'Chevrolet Suburban', 'Black Chevrolet Suburban with the Houston skyline behind it', '2024 or newer. This is the standard vehicle, so every fare on this site starts from it.'],
  ['escalade', 'Cadillac Escalade', 'Black Cadillac Escalade parked outside a stone building', `Seats and carries as much as the Suburban. The fare is ${adj.escalade}% higher.`],
  ['sedan', 'Sedan', 'Black luxury sedan seen from the side', `For one or two people with up to two checked bags. The fare is ${Math.abs(adj.sedan)}% lower than a Suburban.`]
];
const capOf = (id) => {
  const cap = R.capacity[id], out = [];
  Object.entries(cap).forEach(([p, b]) => { const l = out[out.length - 1]; if (l && l.b === b) l.to = p; else out.push({ from: p, to: p, b }); });
  return out;
};
const seats = (id) => Math.max(...Object.keys(R.capacity[id]).map(Number));
const bags = (id) => Math.max(...Object.values(R.capacity[id]));

const cars = `
<div class="cars" id="cars">${CARS.map(([id, name, alt], i) => `
  <article class="car" data-car="${id}"><a href="fleet.html#${id}">
    <div class="pic">${img('fleet-' + id, alt, { sizes: i ? '(max-width: 899px) 100vw, 42vw' : '(max-width: 899px) 100vw, 58vw' })}</div>
    <div class="car-row"><h3>${name}</h3><p class="spec">${seats(id)} passengers, ${bags(id)} bags</p></div></a>
    <p class="fit" aria-live="polite"></p>
  </article>`).join('')}
  <div class="over" id="over" hidden></div>
</div>`;

/* ---------- pages ---------- */
const home = {
  title: 'Trustlane Limo | Chauffeur car service in Houston',
  desc: 'Chauffeured Suburbans, Escalades and sedans in Houston. Airport transfers, hourly and event rides, with the full fare shown before you book.',
  head: `
<link rel="preload" as="image" href="img/hero-escalade-1440.webp" imagesrcset="img/hero-escalade-1440.webp 1440w, img/hero-escalade-2400.webp 2400w" imagesizes="100vw" media="(min-width: 640px)" type="image/webp">
<link rel="preload" as="image" href="img/hero-escalade-m.webp" media="(max-width: 639px)" type="image/webp">`,
  js: ['home'],
  body: `
<section class="hero">
  <div class="slides" aria-hidden="true">${['escalade', 'suburban', 'airport'].map((n, i) => `
    <picture class="slide${i ? '' : ' on'}"><source media="(max-width: 639px)" srcset="img/hero-${n}-m.webp"><img src="img/hero-${n}-1440.webp" srcset="img/hero-${n}-1440.webp 1440w, img/hero-${n}-2400.webp 2400w" sizes="100vw" width="1440" height="900" alt=""${i ? ' loading="lazy"' : ' fetchpriority="high"'}></picture>`).join('')}
  </div>
  <div class="wrap hero-copy">
    <h1>Your Trust,<br>Our Priority.</h1>
    <p class="lead">Chauffeured Suburbans, Escalades and sedans in Houston. You see the full fare before you book.</p>
    <p class="btn-row"><a class="btn btn-line" href="quote.html">Request a quote</a></p>
  </div>
  <div class="hero-foot"><div class="wrap">
    <div class="slide-nav" role="group" aria-label="Hero photographs">
      ${['Escalade', 'Suburban', 'Airport'].map((n, i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join('')}
      <button type="button" id="slide-pause" aria-label="Pause slideshow">${icon('pause', 18)}</button>
    </div>
    <form class="finder" id="finder" novalidate aria-label="Price your ride">
      <div class="finder-tabs" role="radiogroup" aria-label="Service">
        ${[['airport', 'Airport'], ['p2p', 'Point-to-point'], ['hourly', 'Hourly']].map(([v, l], i) => `<label><input type="radio" name="service" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}
      </div>
      <div class="cells">
        <div class="cell" id="c-pick"><label for="h-pickup">Pickup</label><input id="h-pickup" placeholder="Airport or address"></div>
        <button class="swap" id="h-swap" type="button" aria-label="Swap pickup and drop-off">${icon('arrow-up-down', 18)}</button>
        <div class="cell" id="c-drop"><label for="h-dropoff">Drop-off</label><input id="h-dropoff" placeholder="Airport or address"></div>
        <div class="cell" id="c-hours" hidden><label for="h-hrs">Hours</label><select id="h-hrs"></select></div>
        <div class="cell" id="c-date"><label for="h-date">Date</label><input id="h-date" type="date"></div>
        <div class="cell" id="c-time"><label for="h-time">Time</label><select id="h-time"></select></div>
        <button class="btn btn-primary" type="submit" id="h-go">Book now</button>
      </div>
      <p class="finder-out" id="h-out" aria-live="polite"></p>
    </form>
  </div></div>
</section>

<section class="promise"><div class="wrap">
  <div data-words><h2>Complimentary Flight Monitoring —</h2> <p>We monitor your flight and adjust your pickup time accordingly, at no additional charge.</p></div>
</div></section>

<section class="steps-sec"><div class="wrap steps-grid">
  <div class="steps-copy">
    <div class="sec-head"><h2>Your airport pickup, from landing to the car</h2></div>
    <ol class="route-list" data-steps>${STEPS.map(([pic, alt, h, p], i) => `
      <li${i ? '' : ' class="on"'}><div><h3>${h}</h3><p>${p}</p><div class="pic step-pic">${img(pic, alt, { sizes: '100vw' })}</div></div></li>`).join('')}
    </ol>
  </div>
  <div class="steps-pic"><div class="pic">${STEPS.map(([pic, alt], i) => img(pic, alt, { sizes: '50vw', cls: i ? '' : 'on' })).join('')}</div></div>
</div></section>

<section class="sec paper"><div class="wrap">
  <div class="sec-head"><h2>Chauffeured rides across Houston</h2></div>
  <div class="serve" data-serve>
    <div class="serve-list">${SERVICES.map((s, i) => `
      <a href="${s.href}"${i ? '' : ' class="on"'}><span class="pic">${img(s.pic, s.alt, { sizes: '100vw' })}</span><h3>${s.name}</h3><span class="price">${s.price}</span><p>${s.text}</p></a>`).join('')}
    </div>
    <div class="pic serve-pic" aria-hidden="true">${SERVICES.map((s, i) => img(s.pic, '', { sizes: '42vw', cls: i ? '' : 'on' })).join('')}</div>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="fleet-head">
    <div class="sec-head"><h2>Which vehicle fits your group?</h2><p class="lead">Set your passengers and checked bags to see what has room.</p></div>
    <div class="fit-bar" id="fit-tool"></div>
  </div>
  ${cars}
</div></section>

${fareMap({ h2: 'Airport fares around Houston', lead: 'Choose an airport and a destination to see the route and what it costs.', service: 'airport', from: [['iah', 'IAH'], ['hou', 'Hobby']], to: ['downtown', 'galleria', 'medical', 'woodlands', 'katy', 'galveston'], first: 'galleria', note: suvNote })}

${offer}

${faq('Before you book', ['included', 'late', 'cancel', 'flight', 'seats', 'back'])}`
};

const services = {
  title: 'Chauffeur services in Houston | Trustlane Limo',
  desc: 'Airport transfers, point-to-point and intercity rides, hourly chauffeur, weddings and events, Sprinter and Party Bus in Houston.',
  body: `
${plain('Chauffeur services in Houston', `Book airport, city and hourly rides online and see the fare first. Larger vehicles and long trips are priced by quote.`)}
<section class="sec"><div class="wrap">
  ${[
    ['Airport transfers', 'For arrivals and departures at George Bush Intercontinental and Hobby. We monitor your flight, your chauffeur meets you at baggage claim, and waiting is free.', 0, 'airport'],
    ['Point-to-point and intercity', `One ride, door to door: a dinner in River Oaks, a meeting in the Energy Corridor, a cruise from Galveston. Rides start at $${p2p.minimum}.`, 1, 'p2p'],
    ['Hourly chauffeur', `Keep the car between stops. Monday to Thursday starts at ${hourly.weekday.minHours} hours, and Friday to Sunday at ${hourly.weekend.minHours}.`, 2, 'hourly'],
    ['Weddings and events', 'Priced at the hourly rate for the day of your event. Add up to four vehicles in one booking.', 3, 'hourly'],
    ['Sprinter and Party Bus', "Tell us the date, the route and how many of you there are, and we'll reply with a price. The same goes for long-distance trips, holidays and special dates.", 4, '']
  ].map(([h, p, i, s]) => `
  <div class="svc"><div class="svc-copy"><h2>${h}</h2><p>${p}</p><p class="price">${SERVICES[i].price}</p>
    <p class="btn-row">${s ? `<a class="btn btn-primary" href="book.html?service=${s}">Book ${{ 0: 'an airport ride', 1: 'a city ride', 2: 'by the hour', 3: 'your event' }[i]}</a>` : '<a class="btn btn-primary" href="quote.html">Request a quote</a>'}<a class="link" href="${SERVICES[i].href}" aria-label="More about ${h.toLowerCase()}">Details ${icon('arrow-right', 18)}</a></p></div>
    <a class="pic" href="${SERVICES[i].href}" tabindex="-1" aria-hidden="true">${img(SERVICES[i].pic, '', { sizes: '(max-width: 899px) 100vw, 58vw' })}</a></div>`).join('')}
</div></section>
${faq('Booking a ride', ['included', 'late', 'other', 'change'], 'paper')}`
};

const airportPage = {
  title: 'IAH and Hobby airport car service | Trustlane Limo',
  desc: 'Chauffeured rides to and from IAH and Hobby in Houston. Flight monitoring, baggage-claim pickup and no waiting charge.',
  body: `
${hero({ h1: 'Airport car service for IAH and Hobby', lead: 'Your chauffeur follows your flight, waits at baggage claim and drives you to the door.', pic: 'curb', alt: 'Airport terminal curb at night',
    facts: [['Base fare', `$${airport.base}`], ['Per mile', usd(airport.perMile)], ['Waiting', 'Free']],
    btn: '<a class="btn btn-primary" href="book.html?service=airport">Book an airport ride</a>' })}
<section class="promise"><div class="wrap"><div data-words><h2>Complimentary Flight Monitoring —</h2> <p>We monitor your flight and adjust your pickup time accordingly, at no additional charge.</p></div></div></section>
${split({ h2: 'Landing in Houston', ground: 'paper', lead: 'Baggage-claim pickup is part of every airport fare.', pic: 'step-baggage', alt: 'An airport baggage claim hall',
    body: `<ol class="route-list">
      <li><h3>Book with your flight number</h3><p>We use it to follow the flight. Airport pickups need one.</p></li>
      <li><h3>Collect your bags</h3><p>Your chauffeur is already inside, at baggage claim.</p></li>
      <li><h3>Leave for home or the hotel</h3><p>A late flight or a slow carousel adds nothing to your fare.</p></li></ol>` })}
${split({ h2: 'Flying out', lead: `Choose your own pickup time and we drive you to the terminal. Add a return ride and both are paid together.`, pic: 'step-car', alt: 'A man in a suit walking to a row of black SUVs',
    body: rules([['Extra stops on the way', `$${stopPerMile} a mile`, 'Only for the miles a stop adds to the route.'], ['Child seats', `$${childSeat.price} each`, `Up to ${childSeat.max} per booking, subject to availability.`], ['Online booking closes', `${cutoffHours} hours before`, `For anything sooner, call ${tel}.`]]) })}
${fareMap({ h2: 'Fares from each airport', lead: 'The fare is the same in the other direction when the route is the same length.', service: 'airport', from: [['iah', 'IAH'], ['hou', 'Hobby']], to: ['downtown', 'energy', 'sugar-land', 'spring', 'nasa', 'kemah'], first: 'downtown', note: suvNote })}
${faq('Airport rides', ['flight', 'included', 'cancel', 'seats'])}`
};

const city = {
  title: 'Point-to-point and intercity car service in Houston | Trustlane Limo',
  desc: `Chauffeured rides across Houston and to Galveston, Katy and The Woodlands. $${p2p.base} plus ${usd(p2p.perMile)} a mile, tax and tolls included.`,
  body: `
${hero({ h1: 'City and intercity rides from Houston', lead: 'One chauffeured ride, door to door, across town or out to the coast.', pic: 'hotel', alt: 'Lit entrance of a downtown hotel at night',
    facts: [['Base fare', `$${p2p.base}`], ['Per mile', usd(p2p.perMile)], ['Minimum', `$${p2p.minimum}`]],
    btn: '<a class="btn btn-primary" href="book.html?service=p2p">Book a city ride</a>' })}
${split({ h2: 'Picked up at your own door', lead: 'Your chauffeur calls or texts you before pickup. If you booked for someone else, they contact the passenger.', pic: 'houston-street', alt: 'Black Escalade parked outside a house in a Houston suburb', wide: true,
    body: rules([['Waiting at pickup', `${waiting.freeMinutes} minutes free`, `After that it's $${waiting.perMinute} a minute, paid by link after the ride.`], ['Extra stops', `$${stopPerMile} a mile`, 'Up to three, charged only for the miles they add.'], ['Minimum fare', `$${p2p.minimum}`, 'Short rides cost the minimum, and the vehicle you choose is counted first.']]) })}
${fareMap({ h2: 'Houston to nearby cities', lead: 'Choose where you start and where you want to go.', service: 'p2p', from: [['downtown', 'Downtown'], ['galleria', 'Galleria'], ['medical', 'Medical Center']], to: ['woodlands', 'katy', 'sugar-land', 'cypress', 'kemah', 'galveston'], first: 'galveston', note: suvNote })}
${split({ h2: 'A day on Galveston Island', ground: 'paper', lead: "Take a ride each way, or book by the hour and the car stays while you're at the beach.", pic: 'galveston', alt: 'Galveston pier and beach at dusk',
    body: `<p class="btn-row"><a class="btn btn-primary" href="book.html?service=p2p">Book a ride each way</a><a class="btn btn-line" href="hourly-events.html">See hourly rates</a></p>` })}
${faq('City rides', ['wait', 'stops', 'back', 'cancel'])}`
};

const hourlyPage = {
  title: 'Hourly chauffeur, weddings and events in Houston | Trustlane Limo',
  desc: `Hire a car and chauffeur by the hour in Houston. $${hourly.weekday.rate} an hour Monday to Thursday, $${hourly.weekend.rate} Friday to Sunday.`,
  body: `
${hero({ h1: 'A chauffeur by the hour in Houston', lead: 'The car stays with you between stops, for a day of meetings, a night out or a wedding.', pic: 'hourly', alt: "A driver's hands on the steering wheel in evening traffic",
    facts: [['Monday to Thursday', `$${hourly.weekday.rate} an hour`], ['Friday to Sunday', `$${hourly.weekend.rate} an hour`]],
    btn: '<a class="btn btn-primary" href="book.html?service=hourly">Book by the hour</a>' })}
<section class="sec"><div class="wrap">
  <div class="sec-head"><h2>Work out your hourly fare</h2><p class="lead">The day sets the rate and the shortest booking. Tax, tolls and parking are included.</p></div>
  <div class="calc" data-hourcalc>
    <div class="calc-form">
      <fieldset class="from"><legend>Day</legend><div class="seg"><label><input type="radio" name="day" value="weekday" checked><span>Mon to Thu</span></label><label><input type="radio" name="day" value="weekend"><span>Fri to Sun</span></label></div></fieldset>
      <div data-hours></div>
      <ul class="calc-out" aria-live="polite"></ul>
      <p class="small" data-note></p>
      <div><a class="btn btn-primary" href="book.html?service=hourly">Book by the hour</a></div>
    </div>
    <div class="calc-map">${img('rain', 'City lights through a rainy car window at night', { sizes: '(max-width: 1023px) 100vw, 55vw', cls: 'fill' })}</div>
  </div>
</div></section>
${split({ h2: 'Weddings and events', ground: 'paper', id: 'events', lead: 'You pay the hourly rate for the day, with nothing added for the occasion.', pic: 'wedding', alt: 'A bride smiling through the open window of a car',
    body: rules([['Vehicles in one booking', 'Up to 4', 'Mix Suburbans, Escalades and sedans. Each one can carry its own group.'], ['Weekend minimum', `${hourly.weekend.minHours} hours`, 'Friday, Saturday and Sunday.'], ['Running late', `${overtimeFreeMinutes} minutes free`, 'Past that, the whole extra time is charged at your hourly rate. We send a payment link after the ride.']]) })}
${faq('Hourly bookings', ['included', 'cancel', 'other', 'late'])}`
};

const group = {
  title: 'Sprinter, Party Bus and long-distance rides from Houston | Trustlane Limo',
  desc: 'Ask for a price on a Sprinter or Party Bus in Houston, a long-distance trip, or a ride on a holiday or special date.',
  body: `
${hero({ h1: 'Sprinter, Party Bus and long-distance rides', lead: "Some trips need a price of their own. Send us the plan and we'll reply by email.", pic: 'group', alt: 'Headlights on a country road under an orange sunset',
    btn: `<a class="btn btn-primary" href="quote.html">Request a quote</a><a class="btn btn-line" href="${TEL}">Call ${PHONE}</a>` })}
<section class="sec"><div class="wrap form-page">
  <div class="main"><h2>Trips we price by quote</h2>
    ${rules([['Sprinter', '<a class="link" href="quote.html?type=Sprinter">Ask about a Sprinter</a>', 'For groups that would otherwise need two or three SUVs.'], ['Party Bus', '<a class="link" href="quote.html?type=Party+Bus">Ask about a Party Bus</a>', 'For a night where the ride is part of the plan.'], ['Long-distance trips', '<a class="link" href="quote.html?type=Long-distance+trip">Ask about a long trip</a>', 'For rides well beyond the Houston area.'], ['Holidays and special dates', '<a class="link" href="quote.html?type=Holiday+or+special+date">Ask about a date</a>', "These dates can't be booked online, in any vehicle."]])}
  </div>
  <aside class="aside"><h3>What to send us</h3>
    <ul class="rules"><li><b>Date and time</b></li><li><b>Pickup and drop-off</b></li><li><b>Number of passengers</b></li><li><b>Luggage, if you have a lot</b></li><li><b>Stops along the way</b></li></ul></aside>
</div></section>
${split({ h2: 'Up to 24 people can book online', ground: 'paper', lead: `One booking holds up to four SUVs with ${seats('suburban')} passengers each, and you see the fare right away.`, pic: 'chauffeur', alt: 'Black Suburbans lined up at an airfield', wide: true,
    body: '<p class="btn-row"><a class="btn btn-primary" href="book.html">Book several vehicles</a></p>' })}`
};

const fleet = {
  title: 'Suburban, Escalade and sedan fleet in Houston | Trustlane Limo',
  desc: 'Passenger and luggage capacity for the Chevrolet Suburban, Cadillac Escalade and sedan in the Trustlane Limo fleet.',
  body: `
${plain('Black SUVs and sedans with a chauffeur', 'How many of you are coming, and with how many checked bags? The tables show what each vehicle holds.')}
<section class="sec"><div class="wrap">${CARS.map(([id, name, alt, text], i) => `
  <article class="veh-sec" id="${id}">
    <div class="pic">${img('fleet-' + id, alt, { sizes: '(max-width: 1440px) 100vw, 1280px', eager: !i })}</div>
    <div class="veh-info"><div><h2>${name}</h2><p>${text}</p>
      <p class="btn-row"><a class="btn btn-primary" href="book.html" data-vehicle="${id}">Book ${id === 'escalade' ? 'an Escalade' : id === 'sedan' ? 'a sedan' : 'a Suburban'}</a></p></div>
      <div><table class="cap"><caption class="sr">${name} capacity</caption><thead><tr><th scope="col">Passengers</th><th scope="col" class="r">Checked bags</th></tr></thead>
        <tbody>${capOf(id).map((c) => `<tr><th scope="row">${c.from === c.to ? c.from : `${c.from} to ${c.to}`}</th><td>Up to ${c.b}</td></tr>`).join('')}</tbody></table></div></div>
  </article>`).join('')}
</div></section>
<section class="sec dark"><div class="wrap split"><div class="split-copy"><h2>Need more room?</h2><p class="lead">Put up to four vehicles in one booking, or ask us about a Sprinter or Party Bus.</p>
  <p class="btn-row"><a class="btn btn-primary" href="quote.html?type=Sprinter">Request a quote</a><a class="btn btn-line" href="book.html">Book several vehicles</a></p></div>
  <div class="pic split-pic">${img('sedan-inside', 'Front seats and dashboard of a black sedan', { sizes: '(max-width: 899px) 100vw, 50vw' })}</div></div></section>`,
  close: 'Pick your vehicle and see the fare'
};

const fares = {
  title: 'Houston chauffeur fares and rates | Trustlane Limo',
  desc: `Trustlane Limo fares: airport rides from $${airport.base} plus ${usd(airport.perMile)} a mile, hourly from $${hourly.weekday.rate}. Tax, tolls and parking included.`,
  body: `
${plain('Fares with tax, tolls and parking included', 'Enter two places for an exact fare, or read the full rates below.')}
<section class="sec paper"><div class="wrap">
  <div class="calc" data-calc>
    <form class="calc-form" novalidate><h2 class="h3">Fare calculator</h2>
      <div class="route-fields"><div class="field"><label for="k-from">Pickup</label><input id="k-from" placeholder="Airport or address"></div>
        <div class="field end"><label for="k-to">Drop-off</label><input id="k-to" placeholder="Airport or address"></div></div>
      <ul class="calc-out" aria-live="polite"></ul>
      <p class="small" data-note></p>
      <div><button class="btn btn-primary" type="submit">Book this ride</button></div></form>
    <div class="calc-map"><div data-map></div>${OSM}</div>
  </div>
</div></section>
<section class="sec"><div class="wrap two-tables">
  <div class="rate-wrap"><table><caption>Rates in a Suburban</caption><thead><tr><th scope="col">Service</th><th scope="col" class="r">Rate</th></tr></thead><tbody>
    <tr><th scope="row">Airport transfer<small>No minimum</small></th><td>$${airport.base} + ${usd(airport.perMile)} a mile</td></tr>
    <tr><th scope="row">Point-to-point and intercity<small>$${p2p.minimum} minimum</small></th><td>$${p2p.base} + ${usd(p2p.perMile)} a mile</td></tr>
    <tr><th scope="row">Hourly, Monday to Thursday<small>${hourly.weekday.minHours} hours minimum</small></th><td>$${hourly.weekday.rate} an hour</td></tr>
    <tr><th scope="row">Hourly, Friday to Sunday<small>${hourly.weekend.minHours} hours minimum</small></th><td>$${hourly.weekend.rate} an hour</td></tr>
    <tr><th scope="row">Weddings and events</th><td>Hourly rate</td></tr>
    <tr><th scope="row">Sprinter, Party Bus, long distance<small>Also holidays and special dates</small></th><td><a href="quote.html">By quote</a></td></tr></tbody></table></div>
  <div class="rate-wrap"><table><caption>What changes the fare</caption><thead><tr><th scope="col">Item</th><th scope="col" class="r">Price</th></tr></thead><tbody>
    <tr><th scope="row">Escalade</th><td>+${adj.escalade}%</td></tr>
    <tr><th scope="row">Sedan</th><td>−${Math.abs(adj.sedan)}%</td></tr>
    <tr><th scope="row">Extra stop</th><td>$${stopPerMile} per added mile</td></tr>
    <tr><th scope="row">Child seat<small>Up to ${childSeat.max} per booking</small></th><td>$${childSeat.price} each</td></tr>
    <tr><th scope="row">Waiting, airport rides</th><td>Free</td></tr>
    <tr><th scope="row">Waiting, point-to-point<small>First ${waiting.freeMinutes} minutes free</small></th><td>$${waiting.perMinute} a minute</td></tr>
    <tr><th scope="row">Overtime, hourly rides<small>Free up to ${overtimeFreeMinutes} minutes, then all of it counts</small></th><td>Your hourly rate</td></tr></tbody></table>
    <p class="small after">We never charge waiting or overtime automatically. You get a payment link after the ride.</p></div>
</div></section>
${faq('About the fare', ['included', 'back', 'cancel', 'seats'], 'paper')}`
};

const quote = {
  title: 'Request a quote for a chauffeured ride | Trustlane Limo',
  desc: 'Ask Trustlane Limo in Houston for a price on a Sprinter, Party Bus, long-distance trip, holiday or special date.',
  close: '', js: ['quote'],
  body: `
${plain('Request a quote', 'For long-distance trips, Sprinter, Party Bus, holidays and special dates.')}
<section class="sec"><div class="wrap form-page">
  <div class="main" id="quote-box"><h2 class="sr">Trip details</h2><form class="form" id="quote" novalidate>
    <div class="field"><label for="q-type">What do you need?</label><select id="q-type"><option value="">Select</option><option>Long-distance trip</option><option>Sprinter</option><option>Party Bus</option><option>Holiday or special date</option><option>Something else</option></select></div>
    <div class="field"><label for="q-name">Full name</label><input id="q-name" autocomplete="name"></div>
    <div class="two"><div class="field"><label for="q-email">Email</label><input id="q-email" type="email" autocomplete="email"></div>
      <div class="field"><label for="q-phone">Phone</label><input id="q-phone" type="tel" autocomplete="tel"></div></div>
    <div class="field"><label for="q-trip">Trip details<small>Pickup, drop-off, date, time and number of passengers</small></label><textarea id="q-trip"></textarea></div>
    <div class="field"><label for="q-notes">Notes (optional)</label><textarea id="q-notes" class="short"></textarea></div>
    <div><button class="btn btn-primary" type="submit">Send request</button></div></form></div>
  <aside class="aside"><h3>Rather talk it through?</h3>
    <ul class="rules"><li><b>Call or WhatsApp</b><span>${tel}</span></li><li><b>Text</b><span>${sms}</span></li><li><b>Email</b><span>${mail}</span></li></ul>
    <h3 class="gap">Riding in an SUV or sedan?</h3><p>You can <a href="book.html">book online</a> and see your fare right away.</p></aside>
</div></section>`
};

const contact = {
  title: 'Contact Trustlane Limo in Houston',
  desc: `Call or WhatsApp Trustlane Limo on ${PHONE}, text ${SMS} or email ${MAIL}.`,
  body: `
<section class="phero plain"><div class="wrap"><div class="contact-top"><h1>Contact us in Houston</h1><p class="lead">Call to cancel a ride or to book one that leaves within ${cutoffHours} hours. Email or text to change a booking.</p></div>
  <div class="reach">
    <a href="${TEL}"><span>${icon('phone', 20)}Call</span><b>${PHONE}</b>${icon('arrow-right', 28)}</a>
    <a href="${WA}"><span>${icon('whatsapp', 20)}WhatsApp</span><b>${PHONE}</b>${icon('arrow-right', 28)}</a>
    <a href="${SMSH}"><span>${icon('message-square', 20)}Text</span><b>${SMS}</b>${icon('arrow-right', 28)}</a>
    <a href="mailto:${MAIL}"><span>${icon('mail', 20)}Email</span><b>${MAIL}</b>${icon('arrow-right', 28)}</a>
  </div></div></section>
${split({ h2: 'Last-Minute Bookings — Call Us for 25-Minute Vehicle Availability.', lead: `Online booking closes ${cutoffHours} hours before pickup. Inside that window, a call is the way to get a car.`, pic: 'freeway', alt: 'Light trails on a Houston freeway at night', wide: true,
    body: `<p class="btn-row"><a class="btn btn-primary" href="${TEL}">Call ${PHONE}</a></p>` })}`
};

const cancellation = {
  title: 'Cancellation Policy | Trustlane Limo, Houston',
  desc: `Cancel ${fullRefundHours} hours or more before pickup for a full refund. Trustlane Limo's refund rules for chauffeured rides in Houston.`,
  body: `
${plain('Cancellation Policy', `How much you get back depends on how long before pickup you call us.`)}
<section class="sec"><div class="wrap"><h2 class="sr">Refunds</h2>
  <ul class="refund">
    <li><b>100%</b><h3>${fullRefundHours} hours or more before pickup</h3><p>You get the full amount back.</p></li>
    <li><b>${lateRefundPercent}%</b><h3>Less than ${fullRefundHours} hours before pickup</h3><p>The rest covers the car and chauffeur we held for you.</p></li>
    <li><b>0%</b><h3>No-show</h3><p>If nobody comes to the pickup, there is no refund.</p></li>
  </ul></div></section>
<section class="sec paper"><div class="wrap split">
  <div class="split-copy"><h2>Find your refund deadline</h2><p class="lead">Enter your pickup time in Houston.</p>
    <form class="form deadline" id="deadline" novalidate><div class="two"><div class="field"><label for="d-date">Pickup date</label><input id="d-date" type="date"></div><div class="field"><label for="d-time">Pickup time</label><select id="d-time"></select></div></div>
    <p class="answer" id="d-out" aria-live="polite">Cancel ${fullRefundHours} hours or more before pickup for a full refund.</p></form></div>
  <div class="split-side">${rules([['To cancel', tel, 'Cancellations are by phone.'], ['To change a booking', sms, `Text us or email ${mail}.`], ['If your flight is cancelled', 'Free reschedule', 'We move your ride at no charge, subject to availability.']])}</div>
</div></section>`
};

const legal = (title, name, appendix) => ({
  title: `${title} | Trustlane Limo, Houston`, desc: `${title} for Trustlane Limo, a transportation service operated by OMER 2018 LLC in Houston.`, close: '',
  body: `
${plain(title, 'Effective January 10, 2027')}
<section class="sec"><div class="wrap"><div class="prose"><h2>Waiting for the approved text</h2>
  <p>The owner's approved ${name} (${appendix} of the brief) goes on this page, word for word. It hasn't been supplied yet, so nothing here is final.</p>
  <p>Trustlane Limo is a transportation service operated by OMER 2018 LLC.</p>
  <p>Questions? Email ${mail} or call ${tel}.</p></div></div></section>`
});

const book = {
  title: 'Book a chauffeured ride in Houston | Trustlane Limo', desc: 'Book a chauffeured Suburban, Escalade or sedan in Houston. Choose your trip, see the fare and pay online.',
  close: '', bar: false, js: ['book'], main: ' class="book"',
  body: `
<div class="trip-line" id="trip-line"><div class="wrap"><ol id="steps" aria-label="Booking steps"></ol></div></div>
<div class="wrap book-grid" id="book-grid">
  <form class="panel" id="panel" novalidate></form>
  <aside class="ticket" id="summary" aria-label="Your ride and fare"><div class="ticket-map"><div id="ride-map"></div>${OSM}</div><div id="ticket-body"></div></aside>
</div>`,
  after: `
<div class="mobile-bar" id="mobile-bar">
  <button class="mb-total" type="button" aria-expanded="false" aria-controls="summary"><span>Fare details ${icon('chevron-down', 16)}</span><b id="mb-total">—</b></button>
  <button class="btn btn-primary" type="submit" form="panel" id="mb-next">Continue</button>
</div>`
};

const account = {
  title: 'My account | Trustlane Limo, Houston', desc: 'Log in to see your upcoming and past Trustlane Limo rides and payments.', close: '', js: ['account'],
  body: `
${plain('My account', 'Your rides, receipts and contact details.')}
<section class="sec"><div class="wrap" id="account" aria-live="polite"></div></section>`
};

const CREDITS = [
  ['Cadillac Escalade, home page and fleet', 'MiguelPhoto', 'wnKUCCl1rew'], ['Airplane landing at night', 'Josue Isai Ramos Figueroa', 'n2NBgIx3A28'],
  ['Houston skyline at night', 'Jeswin Thomas', 'DdsXgbHVg7M'], ['Sedan, side view', 'Ilya Godze', 'vp9A1TJ9KoY'], ['Sedan interior', 'Ilya Godze', 'zkaDpwzjUcc'],
  ['Airport curb', 'Jonathan Phillips', 'YpKdKl65K_A'], ['Airport window', 'Spencer Plouzek', '3hyQwNStpDM'], ['Baggage claim', 'Edwin Petrus', 'QoVNNm-JYUM'],
  ['Black SUVs at an airfield', 'Jonah London', 'KDA9cnw8jZw'], ['Houston freeway', 'Manuel Velasquez', '8xg_6QKUzjE'], ['Escalade on a Houston street', 'Kenny Perez', '4Dofvf-eUMs'],
  ['Bride in a car', 'Marius Muresan', 'hcn12YN0ckM'], ['Hands on the wheel', 'why kei', '8e2gal_GIE8'], ['Road at sunset', 'Bryan Dickerson', 'aVhhuHUGWh8'],
  ['Galveston pier', 'Josh Olalde', 'lM6T0Xmxo-A'], ['Hotel entrance', 'Albert Stoynov', 'd_qcnd3CB20'], ['Rainy car window', 'Xingchen Yan', 'cLJkqw9cRRk']
];
const credits = {
  title: 'Photo and map credits | Trustlane Limo, Houston', desc: 'Photographers, licenses and map data used on the Trustlane Limo website.', close: '',
  body: `
${plain('Photo and map credits')}
<section class="sec"><div class="wrap"><div class="prose"><h2>Chevrolet Suburban</h2>
  <p>Photo by Ethan Llamas, from <a href="https://commons.wikimedia.org/wiki/Special:Redirect/page/186623558" rel="noopener">Wikimedia Commons</a>, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>. We cut out the car, recolored it, removed windshield stickers and placed it in front of a Houston skyline by Jeswin Thomas. The edited picture is shared under the same license.</p>
  <h2>Maps and distances</h2><p>Road data <a href="https://www.openstreetmap.org/copyright" rel="noopener">© OpenStreetMap contributors</a>, under the Open Database License. Driving routes were worked out with OSRM.</p>
  <h2>Other photographs</h2><p>Used under the <a href="https://unsplash.com/license" rel="noopener">Unsplash License</a>, cropped and color edited.</p></div>
  <div class="rate-wrap credit-table"><table><caption class="sr">Photographers</caption><thead><tr><th scope="col">Photograph</th><th scope="col" class="r">Photographer</th></tr></thead><tbody>${CREDITS.map(([w, p, id]) => `<tr><th scope="row">${w}</th><td><a href="https://unsplash.com/photos/${id}" rel="noopener">${p}</a></td></tr>`).join('')}</tbody></table></div>
</div></section>`
};

const lost = {
  title: 'Page not found | Trustlane Limo, Houston', desc: 'This page does not exist. Book a ride or go to the Trustlane Limo home page.', close: '',
  body: `
${plain("This page isn't here", 'The address may have changed. These are good places to start again.')}
<section class="sec"><div class="wrap"><p class="btn-row top"><a class="btn btn-primary" href="book.html">Book now</a><a class="btn btn-line" href="index.html">Go to the home page</a></p></div></section>`
};

export const pages = {
  'index.html': home, 'services.html': services, 'airport-transfers.html': airportPage, 'city-rides.html': city, 'hourly-events.html': hourlyPage, 'group-travel.html': group,
  'fleet.html': fleet, 'fares.html': fares, 'quote.html': quote, 'contact.html': contact, 'cancellation.html': cancellation,
  'terms.html': legal('Terms &amp; Conditions', 'Terms &amp; Conditions', 'Appendix A'), 'privacy.html': legal('Privacy Policy', 'Privacy Policy', 'Appendix B'),
  'book.html': book, 'account.html': account, 'credits.html': credits, '404.html': lost
};
