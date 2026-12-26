# Norge-supplement, 21. desember 2026

- `norway-supplement.geojson` (LC042 og oppover): utvalgte steder fra åpne kilder, med egen kort tekst. Alt er merket ubekreftet.
- Vrakpunktene kommer fra et åpent vrakregister (dykke-ellis/Dykkekart, basert på kartet «Vrakdykking i Norge»). Registeret oppgir ingen lisens. Bare et lite utvalg fakta er brukt, ingen beskrivelser er kopiert. Avklar vilkår før større gjenbruk.
- Utelatt med vilje: vrak med forlis før 1927 eller ukjent år, dybde over 60 m (største oppgitte del kan gå dypere), usikker eller antatt posisjon, sprenglast og kjente gravsteder med mange omkomne.
- `norway-additions.geojson`: dybde, nivå, adkomst, bunn og strøm er fylt inn fra Dykkepedias faktafelt. Uklare verdier er utelatt. Ved flere nivåer er det høyeste brukt.
- Vernmerknad er satt når Dykkepedia oppgir forlis i 1926 eller tidligere. Det er en forsiktig regel, ikke et vedtak.
- Achilles: dykkeforbudet er bare dokumentert på Dykkepedia og er ikke bekreftet av offentlig kilde.

## Klubblister, 21. desember 2026

- Kilder: Sandefjord Dykkerklubb (PDF), Tønsberg Dykkeklubb (to PDF-er), Undervannsklubben Triton i Grimstad og Herøy Dykkerklubb. Fakta er gjengitt med egen kort tekst.
- Tritons posisjoner er regnet om fra UTM sone 33 i klubbens kartlenker. To punkter som fantes fra før, traff innenfor 30 m.
- To åpenbare skrivefeil i grader er rettet (Store Lyngholmen vest og Sydøstgrunnen). Uklare posisjoner er utelatt.
- Søndre Missingen og Bøla har avrundet posisjon fordi de er vernede vrak.
- Naturdykk fra Dykkepedia har nå dybde fra feltet `dybde`. For vrak betyr det feltet skipets dybde, og er derfor ikke brukt.
- Rettet: Herøy og Olaf Kyrre har samme posisjon fordi vrakene ligger delvis oppå hverandre, ikke fordi kilden tar feil.

## Stavanger Dykkerklubbs kart, 22. desember 2026

- Kilde: https://stavangerdykk.no/kart/ (174 punkter). Bare navn, posisjon, vanskelighetsgrad og dybde er brukt.
- 136 lagt inn, 27 fantes fra før, 11 utelatt: grove eller usikre posisjoner, navn som ikke er et sted, en dublett og noen krigsvrak.
- Steder uten opplysning om landdykk eller båt har tom adkomst.

## Dykkepedia på nytt, 24. desember 2026

- Kilde: eksporten i https://github.com/norgesdykkeforbund/dykkepedia (`content/docs.json`, 859 steder og vrak), pluss siden Seeluft fra nettstedet. Lisens: CC BY-NC-SA 3.0, «Dykkepedia og bidragsyterne». Berørte poster har feltet `Lisens`.
- 24 nye poster (NO0808–NO0831): 12 i Norge og 12 i utlandet. Boracay-siden er delt i 10 steder.
- Bare tomme felt er fylt. Ved flere nivåer er det høyeste brukt. Dybder merket «?», «trolig» eller «antatt» er utelatt, og det samme er bunndybder over 60 m for naturdykk. Skipslengder er utelatt fordi noen er oppgitt i fot.
- Vernmerknad er nå også satt når skipet er bygget i 1926 eller tidligere («kan være vernet»). Det er en forsiktig regel, ikke et vedtak.
- Utelatt: Florvåg marina (båtrampe), SDK Dykkested Dokumentasjon (arbeidsside), posisjonene til Birka (ikke funnet), Thomas Walton (omtrentlig) og Kilde 2 (feil i kilden). Thor og Seeluft har avrundet posisjon.

## Åpne Facebook-sider og nettsider, 24. desember 2026

- LC370–LC374: fem steder uten posisjon, fra søketreff på åpne sider. Bare korte fakta er brukt, ingen navn på personer.
- M 468 og Pollux er plassert i Flatanger etter Steinkjer Sportsdykkeres omtale.
- Lukkede grupper er ikke lest. Reddit var ikke tilgjengelig.
- Dykkepedias regionlister ga ingen nye dykkesteder. Skipslista fra Sjøfartsdirektoratets ulykkesdatabase er utelatt: grove posisjoner og ikke dykkesteder.

## Dykkeres artsregistreringer (GBIF), 25. desember 2026

- Kilder: Artsobservasjoner og «Draugen Froskemannsklubb marine arter» (CC BY 4.0) og Diveboard (CC BY-NC 4.0), hentet via GBIF. 50 nye steder, `norway-species-sites.geojson` (GB001–GB050).
- Tatt med når lokaliteten er kalt dykkested, observatøren skriver at det ble dykket, en dykkeklubb eller dykkelogg har registrert den, eller flere arter er registrert på 5–30 m. Det siste er en slutning og står i notatet.
- Utelatt: flytebrygger, fjæra, ROV, trål og fiske, vage områdenavn, elver, og punkter på land. Navn på observatører er ikke lagret.
- «Dypeste registrering» er dybden på et funn, ikke stedets dybde.

## Posisjoner fra Kartverkets stedsnavn, 25. desember 2026

- 34 steder uten kartpunkt har fått navnepunktet fra https://ws.geonorge.no/stedsnavn/v1/ (CC BY 4.0), og D010 har punkt fra Draugen. Punktene er omtrentlige, og det står i notatet.
- Bare brukt når navnet var entydig i riktig område. Marholmen, Mehjortholmen, Rotset, Bordvika og Varden er utelatt fordi flere steder passer eller ingen gjør det.
- Stokkbekken er en bekk i Trondheim; det rette dykkestedet er fortsatt ukjent.

## Forumet Dykkesiden, 26. desember 2026

- Kilde: https://www.dykkesiden.com/forum/forum/diverse/reisebrev-og-dykkesteder (2 598 emner, åpent for alle). Seks tråder er lest: Trondheim (3), Bergen, Vestfold og Drøbak.
- 13 steder fikk opplysninger i tomme felt eller notat, og to nye steder uten kartpunkt er lagt inn (LC375–LC376). Bare fakta med egne ord, ingen navn på personer. Året står i notatet, for innleggene er fra 2003–2009.
- Nesten alle stedene i trådene fantes fra før. Rognesundet i Bergen-tråden er Rongesundet (NO0559).
- Dybder merket som usikre i innleggene er ikke brukt.
- Prøvd uten hell: Arctic Shift (Reddit-arkiv) og Nasjonalbibliotekets søk svarte ikke herfra.

## Bredt søk i åpne kilder, 26. desember 2026

- Lagt inn: 15 steder (LC377–LC391), dybde på fem kjente landdykk i Oslofjorden og kartpunkt for Katedralen (LC021).
- Kilder: turrapportene til Sjøtrollet Dykkerklubb (2026), offbeatenwaves.com, pickadive.com og dykking.no. Bare fakta med egne ord, ingen navn på personer. Punkter fra Kartverkets stedsnavn er omtrentlige.
- Trøndelag-siden til offbeatenwaves.com og de fleste av Pickadives 31 steder fantes fra før. «Øya I» er utelatt fordi navnet er uklart. Knatvoldstranda og ProDykk har samme posisjon hos offbeatenwaves.com, så den er ikke brukt.
- Nasjonalbiblioteket: 276 treff på «dykkeplasser», blant annet «Den store dykkeguiden» (2006 og 2010) og bladet «Dykking». Tilgangen er begrenset, men åpen for Feide-brukere ved norske universiteter.
- Ikke tilgjengelig: Reddit-arkivet Arctic Shift (teknisk feil), Common Crawl, og søk avgrenset til Facebook, Instagram og YouTube. Pingvins egne stedsguider lastet ikke.
- Dykkesiden har 260 emnesider. Bare seks tråder er lest.

## Åpne Facebook-grupper, 26. desember 2026

- Lest med eierens egen innlogging i nettleseren. Bare grupper merket «Offentlig» er brukt: Dykking i Kristiansand, Lofoten, Oslofjorden, Troms og på Helgeland. Ingen grupper er meldt på, og ingenting er postet.
- Lagt inn: 14 steder (LC392–LC405) og opplysninger på ti kjente steder. Bare fakta med egne ord, ingen navn på personer og ingen bilder. Året for innlegget står i notatet.
- Kristiansand-tråden er fra 2008–2009. Adkomsten ved Varoddbrua kan være endret.
- Utelatt: rykter om flyvrak, et vrak utenfor Tomma (kan være DK0280), Deco Devil i Vesterålen og Hokleppan på Herøy (posisjon ukjent), og leteaksjoner.
- Søkt uten treff på «dykkeplass»: Dykking i Trondheim og Dykking i Bergen. Smøla, Hitra, Moss og Vesterålen er bare delvis lest.
- Ikke lest: private grupper, blant annet Dykkeprat, Dykking på Vestlandet og Fridykkerforumet.
- Kartet «Vrakdykking i Norge» som deles i gruppene, er allerede grunnlaget for Dykkekart-vrakene.

## Diversnight-listen og flere grupper, 26. desember 2026

- 35 steder (LC406–LC440) fra tråden «Diversnight 2009» på Dykkesiden: steder klubbene meldte på til nattdykk. Kilden har bare navn og kommune, så dybde og adkomst står tomme. Åtte har kartpunkt fra Kartverkets stedsnavn der navnet er en vik, et nes, et skjær eller en strand; 27 mangler kartpunkt.
- Utelatt: havnebasseng i byer (dykking i havn krever som regel tillatelse), navn som bare er en hel øy eller by, Kuviga (ligger ved Barsk, NO0041) og Skorsundet (samme sted som Turøy lille bro, NO0728).
- Rykte som ikke er lagt inn: et vrak på ca. 10 m utenfor en strand ved Skjærhalden.
- Nasjonalbiblioteket: «Den store dykkeguiden» er bare åpen for vitenskapelig ansatte. Studenter må søke om tilgang.
