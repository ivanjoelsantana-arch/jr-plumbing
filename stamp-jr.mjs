// stamp-jr.mjs: stamps site.config.mjs + copy/*.mjs onto templates/jr.
//   first language (English) -> dist/<slug>/index.html
//   every other language     -> dist/<slug>/<code>/index.html  (shares the same assets)
import c from './site.config.mjs';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';

const out = `dist/${c.slug}`, A = `${out}/assets`;
mkdirSync(A, { recursive: true }); mkdirSync(`${out}/_shared`, { recursive: true });

const tpl = readFileSync('templates/jr/page.html', 'utf8');
const codes = Object.keys(c.langs), root = codes[0], others = codes.filter(k => k !== root);
const dirOf = k => (k === root ? '' : `${k}/`);
const urlOf = k => c.siteUrl + dirOf(k);
const rel = (from, to) => (from === root ? '' : '../') + dirOf(to) || './';

const star = '<svg><use href="#star"/></svg>';
const stars = star.repeat(5);
const pad = n => String(n).padStart(2, '0');
const initial = n => n.trim()[0].toUpperCase();
const capsRanges = [[0.44, 0.62], [0.62, 0.8], [0.8, 1.01]];
// Phone numbers in running text never break at their hyphens.
const nw = s => s.replace(/\b(\d{3}-\d{3}-\d{4})\b/g, '<span class="nw">$1</span>');
const b = c.biz;
let warn = 0;

for (const code of codes) {
  const t = c.langs[code];
  const base = code === root ? '' : '../';
  const Q = code === 'fr' ? ['« ', ' »'] : ['“', '”'];
  const said = r => r[code];
  const translated = r => r.src !== 'both' && r.src !== code;

  const reviewCard = r => `<article class="rv"><div class="rv-top"><span class="stars">${stars}</span><svg class="rv-g" role="img" aria-label="Google"><use href="#glogo"/></svg></div><p>${Q[0]}${said(r)}${Q[1]}</p><div class="rv-by"><span class="rv-av">${initial(r.n)}</span><span class="rv-n">${r.n}<small>${translated(r) ? t.ui.rvTranslated : t.ui.rvGoogle}</small></span></div></article>`;
  const miniReview = r => `<figure class="oq-r"><div class="oq-r-top"><span class="stars">${stars}</span><svg class="rv-g" role="img" aria-label="Google"><use href="#glogo"/></svg></div><p>${Q[0]}${said(r)}${Q[1]}</p><cite>${r.n} <small>· Google${translated(r) ? ' · ' + t.ui.miniTranslated : ''}</small></cite></figure>`;

  const blocks = {
    // Root page only: a first-time visitor whose browser asks for another language we have goes straight to it.
    // Choosing a language with the toggle stores jrLang, which turns this off for good.
    LANGJS: code === root
      ? `<script>try{var l=(navigator.language||'').slice(0,2).toLowerCase();if(!localStorage.getItem('jrLang')&&${JSON.stringify(others)}.indexOf(l)>-1){location.replace(l+'/'+location.hash);}}catch(e){}</script>`
      : '',
    HREFLANG: codes.map(k => `<link rel="alternate" hreflang="${c.langs[k].meta.lang}" href="${urlOf(k)}">`).join('\n') +
      `\n<link rel="alternate" hreflang="x-default" href="${urlOf(root)}">\n<link rel="canonical" href="${urlOf(code)}">`,
    LANG: codes.map(k => k === code
      ? `<span class="on" aria-current="true">${k.toUpperCase()}</span>`
      : `<a href="${rel(code, k)}" hreflang="${c.langs[k].meta.lang}" lang="${c.langs[k].meta.lang}" title="${c.langs[k].ui.selfName}" data-lang="${k}">${k.toUpperCase()}</a>`).join(''),
    CAPS: t.hero.caps.map((k, i) => `<div class="hcap" data-from="${capsRanges[i][0]}" data-to="${capsRanges[i][1]}"><div class="k">${k.k}</div><h3>${k.h}</h3></div>`).join('\n      '),
    MARQUEE: (() => { const one = t.marquee.map(m => `<span>${m}<svg><use href="#drop"/></svg></span>`).join(''); return one + one + one + one; })(),
    CALLLOG: t.pain.log.map(l => `<div class="cl ${l.win ? 'win' : 'fail'}"><span class="ic"><svg><use href="#${l.win ? 'check' : 'miss'}"/></svg></span><span><b>${l.who}</b><small>${l.what}</small></span><time>${l.at}</time></div>`).join('\n      '),
    STEPS: t.steps.rows.map(s => `<div class="step" data-reveal><div class="sn">${s.n}</div><h3>${s.h}</h3><p>${nw(s.p)}</p></div>`).join(''),
    SERVICES: t.services.list.map((s, i) => `<li class="sv" data-reveal><span class="sv-n">${pad(i + 1)}</span><span class="sv-h">${s.h}</span><span class="sv-p">${s.p}</span><span class="sv-thumb"><img src="${base}assets/${s.img}.webp" alt="" loading="lazy"></span></li>`).join('\n      '),
    GALLERY: t.gallery.items.map((g, i) => `<figure class="hp"><div class="hp-img"><img src="${base}assets/${g.img}.webp" alt="${g.cap}, ${t.ui.galleryAlt}" loading="lazy"></div><figcaption><span>${pad(i + 1)}</span>${g.cap}</figcaption></figure>`).join(''),
    REVIEWS: t.reviews.list.map(reviewCard).join(''),
    OBJECTIONS: t.objections.list.map((o, i) => `<div class="oq${i === 0 ? ' open' : ''}" data-reveal><button class="oq-btn" aria-expanded="${i === 0}" aria-controls="oq-${i}"><span class="oq-n">${pad(i + 1)}</span><span class="oq-q">${Q[0]}${o.q}${Q[1]}</span><span class="oq-ic" aria-hidden="true"></span></button><div class="oq-panel" id="oq-${i}" role="region"><div class="oq-inner"><p class="oq-a">${nw(o.a)}</p><div class="oq-revs">${o.r.slice(0, 2).map(miniReview).join('')}</div></div></div></div>`).join('\n      '),
  };

  const schema = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Plumber',
    name: b.name, alternateName: ['JR Plomberie', 'JR Plumbing'],
    description: t.meta.description, url: urlOf(code),
    founder: { '@type': 'Person', name: b.owner },
    image: c.siteUrl + 'assets/hero-van.webp', logo: c.siteUrl + 'assets/logo-color.png',
    telephone: '+1-506-233-5768', email: b.email,
    address: { '@type': 'PostalAddress', streetAddress: b.street, addressLocality: b.city, addressRegion: b.prov, postalCode: b.postal, addressCountry: 'CA' },
    geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' }],
    areaServed: b.areaServed.map(name => ({ '@type': 'Place', name })),
    knowsLanguage: ['en', 'fr'],
    sameAs: ['https://www.facebook.com/profile.php?id=61555510862281'],
  });

  const aq = t.area.quote;
  const special = {
    base, stars, schema, q0: Q[0], q1: Q[1],
    areaQuote: said(aq), areaCite: t.ui.areaCite + (translated(aq) ? ' · ' + t.ui.miniTranslated : ''),
    loaderJSON: JSON.stringify(t.ui.loader),
    jsJR: JSON.stringify({ quoteTel: b.quoteTel, email: b.email, lang: code, sms: t.ui.sms }),
    ogImage: c.siteUrl + 'assets/hero-van.webp',
    coords: b.lat.toFixed(4) + '° N · ' + Math.abs(b.lng).toFixed(4) + (code === 'fr' ? '° O' : '° W'),
    /* Google map: the listing by name and street, in the page's language; directions by coordinates */
    mapEmbed: 'https://maps.google.com/maps?q=' + encodeURIComponent('JR Plumbing, ' + b.street + ', ' + b.city + ', ' + b.prov) + '&z=14&hl=' + code + '&output=embed',
    mapDir: 'https://www.google.com/maps/dir/?api=1&destination=' + b.lat + ',' + b.lng,
    mapOpen: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('JR Plumbing ' + b.street + ' ' + b.city + ' ' + b.prov),
  };
  const ctx = { t, biz: b, ...special };
  const get = path => path.split('.').reduce((o, k) => (o == null ? o : o[k]), ctx);

  let html = tpl.replace(/<!--@(\w+)-->/g, (_, k) => { if (!(k in blocks)) throw new Error('missing block ' + k); return blocks[k]; });
  html = html.replace(/\{\{([\w.]+)\}\}/g, (_, k) => { const v = get(k); if (v == null) throw new Error(`[${code}] missing value ${k}`); return String(v); });
  if (/—/.test(html)) { console.warn(`WARNING [${code}]: em dash found in output`); warn++; }

  const dir = `${out}/${dirOf(code)}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}index.html`, html);
  console.log(`stamped ${dir}index.html (${(html.length / 1024).toFixed(1)} KB)`);
}

copyFileSync('engine/premium2.css', `${out}/_shared/premium2.css`);
copyFileSync('engine/premium2.js', `${out}/_shared/premium2.js`);
copyFileSync('templates/jr/site.css', `${A}/site.css`);
copyFileSync('templates/jr/site.js', `${A}/site.js`);
const P = `work/${c.slug}/photos`;
for (const f of readdirSync(P)) copyFileSync(`${P}/${f}`, `${A}/${f}`);
const css = readFileSync('templates/jr/site.css', 'utf8');
if (/#000\b|#fff\b|#000000|#ffffff/i.test(css)) { console.warn('WARNING: pure black or white in site.css'); warn++; }
if (warn) process.exitCode = 1;
