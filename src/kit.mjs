/* Shared pieces for the page generator. Sizes and colours come from the Figma file; prices from js/rates.js. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const R = createRequire(import.meta.url)('../js/rates.js');
export const TEL = 'tel:+18586954229', PHONE = '858-695-4229', WA = 'https://wa.me/18586954229';
export const SMS = '346-495-0240', SMSH = 'sms:+13464950240', MAIL = 'info@trustlanelimo.com';

/* icon('plane-18') is an 18px file; icon('bar-swap', 57, 49) names its size */
export const icon = (name, w = +name.match(/\d+$/)[0], h = w) => `<img src="img/icons/${name}.svg" width="${w}" height="${h}" alt="">`;
export const img = (name, w, h, alt = '', attrs = 'loading="lazy"') => `<img src="img/${name}.webp" width="${w}" height="${h}" alt="${alt}" ${attrs}>`;
export const btn = (href, label, kind = 'orange', attrs = '') => `<a class="btn ${kind}" href="${href}"${attrs && ' ' + attrs}>${label}</a>`;
export const brand = (href = 'index.html') => `<a class="brand" href="${href}" aria-label="Trustlane Limo home">Trustlane <span>Limo</span></a>`;

export const field = (id, label, ic, attrs = '') => `<div class="field"><label for="${id}">${label}</label><div class="box">${icon(ic + '-18')}<input id="${id}" ${attrs}></div></div>`;
export const whenField = (id, label) => `<div class="field"><span class="lb" id="${id}-lb">${label}</span><div class="box when" data-when="${id}">${icon('calendar-18')}</div></div>`;
export const contactRows = () => [['phone', 'Call or WhatsApp', TEL, PHONE], ['sms', 'Text message', SMSH, SMS], ['mail', 'Email', 'mailto:' + MAIL, MAIL]]
  .map(([i, l, h, t]) => `<a class="talk" href="${h}">${icon(i + '-24')}<span><small>${l}</small><b>${t}</b></span></a>`).join('\n');
