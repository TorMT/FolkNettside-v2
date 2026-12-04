# Siving-Mon

Et monster-samlespill om NTNUs linjeforeninger, laget for gøy. Ren HTML/JS uten byggesteg; kjører fra
`games/siving-mon/index.html` på GitHub Pages. Backenden (kontoer, skylagring, leaderboard, bytte, PvP)
er `server/ntnu-v2-api/sivingmon.php` på folk.ntnu.no.

## Filer

| Fil | Innhold | Hvem endrer |
| --- | --- | --- |
| `js/data.js` | Typer, typekart, angrep, arter, ville monstre, trenere, liga | **Innhold – endre fritt** |
| `js/world.js` | Kartet (`TOWNS`, `town()`, `building()`, `npc()`, `sign()`, `gate()`, `zone()`), synsfelt for trenere og plassholder-tegning | Innhold + litt motor |
| `js/battle.js` | Stats, XP, utvikling, skadeformel, AI, kampflyt | Motor |
| `js/game.js` | Spill-løkke, dører, menyer, lagring/synk, bytte, PvP | Motor |
| `js/ui.js` | Dialogboks, valg, paneler, tastatur | Motor |
| `js/api.js`, `js/config.js` | Kall mot backenden, og hvilken adresse som godtas | Motor |

## Verdenen

Åtte linjeforeningsbyer i spillrekkefølge, hver med sin type, en prøve (gym) knyttet til faget, et DNV-kontor
(helbreder) og en SiT-kiosk (butikk):

| # | By | Type | Prøve (gym) | Merke |
| --- | --- | --- | --- | --- |
| 1 | Mannhullet (start, Tyholt) | Hav | Modellforsøk i Havbassenget | Bølgemerket |
| 2 | HC | Kjemi | Labeksamen | Erlenmeyermerket |
| 3 | Smørekoppen | Stål | Verkstedkurset | Tannhjulmerket |
| 4 | Omega | Strøm | Høyspenningslaben | Lynmerket |
| 5 | Berg | Berg | Feltkurset | Geologhammermerket |
| 6 | Aarhønen | Tre | Trebyggerverkstedet | Limtremerket |
| 7 | Abakus | Data | Hackathon | Kompilertmerket |
| 8 | Janus | Kapital | Casekonkurransen | Businesscasemerket |

Deretter kommer Dragvoll (Mørk), Stripa (en rett strekning med stands og trenere) og Gløshaugen, der ligaen er
Hovedbygningen med Studieveilederen, Eksamenskontoret, Dekanen og til slutt Rektor. Nivåene stiger jevnt: rute 1 er
nivå 4–8, rute 7 er nivå 29–34, Dragvoll 32–38 og Hovedplenen 38–45.

## Feltangrep (som HM-er)

`FIELD_MOVES` i `data.js`. Et feltangrep kan brukes når spilleren har merket **og** en Siving-Mon av riktig type
på laget. Da må man fange flere typer for å komme videre.

| Feltangrep | Merke | Type | Hinder i `world.js` |
| --- | --- | --- | --- |
| Seile | Bølgemerket | Hav | `~` vann (elva på rute 7, havet ved Mannhullet med egne arter) |
| Motorsag | Tannhjulmerket | Stål | `t` småtrær (rute 4) |
| Lys | Lynmerket | Strøm | mørket på Dragvoll |
| Sprenge | Geologhammermerket | Berg | `R` steinblokker (rute 6) |

Ryddede hindre lagres i `save.cleared`. Nytt hinder: en flis i `TILES` med `field: 'id'`, og plasser den med `fill()`.

## Legge til innhold (oppskrift, også for en AI-assistent)

Alt innhold er data i `js/data.js`. Reglene testes i `tests/games-page.test.mjs` (kjør `npm test`).

1. **Arter** ligger i `DEX`, sortert etter type. Én linje er én utviklingsrekke:
   `{ line: ['Navn1', 'Navn2'], evo: [nivå], profile: 'fast', shape: 'fish', color: '#hex' }`.
   Stats regnes ut fra `profile` (`balanced`, `tank`, `fast`, `strong`, `glass`) og utviklingstrinnet, og angrepene fra
   typen (`MOVE_POOL`). `extra: [[nivå, 'angrep']]` gir ekstra angrep, `rare: true` gjør den sjeldnere og litt sterkere.
   **Legg nye linjer bare nederst i en type.** Dex-nummeret (#101, #102 …) kommer fra plassen i lista, og lagrede
   spill bruker nummeret.
2. **Typer**: ny type i `TYPES`, `TYPE_ORDER` og `MOVE_POOL`, og en rad i `TYPE_CHART`. Sjekk også hva de andre typene
   gjør mot den. Bare 2 og 0.5 brukes; manglende = 1. Skriv begrunnelsen i en kommentar.
3. **Angrep**: `MOVES[id] = { name, type, power, acc }`. Hver type har fire nivåer: 40 (nivå 1), 65 (14), 85 (28), 100/75 % (40).
4. **Ville monstre**: `ENCOUNTERS[sone] = [['Navn', minNivå, maksNivå, vekt], ...]`. Sonene plasseres med `zone(...)` i
   `world.js`. Hold nivåene i takt med gymmene rundt.
5. **Trenere**: `TRAINERS[id] = { name, team: [['Navn', nivå]], intro, lose, reward: { nett: 1 } }`. Navnet vises som
   «*name* utfordrer deg til kamp!», så skriv det som en beskrivelse: «Søt medisinstudent», «Chemiker i labfrakk».
   Bruk det folk kaller seg selv (manhulitt, chemiker, bergmann, januser, abakule, omega-broder). Ikke bruk ekte navn
   på personer. Plasser treneren med `npc(x, y, 'id', retning, farge)`. Treneren utfordrer deg når du går inn i
   synsfeltet (4 ruter i retningen den ser), så sett retningen med vilje. Alle trenere må stå på kartet (testes).
6. **Gjenstander**: `ITEMS` (`ball`, `heal`, `revive`). `unlock` = antall merker før kiosken selger den.

Kartet er 92 × 60 ruter. Alt starter som skog (`T`), og byer/ruter «graves ut» med `fill()`. Testen sjekker at
alle dører, trenere, bommer og soner kan nås fra start, slik at en NPC aldri sperrer den eneste veien.

**Navn å sjekke:** «abakule» og «omega-broder» (fra Sct. Omega Broderskab) er beste gjetning. «Smørekopp» og
«Aarhøne» brukes for Smørekoppen og Aarhønen. Bytt til det de faktisk kaller seg hvis noen vet bedre.

## Sprites

Ikke laget ennå. Sett `sprite: 'URL'` på en art i `SPECIES` for å bruke et bilde i stedet for plassholderen.
Store bildefiler kan ligge på folk.ntnu.no; da må adressen være `https://tormt.folk.ntnu.no/...`.

## Lagring og synk (motor – les før du endrer)

- Lagringen er ett JSON-objekt (`game.newSave()`), lagret lokalt og på serveren med et versjonsnummer (`rev`).
- Serveren avviser lagring med gammel `rev` (409). Klienten slår da sammen: monstre er union på `uid`, dex er
  union, alt annet beholdes lokalt. Det er trygt fordi serveren bare *fjerner* monstre i handlinger klienten selv
  starter (legge ut / godta tilbud), og da får klienten den nye lagringen tilbake.
- Endrer du lagringsformatet, legg nye felt i `newSave()` – `normalize()` fyller dem inn i gamle lagringer.

## Kjøre lokalt

```sh
# fra repoets rot
SIVINGMON_DB=/tmp/sivingmon.sqlite SIVINGMON_EXTRA_ORIGINS=http://127.0.0.1:8090 php -S 127.0.0.1:8090
# åpne:
# http://127.0.0.1:8090/games/siving-mon/index.html?api=http://127.0.0.1:8090/server/ntnu-v2-api/sivingmon.php
```

Uten `?api=` og med `sivingMon.enabled: false` i `data/service-endpoints.json` spilles det bare lokalt.

## Kilder for innholdet

Undergruppene (Tåkeluren, Ølbryggerlauget, Marine Pinnar, MIT, MGK, Sekstanten, Skipslogen) er fra mannhullet.no.
HC, Smørekoppen, Bergstuderendes Forening og Hennes Majestet Aarhønen er fra NTNUs studiesider. Kjellern,
Vinterblotet og Pyrogruppen er fra HCs studieside, Røros-hytta fra BSF.
