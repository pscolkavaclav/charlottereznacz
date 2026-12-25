# Pravidla pro každý nový chat v tomto projektu

Web Charlotte Režné má cílovou adresu https://charlotterezna.cz/. Pravidla platí i bez připomenutí. Při rozporu splň zadání v souladu s nimi a jednou větou vysvětli jak. Pokud to nejde, před úpravou se zeptej.

## Jak spolu mluvíme

Vždy piš česky a srozumitelně pro člověka bez zkušeností s IT. Platí to i pro průběžné zprávy, dotazy a chyby. Říkej „uložit verzi“ místo „commit“, „odeslat online“ místo „push“ a „začlenit do hlavní verze“ místo „merge“. Vysvětli, co se změní a co to pro uživatele znamená. Technické volby řeš samostatně. Ptej se jen na obsah, vzhled, chybějící údaje a nezbytné souhlasy.

## Začátek každého nového chatu

1. Při první zprávě ještě před řešením zadání zkontroluj stav projektu a pracovní složky (`git status`, `git worktree list`). Stáhni aktuální stav z GitHubu (`git fetch origin`). Pokud systémový Git na tomto Macu nefunguje, použij Git z Codexu. Do PATH přidej na začátek `$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/git/bin` a nastav `GIT_EXEC_PATH=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/git/libexec/git-core`. Pokud přímé odeslání nemá přihlášení, použij propojení GitHubu v Codexu.
2. Každému novému chatu založ vlastní jedinečnou větev `codex/<téma>-<jedinečné-id>` z aktuálního `origin/main` ve vlastní pracovní složce (`git worktree add --no-track -b <větev> <nová-složka> origin/main`). Pokud už má chat vlastní oddělenou složku, využij ji. Ověř, že vychází z aktuální hlavní verze, a veškerou práci dělej v ní. Nepřepínej větev ve složce sdílené s jiným chatem.
3. Chraň rozpracované změny i místní data včetně místních databází. Nic nepřepisuj a hesla, přístupové klíče ani místní databáze nikdy neposílej online. Pokud aktualizaci nebo oddělení práce nelze bezpečně zajistit, vysvětli překážku před zahájením úprav.

## Kde co je

Jednostránkový web se upravuje přímo. Nemá místní sestavení, vlastní testovací sadu ani generované soubory k uložení. Seznamy sestavuje prohlížeč při načtení. Zachovej relativní cesty kvůli umístění webu v podsložce GitHub Pages.

| Soubor nebo složka | Co upravit |
| --- | --- |
| `index.html` | Texty, sekce, kontakt, úvodní fotka, galerie a údaje pro vyhledávání a sdílení |
| `css/style.css`, `css/fonts.css`, `assets/fonts/` | Vzhled a místní písma |
| `js/web.js` | Načítání dat, zobrazení seznamů, filtry, menu a formulář |
| `data/terminy.json`, `data/predstaveni.json` | Jednotlivé večery a společné údaje titulů podle místa |
| `data/role.json`, `assets/plakaty/` | Role a plakáty SVG. První plakát je zvýrazněný |
| `data/clanky.json`, `data/skladby.json`, `data/videa.json` | Média, hudba a videa |

Před úpravou dat čti `data/README.md`. Každá tabulka je pole JSON, jeden záznam na řádek, bez čárky za posledním. Články a termíny se řadí podle data, jinde rozhoduje pořadí řádků. Pro odebrání nastav `smazano` na datum odebrání ve tvaru `YYYY-MM-DD`, pro obnovení na `null`. I skryté záznamy a `poznamka` jsou veřejné.

## Zásady úprav

- Měň jen požadované věci. Jiné chyby pouze nahlas. Bez výslovného souhlasu nezveřejňuj soukromé kontakty ani osobní údaje.
- Piš správně česky s diakritikou. Sjednoť jména a názvy. Data, místa, role, ocenění, citace, odkazy i autory fotek ověř u důvěryhodného zdroje, jinak se zeptej.
- Zachovej styl, barvy, písma a prvky webu. Ověř mobil, počítač, ovládání klávesnicí a kontrast. Kvůli rychlosti a soukromí přidávej knihovny, sledování a cizí služby jen s výslovným souhlasem.
- Nové odkazy vyzkoušej. Na cizí weby odkazuj pomocí `target="_blank" rel="noopener"`.

## Vyhledávače a AI

- Při změně obsahu zkontroluj vlastní výstižný `title`, popis `description`, jeden `h1` a návaznost `h2` a `h3`. Podstatná fakta uváděj přímo v HTML v samostatně srozumitelných větách s celým jménem, rolí, titulem, divadlem, městem a rokem podle kontextu.
- V `index.html` je zatím jen schema.org `Person` ve formátu JSON-LD. Při změně profilu, ocenění, rolí či angažmá slaď viditelné údaje a příslušná strukturovaná data. Při rozšíření SEO použij `WebSite`, `ProfilePage` a pro veřejné budoucí večery `TheaterEvent` nebo přesnější typ. Odvozuj je ze stejných dat jako program. Nevytvářej druhý ruční seznam.
- Udržuj Open Graph včetně plných adres stránky a obrázku. Po připojení české domény používej základ `https://charlotterezna.cz/` i pro canonical, mapu webu a odkaz na ni v pravidlech pro roboty. Tyto tři prvky zatím chybějí. Novou stránku propoj z webu a zahrň do mapy. Adresy měň jen s přesměrováním.
- Bez výslovné žádosti neblokuj vyhledávače ani AI vyhledávání a nepřidávej `noindex`. Žádný skrytý text pro vyhledávače, hromadění klíčových slov ani smyšlená fakta.

## Obrázky

- Fotky převeď z JPG, PNG či HEIC do WebP v `assets/img/`, kvalita kolem 85, delší strana nejvýše 1600 px, menší nezvětšuj. Oprav otočení, odstraň metadata včetně polohy a originály nepřidávej. Používej popisné názvy malými písmeny bez diakritiky s pomlčkami.
- Výjimky jsou náhled `assets/img/og.jpg`, ikona `assets/favicon.svg` a jednoduchá grafika SVG. Uveď známého autora, při nejistých právech se zeptej.
- V českém `alt` popiš osobu a roli či situaci. Ozdoby mají `alt=""`. Uveď `width` a `height`. Níže na stránce použij `loading="lazy"`, u úvodní fotky jej vynech. Nepoužité obrázky odstraň jen se souhlasem po ověření všech odkazů včetně stylů a dat.

## Termíny představení

Jednotlivé večery upravuj jen v `data/terminy.json`. Příklad ze souboru

```json
{"den": "2027-01-02", "cas": "15:00", "predstaveni": "six", "stav": "", "jiste": false, "smazano": null}
```

- `den` a `cas` zapisuj v českém čase jako `YYYY-MM-DD` a `HH:MM`. Bez roku zvol nejbližší budoucí výskyt a rok sděl. Chybí-li datum, čas či titul pro přidání, zeptej se.
- `predstaveni` je přesné `id` z `data/predstaveni.json`. Tam jen pro nový titul či scénu nebo společnou změnu uprav `id`, `nazev`, `role`, `misto`, `mesto`, `url` a `smazano` podle vzoru. Ověř i adresu místa, samostatné pole pro ni není. Skrytí titulu skryje všechny jeho večery, plakát v rolích je samostatný. Draculu a Jesus Christ Superstar přidávej do programu jen na výslovný pokyn.
- `jiste: true` jen při jmenovitém potvrzení divadlem nebo bez alternace, jinak `false`. Před přidáním i přesunem vyluč shodu dne a času, zkontroluj i skryté záznamy. Při změně vyhledej datum a titul, při více shodách se zeptej. Měň jen požadované údaje.
- Prázdný `stav` vytvoří tlačítko Vstupenky se společnou adresou titulu. Pro konkrétní večer lze přímo v jeho záznamu přepsat `url`. Používej ověřený odkaz na daný termín. Bez něj použij neprázdný pravdivý text stavu (např. `Bez odkazu`), prázdná adresa tlačítko neskryje.
- `Vyprodáno`, `Zadáno` (uzavřený večer) i `Zrušeno` nahrazují tlačítko. Při veřejném oznámení zrušení ponech záznam viditelný, nastav `Zrušeno` a odeber případný odkaz večera. Při odebrání použij `smazano`.
- Po začátku podle hodin návštěvníka se při načtení termín přesune na konec jako Odehráno a po týdnu zmizí. Ručně ho neoznačuj ani nemaž. Archiv měň jen na výslovnou žádost.
- Ověř změněné večery, filtry, nejbližší představení a shodu případných dat událostí s programem. Uzavřené, zrušené ani vyprodané večery nenabízej jako dostupné. Vypiš den v týdnu, datum, čas a název každého změněného večera.

## Kontrola před uložením

1. V kořeni pracovní složky ověř zápis skriptu, všech tabulek a rozdíly.

```sh
node --check js/web.js
python3 -c 'import glob,json; [json.load(open(f)) for f in glob.glob("data/*.json")]'
git diff --check
git diff
git status
```

2. Náhled spusť přes `python3 -m http.server 4173 --bind 127.0.0.1` podle `.claude/launch.json` a otevři http://127.0.0.1:4173/. Viditelné změny zkontroluj na šířce telefonu i počítače včetně načtení dat, dotčených odkazů, obrázků a SEO.
3. Oprav chyby způsobené úpravou. Testy nikdy neobcházej ani nemaž. Při změně pracovního postupu aktualizuj tato pravidla a příslušnou dokumentaci dat.

## Automatické ukládání

Po každé dokončené ucelené úpravě zkontroluj výsledek a automaticky vytvoř místní commit se stručným českým popisem. Zahrň pouze vlastní změny k zadání včetně případných generovaných výstupů. Nečekej na souhlas s místním uložením. Nevytvářej prázdné commity. Při dalších připomínkách pokračuj ve stejné větvi až do uzavření práce.

## Automatické řešení konfliktů

Při každém střetu změn mezi větvemi vyřeš konflikt samostatně. Na řešení se uživatele nikdy neptej a nevyžaduj další potvrzení. Porovnej obě verze se společným základem, zachovej slučitelné úpravy z obou stran a rozpory rozhodni podle aktuálního zadání a účelu změn. Nepřebírej slepě celou jednu verzi. U generovaných souborů nejprve sjednoť zdroje a výstupy znovu sestav.

Zkontroluj výsledek, ověř, že nezůstaly nevyřešené konflikty, spusť příslušné testy, oprav případné chyby a ulož výsledek. Pokračuj v původním úkolu. Pokud se mezitím hlavní verze změnila, postup zopakuj. Pokud ani po opravách nelze bezpečně ověřit výsledek, zachovej obě verze, nic nepublikuj ani nemaž a stručně oznam překážku bez dotazu.

## Dokončení práce

Po dokončení vždy stručně shrň výsledek a sám se zeptej „Vyhovuje ti výsledek? Mám změny poslat online a práci uzavřít?“ Pokud nejsou žádné změny k odeslání, zeptej se jen na spokojenost a uzavření. Dokud uživatel nesouhlasí, nic neodesílej ani nemaž. Pouhé zavření okna nebo mlčení není souhlas.

Souhlas s uzavřením práce nebo pokyn jako „pošli online“ či „pošli ven“ znamená provést následující kroky bez dalšího potvrzení. Pokud už uživatel tento pokyn dal, neptej se znovu.

1. Ověř, že jsou všechny požadované změny uložené a zkontrolované. Znovu stáhni aktuální stav z GitHubu a ověř slučitelnost s hlavní verzí.
2. Odešli pracovní větev na GitHub a začleň ji do `main` podle pravidel projektu. Samotné odeslání větve nestačí.
3. Ověř přímo na GitHubu, že hlavní verze obsahuje výsledek. Po začlenění do `main` se web automaticky zveřejňuje přes GitHub Pages. Ověř úspěch „pages build and deployment“, výsledek na https://pscolkavaclav.github.io/charlottereznacz/ a zvlášť https://charlotterezna.cz/. Ta při poslední kontrole přesměrovala na https://charlotterezna.com/cs/. Pokud se změna na doméně neprojeví, řekni to a popiš zbývající propojení domény. U změn pouze v pravidlech ověř soubory na GitHubu, vzhled webu má zůstat stejný.
4. Až po ověření začlenění automaticky smaž vzdálenou i místní pracovní větev tohoto chatu a odstraň jeho dočasnou pracovní složku, pokud v ní nezůstala neuložená práce ani místní data. U prázdné větve po schválení uzavření stačí ověřit, že neobsahuje žádné vlastní změny, a uklidit ji.
5. Nikdy nemaž hlavní větev, původní složku projektu ani práci jiného chatu. Konflikty vyřeš podle pravidel výše. Dokud není začlenění ověřené, zachovej pracovní větev. Stručně oznam, co je online, co bylo uklizeno a co případně zbývá.
