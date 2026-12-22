/* Fare rules from the brief (Dec 11 rates). Works in whole cents so lines always add up. */
(function (root) {
  const create = (R) => {
    const cents = (dollars) => Math.round(dollars * 100);
    const NAMES = { suburban: 'Suburban', escalade: 'Escalade', sedan: 'Sedan' };
    const day = (date) => new Date(date + 'T00:00Z').getUTCDay();
    const isWeekend = (date) => [5, 6, 0].includes(day(date)); // Fri, Sat, Sun
    const hourlyRule = (date) => (date && isWeekend(date) ? R.hourly.weekend : R.hourly.weekday);

    // base + distance (or time), then the vehicle adjustment, then the minimum, then stops
    function rideLines(service, vehicle, { miles = 0, stopMiles = 0, date, hours } = {}) {
      const lines = [];
      const add = (key, label, c) => lines.push({ key, label, cents: c });
      let exact;
      if (service === 'hourly') {
        const rule = hourlyRule(date);
        const h = Math.max(hours || 0, rule.minHours);
        exact = rule.rate * h;
        add('time', `${h} hours at $${rule.rate}`, cents(exact));
      } else {
        const r = R[service];
        exact = r.base + r.perMile * miles;
        add('base', service === 'airport' ? 'Airport base fare' : 'Base fare', cents(r.base));
        add('miles', `${miles} miles at $${r.perMile.toFixed(2)}`, cents(exact) - cents(r.base));
      }
      const pct = R.vehicleAdjust[vehicle];
      let running = cents(exact);
      if (pct) {
        const adjusted = cents((exact * (100 + pct)) / 100);
        add('vehicle', `${NAMES[vehicle]}, ${pct > 0 ? '+' : '−'}${Math.abs(pct)}%`, adjusted - running);
        running = adjusted;
      }
      const min = service === 'hourly' ? 0 : cents(R[service].minimum || 0);
      if (running < min) add('minimum', `Minimum fare, $${min / 100}`, min - running);
      if (stopMiles > 0) add('stops', `Stops, ${stopMiles} miles at $${R.stopPerMile}`, cents(stopMiles * R.stopPerMile));
      return lines;
    }

    function quote({ service, legs, date, hours, vehicles, seats = 0, promo = false, tip = null, tipCustom = 0 }) {
      const rides = service === 'hourly' ? [{ date, hours }] : legs;
      const lines = [];
      rides.forEach((ride, leg) =>
        vehicles.forEach((v, n) =>
          rideLines(service, v, ride).forEach((l) => lines.push({ ...l, leg, vehicle: v, vehicleNo: n }))));
      const n = Math.min(Math.max(seats, 0), R.childSeat.max);
      if (n) lines.push({ key: 'seats', label: `Child seat${n > 1 ? 's' : ''}, ${n}`, cents: n * cents(R.childSeat.price) });
      const fare = lines.reduce((s, l) => s + l.cents, 0);
      const discount = promo ? Math.round((fare * R.promo.percent) / 100) : 0;
      if (discount) lines.push({ key: 'promo', label: `First ride, ${R.promo.percent}% off`, cents: -discount });
      const due = fare - discount;
      const tipCents = tip === 'custom' ? Math.max(0, cents(Number(tipCustom) || 0)) : Math.round((due * (tip || 0)) / 100);
      if (tipCents) lines.push({ key: 'tip', label: tip === 'custom' ? 'Tip' : `Tip, ${tip}%`, cents: tipCents });
      return { lines, fare, discount, due, tip: tipCents, total: due + tipCents };
    }

    function fits(vehicle, passengers, bags) {
      const table = R.capacity[vehicle];
      const maxPassengers = Math.max(...Object.keys(table).map(Number));
      if (passengers > maxPassengers) return { ok: false, reason: `Seats ${maxPassengers} at most` };
      const maxBags = table[passengers];
      if (bags > maxBags) return { ok: false, maxBags, reason: `${maxBags} checked bags at most with ${passengers} passenger${passengers > 1 ? 's' : ''}` };
      return { ok: true, maxBags };
    }

    // All times are Houston wall-clock strings: "2027-01-10T08:00"
    const hoursBetween = (a, b) => (Date.parse(b + 'Z') - Date.parse(a + 'Z')) / 36e5;
    function dateStatus(date, time, now) {
      const lead = hoursBetween(now, `${date}T${time || '23:59'}`);
      if (lead < 0) return 'past';
      if (R.blockedDates.includes(date)) return 'blocked';
      if (R.quoteOnlyDates.includes(date)) return 'quote';
      if (lead < R.cutoffHours) return 'lastminute';
      return 'ok';
    }
    const reservation = (date, n) => `TL-${date.slice(2).replace(/-/g, '')}-${String(n).padStart(4, '0')}`;

    return { quote, fits, dateStatus, hoursBetween, hourlyRule, reservation, NAMES };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = create;
  else root.Fare = create(root.RATES);
})(typeof globalThis !== 'undefined' ? globalThis : this);
