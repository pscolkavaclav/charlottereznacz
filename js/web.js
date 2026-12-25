(function () {
  /* Sem doplňte adresu služby pro formuláře (např. Formspree). Dokud je prázdná, formulář nic neodesílá. */
  var FORM_URL = '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  /* mobilní menu */
  var btn = $('.menu-btn'), nav = $('#nav');
  var zavri = function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) zavri(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { zavri(); btn.focus(); } });

  /* DATABÁZE — obsah je v data/*.json, popis v data/README.md.
     Záznam s vyplněným „smazano“ zůstává v souboru, na webu se ale neukáže. */
  var tabulka = function (nazev) {
    return fetch('data/' + nazev + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(nazev + ': ' + r.status); return r.json(); })
      .then(function (radky) { return radky.filter(function (z) { return !z.smazano; }); });
  };
  var chyba = function (kam) {
    return function (e) { console.error('Databáze:', e); kam.append(el(/^[OU]L$/.test(kam.tagName) ? 'li' : 'p', '', 'Obsah se nepodařilo načíst. Zkuste prosím stránku obnovit.')); };
  };
  var odkaz = function (url, cls) { var a = el('a', cls); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
  var ikona = function (id) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
    u.setAttribute('href', '#' + id); s.append(u); return s;
  };

  /* role */
  var plakaty = $('#role-plakaty');
  var role = tabulka('role').then(function (r) {
    var skupina = function (s) { return r.filter(function (z) { return z.skupina === s; }); };
    var p = skupina('plakat').map(function (z, i) {
      var a = odkaz(z.url, 'plakat' + (i ? '' : ' hlavni') + (z.foto ? ' foto' : '')), img = el('img'), t = el('span', 't');
      img.loading = 'lazy'; img.alt = z.alt || ''; img.src = z.obrazek;
      t.append(el('b', '', z.nazev), el('small', '', z.role)); a.append(img, t);
      return a;
    });
    /* pět sloupců; co se nevejde, skládá se od konce po dvou nad sebe */
    var dvojic = p.length > 5 && p.length < 10 ? p.length - 5 : 0, volne = p.length - 2 * dvojic;
    plakaty.style.setProperty('--n', Math.min(5, p.length));
    p.slice(0, volne).forEach(function (a) { plakaty.append(a); });
    for (var i = volne; i < p.length; i += 2) { var d = el('div', 'dvojice'); d.append(p[i], p[i + 1]); plakaty.append(d); }
    ['hraje', 'drive'].forEach(function (s) {
      var ul = $('#role-' + s), z = skupina(s);
      ul.parentNode.hidden = !z.length;
      z.forEach(function (x) {
        var li = el('li'); li.append(el('b', '', x.nazev), ' ' + [x.role, x.misto, x.rok].filter(Boolean).join(', ')); ul.append(li);
      });
    });
  }).catch(chyba(plakaty));

  /* skladby a videa */
  var skladby = tabulka('skladby').then(function (r) {
    r.forEach(function (z) {
      var li = el('li'), a = odkaz(z.url); a.append(ikona('i-sp'), z.nazev, el('small', '', z.delka)); li.append(a); $('#skladby').append(li);
    });
  }).catch(chyba($('#skladby')));
  var videa = tabulka('videa').then(function (r) {
    r.forEach(function (z) {
      var li = el('li'), a = odkaz(z.url), s = el('span', '', z.nazev); s.append(el('small', '', z.popis)); a.append(ikona('i-yt'), s); li.append(a); $('#videa').append(li);
    });
  }).catch(chyba($('#videa')));

  /* články: řadí se samy od nejnovějšího; datum "2026-03-01", nebo jen rok "2026" */
  var clanky = tabulka('clanky').then(function (r) {
    var hlavni = $('#clanky-hlavni'), dalsi = $('#clanky-dalsi');
    r.sort(function (a, b) { return a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0; });
    r.forEach(function (z) {
      var zdroj = [z.zdroj, z.typ].filter(Boolean).join(', '), kdy = z.datum.split('-').reverse().map(Number).join('. '), a = odkaz(z.url);
      if (z.hlavni) {
        var p = el('p', '', zdroj), cas = el('time', '', kdy); cas.dateTime = z.datum; p.append(cas);
        a.append(el('h3', '', z.nazev), p); hlavni.append(a);
      } else {
        var li = el('li'); a.textContent = z.nazev; li.append(a, ' ' + zdroj + ', ' + kdy); dalsi.append(li);
      }
    });
    hlavni.style.setProperty('--n', Math.min(4, hlavni.children.length) || 1);
    $('#media').hidden = $('#nav a[href="#media"]').hidden = !r.length;
  }).catch(chyba($('#clanky-hlavni')));

  /* termíny */
  var LIMIT = 7, dny = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
  var list = $('#terminy-list'), vic = $('#terminy-vic'), info = $('#terminy-info'), vyber = $('#terminy-mesta');
  var filtr = '', vse = false;
  var datum = function (t) { return new Date(t.den + 'T' + t.cas + ':00'); };
  /* proběhlé termíny zůstávají týden na konci seznamu, starší se nezobrazí vůbec */
  var TYDEN = 7 * 24 * 60 * 60 * 1000, ted = new Date();
  var probehl = function (t) { return datum(t) < ted; };
  var viditelne = [];

  function radek(t, hlavni, stitek) {
    var d = datum(t), li = el('li', 'termin' + (hlavni ? ' termin-hlavni' : '') + (probehl(t) ? ' termin-odehrany' : ''));
    var cas = el('time', 't-datum'); cas.dateTime = t.den + 'T' + t.cas;
    cas.append(el('b', '', d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear()), el('span', '', dny[d.getDay()] + ' ' + t.cas.replace(/^0/, '')));
    if (stitek) cas.lastChild.append(el('span', 't-stitek', '★ ' + stitek));
    var nazev = el('strong', 't-nazev', t.nazev);
    var role = el('span', 't-role', t.role);
    role.append(el('small', t.jiste ? 'jiste' : '', t.jiste ? 'hraje Charlotte' : 'alternace'));
    var misto = el('span', 't-misto', t.misto); misto.append(el('small', '', t.mesto));
    var akce;
    if (probehl(t)) akce = el('span', 't-stav', 'Odehráno');
    else if (t.stav) akce = el('span', 't-stav', t.stav);
    else {
      akce = el('a', 'btn btn-s', 'Vstupenky'); akce.href = t.url; akce.target = '_blank'; akce.rel = 'noopener';
      akce.setAttribute('aria-label', 'Vstupenky: ' + t.nazev + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. v ' + t.cas);
    }
    li.append(cas, nazev, role, misto, akce);
    return li;
  }
  function vykresli() {
    var v = viditelne.filter(function (t) { return !filtr || t.mesto === filtr; });
    var hlavni = v.filter(function (t) { return t.jiste && !probehl(t); })[0];
    var zbytek = v.filter(function (t) { return t !== hlavni; });
    list.textContent = '';
    /* zvýrazněný je první termín, kde Charlotte jistě hraje; nemusí být nejbližší ze všech */
    if (hlavni) list.append(radek(hlavni, true, hlavni === v[0] ? 'Nejbližší' : 'Tip'));
    (vse ? zbytek : zbytek.slice(0, LIMIT)).forEach(function (t) { list.append(radek(t)); });
    vic.hidden = zbytek.length <= LIMIT;
    vic.textContent = vse ? 'Zobrazit méně' : 'Všechny termíny (' + v.length + ')';
    vic.setAttribute('aria-expanded', String(vse));
    info.textContent = v.length ? '' : 'Momentálně tu není vypsaný žádný termín.';
  }
  /* výběr města: jen místa, která mají viditelný termín */
  function vykresliMesta() {
    var mesta = [];
    viditelne.forEach(function (t) { if (mesta.indexOf(t.mesto) < 0) mesta.push(t.mesto); });
    if (mesta.length > 1) [''].concat(mesta).forEach(function (m) {
      var b = el('button', '', m || 'Všechna města');
      b.type = 'button'; b.setAttribute('aria-pressed', String(!m));
      b.addEventListener('click', function () {
        filtr = m; vse = false;
        vyber.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        vykresli();
      });
      vyber.append(b);
    });
  }
  vic.addEventListener('click', function () { vse = !vse; vykresli(); });
  var terminy = Promise.all([tabulka('predstaveni'), tabulka('terminy')]).then(function (d) {
    var tituly = {};
    d[0].forEach(function (p) { tituly[p.id] = p; });
    /* termín smazaného představení se nezobrazí */
    viditelne = d[1].filter(function (t) { return tituly[t.predstaveni]; })
      .map(function (t) { return Object.assign({}, tituly[t.predstaveni], t); })
      .filter(function (t) { return ted - datum(t) <= TYDEN; })
      .sort(function (a, b) { return probehl(a) - probehl(b) || datum(a) - datum(b); });
    vykresliMesta(); vykresli();
  }).catch(chyba(info));

  /* obsah přibyl až po načtení, takže odkaz typu …/#media je potřeba dorovnat */
  Promise.all([role, skladby, videa, clanky, terminy]).then(function () {
    var cil = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cil) cil.scrollIntoView({ behavior: 'instant' });
  });

  /* formulář */
  var form = $('#form'), stav = $('#form-stav');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!FORM_URL) { stav.textContent = 'Formulář zatím není zapojený a zpráva se neodeslala. Napište prosím na Instagram @charlotterezna.'; return; }
    stav.textContent = 'Odesílám…';
    fetch(FORM_URL, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); stav.textContent = 'Děkuji, zpráva je odeslaná.'; })
      .catch(function () { stav.textContent = 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu.'; });
  });
  $('#rok').textContent = new Date().getFullYear();
})();
