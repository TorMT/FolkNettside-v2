# Plan for Dykking

Samlesiden `#/dykking` er ute med kartet og alle seks deler. Resten bygges som egne pakker, slik at flere agenter kan jobbe samtidig uten å røre de samme filene.

## Mål

En dykker på CMAS P1–P2 skal kunne se hvordan utstyret virker, øve på teknikk og forberede seg til teoriprøven, på mobil og PC. Alt på siden er på norsk. Kartet beholder norsk og engelsk.

## Sidene

| Del | Adresse | Pakke | Status |
|---|---|---|---|
| Samleside | `/dykking` | – | Ute |
| Dykkekart | `/diverse/diving` | – | Ute |
| Utstyret | `/dykking/utstyr` | A | Ute |
| Teknikk | `/dykking/teknikk` | B | Ute |
| Øvelser | `/dykking/ovelser` | C | Ute |
| Planlegg dykket | `/dykking/planlegg` | D | Ute |
| Øv til eksamen | `/dykking/eksamen` | E | Ute |
| Nitrox og gassblanding | `/dykking/gass` | F | Ute |

Når en del er ferdig, får den `route` i `src/dykking/dykking-sections.js`. Da bytter samlesiden «Under arbeid» med en knapp.

«Dykking» er et eget punkt i hovedmenyen, og tilbakeknappen i kartet går til samlesiden.

## Regler som gjelder alle pakkene

1. **Skriv og tegn selv.** Kursfilene, slidesettet og boka er opphavsrettslig vernet. Bruk fakta, ikke setninger, figurer, bilder eller oppgaver. Ingen kildefiler legges i repoet.
2. **Eksamensprøvene er fasit for tema, ikke for innhold.** CMAS P2 prøve B og blenderprøve A kan fortsatt være i bruk. Ikke gjengi, omskriv lett eller lenk til spørsmålene. Lag nye spørsmål om samme kunnskap, med andre tall og situasjoner.
3. **Ingen filmer lastes ned.** Lenk til originalen eller bygg inn med rettighetshaverens egen avspiller. Slidesettet viser til filmer, men har ingen lenker vi kan lese; fant ingen av dem på forbundets YouTube-kanal 26. desember. Lag egne animasjoner.
4. **Sikkerhet.** Hver side sier at den er repetisjon og ikke erstatter kurs. Ingen side gir klarsignal til et dykk. Tabelltider vises ikke: be leseren bruke sin egen tabell.
5. **Kontroller før du skriver.** Fysikk regnes ut i kode med test. Førstehjelp kontrolleres mot gjeldende råd fra Norsk Resuscitasjonsråd. Er kildene uenige, si det.
6. **Tekst.** Klare, korte setninger på bokmål. Ingen navn på personer.

## Felles design

Samme vann som samlesiden: `#0f6382` øverst til `#051c2c` nederst, luft og alt som kan trykkes på i `#ffb35c`, hvit tekst. Luft er alltid oransje, vann alltid blått, også i tegningene. Deler med oksygen er grønne (`#7fe0a8`).

- Tegninger er SVG skrevet i kode, med navn på hver del (`data-part`). Ingen bilder av kjente merker eller modeller.
- Trykkpunkter: en ring på delen, og en strek til en forklaring som på prosjektsidene (`src/projects/project-scene.js`). På mobil vises forklaringen under tegningen. Hvert punkt er en `button` på minst 44 px.
- Bevegelse starter når leseren gjør noe. Med `prefers-reduced-motion` vises sluttbildet i stedet.
- Alt virker med tastatur, og hver tegning har en tekst som sier det samme.
- Egen CSS-fil per pakke, med prefikset `.dy-`, og filen lastes bare av sin side.

Felles kode finnes allerede og skal brukes:

- `src/dykking/dive-part.js`: `partHTML` (rammen), `figureHTML` og `mountFigure` (tegning med punkter), `animate` (stanser utenfor skjermen og ved redusert bevegelse), `num` og `esc`.
- `src/dykking/dive-physics.js`: trykk, forbruk, minimumstrykk, snutrykk, maksdybde og blanding. Regn aldri slikt på nytt i en side.
- `assets/dykking.css`: `.dy-page`, `.dy-figure`, `.dy-control`, `.dy-button`.

En side er `src/dykking/<del>.js` med `pageHTML()` og `mount(root)`, som gir tilbake en funksjon som rydder opp, og `assets/dykking-<del>.css`. Adressene virker allerede, men samlesiden viser ikke delen før den får `route`.

## Pakkene

### A. Utstyret

**Vest (BCD).** Tegning forfra og fra siden med bryter mellom vinge og jakkevest. Punkter: inflatorknapp, tømmeknapp, munnstykke, skulderventil, bunnventil, lavtrykksslange, D-ringer, crotch-stropp og vekter. Et trykk viser luften som går inn eller ut, og hva dykkeren merker. «Prøv selv»: vipp dykkeren og finn ventilen som ligger høyest; bare den slipper ut luft.

**Pusteventil.** Snitt gjennom første og andre trinn. Dra i «pust inn», og se membran, ventilsete og trykk. Bryter for balansert og ubalansert, og for medstrøms og motstrøms ved feil (den ene åpner, den andre stenger).

**Tørrdrakt.** Innventil og utventil, og hvorfor armen løftes. Neopren og skall side om side fra 0 til 30 m.

**Flaske, dobbeltsett, SMB, lykt og instrumenter.** Enkle figurer med to til fem punkter hver. Dobbeltsett: steng en kran og se hva som fortsatt gir gass.

### B. Teknikk

En dykker sett fra siden, bygd av ledd (hode, armer, hofte, knær, ankler).

- **Oppdrift:** skyvere for bly, dybde og pust. Viser luft i vesten og om dykkeren stiger eller synker. Ett kilo for mye bly krever omtrent én liter mer gass.
- **Trim:** flytt armer, bein og hode. Tyngdepunkt og oppdriftspunkt vises, og dykkeren vipper til de står over hverandre.
- **Beinspark:** froskespark, modifisert froskespark, flutter og baklengs i sløyfe, med hvor vannet går og om bunnen virvles opp. Hastighet kan senkes.
- **Dypdykk, strøm, natt og vrak:** kort tekst og én figur hver.

### C. Øvelser

Åtte økter med samme rekkefølge som forbundets øktplaner for nivå 1, i egne ord og med lenke til originalen: pust og ventiler, opp- og nedstigning, sideveis balanse, trim, flutterspark, froskespark, fem grunnferdigheter, og gassdeling med signaler. Hver økt har mål, forkunnskap, oppvarming, øvelse, vanlige feil og tre spørsmål. Utskrift på én side til wetnotes. «Øvd på» lagres i nettleseren, med `try/catch`.

### D. Planlegg dykket

Fire regnere med skyvere, mellomregning og en flaske som tømmes: forbruk per minutt på overflaten, tid på en dybde, minimumstrykk for to, og snutrykk (halvparten og tredjedel). Standardverdier er eksempler, og leseren legger inn sitt eget forbruk. Minimumstrykk vises aldri under 50 bar. Under regnerne: alarmplan, dykkeleder og sjekk av makker.

### E. Øv til eksamen

Bruk quizmotoren som finnes (`src/viewers/quiz-core.js`, `quiz-mistake-bank.js`); ikke lag en ny. Data i `data/dykking/quiz-p2.json` i samme format, med `chapter`, `explanation` og `optionExplanations` på alle spørsmål.

- Minst 80 egne spørsmål: utstyr 15, teknikk 15, luft 15, tabellbegreper 10, praktisk og dykkeledelse 15, førstehjelp 10.
- Regneoppgaver lages av `dive-physics.js` med nye, runde tall, og svaralternativer fra typiske feil: glemt trykket på overflaten, eller blandet bar og liter.
- Øvemodus gir svar med en gang. Prøvemodus gir resultat til slutt.
- En agent skriver, en annen løser alle spørsmålene uten fasit. Uenighet rettes før de legges ut.

### F. Nitrox og gassblanding

For blenderkurs. Maksdybde, oksygentrykk og ekvivalent luftdybde med figur. Deltrykksblanding på papiret, med tom flaske og med rest, og kontroll mot tommelfingerreglene (14 % av sluttrykket for EAN32, 37 % for EAN50). Brannfare, rent utstyr og analyse. Siden forklarer regnestykket, men er ikke en framgangsmåte for å fylle: øverst står det at blanding krever kurs, godkjent anlegg og analyse. Egen quiz, minst 30 spørsmål.

## Feil i kildene som ikke skal kopieres

- Modul 4, tredjedelsregelen: 45 bar × 12 l / (20 l/min × 3,5 bar) er **7,7 minutter**. Lysbildet skriver 11,5.
- Modul 4, tilgjengelig gass: 135 bar × 12 l / (20 × 3,5) er **23 minutter**. Lysbildet skriver 16 l/min.
- Minimumstrykk bruker 40 l/min for to dykkere og 2,5 bar i snitt. Begge er antakelser og skal kunne endres.
- «Fem innblåsninger» ved drukning: kontroller mot nyeste råd for voksne før det blir et spørsmål.
- Grensen på 30 m gjelder P2. Skriv hvilket sertifikat en grense gjelder for.

## Rekkefølge

1. Felles kode (ferdig).
2. Alle pakkene samtidig, hver i sin egen arbeidskopi. D og F gjøres av samme agent.
3. Kontroll: spørsmålene løses av en annen agent, og alle sidene ses gjennom før de flettes.
4. Søk i `buildSearchIndex` og siste gjennomgang.

Hver pakke er én PR og eier bare egne filer: `src/dykking/<del>.js`, `assets/dykking-<del>.css`, `data/dykking/<del>*.json` og `tests/dykking-<del>.test.mjs`. Endringer i `src/app.js`, `lazy-routes.js` og `dykking-sections.js` gjøres av den som fletter.

## Til agentene

Sonnet bygger. Les `AGENTS.md`, denne planen og `src/dykking/` først. Kursfilene ligger som tekst i arbeidsområdet, ikke i repoet; les bare modulen pakken trenger. Lever med grønn `npm test`, skjermbilder på 390 og 1440 px, tastatur prøvd, og en liste over fakta med hvor de er kontrollert.

En pakke er ferdig når den virker på 320 px uten vannrett rulling, uten mus, med redusert bevegelse og uten nett etter første lasting.

## Kilder

Forbundets P2-moduler 1–6, øktplaner nivå 1 på slides.com, blenderkurs fra forbundet og boka fra Dansk Sportsdykker Forbund. Bare fakta brukes.

## 3D-modellene

Forsiden og «Utstyret» bruker samme motor som prosjektsidene (`src/projects/scene-engine.js`). Modellene er egne og lages med skriptene i `scripts/dive-models/`, for eksempel `DIVE_MODULES=<mappe med node_modules> node scripts/dive-models/vest.mjs`. Mappen må ha three, @gltf-transform og meshoptimizer. Resultatet ligger i `assets/models/dykking-*.glb`, og bildet som vises uten WebGL, ligger i `assets/scenes/`.

- `src/dykking/gear-scenes.js`: tekst, vinkel og bevegelse for hver del. Nye deler trenger bare en linje her. Testen stopper hvis delen ikke finnes i modellen.
- `src/dykking/gear-stage.js`: scenen øverst på «Utstyret».
- `src/dykking/hub-scene.js`: dykkeren bak forsiden. `show` og `turn` i `dykking-sections.js` sier hva som lyser opp.
- `src/dykking/driller*.js`: de animerte øvelsene.
- `src/dykking/driller3d*.js`, `dykker3d.js`, `hav3d.js`: gassdeling, maske og ventil i 3D. Dykkeren med ledd er `assets/models/dykking-dykker-rigg.glb` (`scripts/dive-models/dykker-rigg.mjs`). Stegene og tekstene hentes fra de samme filene som tegningene, og tegningen brukes når 3D ikke kan vises.
- `src/dykking/water-light.js`: stoffstruktur og lysnettet fra overflata, felles for alle modellene.

## Portalen

- `railHTML` i `dive-part.js` gir linjen med dybder på alle undersider. `portal-progress.js` leser og lagrer fremgang i nettleseren, `portal-links.js` eier lenkene mellom sidene (`?del=<del>`) og neste steg.
- `teknikk-scene.js` er dykkeren leseren styrer. `eksamen-figur.js` viser utstyret et spørsmål handler om.
- Alle drillene har 3D i `driller3d-*.js`. `driller-noed.js` har fri strøm og vest som fyller seg selv.
- Bildene ved øktene (`assets/scenes/ovelse-*.webp`) er stillbilder fra 3D-drillene og må tas på nytt når en drill endres mye.

## P2 og P3

- Øvelser har tre nivåer (`LEVELS` i `ovelser-data.js`). Øktene for P2 og P3 er våre egne forslag, ikke NDFs øktplaner. Kravene er lest på ndf.no.
- Nye driller: `buddysjekk`, `loft`, `slep` (`driller-redning.js`) og `kompass`, `sok`, `beredskap`, `lag` (`driller-ledelse.js`). En økt velger driller med `drills`, som blir `data-dy-drills`.
- `eksamen-p3.json` har 60 egne spørsmål. Regneoppgavene er regnet i kode, og en løser uten fasit var enig i 59; den siste er kontrollert for hånd.
- Mens en 3D-scene spiller, regnes én slange ut per bilde og de andre følger festene sine (`followed` i `driller3d.js`).
- Neste: Oppsett (enkelflaske på bakplate, dobbeltsett, sidemount, tørrdrakt, slangeføring), Vedlikehold og en utstyrsguide.

## Oppsett og utstyrsguide

- `montering.js` er motoren: modellen står ferdig montert, og hvert steg sier hvilke deler som glir inn, slanger som vokser fram og skruer som dreier. Stegene er data i `oppsett-*.js`. Modellene lages av `scripts/dive-models/dykking-{enkel,dobbel,sidemount}.mjs` med felles deler i `deler.mjs`.
- Høyre og venstre er alltid dykkerens. Testen kontrollerer hvilken vei kranene dreier.
- `bruk3d.js` viser dykkeren som bruker én ting (`createBruk`). `utstyrsguide-data.js` har teksten. Mye av rådene er vanlig praksis uten egen kilde, og en instruktør bør lese dem.

## Vedlikehold, Førstehjelp og Rebreather

- Vedlikehold bruker samme motor og mal som Oppsett. Service, glidelås og innsiden av regulatoren er forklart for å forstås, uten innstillinger. Kontrollintervall for flasker står ikke som fakta, fordi forskriften ikke er lest.
- Førstehjelp: ikke endre ord eller tall i `forstehjelp-data.js` uten en kilde i `SOURCES`. «Ring 113» og de tre valgene skal være synlige uten rulling på telefon, og teksten virker uten 3D.
- Rebreather forklarer forskjellen på åpent, halvlukket og lukket. Ingen settpunkter eller kalktider.

## Utseende

- Alle dykkesidene bruker `stageHTML` og `bindTabs` i `dive-part.js`: svart bunn, tittel og faner til venstre, scenen til høyre, raden med sidene og «Videre». Aksentfarge, gruppe og korttekst per side står i `dykking-sections.js`. Rødt brukes bare på Førstehjelp.
- Fanen huskes, unntatt på Førstehjelp, som alltid åpner på HLR.
- Oppsett og Vedlikehold har felles mal i `oppsett-mal.js`. «Årlig service» viser hva som byttes, kontrolleres og beholdes (`dykking-service-*.glb`).
- Under første skjerm følger sidene lys modus. Bruk variablene, ikke faste farger.

## Service

- `#/dykking/service` viser demontering, vask, oksygenrens, montering og prøving av DST og XTX50 for den som har opplæring. Rekkefølge, moment, trykk og dreieretning er kontrollert mot Apeks AP5824 (1. trinn) og AP6209 (2. trinn). Endre ikke et tall uten å sjekke manualen, og vis alltid manualutgaven ved siden av.
- Oksygenrens gjør ikke en luftregulator godkjent for oksygen. Det skal stå på siden.
- Fanen «Skriv ut verktøy» (`service-verktoy*.js`) lager STL, 3MF og LESMEG i nettleseren fra leserens egne mål. Det finnes ingen mål på produsentens verktøy her, så standardtallene er eksempler. Ikke legg til verktøy som får trykk eller trenger moment. `tests/dykking-service-verktoy.test.mjs` sjekker lukket nett og mål. Ingenting er skrevet ut og prøvd ennå.
- Neste: prøveskrive verktøyene, og flere modeller (TEK3 først) der det finnes servicemanual fra produsenten.
