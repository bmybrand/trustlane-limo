/* Writes every page of the site. Run: node src/build.mjs
   The header, menu panel, footer and phone bar live here. Page content is in pages.mjs. Prices come from js/rates.js. */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { root, icon, img, SERVICES, TEL, PHONE, WA, SMS, SMSH, MAIL } from './kit.mjs';
import { pages } from './pages.mjs';

const link = (href, label, here) => `<a href="${href}"${here === href ? ' aria-current="page"' : ''}>${label}</a>`;

const header = (here) => {
  const inServices = here === 'services.html' || SERVICES.some((s) => s.href.split('#')[0] === here);
  return `
<header class="head"><div class="wrap head-row">
  <a class="brand" href="index.html" aria-label="Trustlane Limo home">Trustlane <span>Limo</span></a>
  <nav aria-label="Main"><ul class="menu" id="menu">
    <li class="only-sheet">${link('book.html', 'Book now', here)}</li>
    <li class="only-sheet">${link('quote.html', 'Request a quote', here)}</li>
    <li class="has-mega"><a href="services.html" aria-expanded="false"${inServices ? ' aria-current="page"' : ''}>Services ${icon('chevron-down', 14).replace('class="i"', 'class="i chev"')}</a>
      <div class="mega"><div class="wrap mega-row">
        ${SERVICES.map((s) => `<a href="${s.href}"><span class="pic">${img(s.pic, '', { sizes: '240px' })}</span><b>${s.name}</b><small>${s.note}</small></a>`).join('\n        ')}
      </div></div></li>
    <li>${link('fleet.html', 'Fleet', here)}</li>
    <li>${link('fares.html', 'Fares', here)}</li>
    <li>${link('cancellation.html', 'Cancellation Policy', here)}</li>
    <li>${link('contact.html', 'Contact', here)}</li>
    <li class="only-sheet">${link('account.html', 'My account', here)}</li>
  </ul></nav>
  <div class="head-tools">
    <a class="tool" href="${TEL}" aria-label="Call ${PHONE}" title="Call ${PHONE}">${icon('phone', 20)}</a>
    <a class="tool" href="${WA}" aria-label="WhatsApp ${PHONE}" title="WhatsApp ${PHONE}">${icon('whatsapp', 20)}</a>
    <a class="tool" href="${SMSH}" aria-label="Text ${SMS}" title="Text ${SMS}">${icon('message-square', 20)}</a>
    <a class="tool" href="account.html" aria-label="My account" title="My account">${icon('user', 20)}</a>
  </div>
  <a class="head-quote" href="quote.html">Request a quote</a>
  <a class="btn btn-primary" href="book.html">Book now</a>
  <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">${icon('menu', 24)}</button>
</div></header>`;
};

const footer = (close) => `
<footer class="foot"><div class="wrap">
  ${close ? `<div class="close"><h2>${close}</h2>
    <p class="btn-row"><a class="btn btn-primary" href="book.html">Book now</a><a class="btn btn-line" href="quote.html">Request a quote</a></p></div>` : ''}
  <div class="foot-grid${close ? '' : ' first'}">
    <ul class="foot-contact">
      <li><a href="${TEL}">${icon('phone', 20)}${PHONE} <small>Calls</small></a></li>
      <li><a href="${WA}">${icon('whatsapp', 20)}${PHONE} <small>WhatsApp</small></a></li>
      <li><a href="${SMSH}">${icon('message-square', 20)}${SMS} <small>Texts</small></a></li>
      <li><a href="mailto:${MAIL}">${icon('mail', 20)}${MAIL}</a></li>
    </ul>
    <div class="foot-col"><h3>Services</h3><ul>${SERVICES.map((s) => `<li><a href="${s.href}">${s.short || s.name}</a></li>`).join('')}</ul></div>
    <div class="foot-col"><h3>Trustlane</h3><ul><li><a href="fleet.html">Fleet</a></li><li><a href="fares.html">Fares</a></li><li><a href="contact.html">Contact</a></li><li><a href="account.html">My account</a></li></ul></div>
    <div class="foot-col"><h3>Policies</h3><ul><li><a href="cancellation.html">Cancellation Policy</a></li><li><a href="terms.html">Terms &amp; Conditions</a></li><li><a href="privacy.html">Privacy Policy</a></li><li><a href="credits.html">Photo and map credits</a></li></ul></div>
  </div>
  <div class="foot-legal"><p>Trustlane Limo is a transportation service operated by OMER 2018 LLC.</p><p>Houston, Texas</p></div>
</div></footer>`;

const phoneBar = `
<nav class="phone-bar" aria-label="Contact and booking">
  <a href="${TEL}">${icon('phone', 20)}Call</a><a href="${WA}">${icon('whatsapp', 20)}WhatsApp</a><a href="${SMSH}">${icon('message-square', 20)}Text</a>
  <a class="btn btn-primary" href="book.html">Book now</a>
</nav>`;

const page = (file, p) => `<!DOCTYPE html>
<html lang="en" data-type="service">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
<meta name="theme-color" content="#091329">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="share.jpg">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/onest-latin.woff2" as="font" type="font/woff2" crossorigin>${p.head || ''}
<link rel="stylesheet" href="css/site.css">
</head>
<body${p.bar === false ? ' class="no-bar"' : ''}>
<a class="skip" href="#main">Skip to content</a>
${header(file)}
<main id="main"${p.main || ''}>
${p.body}
</main>
${p.after || ''}
${footer(p.close === undefined ? "Tell us where you're going" : p.close)}
${p.bar === false ? '' : phoneBar}
${['icons', 'rates', 'fare', 'map-data', 'ui', 'map', 'site', ...(p.js || [])].map((s) => `<script src="js/${s}.js"></script>`).join('\n')}
</body>
</html>
`;

for (const [file, p] of Object.entries(pages)) writeFileSync(path.join(root, file), page(file, p).replace(/[ \t]+$/gm, ''));
console.log(Object.keys(pages).length + ' pages written');
