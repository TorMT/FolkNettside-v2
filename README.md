# FolkNettside

Nettsiden til Tor Markus Tønnessen, student på marin teknikk ved NTNU: egne konstruksjonsprosjekter i 3D, ingeniørverktøy som kjører i nettleseren, og øvinger og notater fra studiet.

**Åpne siden: [tormt.github.io/FolkNettside-v2](https://tormt.github.io/FolkNettside-v2/)**
Bare prosjektene og CV-en, uten studiestoffet: [/proff](https://tormt.github.io/FolkNettside-v2/proff/)

![Forsiden: dykkecomputeren hel og tatt fra hverandre, undervannsscooteren lagt ut i rader og ventilen til vanningsanlegget](docs/img/forsiden.webp)

## Dette finner du

- **Prosjekter:** dykkecomputer, undervannsscooter, nattoptikk, vanningsanlegg og flere. Hver modell kan dreies, tas fra hverandre del for del og vises i arbeid, med nøkkeltall, logg og neste steg.
- **Engineering:** åpne en modell (STL, 3MF, GLTF, STEP, IGES, BREP), tett et skrog og regn hydrostatikk, stabilitet, motstand, propulsjon og styrke. Forskningsskipet Gunnerus ligger klart som eksempel.
- **Verktøy:** Python og Jupyter i nettleseren, bølger og svingninger, stoffdata med CoolProp, krystallstrukturer, molekyltegning og periodesystem.
- **Studier:** fag, øvinger, notater og quizer, med visning av de fleste filtyper.
- **Dykking, Diverse, Spill og Verksted:** øvelser i 3D, matpriser, brygging, bilder og småting.

Siden kan legges til på hjemskjermen og brukes uten nett (Innstillinger → Uten nett).

### Grenser det er greit å kjenne til

Beregningene er til læring og tidlig prosjektering, ikke klassing eller sertifisering. Dykkecomputeren er en prototype og er ikke godkjent for dykking. Lukkede Fusion-filer (F3D) må eksporteres før geometrien kan vises, og tannhjulsvisningen er en skisse, ikke en styrkeberegning.

## Slik er den bygget

Ren JavaScript (ES-moduler), HTML og CSS, uten rammeverk og uten byggesteg. three.js tegner 3D, OpenCascade og Pyodide kjører som WebAssembly. Alt innhold om prosjekter og CV ligger som data i `data/`.

| Mappe | Innhold |
|---|---|
| `src/home`, `src/projects` | Forsiden og prosjektsidene med 3D-scenene |
| `src/engineering`, `src/hydro`, `src/structure`, `src/resistance`, `src/propulsion` | Ingeniørverktøyene |
| `src/model` | Import av modeller, og planen for hvordan de tas fra hverandre |
| `src/courses`, `src/viewers` | Fag, filvisere og quiz |
| `src/tools`, `src/dykking`, `src/diverse`, `src/games`, `src/verksted` | Resten av siden |
| `assets/builds` | 3D-modellene som er hentet inn |
| `scripts`, `tests`, `docs` | Hjelpeprogrammer, tester og dokumentasjon |

Demonteringen regnes ut på forhånd av `scripts/plan_explode.mjs`: hver del får en fri vei ut, og en test stopper publisering hvis deler går gjennom hverandre.

## Kjøre og teste

```sh
python -m http.server 4173      # åpne http://localhost:4173/
npm test                        # enhetstester
python scripts/validate_content.py
python scripts/audit_public_assets.py
```

Endringer går gjennom en pull request. GitHub Actions kjører enhetstester, kontroll av beregningene og nettlesertester på telefon- og PC-bredde, og legger ut siden når `main` er grønn.

## Vedlikehold

- **Nytt 3D-prosjekt:** [docs/CLAUDE_3D_BUILDS.md](docs/CLAUDE_3D_BUILDS.md). Prosjekter som er klare til prototype, kommer med på forsiden.
- **Fag og filer:** filene ligger på NTNUs folk-server, ikke her. Fagoversikten hentes hver time. Se [docs/NTNU_GITHUB_HOURLY_INDEX.md](docs/NTNU_GITHUB_HOURLY_INDEX.md), og `Run SiteUpdater.cmd` på Windows.
- **Quiz:** [docs/QUIZ_CHAPTERS_AND_FORMULAS.md](docs/QUIZ_CHAPTERS_AND_FORMULAS.md)
- **Uten nett:** [docs/OFFLINE.md](docs/OFFLINE.md)
- **Status og neste oppgaver:** [docs/ACTIVE_WORK_HANDOFF.md](docs/ACTIVE_WORK_HANDOFF.md). Regler for den som endrer koden: [AGENTS.md](AGENTS.md).
- **Tredjepart:** [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)

Den opprinnelige siden på NTNU ([TorMT/FolkNettside](https://github.com/TorMT/FolkNettside)) endres ikke herfra. Private filer, passord og nøkler hører aldri hjemme i dette repoet. Flytting og reserveløsning er beskrevet i [docs/PRODUCTION_MIGRATION_PLAYBOOK.md](docs/PRODUCTION_MIGRATION_PLAYBOOK.md).
