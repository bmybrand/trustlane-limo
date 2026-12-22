/* Shared pieces for the page generator: rates, icons, photographs, contacts, services. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
export const R = require('../js/rates.js');
const win = {};
new Function('window', readFileSync(root + '/js/icons.js', 'utf8'))(win);
export const icon = win.icon;
const SIZES = JSON.parse(readFileSync(root + '/src/img.json', 'utf8'));

export const TEL = 'tel:+18586954229', PHONE = '858-695-4229', WA = 'https://wa.me/18586954229';
export const SMS = '346-495-0240', SMSH = 'sms:+13464950240', MAIL = 'info@trustlanelimo.com';

export const img = (name, alt, { sizes = '100vw', eager = false, cls = '' } = {}) => {
  const s = SIZES[name];
  if (!s) throw new Error('No image ' + name);
  const [w, h] = s[0];
  return `<img${cls ? ` class="${cls}"` : ''} src="img/${name}-${w}.webp" srcset="${s.map(([x]) => `img/${name}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
};

const { airport, p2p, hourly } = R;
export const SERVICES = [
  { href: 'airport-transfers.html', name: 'Airport transfers', note: 'IAH and Hobby', pic: 'curb', alt: 'Airport terminal curb at night',
    text: 'To or from IAH and Hobby, with your flight monitored and your chauffeur waiting at baggage claim.', price: `$${airport.base} + $${airport.perMile.toFixed(2)} a mile` },
  { href: 'city-rides.html', name: 'Point-to-point and intercity', short: 'City and intercity rides', note: 'Houston and nearby cities', pic: 'hotel', alt: 'Lit entrance of a downtown hotel at night',
    text: 'Door to door in Houston, or out to Galveston, Katy and The Woodlands.', price: `$${p2p.base} + $${p2p.perMile.toFixed(2)} a mile` },
  { href: 'hourly-events.html', name: 'Hourly chauffeur', note: `From ${hourly.weekday.minHours} hours`, pic: 'hourly', alt: "A driver's hands on the steering wheel in evening traffic",
    text: 'The car and chauffeur stay with you for meetings, dinners and a day of stops.', price: `From $${hourly.weekday.rate} an hour` },
  { href: 'hourly-events.html#events', name: 'Weddings and events', note: 'Booked by the hour', pic: 'wedding', alt: 'A bride smiling through the open window of a car',
    text: 'Booked at the hourly rate for the day, with as many vehicles as the party needs.', price: `From $${hourly.weekday.rate} an hour` },
  { href: 'group-travel.html', name: 'Sprinter and Party Bus', note: 'Groups and long distance', pic: 'group', alt: 'Headlights on a country road under an orange sunset',
    text: 'For larger groups, long-distance trips, holidays and special dates.', price: 'By quote' }
];
