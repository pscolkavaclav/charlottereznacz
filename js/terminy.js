/* TERMÍNY — jediné místo, kde se upravují představení.
   Proběhlé termíny se na webu skrývají samy.

   den, cas   "2027-01-19", "19:00"
   jiste      true  = divadlo uvádí Charlotte jmenovitě / roli nikdo nealternuje
              (bez)  = role je alternovaná, konkrétní večer může hrát kolegyně
   stav       "Vyprodáno" / "Zadáno" (uzavřené představení) → místo tlačítka se ukáže stav

   Zdroje ověřeny 25. 12. 2026: djkt.eu, dmul.cz, hybernia.eu, i-divadlo.cz */
(function () {
  var PLZEN = 'Plzeň', USTI = 'Ústí nad Labem', PRAHA = 'Praha';
  var tituly = {
    dracula:   { nazev: 'Dracula', role: 'Lorraine', misto: 'DJKT, Nová scéna', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/dracula-2024' },
    six:       { nazev: 'Six', role: 'Jana Seymourová', misto: 'DJKT, Velké divadlo', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/six-2025' },
    sixPraha:  { nazev: 'Six', role: 'Jana Seymourová', misto: 'Divadlo Hybernia', mesto: PRAHA, url: 'https://www.hybernia.eu/en/predstaveni/six/' },
    rebecca:   { nazev: 'Rebecca', role: 'Já', misto: 'DJKT, Nová scéna', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/rebecca-2025' },
    sestra:    { nazev: 'Sestra v akci', role: 'Deloris Van Cartier', misto: 'DJKT, Nová scéna', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/sestra-v-akci-2026' },
    westside:  { nazev: 'West Side Story', role: 'Anita', misto: 'Divadlo města Ústí', mesto: USTI, url: 'https://www.dmul.cz/program/leonard-bernstein--arthur-laurents--stephen-sondheim--west-side-story-120.html' },
    johanka:   { nazev: 'Johanka z Arku', role: 'Sv. Markéta', misto: 'Divadlo Kalich', mesto: PRAHA, url: 'https://www.divadlokalich.cz/divadlo-kalich/program/' },
    lady:      { nazev: 'My Fair Lady', role: 'Eliza Doolittleová', misto: 'DJKT, Nová scéna', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/my-fair-lady-2021' },
    superstar: { nazev: 'Jesus Christ Superstar', role: 'Maří Magdaléna', misto: 'DJKT, Nová scéna', mesto: PLZEN, url: 'https://www.djkt.eu/repertoar/jesus-christ-superstar-2023' }
  };
  var V = 'Vyprodáno', Z = 'Zadáno';
  var data = [
    ['2026-12-27', '14:00', 'dracula', V], ['2026-12-27', '19:00', 'dracula', V],
    ['2026-12-29', '14:00', 'dracula', V], ['2026-12-29', '19:00', 'dracula'],
    ['2027-01-02', '15:00', 'six'], ['2027-01-02', '19:00', 'six'],
    ['2027-01-05', '19:00', 'rebecca'], ['2027-01-06', '19:00', 'rebecca'],
    ['2027-01-07', '19:00', 'rebecca'], ['2027-01-08', '19:00', 'rebecca'],
    ['2027-01-16', '19:00', 'sestra'], ['2027-01-17', '14:00', 'sestra'], ['2027-01-17', '19:00', 'sestra'],
    /* 19. 1. se v Plzni hraje i Sestra v akci, Charlotte je ale ten večer obsazená v Ústí */
    ['2027-01-19', '19:00', 'westside', '', true],
    ['2027-01-20', '19:00', 'sestra', Z], ['2027-01-21', '19:00', 'sestra'],
    ['2027-01-22', '19:00', 'johanka'], ['2027-01-23', '14:30', 'johanka'], ['2027-01-23', '19:00', 'johanka'],
    ['2027-01-26', '19:00', 'dracula'], ['2027-01-27', '19:00', 'dracula'],
    ['2027-01-28', '19:00', 'six'],
    ['2027-02-02', '19:00', 'dracula'], ['2027-02-03', '19:00', 'dracula'],
    ['2027-02-06', '14:00', 'sixPraha'], ['2027-02-06', '18:00', 'sixPraha'],
    ['2027-02-23', '19:00', 'rebecca'], ['2027-02-24', '19:00', 'rebecca'], ['2027-02-25', '19:00', 'rebecca'],
    ['2027-02-27', '19:00', 'six'],
    ['2027-02-28', '14:00', 'sestra'], ['2027-02-28', '19:00', 'sestra'],
    ['2027-03-02', '19:00', 'sestra'],
    ['2027-03-03', '11:00', 'sestra', Z], ['2027-03-03', '19:00', 'sestra'],
    ['2027-03-04', '11:00', 'sestra', Z], ['2027-03-04', '19:00', 'sestra'],
    ['2027-03-05', '19:00', 'sestra'],
    ['2027-03-09', '19:00', 'rebecca'], ['2027-03-10', '19:00', 'rebecca'], ['2027-03-11', '19:00', 'rebecca'],
    ['2027-03-12', '19:00', 'six'],
    ['2027-03-17', '19:00', 'lady', '', true], ['2027-03-18', '19:00', 'lady', '', true], ['2027-03-19', '19:00', 'lady', '', true],
    ['2027-03-20', '19:00', 'six'],
    ['2027-03-25', '19:00', 'superstar'], ['2027-03-26', '14:00', 'superstar'], ['2027-03-26', '19:00', 'superstar'],
    ['2027-03-27', '14:00', 'superstar'], ['2027-03-27', '19:00', 'superstar'],
    ['2027-04-02', '19:00', 'johanka'], ['2027-04-03', '14:30', 'johanka'], ['2027-04-03', '19:00', 'johanka'],
    ['2027-06-19', '14:00', 'sixPraha'], ['2027-06-19', '18:00', 'sixPraha'],
    ['2027-10-17', '14:00', 'sixPraha'], ['2027-10-17', '18:00', 'sixPraha']
  ];
  window.TERMINY = data.map(function (r) {
    var t = tituly[r[2]];
    return { den: r[0], cas: r[1], nazev: t.nazev, role: t.role, misto: t.misto, mesto: t.mesto, url: t.url, stav: r[3] || '', jiste: !!r[4] };
  });
})();
