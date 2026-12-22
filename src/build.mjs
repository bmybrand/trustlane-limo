/* Writes every page of the site. Run: node src/build.mjs
   Header and footer live here, page content in pages.mjs and home.mjs. */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { root, icon, btn, brand, TEL, PHONE, WA, SMS, SMSH, MAIL } from './kit.mjs';
import { pages } from './pages.mjs';
import { home } from './home.mjs';

const MENU = [['quote.html', 'Request a Quote'], ['services.html', 'Services'], ['fleet.html', 'Fleet'], ['cancellation.html', 'Cancellation Policy'], ['contact.html', 'Contact']];
const menu = (here) => MENU.map(([h, l]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${l}</a>`).join('');

const mobileTools = `<div class="m-tools">
    <a href="${TEL}" aria-label="Call ${PHONE}"></a><a href="${WA}" aria-label="WhatsApp ${PHONE}"></a><a href="${SMSH}" aria-label="Text ${SMS}"></a>
    <button type="button" class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu"></button></div>`;

const header = (here, isHome) => `
<header class="head${isHome ? ' float' : ''}"><div class="head-in">
  ${brand()}
  <nav id="menu" aria-label="Main">${menu(here)}<a class="only-m" href="login.html">My account</a><a class="btn orange only-m" href="book.html">Book Now</a></nav>
  <div class="tools">${isHome
    ? `<a href="${TEL}" aria-label="Call ${PHONE}">${icon('phone-20')}</a><a href="login.html" aria-label="My account">${icon('user-20')}</a>`
    : `<a href="${TEL}" aria-label="Call ${PHONE}">${icon('contact-phone-42')}</a><a href="${WA}" aria-label="WhatsApp ${PHONE}">${icon('contact-whatsapp-42')}</a><a href="${SMSH}" aria-label="Text ${SMS}">${icon('contact-sms-42')}</a><a href="login.html" aria-label="My account">${icon('contact-user-42')}</a>`}
    ${btn('book.html', isHome ? 'BOOK NOW' : 'Book Now')}</div>
  ${mobileTools}
</div></header>`;

const col = (title, links) => `<div><h2>${title}</h2>${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>`;
const footer = `
<footer class="foot"><div class="foot-in">
  <div class="foot-row">
    <div class="foot-brand">${brand()}<p>Your Trust, Our Priority.</p></div>
    ${col('Ride', [['book.html', 'Book Now'], ['quote.html', 'Request a Quote'], ['services.html', 'Services'], ['fleet.html', 'Fleet']])}
    ${col('Policies', [['cancellation.html', 'Cancellation Policy'], ['terms.html', 'Terms &amp; Conditions'], ['privacy.html', 'Privacy Policy']])}
    ${col('Account', [['login.html', 'Log in'], ['login.html#register', 'Register'], ['account.html', 'My bookings']])}
    ${col('Contact', [['mailto:' + MAIL, MAIL], [TEL, 'Calls / WhatsApp ' + PHONE], [SMSH, 'SMS ' + SMS]])}
  </div>
  <div class="foot-legal"><p>Trustlane Limo is a transportation service operated by OMER 2018 LLC.</p><p>© 2027 Trustlane Limo</p></div>
</div></footer>`;

const page = (file, p) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<meta name="theme-color" content="#060c1a">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/${p.home ? 'onest' : 'manrope'}-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">${(p.css || []).map((c) => `\n<link rel="stylesheet" href="css/${c}.css">`).join('')}
</head>
<body${p.cls ? ` class="${p.cls}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${p.bare ? '' : header(file, p.home)}
<main id="main">
${p.body}
</main>
${p.bare ? '' : p.home ? p.footer : footer}
${p.after || ''}
${['rates', 'fare', 'map-data', 'ui', ...(p.js || [])].map((s) => `<script src="js/${s}.js"></script>`).join('\n')}
</body>
</html>
`;

const all = { 'index.html': home, ...pages };
for (const [file, p] of Object.entries(all)) writeFileSync(path.join(root, file), page(file, p).replace(/[ \t]+$/gm, ''));
console.log(Object.keys(all).length + ' pages written');
