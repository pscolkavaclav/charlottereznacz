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

  /* termíny */
  var LIMIT = 7, dny = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
  var list = $('#terminy-list'), vic = $('#terminy-vic'), info = $('#terminy-info');
  var filtr = '', vse = false;
  var datum = function (t) { return new Date(t.den + 'T' + t.cas + ':00'); };
  var budouci = window.TERMINY.filter(function (t) { return datum(t) > new Date(); })
    .sort(function (a, b) { return datum(a) - datum(b); });

  function radek(t, hlavni) {
    var d = datum(t), li = el('li', 'termin' + (hlavni ? ' termin-hlavni' : ''));
    var cas = el('time', 't-datum'); cas.dateTime = t.den + 'T' + t.cas;
    cas.append(el('b', '', d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear()), el('span', '', dny[d.getDay()] + ' ' + t.cas.replace(/^0/, '')));
    var nazev = el('strong', 't-nazev', t.nazev);
    var role = el('span', 't-role', t.role);
    role.append(el('small', t.jiste ? 'jiste' : '', t.jiste ? 'hraje Charlotte' : 'alternace'));
    var misto = el('span', 't-misto', t.misto); misto.append(el('small', '', t.mesto));
    var akce;
    if (t.stav) akce = el('span', 't-stav', t.stav);
    else {
      akce = el('a', 'btn btn-s', 'Vstupenky'); akce.href = t.url; akce.target = '_blank'; akce.rel = 'noopener';
      akce.setAttribute('aria-label', 'Vstupenky: ' + t.nazev + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. v ' + t.cas);
    }
    li.append(cas, nazev, role, misto, akce);
    return li;
  }
  function vykresli() {
    var v = budouci.filter(function (t) { return !filtr || t.mesto === filtr; });
    var hlavni = v.filter(function (t) { return t.jiste; })[0];
    var zbytek = v.filter(function (t) { return t !== hlavni; });
    list.textContent = '';
    if (hlavni) list.append(radek(hlavni, true));
    (vse ? zbytek : zbytek.slice(0, LIMIT)).forEach(function (t) { list.append(radek(t)); });
    vic.hidden = zbytek.length <= LIMIT;
    vic.textContent = vse ? 'Zobrazit méně' : 'Všechny termíny (' + v.length + ')';
    vic.setAttribute('aria-expanded', String(vse));
    info.textContent = v.length ? '' : 'Momentálně tu není vypsaný žádný termín.';
  }
  document.querySelectorAll('[data-mesto]').forEach(function (b) {
    b.addEventListener('click', function () {
      filtr = b.dataset.mesto; vse = false;
      document.querySelectorAll('[data-mesto]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      vykresli();
    });
  });
  vic.addEventListener('click', function () { vse = !vse; vykresli(); });
  vykresli();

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
