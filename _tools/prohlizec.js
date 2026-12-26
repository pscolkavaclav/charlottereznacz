// Spouští se jen v dočasné testovací kopii stránky.
(async () => {
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  try {
    const images = [...document.images];
    const preview = new Image();
    preview.src = 'assets/img/og.jpg';
    await preview.decode();
    check(preview.naturalWidth===1200 && preview.naturalHeight===630,'Rozměry náhledu sdílení');
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map(img => img.decode().catch(() => { throw Error(img.getAttribute('src')); })));
    await document.fonts.ready;
    check([...document.fonts].every(font => font.status !== 'error'), 'Písma');
    for (const img of images) {
      check(img.offsetWidth && img.offsetHeight, img.src);
      if (img.src.endsWith('.webp')) {
        check(img.naturalWidth === +img.getAttribute('width') && img.naturalHeight === +img.getAttribute('height'), 'Rozměry ' + img.src);
        check(Math.max(img.naturalWidth,img.naturalHeight) <= 1600, img.src);
      }
    }
    const mobile = innerWidth <= 1180;
    const menu = one('.menu-btn');
    check(!!menu.offsetWidth === mobile, 'Menu');
    if (mobile) {
      menu.click();
      check(one('#nav').offsetHeight, 'Otevření menu');
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
      check(!one('#nav').offsetHeight, 'Zavření menu');
    }
    const graph = JSON.parse(one('script[type="application/ld+json"]').textContent)['@graph'];
    const events = graph.filter(x=>x['@type']==='TheaterEvent');
    const more = one('#terminy-vic');
    const expand = () => { if (!more.hidden && more.getAttribute('aria-expanded')==='false') more.click(); };
    check(all('.termin').length <= 8,'Počet karet před rozbalením');
    expand();
    const rows = all('.termin');
    const upcoming = rows.filter(li=>!li.classList.contains('termin-odehrany') && li.dataset.stav!=='Zadáno');
    check(events.length===upcoming.length,'Počet událostí');
    for (const li of upcoming) {
      const event = events.find(x=>x.startDate===li.querySelector('time').dateTime);
      check(event && event.name===li.querySelector('strong').textContent &&
        event.location.name===li.querySelector('.t-misto').firstChild.textContent &&
        event.location.address.addressLocality===li.querySelector('.t-misto small').textContent &&
        !!event.performer===(li.dataset.jiste==='true') &&
        event.offers?.url===li.querySelector('a')?.href,'Shoda události ' + li.id);
    }
    for (const li of rows) {
      const action = li.lastElementChild.getBoundingClientRect();
      check(action.right <= innerWidth+1 && action.left >= 0, 'Vstupenky mimo obrazovku ' + li.id);
      if (li.dataset.stav || li.classList.contains('termin-odehrany')) check(!li.querySelector('.btn'),li.id);
    }
    check(document.documentElement.scrollWidth <= innerWidth+1, 'Přetékání stránky ' + document.documentElement.scrollWidth + '/' + innerWidth);
    const buttons = all('#terminy-mesta button');
    for (const b of buttons.slice(1)) {
      b.click();
      expand();
      const filtered = all('.termin');
      check(filtered.length && filtered.every(li=>li.querySelector('.t-misto small').textContent===b.textContent),'Filtr '+b.textContent);
    }
    buttons[0]?.click();
    expand();
    check(all('.termin').length===rows.length,'Návrat k programu');
    document.body.dataset.test = 'OK-' + innerWidth;
  } catch (e) { document.body.dataset.test = 'Chyba: ' + e.message; }
  return document.body.dataset.test;
})();
