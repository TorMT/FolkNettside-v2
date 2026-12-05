# Siving-Mon

Et monster-samlespill om NTNUs linjeforeninger, laget for gøy av og for en vennegjeng. Ren HTML/JS uten byggesteg;
kjører fra `games/siving-mon/index.html` på GitHub Pages. Spillet kan spilles helt uten nett (lagring i nettleseren).
Kontoer, skylagring, leaderboard, bytte, PvP og turneringer går via `server/ntnu-v2-api/sivingmon.php` på folk.ntnu.no,
og er bare på når `data/service-endpoints.json` sier `sivingMon.enabled: true`.

Fasit for innholdet er *Historiebibelen v2.0* (progresjon, byer, typer, feltangrep, gjenstander, postgame) og
*Dialogbibelen v1.0* (all tekst). Når de to er uenige med koden, er det koden som skal endres.

## Filer

Skriptene lastes i denne rekkefølgen (se `index.html`). Innhold og motor er skilt fra hverandre.

| Fil | Innhold | Hvem endrer |
| --- | --- | --- |
| `js/data/pack.js` | **Generert** fra assetpakken: 12 typer, typekart, statuser, evner, 262 angrep, 139 arter, feltmanualer | Ikke rediger – kjør importøren |
| `js/rules.js`, `js/anim.js`, `js/data/anim-data.js` | **Generert**: pakkens V4-regler (`RULES`), V5-animasjonsmotor og -klipp | Ikke rediger |
| `js/data/campaign.js` | Startere, rivalens motstarter, legendariske/sjeldne til oppdrag, gamle artsnavn → nye (`V2_RENAME`) | Innhold |
| `js/data/items.js` | Gjenstander, Formelark, kiosker, feltangrep, RAPIDO, ranger | Innhold |
| `js/data/trainers.js` | Alle trenere (ID-ene følger dialogbibelen), ville monstre per sone, rematch og Bedriftsligaen | Innhold |
| `js/data/dialogue.js` | **All tekst**: `D` (trenere/NPC-er), `SCENES` (historiescener), `RANDOM_EVENTS`, RAPIDO/Sit/systemreplikker | Innhold – endre fritt |
| `js/world.js` | Kartmotor: fliser, byggeverktøy (`m.npc`, `m.gate`, …), synsfelt, tegning | Motor |
| `js/data/maps.js` | Trondheim (oververden) og alle interiører, bussholdeplasser, ekstra trenere/NPC-er nederst | Innhold |
| `js/data/story.js` | `EVENTS`: rekkefølge, flagg og belønninger for hele historien, og `nextGoal()` | Innhold + logikk |
| `js/battle.js` | Stats, XP, utvikling, skade, status, AI, kampflyt, «Fem minutter igjen» | Motor |
| `js/game.js` | Løkke, bevegelse, dialog-renderer, tilfeldige hendelser, menyer, lagring/synk, nettfunksjoner | Motor |
| `js/ui.js`, `js/api.js`, `js/config.js` | Dialogboks/paneler, kall mot backenden, godkjent adresse | Motor |

## Historien i korte trekk

Prolog på Tyholt (hybel → Barsling → havbassenget på Marinteknisk senter → starter + opplæringskamp → rival →
RAPIDO og Sit-kiosk → fangstopplæring). Deretter åtte byer i fast rekkefølge, hver med et oppdrag (med et spor
etter Team Dragvoll), en faglig gåte-prøve, 7,5 studiepoeng, en medalje og et feltangrep:

| # | By | Type | Oppdrag | Prøve | Medalje → feltangrep |
| --- | --- | --- | --- | --- | --- |
| 1 | Mannhullet | Hav | Det savnede modellskipet (Båthuset) | Sluser i Havbassenget | Havmedaljen → Fremdrift |
| 2 | HC | Gift | Reaktoren: tre reagenser + kjelleren | Ventiler i Hovedlaboratoriet | Reaktormedaljen → Etsing |
| 3 | Smørekoppen | Stål | Produksjonslinjen går amok | Tannhjul i drivverket | Tannhjulsmedaljen → Moment |
| 4 | Omega | Strøm | Blackout: tre transformatorstasjoner | Serie/parallell-lamper | Spenningsmedaljen → Induksjon |
| 5 | Berg | Stein | Savnede feltstudenter i gruva | Malmvogner på sporsløyfer (mørkt) | Mineralmedaljen → Boring |
| 6 | Aarhønen | Plante | Den kollapsede broen | Bjelker over gapene | Konstruksjonsmedaljen → Konstruksjon |
| 7 | Nabla | Psykisk | Den umulige likningen (tre målinger) | Portaler og tyngdekraft | Nablamedaljen → Gravitasjon |
| 8 | Abakus | Digital | Systemfeil i serverrommet | Oppstartsrekkefølge | Algoritmemedaljen → Overstyring |

Så Team Dragvolls hovedbase under biblioteket (fem etasjer, alle feltangrepene, «Den evige masterstudenten»,
`dragvoll_cleared`), Stripa (stands og rivalen), Siving-ligaen i Hovedbygningen (fire eliteprofessorer og Rektor med
NTH-Titan lv 78, Hall of Fame, rulletekst) og til slutt Eksamenshuset på Sluppen (Del A–D og superbossen Eksamen,
karakter A–E). Postgame: Masteroppgaven (legendariske), Kontinuasjonssesongen (rematch lv 75–90), Bedriftsligaen
(lv 85–100), Titanens prøve og Samfundet-cupen.

Feltangrep krever medaljen, feltmanualen **og** et kompatibelt monster i laget som har lært angrepet blant de fire aktive
(se «Feltmanualer» under; PP 0 og besvimt bruker er lov). Testene sjekker at hver type kan fanges før hinderet den trengs for.
Hvis laget endres slik at du står fast (f.eks. på vannet uten Fremdrift), vises «Tilbake til trygt sted» i menyen
(`js/safety.js`): tilbake til siste RAPIDO/hybel, uten helbredelse. Bussen og Overstyring omgår aldri regionlåsene.

## Legge til innhold

Alle regler testes i `tests/games-page.test.mjs` (`npm test`): at alle referanser finnes, at dialogen har riktig
format og kjente tokens, at hvert hinder har et monster som kan fanges før det, og at historien kan fullføres steg for
steg uten at noe nås for tidlig.

- **Ny replikk for en trener:** `D.<trener-ID> = { pre_battle: [...], win: [...], loss: [...], repeat: [...], postgame: [...] }`
  i `dialogue.js`. En replikk er `'tekst'` (sies av treneren) eller `['Taler', 'tekst']`. Flere varianter som velges
  tilfeldig: en liste med lister, f.eks. `repeat: [['variant 1'], ['variant 2']]`. Tokens: `{player}`, `{rival}`,
  `{starter}`, `{badges}`, `{credits}`, `{grade}`, `{mon}`, `{fieldMove}`. Hold hver tekstboks under ~120 tegn.
- **Ny trener:** legg til i `TRAINERS` (`team: [['Art', level]]`), plasser den i `maps.js` (nederst: `T(x, y, 'id', 'retning', 'farge')`),
  og skriv dialogen i `D`. `optional: true` gjør at spilleren kan avslå kampen; `sight: false` slår av synsfeltet.
- **Ny ambient NPC:** `D.<id> = { repeat: [...] }` og `N(x, y, 'id', 'retning', 'farge')` i `maps.js`. Ingen kode trengs.
- **Ny tilfeldig hendelse:** legg et objekt i `RANDOM_EVENTS` med `regions` og `lines`. Hendelsene skjer med 8 % sjanse
  ved områdeskifte, maks én per femte skifte, uten gjentakelse før alle er brukt, og sperrer aldri veien.
- **Nytt oppdrag:** en funksjon i `EVENTS` i `story.js` (`E.mitt_oppdrag = async G => { ... }`) og et objekt i kartet med
  `talk: 'mitt_oppdrag'`. Bruk `G.flag/G.set`, `G.scene(SCENES.x)`, `G.battle(id)`, `G.give/G.take/G.has`, `G.reward`.
- **Nye arter:** legg linjer nederst i riktig type i `DEX` (`species.js`) – rekkefølgen bestemmer dex-nummeret, og
  lagringer refererer til nummeret.

## Regler og grafikk fra assetpakken

Spillet kjører reglene i *Siving-Mon Assetpakke V5* (V4-regler, V3-feltmanualer, V5-animasjoner). Ny pakke:

```
python3 -I tools/import_pack.py /sti/til/Siving-Mon_Assetpakke
```

Importøren leser bare JSON og PNG, og skriver `js/data/pack.js`, `js/rules.js`, `js/anim.js`, `js/data/anim-data.js`
og `assets/`. Kort om reglene: 6 stats, PP per angrep, faste ±2/−2-trekk per individ (ut fra `uid`), evner, STAB 1,5,
stadier ±3, statusene gift/brann/lammelse/frost/forvirring, og Strøm gjør ingenting mot Berg.

**Feltmanualer** (HM-prinsippet): en medalje gir en manual. Feltangrepet virker bare når et kompatibelt monster i laget
har lært angrepet og har det blant de fire aktive. Det læres på RAPIDO («Angrep og feltmanualer») eller fra laget.
De ti nøklene er `seile, etsing, motorsag, moment, lys, induksjon, sprenge, konstruksjon, gravitasjon, overstyring`.
Gruvene (`needsLight`) krever Lys. Pakkens merke `gym_nabla` er vår gym7 (Nabla), og pakkens `gym7` er vår gym8 (Abakus).

## Tillegg (V6, V7, Kreativt)

```
python3 -I tools/import_v6.py /sti/til/v6                 # holdegjenstander, skins, shiny, prestasjoner, lyd (WAV → MP3)
python3 -I tools/import_v7.py /sti/til/v7 /sti/til/creative # følgesvenner, vennskap, Dex-tekster, byhendelser
```

- `js/extras.js` (V6): holdegjenstander via `RULES.HOOKS` (krokpunkter som `import_pack.py` legger inn i pakkens regler),
  lyd (`Sound`), garderobe/skins, shiny (1/4096), skjult evne (2 %), skjulte prestasjoner og TISK-runden rundt Tyholttårnet.
- `js/companions.js` (V7 + Kreativt): vennskap 0–255 (+0–10 % på STAB-angrep, 0 i rangerte kamper), følgesvenn på kartet,
  Dex-tekster og byhendelser. Ikke med ennå: sideoppdrag, ekstra trenere, minispill, vær fra MET, spesielle utviklinger,
  dekor og de 26 ekstra prestasjonene.

## Verden v2 (`js/data/world-dress.js`)

Oververdenen skrives fortsatt i `maps.js` i det kompakte rutenettet (124×100), men `MAP_DEFS.trondheim.stretch` strekker
skogbeltene mellom byene ut (`world.js stretchMap`), så kartet blir 188×150 med lengre veier. Sømmer merket `'by'` går
gjennom rene gater i byene i stedet og gjør dem 26×26 ruter; `addAfterStretch` øverst i maps.js gir de nye stripene innhold
(boliger, parker, Revolve-testbanen, solcellepark, steinbrudd, LIIS i hjørnet av HC). Mannhullet, startbyen, har havn langs hele sørsiden: kai, brygger ut i sundet, fiskebåter, skip ved kai og havnekran. En bysøm må ikke krysse bygninger,
platåer eller merker noe sted på kartet (sjekk med en kolonne-/radtest før du flytter bygninger dit). `world-dress.js` gjør så
beltene om til ruter (lysninger med høyt gress og ville monstre fra nærmeste by, skilt, valgfrie trenere fra Kreativt
tillegg, gjenstander, trær), legger brostein (`q`) mellom dører og innganger i byene og plen (`g`) rundt, og setter ut
pynt (`deco`) bare der alle åtte naboer er gåbare. Innhold som skal ligge i de nye koordinatene, legges med
`addAfterStretch`. Gamle lagringer flyttes én gang (`worldV: 3`; fra v2 via `unstretch` med de gamle sømmene, også ryddede hindre og engangshendelser).
Grafikk: glidende bevegelse og kamera, områdenavn ved inngang, dag/natt etter Trondheim-tid (lykter lyser om kvelden)
og snø fra desember til februar.

## Utendørsgrafikk (`js/terrain.js`)

Oververdenen tegnes ikke lenger med løse 16×16-fliser, men prosedyrisk i én felles palett (`PAL`): sømløst gress med tuster,
stier/plasser/sand med avrundede kanter mot gresset (`TCLASS` avgjør hva som flyter sammen), skum langs vannkanten,
svaiende høyt gress og en tett skog med overlappende trær. Navn på bygninger vises bare når du er i nærheten.
Overganger: dører tones til svart (`screenFade`), kamper starter med blink og svarte felt (`battleIntro`) og monstrene
glir inn. Hold Shift (eller B mens du går på mobil) for å løpe.

Nivåer: platå (`h`), fjellvegg (`|`) og trapp (`S`), og broer i `m.decks` som går over en sti. Spilleren har et nivå
(`save.lvl`, 0 eller 1); `levelMove` i game.js sier hvilke steg som er lov, og broen tegnes over spilleren når hen går under.
På rutene legger `placeOverpass` platå–bro–platå over stien, og `placePocket` lommer bak naturlige hindre (småtrær for
Motorsag, dam med øy for Fremdrift, steinblokk for Moment, fjell for Boring) med høyt gress og en gjenstand.
Figurene (`assets/chars/`) lages av `tools/make_chars.py`; vanlige bygninger tegnes av `genFacade` i terrain.js med en
variant (0–3) per bygning, så hus i samme by får ulikt tak, vinduer og veggfarge. Egne byggtyper: glasskontor, Kjernen,
campusbygg, tank, transformator, stillas, brakke, bunker.

Byene har egne planløsninger: HC ved kaia med tankanlegg og rørgater over gatene, Smørekoppen som industriområde med
tårnkran, Omega rundt en inngjerdet trafostasjon med høyspentledninger, Berg med gruva på en terrasse (heisetårn og
skinner), Aarhønen rundt en byggegrop, Nabla som campus med stjerneplass og observatoriet på en høyde. Verktøy i
builderen: `m.mark` (gåbar merking: skinner, stjerneplass, fareskilt, betong, rist, byggegrop, bilbane), `m.overhead`
(tegnes over spilleren: rørgater, kran, høyspentmast og ledninger, heisetårn, vindturbin), `m.struct` (solid
konstruksjon med generert fasade) og egentegnet pynt i `drawProp` (malmvogn, kajakk, solcellepanel, racerbil m.m.).

## Starten i Mannhullet

Mannhullet er startbyen. Etter starteren ber havbassengassistenten deg spørre folk på havna: fyrvokteren, fiskeren og
matrosen gir hvert sitt spor (`mh_spor_*` i story.js) som peker mot Båthuset ved Tyholttårnet. Seilforeningen har et
sideoppdrag (tre fendere i Mannhullet og på Tyholt-jordet). Tyholt-jordet øst for tårnet er et åpent jorde med høyt
gress, to lette trenere og ting å finne. Havbassenget er merket «Hav-prøven» (alle prøvebygg har slik etikett).
Veien fra Moholt til Dragvoll er stengt med en digital bom (`X`, krever Overstyring) til etter Abakus.
Sideområdene åpner seg etter antall prøver (`REGION_LOCK` i game.js): Moholt 1, Solsiden og Bakklandet 2,
St. Olavs, Samfundet, Nidaros og Låven 3, Gløshaugen 6. Gym-linjen sperres av feltangrepene. Sideoppdraget med MBK
(`mbk_leder`/`mbk_vrak`): motorbåten har sunket for hundrede gang og ligger i sundet mellom Mannhullet og HC, så du
trenger Fremdrift for å finne den (se etter boblene).

Bygg som er tegnet med dør, men ikke har eget interiør, får en «bank på»-hendelse, så alle dører reagerer. Bygninger
tegnes sortert sammen med personene etter nederste rad, så taket dekker deg når du står bak et hus.

## Fiskestang, sykkel og hint

Fiskeren fra Molde (ytterst på den vestre brygga i Mannhullet, snakker moldedialekt) prøver å selge deg bilen sin og
tilbyr deg en fiskestang; sier du nei, kan du snakke med ham igjen. Med fiskestangen fisker du i vannet du står vendt mot
(E, Enter eller A, eller Sekk → Bruk) og møter monstrene fra vannsonen der (`fish()` i game.js). Maskinstudenten ved Revolve-banen i
Smørekoppen gir deg en sykkel (C eller Sekk → Bruk, går av innendørs og på vann). To fremmede i hver by får `hint` og
forteller av og til hvor du bør gå videre (`veiHint()`), sørover over sundet til HC og videre langs prøvene.

## V8: campervan og TISK-rekrutterer (`js/camper.js`)
- **Mars og Lille** står ved campervanen i en lysning øst for Tyholt-jordet. De har et pensjonat og «magisk god middag».
  - Pensjonatet har to plasser og er gratis. Hvert ekte steg (gange, løp, sykkel) gir 1 XP, med maks 20 000 steg per opphold.
  - XP-en gis ved henting med vanlige level-opp og spørsmål om angrep. Etterpå blir monsteret helbredet, og du får tilbud om vanlig utvikling. Etter minst 128 steg får det også +5 vennskap.
  - Lagres i `save.daycare` og regnes som dine monstre ved synk-sammenslåing.
- **TISK-rekruttereren** ved Tyholttårnet anbefaler TISK uten å forklare noe, og løper så av gårde. Han er borte til neste områdeskifte.
  - Første gang du fullfører TISK, får du gratulasjonsscenen: han roper, løper inn, gratulerer og løper ut igjen.
  - Scenen lagres som `flags.v8_tisk_scene` (`pending`, så `done`) og gjenopptas etter omlasting.
  - Gamle lagringer med TISK blir medlemmer uten at scenen vises i ettertid.
- Dialogen er språkrevidert etter V8-pakken (`apply_dialogue_revisions.py`, 71 treff).

## Lagring og bytte (V8 A1)
- **Eierlogg på serveren** (`mon_owner`, `mon_events`): hvert monster (uid) har én eier. Bytter flytter eierskapet i samme transaksjon som begge lagringene.
  - Hver `save` sjekkes mot loggen. Gamle kopier av monstre som er byttet bort eller ligger i et åpent tilbud, tas ut av lagringen, og klienten får beskjed (`removed`).
  - Ukjente uid-er (offline-fangster) blir eid av den første som lagrer dem.
- **Validering:** unik uid, art/level/angrep, maks 6 på laget (resten i boksen). Ingenting slettes: det som tas ut, kopieres til `quarantine`.
- **Migrering:** eierloggen bygges én gang fra lagringer og byttelogg. Dubletter uten et bytte som avgjør dem, blir `contested`: de blir der de er, kan ikke byttes og ligger i karantene for manuell avklaring.
- **Idempotens:** `trade_create`/`trade_accept`/`trade_cancel` tar en `idem`-nøkkel, så nytt forsøk eller dobbeltklikk gir samme svar.
- **Klient** (`js/sync.js`):
  - treveis sammenslåing mot siste bekreftede serverversjon (`base` i lokal lagring)
  - penger, sekk og tellere slås sammen som endringer
  - monstre slås sammen per uid
  - ekte konflikter: serveren vinner, og begge versjonene havner under Innstillinger → Sikkerhetskopier
  - nettfeil: «Ikke synkronisert» vises, med nytt forsøk hvert 30. sekund og når nettet er tilbake
  - bytter lagrer lokale endringer først
- **Tester:** `tests/test_sivingmon_owner_php.py` (PHP) og `tests/siving-mon-sync.test.mjs` (sammenslåing).

## Kontoer og direkte kamper (V8 A3)
- **Økter:** hver innlogging får sin egen økt (`sessions`), så flere enheter kan være pålogget samtidig.
  - Bare SHA-256 av tokenet lagres. Økter utløper etter 120 dager uten bruk, og en konto har maks 8.
  - `logout` logger ut denne enheten, `logout` med `all=1` logger ut alle. `password` bytter passord og logger ut de andre øktene (Innstillinger → Konto).
- **Passord:** minst 8 tegn og ikke et av de vanligste. Eksisterende kontoer beholder passordet sitt.
- **Ratebegrensning:** innlogging per IP (20 per 10 min) og per bruker (8 feil per 10 min), registrering per IP (20 per time).
- **Direkte kamp:** klienten sender kampreglenes fingeravtrykk (`duelVersion()` i `net.js`: typer, angrep, arter, evner, holdegjenstander og kamp-hooks) og protokollversjon. Serveren avbryter utfordringen hvis de to ikke er like. Rangerte kamper er på level 50 uten vennskapsbonus og endrer ikke ekte HP/PP.

## Kamppresentasjon (V11)
- Kampen beregnes som før, én gang og med samme tilfeldighet (`RULES.executeMove`/`endTurn`). Det som vises, er en egen visuell kopi (`js/v11/battle-presentation.js`, satt inn med pakkens `patch-battle.py`):
  - HP, status og statendringer står stille mens angrepet annonseres.
  - HP faller først på treffet i animasjonen, og hvert treff for seg ved multitreff.
  - Baren glir på 160–410 ms. Gift/brann/regenerering vises hver for seg.
  - Et monster forsvinner ikke før treffet.
- Kampfart ×1/×2/×3 under Innstillinger. Redusert bevegelse viser endringen straks etter meldingen.
- **Statusregler (V11):**
  - **Søvn** er en ny primærstatus. Frost og søvn blokkerer nøyaktig to handlingsmuligheter (før: 25 % sjanse) og går så over («… våknet!» / «… tinet!»).
  - **Ingen evig lås:** rett etter oppvåkning eller opptining kan samme status ikke legges på igjen før monsteret har handlet én gang.
  - **Teller:** `statusTurns` lagres på monsteret og nullstilles ved helbredelse, RAPIDO, middag, pensjonat, kur og gjenoppliving.
  - **Nytt angrep:** Nattforelesning (Psykisk, PP 10, 80 %) læres av Pensumspøkelse (22), Skyggefilosof (25), Kaffeskygge (20) og Nabling (23).
  - **Kilder:** reglene ligger i `rules.js` via importørens `v11_status()`, og data i `js/v11/status.js`. Duellprotokollen er 3, og regel-hashen dekker nå hele RULES.
## Kartutvidelser V9 og V10 (Masterpakke V5–V10.1)
- **V9** (`js/v9/`, installert med pakkens `install.mjs`): 44 nye rom med egen grafikk, NPC, lokalt oppdrag, samleobjekter (94), 30 valgfrie trenere og egne møtetabeller.
  - 19 gamle banke-dører er gjort til innganger med krav (medaljer, feltangrep, TISK, flaskeposter, postgame). Resten av rommene nås via sideinnganger i eksisterende rom og via hverandre.
  - Låste dører forklarer hva som mangler. Utgangen går alltid tilbake til returankeret.
  - Avvik fra pakken: tre tekniske bygg i live-kartet hadde ikke banke-dør (`v9_kraftrom`, `v9_lynrom`, `v9_bygghall`). Døra legges der på fasadens dørplass når ruta foran er fri (`maps-v9.js`).
  - Lagres i `save.v9`, som synkes med treveis sammenslåing.
  - Ikke koblet inn ennå: `systems.mjs` (kart-evner, vær, nye gjenstander, fangstmetoder, V9-prestasjoner).
- **V10.1** (`js/v10/`): 46 steder på kartet, 18 av dem på Dragvoll. NPC-er står der det er trygt, ellers blir de ikke-blokkerende punkter som leses med E.
  - Punktene tegnes som små markører på bakken (`render-v10.js`) og håndteres i `interact()` etter vanlige objekter.
  - Gangveimarkering på Dragvoll.
  - Tre terrasser med to trapper hver (Dragvoll vest og sør, Moholt).
  - Gamle lagringer som står inne i en ny terrasse, flyttes én gang til nærmeste frie rute på bakkenivå (`v10FixPosition`).
  - `v10_stolavs_03` er flyttet ett hakk, fra [15,44] til [16,45], på grunn av en konflikt med live-kartet.
  - Ikke gjort: breddekravene. `V10_TERRAIN.audit` gir fortsatt avvik på alle 10 målte strekninger; det krever at bygg flyttes.

## Utvikling, vær og møter (V8 B)
- **Ett utviklingssystem** (`js/evolution.js`): alle 52 regler fra V7/V8. `evaluateEvolution(mon, event, ctx)` kalles ved:
  - level-opp, med vær, tid og sted akkurat da
  - endret vennskap
  - bruk av gjenstand (Presisjonsgir, selges i Smørekoppen)
  - bekreftet bytte, enten mottatt uid med trade-ID fra serveren eller mottatt via synk
  - TISK-runde med samme følgesvenn hele runden
  - åpning av laget (vanlige level-regler)
- **Aldri tvang:** kvalifisering lagres i `mon.pendingEvolution`. «Ikke nå» beholder den, og ✨ Utvikle står i laget. Gjenstanden brukes først når utviklingen faktisk skjer. Et besvimt monster forblir besvimt.
- **Unntak:** brygge-minispill og praksisplasser finnes ikke ennå. De to reglene (201, 806) bruker artens vanlige level til systemene finnes.
- **Vær** (`js/weather.js` og `sivingmon.php?action=weather`):
  - MET-korttidsvarsel for Trondheim (63.43, 10.40) med felles servercache: maks hvert 30. minutt, If-Modified-Since, Expires/Retry-After.
  - Uten fersk verdi (maks 3 timer) brukes deterministisk simulert vær per halvtime, merket «simulert».
  - Dag 06–20, natt 20–06 (Oslo-tid). Været vises øverst i menyen.
- **Møter:** én pipeline (`rollEncounter` → `encounterRows`) for gress, vann, fiske og V9-tabeller.
  - Arter med spesialutvikling finnes aldri vilt.
  - Vær- og tidsarter finnes bare når vilkåret er oppfylt (f.eks. Dypglo i nattregn/-tåke, Brennmanet i regn, Fotonis på klar dag).
  - Tillegg fra `encounter_additions` er med.
  - Tom liste gir intet møte.

## Dex, oppdrag og kampmeny (V8 C)
- **Siving-dex** (`js/dex.js`):
  - **Filtre:** alle/fanget/sett/ikke sett, type, «finnes nå» (med været akkurat nå). Søket treffer bare kjente navn.
  - **Hvert oppslag viser:**
    - leveområder fra de faktiske møtetabellene, med level
    - vær- og tidsvilkår, og om arten kan dukke opp nå
    - typeforsvar, evne og angrep (bare fangede)
    - utviklingskjeden: spesielle regler vises som hint til målet er sett
  - Ukjente arter vises bare som nummer.
- **Oppdrag** (`js/quests.js`, menyen):
  - Hovedmålet øverst etter V10s 22 steg. Historien går bare framover: er et senere mål nådd, regnes de før som gjort.
  - Kort eller detaljert veiledning.
  - Sideoppdrag du har startet eller fullført, og V9-rommenes oppdrag.
- **Kampmeny:** angrepene viser treffsikkerhet, STAB og beskrivelse i tillegg til type, kategori, styrke, PP og prioritet. Trykkflatene er minst 44 px.
- **Vennskap:** tallverdien og STAB-bonusen vises på kortet.
- **Sekk:** Presisjonsgir ligger under «Spesielt».

## Kamp-AI og balansemåling (V8 E)
- **Fagmestere, Rektor og Eksamen** bruker `bossPickMove` (`js/ai.js`). Den bygger på motorens egen AI, med to rettelser:
  - et sikkert KO tas alltid, med prioritet først
  - statusangrep brukes aldri mot et mål som ikke kan få statusen
- Vanlige trenere og ville monstre bruker fortsatt `RULES.aiPickMove`. AI-en ser aldri spillerens valg på forhånd.
- **Bytte for bosser** finnes (`bossWantsSwitch`), men er slått av (`BOSS_SWITCHING`). Målingen viste at bytte svekket bossen.
- **`node tools/balance-sim.mjs [N]`** kjører motoren uten nettleser: tre spillerlag mot hver fagmester, enkel AI og strategi-AI, med seedet tilfeldighet. Den skriver vinnerandel, turer og bytter.
  - Måling med N=100: flere fagmestere ligger langt utenfor målet på 55–80 % spillerseier, f.eks. gym1 mot Stål-starter 0 % og gym6 1–7 %.
  - Lagene er ikke justert ennå. Det er et designvalg (moveset, holdegjenstander, lagdekning).

## Utviklermodus for admin (V16)
- **Hvem er admin:** serveren avgjør det. Kontoer i `SIVINGMON_ADMIN_USERS` (standard `admin`) får `admin: true` ved innlogging og lasting. Passordet ligger aldri i koden.
- **Opprette admin-kontoen én gang:**
  1. Lag en tom fil som heter `admin-setup` i den private datamappen ved siden av databasen (`/.v2-data/siving-mon/`).
  2. Registrer brukernavnet `admin` i spillet med ønsket passord. Filen slettes automatisk.
  3. Uten filen er navnet reservert.
- **Testkonto:** adminkontoen er utenfor leaderboard, bytter og direkte kamper.
- **Panelet** (F2 eller menyen «Utvikler»):
  - **Utviklermodus** bruker en egen testlagring i nettleseren (`sivingmon-dev-save-v1`) som aldri sendes til serveren. «Normal modus» henter den vanlige lagringen tilbake uten å logge ut.
  - **Verden:** teleport til alle 89 kart (koordinat eller område), vis kollisjon/dører/NPC-er/låser og koordinater, kollisjon av, tilfeldige kamper av, og mal fliser på kartet. Malte fliser gjelder bare i utviklermodus og kan eksporteres. Lenken åpner V11-karteditoren (`dev/editor/`) for NPC-, bygnings-, dialog- og kartforslag.
  - **Lag og ting:** gi monster (også shiny), sett level, tving utvikling, status, gjenstander, penger, XP og medaljer.
  - **Kamp:** testkamp mot valgfri art og level, eventuelt med bare ett bestemt angrep (animasjon og status).
  - **Vær og tid:** overstyr vær, dag/natt og måned for simulert vær.
  - **Historie:** sett/fjern flagg, se hovedmålet, kjør hvilken som helst hendelse eller mellomsekvens.
  - **Kontroll:** nåbarhet for 0–8 medaljer, alle V9-rom, møtetabeller i alt vær, hovedmål og regionlåser.
  - **Data:** eksport/import av lagring, eksport av aktivt kart og kartendringer.
- **Merk:** koden er offentlig, så panelet er bare skjult for vanlige brukere, ikke låst. Det som teller, er at serveren aldri får testlagringer og holder adminkontoen utenfor konkurranser.

## Menyer, chat og spillere

På PC (mus og bred skjerm) legger panelene seg som vinduer over spillet: menyen er en smal liste til høyre, kart og
flerspiller bruker nesten hele skjermen, og resten er et vindu på høyre side (`UI.panel(..., { size })`). På mobil dekker
de skjermen som før. Flerspiller har fanene Chat (felles chat for alle innloggede, `chat`/`chat_send` i PHP, ulest-merke
via `chatLast` i ping) og Spillere (alle som har spilt, pålogget først, ellers «sist sett», fra `lastSeen` i leaderboard).

## Kart og buss

Menyen har «Kart» (`mapPanel` i game.js): hele Trondheim tegnet i små ruter, med deg som rød prikk. Områder du ikke har
vært i er grå, låste områder har en lås med hvor mange prøver som trengs, og bussholdeplassene du har besøkt kan trykkes
på for å reise dit (bussen bruker samme kart). Områdene du går inn i lagres i `save.visited`.

## Musikk og innstillinger

`tools/make_music.py` komponerer 27 chiptune-spor (numpy → MP3 i `assets/music/`): ett per by med lyd som passer temaet
(trekkspill og bøyeklokke i Mannhullet, boblende kolber i HC, ambolt og damp i Smørekoppen, elektrisk summing i Omega,
hakke i Berg, hammer i Aarhønen, stjerneklokker i Nabla, datapip i Abakus), ett per rutetema (bølger, vind, fugler,
frosker), kamper (vill, trener, sjef, PvP), ligaen, Sluppen og tittel. `Sound.music` toner over på 0,9 s.
`Settings` (extras.js) husker lyd av/på, volum, tekstfart og «løp alltid» i `localStorage['sivingmon-settings']` og i
lagringsfila (`save.settings`), så de følger kontoen. Lagringsfila vinner når en lagring lastes.

## Flerspiller (`js/net.js`)

Lobby (ping hvert 10. s), direkte kamper, Elo, byttetilbud (til alle eller én spiller), leaderboard, profiler,
turneringer og kamp mot lagrede lag. Direkte kamper er lockstep: serveren lagrer bare valgene og deler et frø; begge
klientene simulerer likt (`seededRng`, alle regelkall i rekkefølgen spiller 1 → spiller 2). Valg vises ikke før begge
har valgt. Begge melder resultatet; er de uenige, teller kampen ikke. Etter 90 s uten svar kan man kreve seier.

## Sprites

`img/bosser/` (de åtte fagmesterne og Eksamen) og `img/trenere/` er beskåret og nedskalert fra spritepakken
(originalene ligger utenfor repoet). Koblingen trener → bilde står i `js/data/sprites.js`: først en eksplisitt ID,
ellers et bilde valgt fast ut fra ID-prefikset (`hc_`, `omega_`, …). Bildet vises over dialogboksen når treneren
snakker og ved kampstart. Kartet bruker pakkens fliser, fasader, landemerker og gåfigurer
(`WALKER_CLASS`/`FACADES` i `sprites.js`). Nytt bilde: høyde ca. 180 px, PNG med alfakanal
under 60 kB (testen sjekker), legg det i `img/trenere/` og før det inn i `TRAINER_SPRITE`.

## Lagring

`localStorage['sivingmon-save-v2']`, `SAVE_VERSION = 2`. Lagringer fra versjon 1 tas vare på, men kan ikke spilles
videre (artene og kartene er nye). Med konto synkes lagringen til serveren med revisjonsnummer; ved konflikt (typisk
etter et bytte) slås monstre og dex sammen. Lagringer uten `rules: 4` migreres automatisk: arter oversettes via
`V2_RENAME`, angrep velges på nytt etter pakkens læringsliste, PP fylles og ukjente gjenstander byttes mot 300 kr stykket.
Manualer for medaljer man allerede har, deles ut. Ingen fiktiv «systemfeil» i historien rører ekte lagringer.

## Ikke gjør

- Ikke legg brukernavn, passord eller tokens i kildekoden.
- Ikke påstå at backenden er i drift uten å ha verifisert den (sist sjekket 2026-12-04 fra tormt.github.io).
- Ikke bruk ekte navn på studenter, ekte sangtekster eller logoer. Team Dragvoll og alle anekdoter er oppdiktet.
