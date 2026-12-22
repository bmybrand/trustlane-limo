/* Every number the owner can edit lives here. In WordPress these become admin settings. */
(function (root) {
  const RATES = {
    airport: { base: 55, perMile: 3.25 },
    p2p: { base: 45, perMile: 3.5, minimum: 85 },
    hourly: {
      weekday: { rate: 95, minHours: 2 },   // Mon-Thu
      weekend: { rate: 120, minHours: 3 },  // Fri-Sun
      maxHours: 12
    },
    vehicleAdjust: { suburban: 0, escalade: 15, sedan: -10 }, // percent
    stopPerMile: 3,
    waiting: { freeMinutes: 10, perMinute: 2 }, // point-to-point only; sent as a payment link, never charged automatically
    overtimeFreeMinutes: 15, // hourly; past this, all of the overtime is charged at the hourly rate
    childSeat: { price: 20, max: 2 },
    promo: { percent: 15 },
    tips: [10, 15, 20],
    cutoffHours: 8,
    fullRefundHours: 36,
    lateRefundPercent: 60,
    // passengers -> max large checked bags. A missing passenger count does not fit.
    capacity: {
      suburban: { 1: 6, 2: 6, 3: 6, 4: 5, 5: 5, 6: 4 },
      escalade: { 1: 6, 2: 6, 3: 6, 4: 5, 5: 5, 6: 4 },
      sedan: { 1: 2, 2: 2 }
    },
    quoteOnlyDates: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'], // sample
    blockedDates: ['2027-01-15'] // sample
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = RATES;
  else root.RATES = RATES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
