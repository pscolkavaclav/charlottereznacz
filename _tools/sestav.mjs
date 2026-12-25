import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

// Místní čas všech představení včetně přechodu na letní čas.
process.env.TZ = 'Europe/Prague';
const base = 'https://charlotterezna.cz/';
const read = f => readFileSync(f, 'utf8');
const source = read('_src/index.html');
const title = source.match(/<title>(.+?)<\/title>/)[1];
const description = source.match(/name="description" content="([^"]+)"/)[1];
const data = name => JSON.parse(read('data/' + name + '.json')).filter(x => !x.smazano);
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const link = (url, text, attr = '') => {
  assert.equal(new URL(url).protocol, 'https:', url);
  return `<a href="${esc(url)}" target="_blank" rel="noopener"${attr}>${text}</a>`;
};
const schema = 'https://schema.org/';
const person = {
  '@type':'Person', '@id':base+'#charlotte', name:'Charlotte Režná', alternateName:'Charlotte Pščolková',
  url:base, image:base+'assets/img/portret.webp', jobTitle:['muzikálová herečka','zpěvačka','tanečnice'],
  award:['Umělecká cena města Plzně za rok 2021'], alumniOf:{'@type':'EducationalOrganization', name:'Mezinárodní konzervatoř Praha'},
  sameAs:[...new Set([...source.matchAll(/<a href="(https:[^"]+)"/g)].map(m=>m[1]).filter(x=>/instagram\.com|facebook\.com|spotify\.com\/artist|youtube\.com\/channel|djkt\.eu\/lide/.test(x)))]
};
const graph = [
  person,
  {'@type':'WebSite','@id':base+'#web',url:base,name:person.name,inLanguage:'cs',publisher:{'@id':person['@id']}},
  {'@type':'ProfilePage','@id':base+'#profil',url:base,name:title,description,inLanguage:'cs',
   isPartOf:{'@id':base+'#web'},mainEntity:{'@id':person['@id']},image:base+'assets/img/og.jpg'}
];

const shows = new Map(data('predstaveni').map(x => [x.id,x]));
const now = Date.now();
function event(t, p, start, id) {
  const item = {
    '@type':'TheaterEvent', '@id':base+'#'+id, name:p.nazev, startDate:start,
    eventStatus:schema+(t.stav === 'Zrušeno' ? 'EventCancelled' : 'EventScheduled'),
    eventAttendanceMode:schema+'OfflineEventAttendanceMode',
    location:{'@type':'Place',name:p.misto,address:{'@type':'PostalAddress',streetAddress:p.adresa,addressLocality:p.mesto,addressCountry:'CZ'}},
    description:t.jiste ? 'Charlotte Režná v roli: '+p.role+'.' : 'Role '+p.role+' je alternovaná. Účast Charlotte Režné ověřte u divadla.'
  };
  if (t.jiste) item.performer = {'@id':person['@id']};
  if (!t.stav && t.url) item.offers = {'@type':'Offer', url:t.url};
  graph.push(item);
}
function tickets(t,p,label) {
  if (t.stav) return `<span class="t-stav">${esc(t.stav)}</span>`;
  const attr = ` class="btn btn-s" aria-label="Vstupenky: ${esc(p.nazev)} ${label}"`;
  if (t.hybernia) {
    // Hybernia zakládá dočasnou relaci při otevření sálu. Adresu relace neukládáme.
    const fields = {mrsid:294,eventid:t.hybernia,language:'cs-CZ',successredirect:p.url,failedredirect:p.url};
    return '<form method="post" target="_blank" rel="noopener" action="https://booking.hybernia.eu/hall">'+
      Object.entries(fields).map(([k,v])=>`<input type="hidden" name="${k}" value="${esc(v)}">`).join('')+
      `<button type="submit"${attr}>Vstupenky</button></form>`;
  }
  return t.url ? link(t.url,'Vstupenky',attr) : '<span class="t-stav">Bez odkazu</span>';
}
function row(t) {
  const p = shows.get(t.predstaveni);
  const local = t.den+'T'+t.cas;
  const time = new Date(local);
  if (!p || now - time > 7*86400000) return '';
  const start = local + (time.getTimezoneOffset() === -120 ? '+02:00' : '+01:00');
  const id = 'termin-'+t.den+'-'+t.cas.replace(':','');
  const past = time < now;
  if (!past && t.stav !== 'Zadáno') event(t,p,start,id);
  const date = time.toLocaleDateString('cs-CZ');
  const day = ['ne','po','út','st','čt','pá','so'][time.getDay()];
  const state = past && t.stav !== 'Zrušeno' ? 'Odehráno' : t.stav;
  const action = tickets({...t,stav:state},p,date+' v '+t.cas);
  return `<li class="termin" id="${id}" data-jiste="${t.jiste}" data-stav="${esc(t.stav)}">
  <time class="t-datum" datetime="${start}"><b>${date}</b><span>${day} ${t.cas}</span></time>
  <strong class="t-nazev">${esc(p.nazev)}</strong>
  <span class="t-role">${esc(p.role)} <small${t.jiste?' class="jiste"':''}>${t.jiste?'hraje Charlotte':'alternace'}</small></span>
  <span class="t-misto" title="${esc(p.adresa)}">${esc(p.misto)}<small>${esc(p.mesto)}</small></span>
  ${action}
</li>`;
}
const rows = data('terminy').sort((a,b)=>(a.den+a.cas).localeCompare(b.den+b.cas)).map(row).filter(Boolean);
const roles = data('role');
function list(group) {
  return roles.filter(x=>x.skupina===group).map(x=>
    `<li><b>${esc(x.nazev)}</b> ${esc([x.role,x.misto,x.rok].filter(Boolean).join(', '))}</li>`).join('\n');
}
const posters = roles.filter(x=>x.skupina==='plakat').map((x,i) => link(x.url,
  `<img src="${esc(x.obrazek)}" width="${Number(x.sirka)}" height="${Number(x.vyska)}" alt="${esc(x.alt)}" loading="lazy">`+
  `<span class="t"><b>${esc(x.nazev)}</b><small>${esc(x.role)}</small></span>`,
  ` class="plakat${i?'':' hlavni'}${x.foto?' foto':''}"`));
// Stejně jako původní mřížka skládá přebytečné plakáty po dvojicích od konce.
const singles = posters.length>5 && posters.length<10 ? 10-posters.length : posters.length;
const grid = posters.slice(0,singles);
for (let i=singles;i<posters.length;i+=2) grid.push('<div class="dvojice">'+posters[i]+posters[i+1]+'</div>');
const cards = [], articles = [];
for (const x of data('clanky').sort((a,b)=>b.datum.localeCompare(a.datum))) {
  const date = x.datum.split('-').reverse().map(Number).join('. ');
  const by = esc([x.zdroj,x.typ].filter(Boolean).join(', '));
  if (x.hlavni) cards.push(link(x.url,`<h3>${esc(x.nazev)}</h3><p>${by}<time datetime="${esc(x.datum)}">${date}</time></p>`));
  else articles.push(`<li>${link(x.url,esc(x.nazev))} ${by}, ${date}</li>`);
}
const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const slots = {
  title,description,schema:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c'),
  'terminy-list': rows.join('\n'), 'role-plakaty':grid.join('\n'), posters:Math.min(5,grid.length)||1,
  'clanky-hlavni':cards.join('\n'), 'clanky-dalsi':articles.join('\n'), articles:Math.min(4,cards.length)||1,
  media:cards.length+articles.length?'':'hidden ',
  skladby:data('skladby').map(x=>'<li>'+link(x.url,icon('sp')+esc(x.nazev)+'<small>'+esc(x.delka)+'</small>')+'</li>').join('\n'),
  videa:data('videa').map(x=>'<li>'+link(x.url,icon('yt')+'<span>'+esc(x.nazev)+'<small>'+esc(x.popis)+'</small></span>')+'</li>').join('\n')
};
for (const group of ['hraje','drive']) {
  slots['role-'+group]=list(group);
  slots[group]=slots['role-'+group]?'':'hidden';
}
const output = source.replace(/{{([\w-]+)}}/g, (_,key)=>{
  assert(Object.hasOwn(slots,key),key);
  return slots[key];
});
if (process.argv.includes('--check')) {
  assert(output===read('index.html'),'Neaktuální index.html. Spusť node _tools/sestav.mjs');
} else writeFileSync('index.html',output);
