const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/rates.js');
const Fare = require('../js/fare.js')(R);
const one = (o) => Fare.quote({ service: 'airport', legs: [{ miles: 20, stopMiles: 0 }], vehicles: ['suburban'], seats: 0, ...o });

test('airport: $55 + $3.25 a mile, no minimum', () => {
  assert.equal(one({}).fare, 12000);
  assert.equal(one({ legs: [{ miles: 0, stopMiles: 0 }] }).fare, 5500);
});
test('vehicle adjustment: Escalade +15%, Sedan -10%', () => {
  assert.equal(one({ vehicles: ['escalade'] }).fare, 13800);
  assert.equal(one({ vehicles: ['sedan'] }).fare, 10800);
});
test('point-to-point: $45 + $3.50 a mile', () => {
  assert.equal(one({ service: 'p2p' }).fare, 11500);
});
test('point-to-point $85 minimum is applied after the vehicle adjustment', () => {
  const p = (miles, v) => one({ service: 'p2p', legs: [{ miles, stopMiles: 0 }], vehicles: [v] }).fare;
  assert.equal(p(5, 'suburban'), 8500);
  assert.equal(p(5, 'escalade'), 8500);
  assert.equal(p(10, 'escalade'), 9200);
  assert.equal(p(12, 'sedan'), 8500);
});
test('hourly: weekday and weekend rates, minimum hours, vehicle adjustment', () => {
  const h = (date, hours, v = 'suburban') => Fare.quote({ service: 'hourly', date, hours, vehicles: [v], seats: 0 }).fare;
  assert.equal(h('2027-01-11', 2), 19000); // Monday
  assert.equal(h('2027-01-14', 3), 28500); // Thursday
  assert.equal(h('2027-01-15', 3), 36000); // Friday
  assert.equal(h('2027-01-17', 4), 48000); // Sunday
  assert.equal(h('2027-01-11', 1), 19000); // below the 2 hour minimum
  assert.equal(h('2027-01-15', 2), 36000); // below the 3 hour minimum
  assert.equal(h('2027-01-15', 3, 'escalade'), 41400);
  assert.equal(h('2027-01-11', 2, 'sedan'), 17100);
});
test('extra stops: $3 per added mile, no flat fee', () => {
  assert.equal(one({ legs: [{ miles: 20, stopMiles: 4 }] }).fare, 13200);
});
test('child seats: $20 each, two at most', () => {
  assert.equal(one({ seats: 2 }).fare, 16000);
  assert.equal(one({ seats: 5 }).fare, 16000);
});
test('round trip and several vehicles are paid together', () => {
  const legs = [{ miles: 20, stopMiles: 0 }, { miles: 20, stopMiles: 0 }];
  assert.equal(one({ legs }).fare, 24000);
  assert.equal(one({ vehicles: ['suburban', 'sedan'] }).fare, 22800);
});
test('promo: 15% off the combined round-trip fare', () => {
  const q = one({ legs: [{ miles: 20, stopMiles: 0 }, { miles: 20, stopMiles: 0 }], promo: true });
  assert.equal(q.discount, 3600);
  assert.equal(q.total, 20400);
});
test('tip: nothing chosen means $0; percent and custom', () => {
  assert.equal(one({}).tip, 0);
  assert.equal(one({ tip: 0 }).tip, 0);
  assert.equal(one({ tip: 20 }).total, 14400);
  assert.equal(one({ tip: 'custom', tipCustom: 25 }).total, 14500);
  assert.equal(one({ tip: 'custom', tipCustom: -5 }).tip, 0);
});
test('the lines shown always add up to the total', () => {
  for (const v of ['suburban', 'escalade', 'sedan'])
    for (const service of ['airport', 'p2p'])
      for (const miles of [0.3, 5.5, 13.7, 28.9, 61.1]) {
        const q = one({ service, vehicles: [v, 'sedan'], seats: 1, promo: true, tip: 15, legs: [{ miles, stopMiles: 2.3 }, { miles, stopMiles: 0 }] });
        assert.equal(q.lines.reduce((s, l) => s + l.cents, 0), q.total);
      }
});
test('capacity table, every combination', () => {
  const max = { suburban: [6, 6, 6, 5, 5, 4], escalade: [6, 6, 6, 5, 5, 4], sedan: [2, 2] };
  for (const v of Object.keys(max))
    for (let p = 1; p <= 8; p++)
      for (let b = 0; b <= 8; b++)
        assert.equal(Fare.fits(v, p, b).ok, p <= max[v].length && b <= max[v][p - 1], `${v} ${p} passengers ${b} bags`);
});
test('8-hour cutoff, quote-only dates and blocked dates', () => {
  const now = '2027-01-10T08:00';
  assert.equal(Fare.dateStatus('2027-01-10', '15:45', now), 'lastminute');
  assert.equal(Fare.dateStatus('2027-01-10', '16:00', now), 'ok');
  assert.equal(Fare.dateStatus('2027-01-09', '16:00', now), 'past');
  assert.equal(Fare.dateStatus('2027-01-15', '16:00', now), 'blocked');
  assert.equal(Fare.dateStatus('2027-01-01', '16:00', '2026-12-20T08:00'), 'quote');
});
test('reservation number uses the pickup date', () => {
  assert.equal(Fare.reservation('2027-01-10', 42), 'TL-270110-0042');
});
