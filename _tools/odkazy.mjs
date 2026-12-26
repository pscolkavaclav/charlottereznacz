import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const curl = promisify(execFile);
const read = f => readFileSync(f, 'utf8');
const data = name => JSON.parse(read('data/' + name + '.json')).filter(x => !x.smazano);
const shows = new Map(data('predstaveni').map(x => [x.id, x]));
const links = new Map();
function add(url, check = () => {}) {
  assert.equal(new URL(url).protocol, 'https:', url);
  if (!links.has(url)) links.set(url, []);
  links.get(url).push(check);
}
for (const [,url] of read('index.html').matchAll(/<a\b[^>]* href="(https?:[^"]+)"/g)) add(url.replaceAll('&amp;', '&'));
for (const show of shows.values()) add(show.url);
for (const name of ['role','skladby','videa','clanky']) {
  for (const x of data(name)) if (x.url) add(x.url);
}
process.env.TZ = 'Europe/Prague';
const months = ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
const forms = new Map();
for (const t of data('terminy')) {
  const show = shows.get(t.predstaveni);
  if (!show || t.stav || new Date(t.den+'T'+t.cas) < Date.now()) continue;
  const [y,m,d] = t.den.split('-').map(Number);
  const when = d + '. ' + m + '. ' + y + '</strong> ' + t.cas;
  if (t.hybernia) {
    // Ověřit prodejní tlačítko u správného času bez vytváření rezervace.
    forms.set(t.hybernia,show.url);
    add(show.url, html => {
      const card = html.split(when)[1]?.split('</form>')[0];
      assert(card?.includes('name="eventid" value="' + t.hybernia + '"') &&
        card.includes('action="https://booking.hybernia.eu/hall"'), 'Nesouhlasí prodej Hybernie ' + when);
    });
  } else if (t.url) {
    add(t.url, html => {
      if (new URL(t.url).hostname === 'www.dmul.cz') {
        const text = html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
        assert(text.includes(d+'. '+months[m-1]+' '+y+' v '+t.cas) &&
          text.toLowerCase().includes(show.nazev.toLowerCase()), 'Jiný termín v Ústí '+t.den);
      }
      if (new URL(t.url).hostname === 'rezervace.plzenskavstupenka.cz') {
        assert(html.includes(t.den + ' ' + t.cas) && html.includes(show.nazev), 'Jiný titul nebo čas ' + t.den + ' ' + t.cas);
      }
    });
  }
}
const queue = [...links];
const errors = [], warnings = [];
// U prodeje v Praze ověř i přechod do správného sálu, bez volby míst.
for (const [id, source] of forms) {
  const params = new URLSearchParams({eventid:id,mrsid:'294',language:'cs-CZ',successredirect:source,failedredirect:source});
  const {stdout} = await curl('curl',['-q','-fsSL','--proto','=https','--max-time','25','-b','',
    '--data',params.toString(),'-o','/dev/null','-w','%{url_effective}','https://booking.hybernia.eu/hall']);
  assert(new URL(stdout).pathname.endsWith('/'+id),'Nelze otevřít prodej Hybernie '+id);
}
console.log('Ověřené prodeje v Praze: '+forms.size);
async function worker() {
  while (queue.length) {
    const [url, checks] = queue.shift();
    try {
      const {stdout} = await curl('curl', ['-q','-sSL','--proto','=https','--max-redirs','6','--connect-timeout','8',
        '--max-time','25','--retry','1','--retry-max-time','30','--compressed','-b','',
        '-A','Mozilla/5.0 (compatible; CharlotteRezna link check)',
        '-w','\n%{http_code}',url], {maxBuffer: 12*1024*1024});
      const code = Number(stdout.slice(-3));
      if ([401,403,429].includes(code)) warnings.push(url + ' – server omezuje automatické ověření (' + code + ')');
      else {
        assert(code >= 200 && code < 300, 'HTTP ' + code);
        assert(!/<title>\s*(404|Page not found|Stránka nenalezena)/i.test(stdout), 'Chybová stránka');
        for (const check of checks) check(stdout);
      }
    } catch (e) { errors.push(url + ' – ' + e.message); }
  }
}
await Promise.all(Array.from({length: 4}, worker));
console.log('Externí adresy: ' + links.size + ', chyb: ' + errors.length + ', neověřeno: ' + warnings.length);
for (const message of [...warnings, ...errors]) console.error(message);
if (errors.length) process.exitCode = 1;
