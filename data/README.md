# Databáze webu

Každý soubor je jedna tabulka, každý řádek jeden záznam. Web si je načítá sám, po úpravě stačí změnu nahrát na GitHub.

| Soubor | Co obsahuje |
| --- | --- |
| `terminy.json` | jednotlivé večery; `predstaveni` odkazuje na `id` v `predstaveni.json` |
| `predstaveni.json` | tituly pro termíny: role, divadlo, město, odkaz na vstupenky |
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
- `stav`: `"Vyprodáno"` nebo `"Zadáno"` se ukáže místo tlačítka na vstupenky.
- `jiste`: `true` = divadlo uvádí Charlotte jmenovitě nebo roli nikdo nealternuje, `false` = alternace.
- Datum `"2027-01-19"`, čas `"19:00"`; u článků stačí i rok `"2026"`.
- `\n` v názvu plakátu zalomí řádek.
- Mezi záznamy patří čárka, za posledním být nesmí. Chyba v zápisu vyřadí celou tabulku a web místo ní ukáže hlášku.

Termíny ověřeny 25. 12. 2026: djkt.eu, dmul.cz, hybernia.eu, i-divadlo.cz
