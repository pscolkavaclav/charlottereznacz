import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const run = (...args) => execFileSync(process.execPath,args,{stdio:'inherit'});
const read = f => readFileSync(f,'utf8');
const data = name => JSON.parse(read('data/'+name+'.json'));
process.env.TZ = 'Europe/Prague';
run('--check','js/web.js');
run('_tools/sestav.mjs','--check');
const html = read('index.html');
const base = 'https://charlotterezna.cz/';
const tags = regex => [...html.matchAll(regex)].map(m=>m[1]);
const shows = data('predstaveni');
const ids = new Set(shows.map(x=>x.id));
assert.equal(ids.size,shows.length,'Duplicitní titul');
for (const x of shows) {
  assert(x.id && x.nazev && x.misto && x.mesto && x.role && x.adresa,x.id);
}
const times = new Set(), tickets = new Set();
const events = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])['@graph'];
let expected = 0;
for (const t of data('terminy')) {
  if (t.smazano) continue;
  const key = t.den+'T'+t.cas;
  const instant = new Date(key);
  assert(/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(key) && Number.isFinite(+instant) &&
    instant.toLocaleDateString('sv-SE')===t.den && instant.toTimeString().slice(0,5)===t.cas,key);
  assert(!times.has(key),'Duplicitní termín '+key);
  times.add(key);
  assert(ids.has(t.predstaveni) && typeof t.jiste==='boolean',key);
  assert(['','Zadáno','Vyprodáno','Zrušeno'].includes(t.stav),key);
  assert([t.url,t.hybernia,t.stav,t.bezOdkazu].filter(Boolean).length<=1,key);
  if (t.hybernia) assert(/^\d+$/.test(t.hybernia) && t.predstaveni==='six-praha',key);
  if (t.url) assert.equal(new URL(t.url).protocol,'https:');
  const show = shows.find(x=>x.id===t.predstaveni);
  if (show.smazano || instant < Date.now()) continue;
  const ticket = t.url || t.hybernia;
  if (ticket) {
    assert(!tickets.has(ticket),'Stejná vstupenka pro více večerů '+key);
    tickets.add(ticket);
  } else if (!t.stav) assert(t.bezOdkazu===true,'Chybí vstupenka nebo potvrzení bezOdkazu '+key);
  const event = events.find(x=>x['@type']==='TheaterEvent' && Date.parse(x.startDate)===+instant);
  if (t.stav==='Zadáno') assert(!event,key);
  else {
    expected++;
    assert(event && event.name===show.nazev && event.location.address.streetAddress===show.adresa,key);
    assert.equal(event.eventStatus.endsWith('Cancelled'),t.stav==='Zrušeno');
    assert.equal(event.offers?.url,t.url);
    assert.equal(!!event.performer,t.jiste);
  }
}
assert.equal(events.filter(x=>x['@type']==='TheaterEvent').length,expected);
for (const type of ['WebSite','ProfilePage','Person']) assert.equal(events.filter(x=>x['@type']===type).length,1);
assert(html.includes('<html lang="cs">') && html.includes('<link rel="canonical" href="'+base+'">'));
assert(!/noindex|nofollow|{{|Doplnit:/i.test(html));
assert.equal(tags(/<h1\b/g).length,1);
assert.equal(tags(/<title>([^<]+)<\/title>/g).length,1);
for (const key of ['description','og:title','og:description','og:image','og:url','twitter:card','twitter:image']) {
  assert.equal(tags(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"','g')).length,1,key);
}
assert(html.includes('property="og:url" content="'+base+'"'));
assert(html.includes('property="og:image" content="'+base+'assets/img/og.jpg"'));
assert(read('sitemap.xml').includes('<loc>'+base+'</loc>'));
assert.equal(read('robots.txt').trim(),'User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml');
const anchors = tags(/\sid="([^"]+)"/g);
assert.equal(anchors.length,new Set(anchors).size,'Opakované id');
for (const url of tags(/\shref="#([^"]*)"/g)) assert(anchors.includes(url),'Neplatný cíl #'+url);
for (const tag of tags(/(<a\s[^>]*>)/g)) {
  assert(/href="(?:#[^"]+|https:\/\/[^"]+)"/.test(tag),tag);
  if (tag.includes('https:')) assert(tag.includes('target="_blank"') && tag.includes('rel="noopener"'),tag);
}
const local = f => assert(statSync(f.split('?')[0]).size>0,f);
for (const f of tags(/\s(?:src|href)="(?!#|https:)([^"]+)"/g)) local(f);
for (const sheet of readdirSync('css')) {
  for (const [,f] of read('css/'+sheet).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) local(join('css',f));
}
for (const name of readdirSync('assets/img')) {
  assert(/^[a-z0-9-]+\.webp$/.test(name) || name==='og.jpg',name);
  const bytes = readFileSync('assets/img/'+name);
  if (name==='og.jpg') assert.equal(bytes.readUInt16BE(),0xffd8);
  else {
    assert.equal(bytes.toString('ascii',8,12),'WEBP',name);
    assert(!bytes.includes('EXIF') && !bytes.includes('XMP '),name);
  }
}
const imgs = tags(/(<img\s[^>]*>)/g);
assert(imgs.length>0);
for (const [i,tag] of imgs.entries()) {
  assert(/width="[1-9]\d*"/.test(tag) && /height="[1-9]\d*"/.test(tag),tag);
  assert(tag.includes('alt="') && (tag.includes('.svg"') || /alt="[^"]+"/.test(tag)),tag);
  assert.equal(tag.includes('loading="lazy"'),i>0,tag);
}
const contact = html.match(/<section class="kontakt"[^]*?<\/section>/)[0];
assert(!/mailto:|<form|tel:/.test(contact));
assert(contact.includes('https://www.instagram.com/charlotterezna/') &&
  contact.includes('https://www.facebook.com/charlotte.pscolkova'));
console.log('Data, program, SEO, vnitřní odkazy a obrázky v pořádku.');
run('_tools/rozlozeni.mjs');
run('_tools/odkazy.mjs');
