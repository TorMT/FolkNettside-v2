# Siving-Mon

Et monster-samlespill om NTNUs linjeforeninger, laget for gøy. Ren HTML/JS uten byggesteg; kjører fra
`games/siving-mon/index.html` på GitHub Pages. Backenden (kontoer, skylagring, leaderboard, bytte, PvP)
er `server/ntnu-v2-api/sivingmon.php` på folk.ntnu.no.

## Filer

| Fil | Innhold | Hvem endrer |
| --- | --- | --- |
| `js/data.js` | Typer, typekart, angrep, arter, ville monstre, trenere, liga | **Innhold – endre fritt** |
| `js/world.js` | Kartet (bygges med `town()`, `building()`, `npc()`, `sign()`, `gate()`, `zone()`) og plassholder-tegning | Innhold + litt motor |
| `js/battle.js` | Stats, XP, utvikling, skadeformel, AI, kampflyt | Motor |
| `js/game.js` | Spill-løkke, dører, menyer, lagring/synk, bytte, PvP | Motor |
| `js/ui.js` | Dialogboks, valg, paneler, tastatur | Motor |
| `js/api.js`, `js/config.js` | Kall mot backenden, og hvilken adresse som godtas | Motor |

## Legge til innhold (oppskrift, også for en AI-assistent)

Alt innhold er data i `js/data.js`. Regler som må holdes (testes i `tests/games-page.test.mjs`):

1. **Typer**: ny type i `TYPES` (`name`, `color`). Legg til en rad i `TYPE_CHART` og husk å se på
   hva de andre typene gjør mot den. Bare 2 og 0.5 brukes; manglende = 1. Skriv begrunnelsen i en kommentar.
2. **Angrep**: `MOVES[id] = { name, type, power, acc }`. `power: 0` + `heal: 0.4` gir et helbredende angrep.
   Vanlig styrke: 35–45 (svake), 60–80 (middels), 85–95 (sterke, gjerne med `acc` 75–80).
3. **Arter**: neste ledige nummer i `SPECIES`. `base: [hp, angrep, forsvar, fart]` – summen bør være
   ca. 180–220 for vanlige, 260–330 for utviklede. `learn` er `[nivå, angrepsId]`, og arten må kunne minst ett
   angrep på nivå 1. `evo: [nivå, nyArtId]`. `shape` velger plassholder-tegning (`blob`, `fish`, `eel`, `prop`,
   `gear`, `horn`, `yarn`, `jelly`, `flask`, `drop`, `coil`, `rock`, `block`, `ghost`, `angler`).
4. **Ville monstre**: `ENCOUNTERS[sone] = [[art, minNivå, maksNivå, vekt], ...]`. Sonene kobles til kartet med
   `zone(x, y, b, h, 'sone')` i `world.js`. Hold nivåene i takt med gymmene rundt (rute 1 ≈ 4–7, siste rute ≈ 28–32).
5. **Trenere**: `TRAINERS[id] = { name, team: [[art, nivå]], reward: { nett: 1 }, intro, lose }`. Navnet vises som
   «*name* utfordrer deg til kamp!», så skriv det som en beskrivelse: «Søt medisinstudent», «Chemiker i labfrakk».
   Bruk det folk kaller seg selv (manhulitter, chemikere). Plasser treneren med `npc(x, y, 'id', retning, farge)`.
   Ikke bruk ekte navn på personer.
6. **Gymmer** (`gym: n`, `badge`) og **ligaen** (`LEAGUE`) styrer progresjonen. Bommer (`gate(...)`) åpnes når
   spilleren har `need` tilbud.

Kartet er 64 × 48 ruter. Alt starter som skog (`T`), og byer/ruter «graves ut» med `fill()`. Pass på at
NPC-er og skilt ikke sperrer den eneste veien gjennom en rute.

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
