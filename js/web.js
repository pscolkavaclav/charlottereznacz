(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  /* mobilní menu */
  var btn = $('.menu-btn'), nav = $('#nav');
  var zavri = function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) zavri(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { zavri(); btn.focus(); } });

  /* Program už je v HTML. Filtry přesouvají původní řádky včetně odkazů. */
  const list = $('#terminy-list'), vic = $('#terminy-vic'), info = $('#terminy-info'), vyber = $('#terminy-mesta');
  const ted = Date.now(), tyden = 7 * 86400000;
  const cas = li => Date.parse($('time', li).dateTime);
  const mesto = li => $('.t-misto small', li).textContent;
  const probehl = li => cas(li) < ted;
  const radky = Array.from(list.children).filter(li => ted - cas(li) <= tyden);
  radky.sort((a,b) => probehl(a) - probehl(b) || cas(a) - cas(b));
  for (const li of radky) {
    if (probehl(li)) {
      li.classList.add('termin-odehrany');
      if (li.dataset.stav !== 'Zrušeno') li.lastElementChild.replaceWith(el('span','t-stav','Odehráno'));
    }
  }
  // Mezi sestaveními webu nezobrazuj minulé akce jako nadcházející.
  const schema = $('script[type="application/ld+json"]');
  const data = JSON.parse(schema.textContent);
  data['@graph'] = data['@graph'].filter(x => x['@type'] !== 'TheaterEvent' || Date.parse(x.startDate) >= ted);
  schema.textContent = JSON.stringify(data);

  let filtr = '', vse = false;
  const stitek = el('span','t-stitek','★ Nejbližší představení');
  function vykresli() {
    const v = radky.filter(li => !filtr || mesto(li) === filtr);
    const hlavni = v.find(li => li.dataset.jiste === 'true' && !probehl(li) &&
      !['Zadáno','Zrušeno'].includes(li.dataset.stav));
    const zbytek = v.filter(li => li !== hlavni);
    stitek.parentElement?.classList.remove('termin-hlavni');
    stitek.remove();
    list.replaceChildren();
    if (hlavni) {
      hlavni.classList.add('termin-hlavni');
      hlavni.prepend(stitek);
      list.append(hlavni);
    }
    list.append(...(vse ? zbytek : zbytek.slice(0,7)));
    vic.hidden = zbytek.length <= 7;
    vic.textContent = vse ? 'Zobrazit méně' : 'Všechny termíny (' + v.length + ')';
    vic.setAttribute('aria-expanded', String(vse));
    info.textContent = v.length ? '' : 'Momentálně tu není vypsaný žádný termín.';
  }
  const mesta = [...new Set(radky.map(mesto))];
  if (mesta.length > 1) for (const m of ['', ...mesta]) {
    const b = el('button', '', m || 'Všechna města');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(!m));
    b.addEventListener('click', () => {
      filtr = m;
      vse = false;
      for (const x of vyber.children) x.setAttribute('aria-pressed', String(x === b));
      vykresli();
    });
    vyber.append(b);
  }
  vic.addEventListener('click', () => { vse = !vse; vykresli(); });
  function otevriTermin() {
    const cil = radky.find(li => '#' + li.id === location.hash);
    if (!cil) return;
    if (filtr) vyber.firstElementChild.click();
    vse = true;
    vykresli();
    cil.scrollIntoView();
  }
  vykresli();
  otevriTermin();
  window.addEventListener('hashchange', otevriTermin);
  $('#rok').textContent = new Date().getFullYear();
})();
