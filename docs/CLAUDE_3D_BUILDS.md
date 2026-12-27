# Fra Claude til nettsiden: Build it og Try it

3D-modeller laget i Claudes «3D Builds» kan ha to interaktive faner: **Build it** (deler og montering steg for steg) og **Try it** (prøv modellen). Denne importen flytter begge til nettsiden.

Si dette til Claude: «Legg over Build it og Try it for *modell* til nettsiden.»

## Oppskrift for Claude

1. Finn designet med `list_artifacts` og hent fillisten med `list_files`. Noter `version`.
2. Hent med `read_file` og `paths` inn i `<root>`, på de samme stiene:
   - alt under `project/` unntatt `*.mesh.txt`, `*.result.txt` og `*.stress.txt`
   - `artifact-type/cli.mjs`, `artifact-type/kernel/cad.mjs`, `kernel/piece-1.txt` til `piece-3.txt`. Ta også `piece-4.txt` hvis designet har en STEP-fil eller mesh, og `piece-5.txt` hvis verktøyet ber om den.
   - Filene lagres med tilfeldige navn. Koble dem til riktig sti med **sha256** fra fillisten, aldri etter rekkefølge, og sjekk `cli.mjs` mot samme liste før den kjøres.
3. Mangler Build it eller Try it, lag fanen i designet først (`node cli.mjs --help tabs` og `--help try`). Ikke overskriv en fane som finnes. Er designet i bruk i en annen chat, legg fanen i `assets/builds/<slug>/build_it.tab.txt` i stedet. Den brukes bare så lenge designet mangler en slik fane. Try it heter `try_it.tab.txt`.
4. `npm install --no-save --no-package-lock meshoptimizer`, så:

   ```
   node scripts/import_3d_build.mjs --root <root> --slug <slug> --title "<tittel>" --source-version <version>
   ```

   Importen lager også `explode.json`: planen for hvordan modellen tas fra hverandre uten at deler går gjennom hverandre. Endrer du modellen, `context` eller `hide` senere, kjør `node scripts/plan_explode.mjs` (en test sier fra).

   Importen stopper hvis Claudes egen monteringssjekk melder `PROBLEM`. Rett steget, ikke sjekken.
5. Åpne `assets/builds/index.html?modell=<slug>` og se gjennom alle stegene, også på 320 px og 390 px.
6. Lenk til siden fra `data/projects.json` (`links`) og kjør `npm test`. Åpne en PR.

Store modeller med STEP-filer bruker flere minutter. Gi kommandoen minst ti minutter, og kjør én import om gangen. `cli.mjs` får ny sjekksum når 3D Builds oppdateres, så hent den på nytt når summen ikke stemmer.

Er designet laget av en STEP-fil, har delene ingen egne filer. Legg da navn og materiale i `assets/builds/<slug>/names.json`: `{"dpv.nese": {"label": "Nese", "material": "PETG"}}`. Hvordan de lages, leses fra `made` i Build it.

Kjør samme kommando på nytt når designet endres. Resultatet overskrives, og adressen er den samme.

Flere modeller kan høre til ett prosjekt: legg til `--project <slug i projects.json>`, så peker «Til prosjektene» riktig.

Bygger Try it på fysikk (vann, trykk, kontakt), blir scenen tom her. Lag da en nettutgave i `assets/builds/<slug>/try_it.tab.txt` med `"web": true` og `"result": "illustrated"`. Den erstatter designets egen fane bare på nettsiden. `"jointNames": [["ledd", "Lesbart navn"]]` gir leddene lesbare navn, og `"dark": false` gir lys bakgrunn.

## Prosjektsiden i 3D

Et prosjekt som lenker til en importert modell (`links` eller `models`), får automatisk 3D-siden: modellen i bakgrunnen, «Ta fra hverandre», logg og filer. Uten mer oppsett brukes de største delene som merkelapper. For å gjøre den like god som de andre, legg `scene` på prosjektet i `data/projects.json`:

```json
"scene": {
  "build": "<slug>",
  "poster": "./assets/scenes/<prosjekt>.webp",
  "accent": "#ffd76a", "background": "#090805",
  "lead": "En eller to setninger under tittelen.",
  "view": {"pitch": 0.2, "yaw": 0.55, "scale": 0.86, "mobileScale": 1, "light": 0.75},
  "labels": [{"part": "Lamp head", "label": "Lyktehode"}],
  "features": [{"title": "Lyset", "text": "Hva den gjør, med tall fra prosjektet.", "part": "Lamp head"}]
}
```

- `part` er starten på navnet eller etiketten til en del i `build.json`. `npm test` stopper hvis delen ikke finnes.
- `features` er kjernefunksjonene. Delen lyser opp når funksjonen er valgt. Ta bare med påstander som står i prosjektet.
- `"model": "./assets/models/<fil>.glb"` i stedet for `build` brukes for modeller som ikke er importert. `hide` utelater deler, `"up": "y"` er for modeller med y opp, og `"scene": false` slår av 3D-siden.
- `poster` er et kvadratisk, gjennomsiktig bilde som vises mens modellen lastes og i nettlesere uten WebGL.
- Nye prosjekter med `scene` legges også til i lista i `tests/project-scene.test.mjs`.

### Ta fra hverandre og bevegelse

Delene går fra hverandre i motsatt rekkefølge av byggestegene i `build.json`, hver langs siden den ble satt på fra. Uten byggesteg leses akse og rekkefølge av formen på delene. Det trengs ikke noe oppsett. Valgfritt i `scene`:

- `"context": ["delnavn"]` – omgivelsene prosjektet står i. De blir stående, gjennomsiktige, og bildet samles om resten.
- `"assembly": [{"parts": ["delnavn"], "move": [x, y, z], "from": 0, "to": 1}]` – flytt deler for hånd (tegningens enheter og akser).
- `"motion": [{"title": "Se propellen gå", "note": "", "seconds": 6, "view": {"yaw": -1.15, "pitch": 0.25}, "zoom": 1.6, "ghost": [], "mark": [], "steps": [...]}]` – den første får en knapp under Oversikt. Bruk bare bevegelser som står i prosjektet, og si fra i `note` når noe er overdrevet eller ikke testet.
- Et steg har `parts`, `from`/`to` (0–1 av en runde) og ett av: `"turn": [akse, omdreininger i sekundet]`, `"swing": [akse, grader]`, `"move": [x, y, z]` (`"in": true` kommer på plass, `"stay": true`, `"repeat": n`), `"advance": n` (hver del går n plasser fram i lista, `"leave"` er veien ut) eller `"beam": [akse, lengde]`. Akse er `"x"`, `"-y"`, `[x,y,z]` eller `"auto"`. `"pivot"` er et punkt eller navnet på delen det dreies om.

### Når prosjektet er klart til prototype

Fast regel fra eieren: når et prosjekt med 3D-modell er ferdig og merkes «Klar til prototype», skal modellen også inn i rotasjonen av tilfeldige modeller på forsiden.

1. Sett `status` i `data/projects.json` til noe som begynner med «Klar til prototype».
2. Sørg for at `scene` er komplett: `poster`, `lead`, `labels` og minst tre `features`.
3. Legg prosjektet inn i begge listene i `tests/project-scene.test.mjs` og kjør `npm test`.
4. Se på 3D-siden på mobil og PC, og åpne en PR.

`sceneRotation()` i `src/projects/scene-config.js` tar da med modellen av seg selv. `"rotation": true` eller `false` i `scene` overstyrer statusen. Vrakede prosjekter er aldri med.

## Hva som blir med

| Fane | Med | Ikke med |
| --- | --- | --- |
| Build it | før-steg, produksjon (dreiing, saging, printing, overflate), montering, retning, skruing, liming, formler, kjøpe- og verktøyliste, delliste, undermonteringer, farger fra STEP | måltegninger, maler, sying, loddeanimasjon |
| Try it | knapper, glidere, ledd, `carry`, `drive`, `push` på en del, `change`, kamera, enkle former, lamper med retning, elektronikk med `touch`, `track` og `joint`, `set`, vannstråler (`taps`, `flow`), fjærledd | fysikk (fall, kontakt, væske, luft), ferdige gjenstander som krus og epler, personer, lyd, måleravlesninger, skjermbilder, rom |

Importen skriver hva som ikke ble med, og siden viser det til leseren. Det som er fysikksimulert i Claude, blir spilt av uten fysikk her.

## Filer

- `scripts/import_3d_build.mjs`: importen.
- `src/builds/`: spilleren. Formler leses av en egen parser, ikke `eval`.
- `assets/builds/<slug>/`: `build.json` og `model.glb` per modell.

Ikke legg filer fra `artifact-type/` i repoet. De er Anthropics, og spilleren trenger dem ikke. Alt i `build.json` er offentlig.

## Verksted (#/projects/verksted)

A build shows up in the workshop page by itself when `data/projects.json` links to `?modell=<slug>` (in `models` or `links`).
The page reads `build.buy`, `build.tools`, `build.making`, `build.before` and the bought bodies that have a `designation`,
so give every part that must be bought either a `buy` line or a designation.
