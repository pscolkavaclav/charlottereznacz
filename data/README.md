# Databáze webu

Každý soubor je jedna tabulka, každý řádek jeden záznam. Z kořene projektu spusťte `node _tools/sestav.mjs`, potom `node _tools/test.mjs`. Uložte zdroje společně s vygenerovaným `index.html`. Tím zůstanou program i údaje pro vyhledávače shodné. Potřebujete Node.js 22 nebo novější, Chrome a curl. Kontrola běží bez okna i bez spouštění serveru.

Při odesílání používejte `git -c core.hooksPath=.githooks push` s názvem cíle a větve. Kontrola před odesláním vyžaduje uloženou verzi. GitHub pak spustí další kontrolu. Během vývoje se změny z hlavní větve zveřejňují na GitHub Pages.

| Soubor | Co obsahuje |
| --- | --- |
| `terminy.json` | jednotlivé večery; `predstaveni` odkazuje na `id` v `predstaveni.json` |
| `predstaveni.json` | tituly pro termíny: role, divadlo, město, adresa a stránka titulu |
| `role.json` | sekce Moje role; `skupina`: `plakat`, `hraje` (Hraju také), `drive` (Z dřívějších rolí) |
| `clanky.json` | sekce Napsali o mně; `hlavni: true` = karta, `false` = řádek pod kartami |
| `skladby.json`, `videa.json` | Hudba a Video |

## Smazání a obnovení

- **Smazat:** místo `"smazano": null` napište datum, např. `"smazano": "2026-12-25"`. Záznam v souboru zůstane, z webu zmizí.
- **Obnovit:** vraťte `"smazano": null`.
- Smazáním titulu v `predstaveni.json` zmizí i všechny jeho termíny. Plakát v `role.json` se maže zvlášť.

Repozitář je veřejný, takže smazané záznamy (i `poznamka`) si tu může kdokoli přečíst. Nepatří sem nic soukromého.

## Pravidla

- Draculu a Jesus Christ Superstar do termínů nepřidávejte, ani když jsou v programu divadla. Jen na výslovný pokyn. V rolích a článcích zůstávají.
- Termíny a články se řadí samy podle data, ostatní tabulky v pořadí řádků. První plakát je zvýrazněný.
- Odehraný termín zůstane týden na konci seznamu, pak zmizí sám. Mazat ho není třeba.
- U každého termínu s prázdným `stav` uložte do `url` ověřený odkaz na konkrétní večer, kdykoli je dostupný. Zkontrolujte titul, datum, hodinu i místo. U Six v Praze použijte místo odkazu `hybernia` s číslem konkrétního prodeje jako textem. Adresa otevřeného sálu je dočasná. Při nedostupném prodeji uložte místo odkazu `"bezOdkazu": true`.
- Stavy `"Vyprodáno"`, `"Zadáno"` a `"Zrušeno"` nahradí tlačítko. Odstraňte u nich pole pro prodej. Zadané večery se vynechají z veřejných dat pro vyhledávače. Účast Charlotte se u alternací nepotvrzuje.
- Plakáty v `role.json` mají rozměry `sirka` a `vyska` podle původního obrázku nebo rozměrů SVG. Fotografie mají český popis v `alt`.
- `jiste`: `true` = divadlo uvádí Charlotte jmenovitě nebo roli nikdo nealternuje, `false` = alternace.
- Datum `"2027-01-19"`, čas `"19:00"`; u článků stačí i rok `"2026"`.
- `\n` v názvu plakátu zalomí řádek.
- Mezi záznamy patří čárka, za posledním být nesmí. Chyba v zápisu zastaví sestavení.

Termíny ověřeny 25. 12. 2026: djkt.eu, dmul.cz, hybernia.eu, i-divadlo.cz
