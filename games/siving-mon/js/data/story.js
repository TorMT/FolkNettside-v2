// Siving-Mon – historien: alle hendelser (EVENTS) som kartene peker på.
// Tekst hentes fra dialogue.js (D, SCENES, ...). Her ligger bare rekkefølge, flagg og belønninger.
// Hver hendelse får (G, obj). G er hendelses-API-et i game.js.

const EVENTS = {};
const E = EVENTS;
const S_ = () => game.save;
const once = (G, f) => { if (G.flag(f)) return false; G.set(f); return true; };
const partyHasSpecies = name => game.save.party.some(m => m.species === ID[name]);

// ---------- Hva skal jeg gjøre nå? (professoren, fadderen og studentbeviset bruker denne) ----------
function nextGoal() {
  const s = S_(), f = s.flags, b = n => s.medals.includes('gym' + n);
  if (!f.barsling_complete) return 'Gå ut av hybelen. Barslingen venter rett utenfor.';
  if (!f.starter_chosen) return 'Gå til Professor Mørchs hus ved siden av hybelen, og gå opp spiraltrappen til Sverre Steen.';
  if (!f.mh_quest_done) return f.mh_quest_started ? 'Finn modellskipet. Båthuset ligger ved Tyholttårnet, øst for Mannhullet.' : 'Snakk med havbassengassistenten i Mannhullet – noe er galt med slepeforsøket.';
  if (!b(1)) return 'Ta Hav-prøven i Havbassenget i Mannhullet.';
  if (!f.hc_quest_done) return 'Lær Fremdrift-manualen til et Hav-monster (Lag → Angrep) og kryss kystruta sørover til HC. Snakk med labsjefen.';
  if (!b(2)) return 'Reaktormesteren venter i Hovedlaboratoriet i HC.';
  if (!f.sm_quest_done) return 'Lær Etsing til et Kjemi-monster og fjern avleiringen sør for HC. Hjelp Smørekoppen i Verkstedhallen.';
  if (!b(3)) return 'Stål-prøven i Maskinhallen i Smørekoppen.';
  if (!f.om_quest_done) return 'Lær Moment til et Stål-monster og flytt blokkene sør for Smørekoppen. Omega har mistet strømmen – snakk med kontrollromsvakten.';
  if (!b(4)) return 'Strøm-prøven i Gamle Elektro på Omega.';
  if (!f.be_quest_done) return 'Lær Induksjon (og Lys for gruva) til Strøm-monstre og gå vest for Omega. I Berg er to feltstudenter savnet i gruva.';
  if (!b(5)) return 'Berg-prøven i Bergbygget.';
  if (!f.aar_bridge) return 'Lær Boring til et Berg-monster og gå vest for Berg. Broen i Aarhønen har kollapset – snakk med byggstudenten.';
  if (!b(6)) return 'Tre-prøven i Trebyggeriet i Aarhønen.';
  if (!f.na_quest_done) return 'Lær Konstruksjon til et Tre-monster og gå nord for Aarhønen. Forskeren i Nabla har funnet en anomali.';
  if (!b(7)) return 'Fysikk-prøven i Realfagbygget i Nabla.';
  if (!f.ab_quest_done) return 'Lær Gravitasjon til et Psykisk-monster og gå vest for Nabla. Abakus: snakk med nettverksstudenten om systemfeilen.';
  if (!b(8)) return 'Data-prøven i Datasalen i Abakus.';
  if (!f.dragvoll_cleared) return 'Dragvoll: lær Overstyring til et Data-monster, åpne den digitale porten ved biblioteket og stopp Team Dragvoll.';
  if (!f.league_cleared) return 'Gå til Stripa på Gløshaugen og videre til Siving-ligaen i Hovedbygningen.';
  if (!f.sluppen_unlocked) return 'Gå hjem til hybelen. Det har kommet en melding i Studentweb.';
  if (!f.sluppen_cleared) return 'Ta bussen til Sluppen (fra Studentersamfundet) og møt Eksamen.';
  return 'Masteroppgaven, Kontinuasjonssesongen og Bedriftsligaen venter i Hovedbygningen. Og Siving-dexen er kanskje ikke full ennå.';
}

// =====================================================================
// PROLOG
// =====================================================================
E.prolog_start = async G => {
  const s = S_();
  await G.say('Trondheim, august. Du har nettopp flyttet inn på en hybel på Tyholt.');
  s.name = await G.askName('Hva heter du?', s.name && s.name !== 'Student' ? s.name : 'Student');
  s.rival.name = await G.askName('Og hva heter studenten som skal bli rivalen din?', 'Rivalen');
  await G.say(G.fmt('{player}, nybarslet Mannhullitt in spe. I dag er det Barsling.'));
  await G.say('Tips: Gå bort til kalenderen og trykk E (eller Enter, A på mobil) for å se på den. Med E snakker du med folk og bruker ting. M åpner menyen.');
};
E.hybel_kalender = async G => {
  if (G.flag('league_cleared') && !G.flag('sluppen_unlocked')) return E.sluppen_message(G);
  await G.say(G.flag('barsling_complete') ? 'Kalender: ' + nextGoal() : SCENES.prolog_room.kalender);
};
E.hybel_seng = async G => {
  await G.say(SCENES.prolog_room.seng);
  if (G.flag('starter_chosen') && await G.yes('Ta en powernap? (Laget blir helbredet.)')) { G.heal(); await G.say('Du sov i tjue minutter. Det føltes som tre timer. Laget ditt er i toppform.'); }
};
E.hybel_pc = async G => {
  const s = S_();
  if (!G.flag('starter_chosen')) return G.say(SCENES.prolog_room.pc);
  await G.say(`Siving-dex: Sett ${s.dex.seen.length}, registrert ${s.dex.caught.length} av ${Object.keys(SPECIES).length} arter.`);
  if (await G.yes('Åpne lagringsboksen?')) await boxPanel();
};
EVENTS.hybel_enter = async G => {
  if (G.flag('league_cleared') && !G.flag('sluppen_unlocked')) await E.sluppen_message(G);
};

E.barsling = async G => {
  if (G.flag('barsling_complete')) return;
  await G.scene(SCENES.prolog_barsling);
  G.set('barsling_complete'); G.give('studentbevis');
  await G.say('Du fikk Studentbevis! (Studentbeviset ligger i menyen.)');
};

E.havbasseng_hendelse = async G => {
  if (G.flag('starter_chosen')) return;
  if (!G.flag('barsling_complete')) { await G.scene(SCENES.prolog_barsling); G.set('barsling_complete'); G.give('studentbevis'); }
  const s = S_();
  await G.scene(SCENES.prolog_basin);
  let pick;
  while (true) {
    const i = await G.choose('Tre kapsler står på benken. Hvilken velger du?', STARTERS.map(n => `${SPECIES[ID[n]].name} (${SPECIES[ID[n]].types.map(t => TYPES[t].name).join('/')})`));
    pick = STARTERS[i];
    await G.scene([['Sverre Steen', SCENES.prolog_starter[pick]]]);
    if (await G.yes(`Vil du ha ${SPECIES[ID[pick]].name}?`)) break;
  }
  s.starter = ID[pick]; s.rival.starter = pick;
  const mon = createMon(ID[pick], 5, s.name);
  mon.friendship = FRIENDSHIP.starter;
  game.addMon(mon, true); s.stats.catches--;
  await G.say(`Du fikk ${pick}!`);
  await G.scene(SCENES.prolog_tutorial);
  // Opplæringskamp mot monsteret som rømte. Den er laget for å vinnes: Krillo er nivå 2 og slår svakt (tutorialWeak,
  // se js/battle.js). Tap = nytt forsøk uten straff.
  while (true) {
    const runaway = createMon(ID.Krillo, 2); runaway.tutorialWeak = 0.3;
    const r = await runBattle({ team: [runaway], trainerName: 'Det rømte monsteret', tutorial: true });
    G.heal();
    if (r === 'win') break;
    await G.scene(SCENES.prolog_tutorial_retry);
  }
  await G.scene(SCENES.prolog_after);
  G.set('starter_chosen');
  G.heal();
  for (const [k, n] of Object.entries(START_BAG)) G.give(k, n);
  if (!s.money) s.money = START_MONEY;
  G.set('bus');
  await G.scene(SCENES.prolog_services);
  await G.say(`Du fikk ${START_BAG.monkapsel} Mon-kapsler, ${START_BAG.kaffe} kaffe og ${START_MONEY} kr. Bussen er nå tilgjengelig i menyen.`);
  if (!G.flag('mh_quest_started')) { await G.scene(SCENES.morch_modell); G.set('mh_quest_started'); }   // Sverre ber deg finne modellskipet
  const a = getMap(OW).anchors.rapido_mannhullet;
  if (a) s.respawn = { map: OW, x: a.x, y: a.y };
  game.autosave();
};

// Rivalen kommer løpende når du går ut av Professor Mørchs hus etter å ha fått starteren. Det er en ekte kamp:
// taper du (det gjør de fleste), våkner du på RAPIDO i Mannhullet.
E.rival_ute = async G => {
  if (!G.flag('starter_chosen') || G.flag('rival_ute_done')) return;
  G.set('rival_ute_done');
  const s = S_(), m = curMap(), key = 'rival_runner';
  const rival = { x: s.x, y: Math.min(m.h - 2, s.y + 5), type: 'npc', dir: 'up', color: '#dc2626', still: true };
  m.objects[key] = rival;
  try {
    Sound.sfx('alert');
    for (let k = 0; k < 4 && rival.y > s.y + 1; k++) { rival.y--; await new Promise(r => setTimeout(r, 140)); }   // løper opp til deg (tegnes fra o.x/o.y)
    s.dir = 'down';
    await G.scene([['{rival}', 'Vent! {player}! Ikke gå før vi har testet dem.']]);
    await G.scene(SCENES.prolog_rival);
    const a = getMap(OW).anchors.rapido_mannhullet;
    if (a) s.respawn = { map: OW, x: a.x, y: a.y };
    await G.battle('rival_prolog', { quiet: true });
    await G.scene(G.beaten('rival_prolog') ? D.rival_prolog.win : D.rival_prolog.loss);
    await G.scene(D.rival_prolog.after);
  } finally {
    delete m.objects[key];
    game.autosave();
  }
};

E.professor = async G => {
  if (!G.flag('starter_chosen')) return G.scene([['Sverre Steen', 'Kom bort til bordet med kapslene, så skal du få se noe.']]);
  if (G.flag('league_cleared')) return G.scene([['Sverre Steen', 'Gratulerer igjen. Har du sett på Masteroppgaven i Hovedbygningen?']]);
  if (G.flag('mh_quest_started') && !G.flag('mh_quest_done')) return G.scene([['Sverre Steen', 'Har du funnet modellskipet? Båthuset ligger ved Tyholttårnet, øst for Mannhullet.']]);
  await G.scene([['Sverre Steen', 'Hvordan går det med {starter}?'], ['Sverre Steen', nextGoal()]]);
};
// Spiraltrappen i Professor Mørchs hus: 3D-scenen (js/morch.js) og så over til neste etasje
// (trinnene er dører med event: scenen spilles før du flyttes til ankeret «trapp» i den andre etasjen)
E.morch_opp = async () => { Sound.sfx('confirm'); if (typeof morchClimb === 'function') await morchClimb(true); };
E.morch_ned = async () => { if (typeof morchClimb === 'function') await morchClimb(false); };
// Utsiktspunktet på de lange rutene: panorama over Trondheim fra benken (js/life.js), og laget hviler litt
E.lang_utsikt = async G => {
  const R = typeof LONG_ROUTES !== 'undefined' && LONG_ROUTES[curMap().id], name = R ? R.name.split('–').pop().trim() : 'benken';
  if (typeof viewPanorama === 'function') await viewPanorama(R && R.theme, 'Utsikt fra ' + name);
  let healed = false;
  for (const m of game.save.party) if (m.hp > 0 && m.hp < maxHp(m)) { m.hp = Math.min(maxHp(m), m.hp + Math.ceil(maxHp(m) * 0.25)); healed = true; }
  await G.scene([['Utsikt', healed ? 'Du blir sittende en stund og ser utover byen og fjorden. Laget hviler seg også (+25 % HP).' : 'Du blir sittende en stund og ser utover byen og fjorden.']]);
  game.autosave();
};
// Folk i Professor Mørchs hus
E.morch_resepsjon = async G => G.scene([['Servicesenteret', G.flag('starter_chosen') ? 'Velkommen tilbake! Lesesalen er åpen, og trappen går fortsatt bare én vei av gangen.' : 'Velkommen til Professor Mørchs hus! Sverre Steen venter på deg i tredje etasje. Bare gå opp trappen.']]);
E.morch_student = async G => G.scene([['Masterstudent', 'Jeg skulle bare låne én bok om sjøbelastninger. Det var for tre timer siden.'], ['Masterstudent', 'Faltinsen skriver så bra at man glemmer tiden.']]);
E.morch_lesesal = async G => G.scene([['Lesesalvakt', 'Lesesalen er stille sone. Siving-Mon-kamper tas ute på plassen, takk.']]);
E.morch_skjerm = async G => G.scene([['Infoskjerm', 'PROFESSOR MØRCHS HUS. Oppkalt etter Hans R. Mørch, skipsmodelltankens far og Norges yngste professor (1913).'], ['Infoskjerm', 'Bibliotek, lesesal og servicesenter i 1. etasje. Marin hydrodynamikk i 3. etasje. Tankhodet nås via kulverten.']]);
E.morch_labassistent = async G => G.scene([['Labassistent', G.flag('starter_chosen') ? 'Modelltanken er tett igjen. Tror jeg. Ikke stå for nærme.' : 'Ikke bry deg om vannet på gulvet. Det er bare litt bølgeoverføring.']]);
E.mh_fadder = async G => { await G.scene(D.mh_fadder.repeat); await G.scene([['Fadder', nextGoal()]]); };

E.fangsttutorial = async G => {
  if (!once(G, 'catch_tutorial')) return;
  await G.scene(SCENES.prolog_catch);
  G.give('monkapsel', 3); await G.say('Fadderen ga deg 3 Mon-kapsler.');
  const r = await runBattle({ team: [createMon(ID.Luris, 3)], wild: true });
  if (r === 'caught') await G.scene(SCENES.prolog_caught);
  else if (r === 'lose') await G.blackout();
  else await G.scene([['Fadder', 'Det er flere i gresset. Prøv igjen når du er klar.']]);
  game.autosave();
};

// =====================================================================
// MANNHULLET – Det savnede modellskipet + Hav-prøven
// =====================================================================
E.mh_assistent = async G => {
  const q = SCENES.man_missing_ship;
  if (!G.flag('mh_quest_started')) { await G.scene(q.start); G.set('mh_quest_started'); return; }
  if (!G.flag('mh_quest_done')) {
    if (!G.has('modellskip')) return G.scene(q.active);
    G.take('modellskip'); G.give('adgangskort');
    await G.scene(q.retur); G.set('mh_quest_done'); G.xp(20); G.cv('Fant modellskipet til slepeforsøket');
    await G.say('Havbassenget er åpnet. Hav-prøven venter.');
    return;
  }
  await G.scene(q.senere);
};
E.modellskip = async G => {
  const q = SCENES.man_missing_ship;
  if (G.flag('ship_found')) return G.say('Hyllen der modellskipet sto, er tom.');
  if (!G.beaten('agent_man')) { await G.scene(q.vakt); return G.say('En mystisk trener står vakt. Du må forbi først.'); }
  await G.scene(q.skip);
  G.set('ship_found'); G.give('modellskip');
  await G.scene(['Du fikk Modellskipet!', 'Du fant også et adgangskort med et ukjent symbol.']);
};
// Spor etter modellskipet: folka på havna i Mannhullet vet hvor det ble av (lederen til Båthuset ved Tyholttårnet)
const mhSpor = (flag, who, before, during, after) => async G => {
  if (G.flag('mh_quest_started') && !G.flag('ship_found')) {
    await G.scene(during.map(l => [who, l]));
    if (once(G, flag)) {
      const n = ['mh_spor_fyr', 'mh_spor_fisker', 'mh_spor_matros'].filter(f => G.flag(f)).length;
      await G.say(n >= 3 ? 'Alle sporene peker samme vei: Båthuset ved Tyholttårnet, øst for Mannhullet.' : `Spor ${n} av 3 om modellskipet. Spør flere på havna.`);
    }
    return;
  }
  await G.scene((G.flag('mh_quest_done') ? after : before).map(l => [who, l]));
};
E.mh_spor_fyr = mhSpor('mh_spor_fyr', 'Fyrvokter', ['Fyret står her for at modellskipene skal finne hjem. Og studentene.'],
  ['I går kveld så jeg lys i Båthuset ved Tyholttårnet. Det er aldri lys der. Ikke engang når det er folk der.'], ['Modellskipet kom hjem. Fyret har gjort jobben sin.']);
E.mh_spor_fisker = mhSpor('mh_spor_fisker', 'Fisker', ['Jeg har fisket her i tretti år. Det er mer liv i fiskene enn i studentene før klokka åtte.'],
  ['Noen i svart hettegenser bar en stor kasse langs kaia i natt.', 'De gikk østover, mot Tyholt. Det sto «Forsiktig – skjørt innhold» på kassa, på tre språk.'], ['Skipet er tilbake? Da kan jeg fiske i fred. Eller i hvert fall i ro.']);
E.mh_spor_matros = mhSpor('mh_spor_matros', 'Matros', ['Havnegata går rett til Tyholttårnet. Strandsti i sør, båt over fjorden når du kan Fremdrift.'],
  ['En fyr spurte meg om veien til Båthuset i går. Han hadde et adgangskort med et rart symbol.', 'Havnegata går rett østover til Tyholttårnet. Båthuset er det lave huset ved siden av.'],
  ['Havnegata går rett til Tyholttårnet. Strandsti i sør, båt over fjorden når du kan Fremdrift.']);

// MBK har sunket motorbåten sin. For hundrede gang. Sideoppdrag så snart du kan Fremdrift (krysse vann).
E.mbk_leder = async G => {
  const who = 'MBK-leder', canSail = WORLD_STATE.abilities.has('seile');
  if (G.flag('mbk_done')) return G.scene([[who, 'Båten flyter! Foreløpig. Vi har malt «101» på skroget, bare for å være forberedt.']]);
  if (!G.flag('mbk_started')) {
    await G.scene([[who, 'Hei! Vi er MBK. Vi har en motorbåt. Eller, vi HADDE en motorbåt.'], [who, 'Den sank i natt. Igjen. Det er gang nummer hundre. Vi har feiret det med kake.'],
      [who, canSail ? 'Den ligger et sted ute i sundet mot HC. Se etter bobler! Du kan jo krysse vann med Fremdrift.' : 'Den ligger et sted ute i sundet mot HC. Kom tilbake når et monster på laget ditt har lært Fremdrift. Da kan du lete der ute.']]);
    G.set('mbk_started'); return;
  }
  if (!G.flag('mbk_found')) return G.scene([[who, canSail ? 'Se etter bobler ute i sundet, mellom bryggene og HC.' : 'Du trenger Fremdrift for å komme ut på vannet. Den lærer du etter Hav-prøven.']]);
  G.set('mbk_done'); G.give('monkapsel', 3); G.give('kaffe', 3); G.money(600);
  await G.scene([[who, 'Du fant den! Vi har festet en bøye, så den kan heises opp i morgen. Og synke i overmorgen.'], 'Du fikk 3 Mon-kapsler, 3 kaffe og 600 kr!']);
  G.cv('Fant MBK sin motorbåt (synk nr. 100)'); game.autosave();
};
E.mbk_vrak = async G => {
  if (G.flag('mbk_found')) return G.say('En bøye med MBK-logo dupper over vraket. Båten venter på å bli heist opp. Igjen.');
  if (!G.flag('mbk_started')) return G.say('Det stiger bobler fra bunnen. Noe stort ligger der nede.');
  await G.say('Du ser ned i vannet. Der ligger en motorbåt med et klistremerke: «MBK – synk nr. 100».');
  await G.say('Du knyter fast en bøye så MBK finner den igjen.');
  G.set('mbk_found'); game.autosave();
};

// Fiskeren fra Molde: går Marin, elsker å snakke om fisk og Molde, vil selge bilen sin (han skal kjøpe en RAV4)
// og tilbyr deg en fiskestang. Sier du nei, kan du snakke med ham igjen og si ja.
E.molde_fisker = async G => {
  const who = 'Fiskeren fra Molde';
  if (G.flag('fiskestang_fatt')) {
    const lines = ['Visste du at du kan se 222 fjelltoppa fra Molde? I har telt dem. To ganga.', 'RAV4-en kjem neste uke. Hybrid, vettu. Da kan i kjøre hjem te Molde og fiske.',
      'Bilen min e fortsatt te salgs, forresten. Den drar litt te høyre, men ellers e den fin.', 'Torsken i Molde e større. Det e bare sånn det e. Ikkje diskuter med me.',
      'Har du fått nåkka på stanga? Det bit best rett før forelesning, så i blir ofte litt sein.'];
    return G.scene([[who, lines[Math.floor(Math.random() * lines.length)]]]);
  }
  if (!G.flag('molde_intro')) {
    await G.scene([[who, 'Hei! Går du på Marin du òg? I går på Marin. Beste linja, uten tvil.'],
      [who, 'I e fra Molde, rosebyen! Der får du så stor torsk at den treng egen parkeringsplass.']]);
    await G.scene([[who, 'Apropos parkering: Vil du kjøpe bilen min? I ska nemlig kjøpe me en RAV4.']]);
    const car = await G.choose('Kjøpe bilen hans?', ['Ja, gjerne!', 'Nei takk']);
    await G.scene(car === 0 ? [[who, 'Har du lappen da? I kan ikkje love finansiering. Vi får ta det en annen gang.']]
      : [[who, 'Synd. Den har bare gått 300 000, og alle rustflekkan e symmetriske.']]);
    G.set('molde_intro');
  } else await G.scene([[who, 'Fint fiskevær i dag! I Molde e det alltid fint fiskevær. Bortsett fra når det regne. Og det gjør det ofte.']]);
  await G.scene([[who, 'Hør her, i har ei ekstra fiskestang. Du kan få de samme monstran på kroken her som ute på sjøen.']]);
  if (await G.yes('Ta imot fiskestangen?')) {
    G.give('fiskestang'); G.set('fiskestang_fatt');
    await G.say('Du fikk Fiskestang! Stå vendt mot vann og trykk E (eller A på mobil) for å fiske.');
    await G.scene([[who, 'Skitt fiske! Si fra om du får nåkka stort.']]);
    game.autosave();
  } else await G.scene([[who, 'Stanga står her hvis du ombestemme de. Bare kom innom igjen.']]);
};

// Maskinstudenten i Smørekoppen har bygget for mange sykler
E.maskin_sykkel = async G => {
  const who = 'Maskinstudent';
  if (G.flag('sykkel_fatt')) {
    const lines = ['Sykkelen har 21 gir. Jeg bruker to av dem. Resten er for syns skyld.', 'Hvis kjedet hopper av, er det et designvalg. Det kalles «manuell girkasse».',
      'Neste prosjekt: en sykkel med CNC-fresede pedaler. Den blir tyngre enn en RAV4.'];
    return G.scene([[who, lines[Math.floor(Math.random() * lines.length)]]]);
  }
  await G.scene([[who, 'Jeg har bygget sju sykler i år. Det er seks for mange for en hybel på fjorten kvadratmeter.'], [who, 'Vil du ha en? Den er sveiset av meg selv. Bremsene har jeg faktisk testet. To ganger.']]);
  if (await G.yes('Ta imot sykkelen?')) {
    G.give('sykkel'); G.set('sykkel_fatt');
    await G.say('Du fikk Sykkel! Trykk C (eller Sekk → Bruk) for å sette deg på eller gå av. Du sykler mye fortere enn du går.');
    await G.scene([[who, 'Husk å ta det rolig på sykkelen. Jeg brukte mer tid på girene enn på lakken.']]);
    game.autosave();
  } else await G.scene([[who, 'Greit. Den står her og tar plass hvis du ombestemmer deg.']]);
};

// Seilforeningen har mistet tre fendere i stormen (sideoppdrag i Mannhullet og på Tyholt-jordet)
E.seil_fendere = async G => {
  if (G.flag('fender_done')) return G.scene([['Seiler', 'Fenderne sitter som de skal. Båtene takker deg. På sin måte.']]);
  if (!G.flag('fender_started')) {
    await G.scene([['Seiler', 'Stormen i natt tok tre fendere fra seilforeningen. Uten dem skraper båtene mot brygga.'],
      ['Seiler', 'Én drev inn på Tyholt-jordet, én ligger kanskje ytterst på kaia i nord, og én så jeg ved fiskemarkedet.'], ['Seiler', 'Finner du alle tre, skal du få noe for strevet.']]);
    G.set('fender_started'); return;
  }
  const n = G.has('fender', 3) ? 3 : G.has('fender', 2) ? 2 : G.has('fender') ? 1 : 0;
  if (n < 3) return G.scene([['Seiler', `Du har funnet ${n} av 3 fendere. Fortsett å lete!`]]);
  G.take('fender', 3); G.set('fender_done'); G.give('monkapsel', 5); G.money(400);
  await G.scene([['Seiler', 'Alle tre! Du er herved æresmatros i seilforeningen.'], 'Du fikk 5 Mon-kapsler og 400 kr!']);
  G.cv('Reddet fenderne til seilforeningen'); game.autosave();
};
E.skipslogen_frivillig = async G => {
  await G.scene(D.skipslogen.repeat);
};
E.side_tisk_calendar = async G => {
  const q = SCENES.side_tisk_calendar;
  if (G.flag('side_tisk_done')) return G.scene(q.repeat);
  if (!G.flag('side_tisk_calendar')) { await G.tsay('man_taakelur'); await G.scene(q.start); G.set('side_tisk_calendar'); return; }
  if (!G.has('kalender')) return G.scene(q.active);
  G.take('kalender'); await G.scene(q.done); G.set('side_tisk_done');
  await G.reward('kaffe', 5);
};
D.man_taakelur_amb = D.taakelur_amb;

// Låven, dykking, Havkolossen
E.laven_leder = async G => {
  if (G.has('dykkeutstyr')) return G.scene([['Dykkeleder', 'Alt er sjekket. Til og med den ene tingen vi pleier å glemme.'], ['Dykkeleder', 'Dykkeplassene er de blå ringene ute i fjorden.']]);
  if (!G.beaten('laven_dykker1') || !G.beaten('laven_dykker2')) return G.scene([['Dykkeleder', 'Vi har planlagt en tur i den grunne undervannssonen. Vis at laget holder mot begge dykkerne her først.'], ['Dykkeleder', 'Du må ha utstyret i orden før du får bli med på tur.']]);
  G.give('dykkeutstyr');
  await G.scene([['Dykkeleder', 'Bra lag. Du holdt kontroll på ressursene hele veien.'], 'Du fikk Dykkeutstyr! Bruk det på dykkeplassene i fjorden.']);
};
E.dykkeplass = async G => {
  if (!G.has('dykkeutstyr')) return G.say('En dykkeplass. Uten utstyr fra Låven kommer du ingen vei.');
  if (await G.yes('Dykke ned?')) await G.warpAnchor('dykk', 'entry', 'up');
};
E.dykk_opp = async G => { await G.say('Du svømmer opp til overflaten.'); await G.warp(OW, 10, 7, 'down'); };

async function legendary(G, key, species, level, flag) {
  const [intro, done] = LEGEND_TEXT[key];
  if (G.flag(flag)) return G.say('Det er stille her nå. ' + done);
  if (!G.flag('league_cleared')) return G.say('Noe stort beveger seg i nærheten, men det trekker seg unna. (Kommer tilbake etter ligaen.)');
  await G.scene([['Forsker (melding)', intro]]);
  const r = await G.encounter(species, level, { legendary: true, noFlee: false });
  if (r === 'caught') { G.set(flag); await G.scene([['Forsker (melding)', done]]); G.cv(`Registrerte ${species}`); }
  else await G.say(`${species} trakk seg tilbake. Du kan prøve igjen.`);
}
E.havkolossen = G => legendary(G, 'legend_hav', QUEST_RARES.hav, 75, 'legend_hav_done');
E.bergkongen = G => legendary(G, 'legend_berg', QUEST_RARES.berg, 75, 'legend_berg_done');
E.singulariteten = G => legendary(G, 'legend_nabla', QUEST_RARES.nabla, 78, 'legend_nabla_done');
E.eksistensia = G => legendary(G, 'legend_drag', QUEST_RARES.drag, 80, 'legend_drag_done');
E.kjerne0 = G => legendary(G, 'legend_core', QUEST_RARES.core, 82, 'legend_core_done');

// Bedriftsstands (DNV-sponsor på Solsiden og rekrutterere)
async function recruiter(G, id, cv) {
  if (G.beaten(id)) return G.tsay(id);
  const r = await G.battle(id, { ask: true });
  if (r === 'win') G.cv(cv);
}
E.intern1 = G => recruiter(G, 'intern1', 'Sommerjobb i rederiet');
E.intern2 = G => recruiter(G, 'intern2', 'Internship i kraftselskapet');
E.intern3 = G => recruiter(G, 'intern3', 'Case-intervju hos konsulenthuset');

// Offshoreentusiasten og medisinstudenten (frivillig, tilbakevendende)
E.off_med = async G => {
  if (!G.flag('off_med_1')) { G.set('off_med_1'); return G.scene(SCENES.off_med_1); }
  if (G.beaten('med_student') && !G.flag('off_med_2')) { G.set('off_med_2'); return G.scene(SCENES.off_med_2.senere); }
  if (G.medals() >= 6 && !G.flag('off_med_3')) {
    if (!G.flag('off_med_3_started')) { G.set('off_med_3_started'); return G.scene(SCENES.off_med_3.start); }
    if (!G.has('cv_mal')) return G.scene([['Offshoreentusiast', 'Standene på Stripa deler ut CV-maler. Bedriftspresentasjonen, tror jeg.']]);
    G.take('cv_mal'); G.set('off_med_3'); await G.scene(SCENES.off_med_3.done); return G.reward('espresso', 3);
  }
  if (G.flag('league_cleared') && !G.flag('off_med_4')) return G.scene([['Offshoreentusiast', 'Jeg har nyheter! Møt meg på Samfundet.']]);
  await G.tsay('man_offshore');
};
E.off_med_4 = async G => {
  if (G.flag('off_med_4')) return G.scene([['Offshoreentusiast', 'Neste mål: en kaffe. Sammen. Kanskje.']]);
  G.set('off_med_4'); await G.scene(SCENES.off_med_4); await G.reward('semesterferie', 1);
};

// =====================================================================
// HC – Reaktoren
// =====================================================================
E.hc_labsjef = async G => {
  const q = SCENES.hc_reactor, f = S_().flags;
  if (!G.flag('hc_quest_started')) { await G.scene(q.start); G.set('hc_quest_started'); return; }
  if (!G.flag('hc_reagens_3')) {
    const n = ['hc_r1', 'hc_r2', 'hc_r3'].filter(k => f[k]).length;
    if (n < 3) { await G.scene(q.active); return G.scene([q.brikkeA, q.brikkeB, q.brikkeC][n] || []); }
    await G.scene(q.alle); G.set('hc_reagens_3'); return;
  }
  if (!G.flag('hc_quest_done')) {
    if (!G.flag('hc_forsterker_found')) return G.scene([['Labassistent', 'Kjelleren, nede til høyre. Noen har vært der. Se hva de har tatt.']]);
    G.take('reagens', 3); await G.scene(q.done); G.set('hc_quest_done'); G.xp(40); return;
  }
  await G.scene(D.hc_trial.repeat);
};
E.hc_forsterker = async G => {
  if (G.flag('hc_forsterker_found')) return G.say('Et tomt stativ. Forsterkeren er borte.');
  if (!G.beaten('agent_hc1') || !G.beaten('agent_hc2')) return G.scene(SCENES.hc_reactor.agent);
  G.set('hc_forsterker_found');
  await G.scene([...SCENES.hc_reactor.agent_win, 'Du finner en logg med det samme symbolet som adgangskortet. Ta den med til labassistenten.']);
};
E.fossilforsker = async G => {
  const q = SCENES.fossillab, fossils = ['ammonitt', 'trilobitt'].filter(k => G.has(k));
  if (!fossils.length) return G.scene(G.flag('fossil_revived') ? q.ingen : q.for_berg);
  const i = await G.choose('Hvilket fossil vil du levere?', [...fossils.map(k => ITEMS[k].name), 'Ingen']);
  if (i >= fossils.length) return;
  const it = ITEMS[fossils[i]];
  await G.scene(q.med_fossil);
  G.take(fossils[i]);
  game.addMon(createMon(ID[it.species], 25, S_().name));
  G.set('fossil_revived');
  await G.scene([...q.etter, `Du fikk ${SPECIES[ID[it.species]].name}!`]);
};
E.chemie_gp = G => G.scene([['Chemie Grand Prix-entusiast', 'Vi har et kjøretøy. Det er fortsatt uklart hvor fort og hvor lenge.'], ['Chemie Grand Prix-entusiast', 'Neste iterasjon får bedre hjul.']]);
E.side_blue_suit = async G => {
  const q = SCENES.side_blue_suit;
  if (G.flag('side_suit_done')) return G.tsay('hc_finland');
  if (!G.flag('side_blue_suit')) { await G.scene(q.rykte); await G.scene(q.start); G.set('side_blue_suit'); return G.say('Kanskje i Fossillaben?'); }
  if (!G.has('blaadress')) return G.scene(q.start);
  G.take('blaadress'); await G.scene(q.done); G.set('side_suit_done'); await G.reward('money', 1500);
};

// =====================================================================
// SMØREKOPPEN – Produksjonslinjen
// =====================================================================
E.regulator = async G => {
  const q = SCENES.sm_factory;
  if (G.flag('sm_regulator')) return G.say('Regulatoren står stille. Produksjonslinjen er stoppet.');
  if (!G.flag('sm_started')) { await G.scene(q.start); await G.scene(q.bjoerk); G.set('sm_started'); return; }
  if (!G.has('reservedel', 2)) { await G.scene(q.mangler); return G.say(`Du har ${S_().bag.reservedel || 0} av 2 reservedeler.`); }
  await G.scene(q.panel);
  if (!G.beaten('sm_machine')) {
    const r = await G.battle('sm_machine');
    if (r !== 'win') return;
  }
  G.take('reservedel', 2); G.set('sm_regulator');
  await G.scene(q.stoppet);
};
E.tegninger = async G => {
  const q = SCENES.sm_factory;
  if (G.flag('sm_quest_done')) return G.say('Tegningene ligger her fortsatt. Merket er det samme som på adgangskortet.');
  await G.scene(q.tegninger); await G.scene(q.done);
  G.set('sm_quest_done'); G.xp(60);
};
E.side_bjoerk = async G => {
  const q = SCENES.side_bjoerk;
  if (G.flag('side_bjoerk_done')) return G.tsay('sm_bjoerk');
  if (!G.flag('side_bjoerk')) { await G.scene(q.start); G.set('side_bjoerk'); return G.say('Programarket ligger visst ved en benk i Verkstedhallen.'); }
  if (!G.has('programark')) return G.scene(q.start);
  G.take('programark'); await G.scene(q.done); G.set('side_bjoerk_done'); await G.reward('formelark', 2);
};

// =====================================================================
// OMEGA – Blackout
// =====================================================================
E.om_kontroll = async G => {
  const q = SCENES.omega_blackout;
  if (!G.flag('om_started')) { await G.scene(q.start); G.set('om_started'); return; }
  if (!G.flag('om_trafo_3')) { const n = [1, 2, 3].filter(i => G.flag('om_trafo' + i)).length; return G.scene([['Kontrollromsvakt', `${n} av 3 stasjoner er inne. Følg markeringene.`]]); }
  if (!G.flag('om_quest_done')) {
    if (!G.beaten('admin_omega')) return G.scene([['Kontrollromsvakt', 'Noen fra Team Dragvoll står ved anlegget! Stopp dem!']]);
    await G.scene(q.done); G.set('om_quest_done'); G.xp(80);
    return G.say('Døra til Gamle Elektro har strøm igjen.');
  }
  await G.scene(D.omega_trial.repeat);
};
const TRAFO = {
  1: ['Hvordan fullfører du kretsen?', ['Koble den løse ledningen til klemme B', 'La bryteren stå åpen', 'Koble begge ender til jord'], 0],
  2: ['Begge lastene må få forsyning. Hvordan kobler du?', ['Begge lastene i parallell over kilden', 'I serie, med en åpen bryter mellom', 'Bare den ene lasten'], 0],
  3: ['Hvilken kobling gir stabil indikator?', ['Positiv tilbakekobling', 'Negativ tilbakekobling', 'Ingen tilbakekobling'], 1],
};
async function trafo(G, n) {
  const q = SCENES.omega_blackout;
  if (!G.flag('om_started')) return G.say('En strømløs transformatorstasjon. Kontrollromsvakten vet mer.');
  if (G.flag('om_trafo' + n)) return G.say('Stasjonen er inne. Indikatoren lyser grønt.');
  await G.say(q['st' + n]);
  const [text, opts, right] = TRAFO[n];
  if (await G.choose(text, opts) !== right) return G.say(q.feil);
  G.set('om_trafo' + n); await G.say(q.ok);
  if ([1, 2, 3].every(i => G.flag('om_trafo' + i))) { G.set('om_trafo_3'); await G.say('Alle tre stasjonene er inne! Men noen beveger seg ved anlegget...'); await G.scene(q.admin.slice(0, 1)); }
}
E.trafo1 = G => trafo(G, 1); E.trafo2 = G => trafo(G, 2); E.trafo3 = G => trafo(G, 3);
E.lampe1 = G => { const sw = mapState('omega_gym').sw; return G.say(sw.E ? 'Lampe 1 er mørk. Det lukter brent – kortslutning!' : sw.A && sw.B ? 'Lampe 1 lyser!' : 'Lampe 1 er mørk. Den står i serie med A og B.'); };
E.lampe2 = G => { const sw = mapState('omega_gym').sw; return G.say(sw.E ? 'Lampe 2 er mørk. Kortslutning!' : sw.C || sw.D ? 'Lampe 2 lyser!' : 'Lampe 2 er mørk. Den står i parallell med C og D.'); };

// =====================================================================
// BERG – Det ukjente mineralet
// =====================================================================
E.berg_mine_start = async G => { if (once(G, 'be_started')) await G.scene(SCENES.berg_mine.start); };
E.savnet1 = async G => { if (once(G, 'be_s1')) return G.scene(SCENES.berg_mine.savnet1); await G.scene([['Feltstudent', 'Jeg går opp når jeg har tegnet kartet på nytt.']]); };
E.savnet2 = async G => { if (once(G, 'be_s2')) return G.scene(SCENES.berg_mine.savnet2); await G.scene([['Feltstudent', 'Pass deg for agentene lenger inne.']]); };
E.savnet3 = async G => {
  const q = SCENES.berg_mine;
  if (G.flag('be_quest_done')) return G.scene([['Bergmann', 'Ser du den der? Ikke granitt.']]);
  if (!G.beaten('admin_berg')) return G.scene(q.agent);
  if (!G.flag('be_s1') || !G.flag('be_s2')) return G.scene([['Bergmann', 'Takk! Men vi mangler fortsatt noen. Har du funnet begge feltstudentene?']]);
  await G.scene(q.agent_win); await G.scene(q.done);
  G.set('be_quest_done'); G.xp(100);
};
E.side_fossil_label = async G => {
  const q = SCENES.side_fossil_label;
  if (G.flag('side_label_done')) return G.tsay('berg_fossil');
  if (!G.flag('side_fossil_label')) { await G.scene(q.start); G.set('side_fossil_label'); return; }
  if (!G.has('etikett')) return G.scene(q.start.slice(1));
  G.take('etikett'); await G.scene(q.done); G.set('side_label_done'); await G.reward('ammonitt', 1);
};

// =====================================================================
// AARHØNEN – Den kollapsede broen
// =====================================================================
E.aar_bygg = async G => {
  const q = SCENES.aar_bridge, f = S_().flags;
  if (G.flag('aar_bridge')) return G.scene([['Byggstudent', 'Broen er åpen. Dokumentasjonen er ikke ferdig, så teknisk sett har vi litt igjen.']]);
  if (!G.flag('aar_quest_started')) { await G.scene(q.start); G.set('aar_quest_started'); return; }
  const n = ['aar_m1', 'aar_m2', 'aar_m3'].filter(k => f[k]).length;
  if (n < 3) return G.scene([...q.active, `Du har funnet ${n} av 3 materialpakker.`]);
  if (!G.beaten('agent_aar')) {
    await G.scene(q.fundament);
    const r = await G.battle('agent_aar');
    if (r !== 'win') return;
  }
  await G.scene(q.agent_win.slice(1));
  // Modellen: lastveien fra brudekket til fundamentet
  while (true) {
    const a = await G.choose('Hva setter du på plass først?', ['Støtten ned til fundamentet', 'Brudekket', 'Rekkverket']);
    if (a !== 0) { await G.scene(D.aar_trial.wrong); continue; }
    const b = await G.choose('Hvordan avstiver du ramma?', ['Med diagonaler (trekanter)', 'Med flere firkanter', 'Ikke i det hele tatt']);
    if (b !== 0) { await G.scene([['Konstruktør', 'Uten avstivning vipper ramma. Trekanter gjør den stivere.']]); continue; }
    break;
  }
  G.take('bjelke', 3); G.set('aar_bridge'); G.xp(120);
  await G.scene(q.done);
};
E.bakk_bybro = async G => {
  const q = SCENES.side_bakk_bridge, cleared = mapState(OW).cleared['49,39'];
  if (G.flag('side_bybro_done')) return G.scene(q.done);
  if (!cleared) return G.scene(q.start);
  G.set('side_bybro_done'); await G.scene(q.done); await G.reward('feltkapsel', 3);
};

// =====================================================================
// NABLA – Den umulige likningen
// =====================================================================
E.nabla_forsker = async G => {
  const q = SCENES.nabla_anomaly;
  if (!G.flag('na_started')) { await G.scene(q.start); G.set('na_started'); return; }
  if (!G.flag('na_quest_done')) {
    const n = [1, 2, 3].filter(i => G.flag('na_lab' + i)).length;
    if (n < 3) return G.scene([['Forsker', `Du har målt ${n} av 3 steder: observatoriet, bølgelaben og akseleratoren.`]]);
    await G.scene(q.done); G.set('na_quest_done'); G.xp(140); return;
  }
  const t = SCENES.side_tower_signal;
  if (G.medals() >= 7 && !G.flag('side_tower_done')) {
    if (!G.flag('side_tower')) { G.set('side_tower'); return G.scene(t.start); }
    if (!G.flag('tarn_measured')) return G.scene(t.start);
    G.set('side_tower_done'); await G.scene(t.done); return G.reward('formelark', 2);
  }
  await G.scene([['Forsker', 'Det er alltid en målefeil til. Spørsmålet er hvor stor.']]);
};
async function nablaLab(G, n) {
  const q = SCENES.nabla_anomaly;
  if (n === 3 && G.flag('league_cleared')) {
    if (await G.yes('Akseleratoren er åpen for besøkende nå. Gå inn?')) return G.warpAnchor('akselerator', 'entry', 'up');
    return;
  }
  if (!G.flag('na_started')) return G.say('Døra er låst. Et skilt: «Måling pågår. Kontakt forskeren.»');
  if (G.flag('na_lab' + n)) return G.say('Målingen herfra er allerede registrert.');
  await G.scene(q['lab' + n]); G.set('na_lab' + n);
  if ([1, 2, 3].every(i => G.flag('na_lab' + i))) await G.say('Alle tre målingene er gjort. Gå tilbake til forskeren.');
}
E.nabla_lab1 = G => nablaLab(G, 1); E.nabla_lab2 = G => nablaLab(G, 2); E.nabla_lab3 = G => nablaLab(G, 3);
E.tarn_maaling = async G => {
  if (!G.flag('side_tower')) return G.say('En antennemodell som roterer sakte.');
  if (G.flag('tarn_measured')) return G.say('Målepunktet er registrert.');
  G.set('tarn_measured'); await G.scene(SCENES.side_tower_signal.maaling); await G.say('Ta målingen med tilbake til forskeren i Nabla.');
};
E.gruppeprosjekt = G => G.scene(pickVariant([[['Studentprosjektleder', 'Vi bygger en prototype. Den siste prototypen brukes nå som bord.']], [['Prosjektmedlem', 'Elektronikk, mekanikk, software og litt tape. Vi trenger alle sammen.']]]));

// =====================================================================
// ABAKUS – Systemfeil
// =====================================================================
E.abak_nettverk = async G => {
  const q = SCENES.abak_system;
  if (!G.flag('ab_started')) { await G.scene(q.start); G.set('ab_started'); return; }
  if (!G.flag('ab_quest_done')) {
    const srvDone = mapState('serverrom').seq['srv:done'];
    if (!G.beaten('agent_ab') || !srvDone) return G.scene([['Nettverksstudent', `Serverrommet: ${srvDone ? 'tjenestene kjører' : 'start tjenestene i riktig rekkefølge'}${G.beaten('agent_ab') ? '' : ', og stopp agenten'}.`]]);
    await G.scene(q.done); G.set('ab_quest_done'); G.xp(160); return;
  }
  await G.scene(D.abak_trial.repeat);
};
E.serverlogg = async G => {
  const q = SCENES.abak_system;
  await G.scene(['Terminal A: ' + q.termA, 'Terminal B: ' + q.termB, 'Terminal C: ' + q.termC]);
  await G.say('Nederst i loggen: «Oppstart: DB før API, API før WEB.»');
};
E.debug_hint = G => G.scene(['Feilsøkingsnotat: UI trenger API. API trenger DB. DB trenger NET. LOG startes alltid sist.', ...D.abak_trial.intro.slice(1)]);

// =====================================================================
// DRAGVOLL – Team Dragvoll
// =====================================================================
E.drag_outer_intro = async G => { if (once(G, 'drag_intro_seen')) await G.scene(SCENES.drag_outer_intro); };
E.dragvoll_hjelper = async G => {
  const d = D.dragvoll_hjelper;
  if (G.flag('dragvoll_cleared')) return G.scene(d.postgame);
  if (G.medals() >= 8 && G.flag('ab_quest_done')) return G.scene(d.ready);
  await G.scene(d.pre);
};
E.base1_enter = async G => { if (once(G, 'base_entry_seen')) await G.say(SCENES.drag_base_entry.ok); };
E.base_hjelper = async G => {
  await G.scene([['Kildekritisk student', 'Her er et kart over basen. Kjelleren, laboratoriet, serverrommet og kontrollrommet.'], ['Kildekritisk student', 'Alle feltangrepene dine kommer til å trengs der nede.']]);
  G.heal(); await G.say('Studenten deler matpakka si med laget ditt. Laget ditt er helbredet.');
};
E.base_energikilde = async G => { await G.scene(SCENES.drag_basement.energi); await G.scene(SCENES.drag_basement.skjema); G.set('base_skjema'); };
E.base5_enter = async G => { if (once(G, 'base_freed')) { await G.scene(SCENES.drag_server.admin.slice(1)); await G.scene(SCENES.drag_server.fri); } };
E.leder = async G => {
  const q = SCENES.drag_final;
  if (G.flag('dragvoll_cleared')) return G.say('Kontrollrommet er tomt.');
  await G.scene(q.pre);
  const r = await G.battle('dragvoll_boss', { quiet: true, noBlackout: true });
  if (r !== 'win') { await G.scene(q.loss); return G.blackout(); }
  await G.scene(q.win);
  G.set('dragvoll_cleared'); G.cv('Stoppet Team Dragvoll og Exmatrikulatoren');
  await G.say('Du fikk en Masterkapsel som takk fra studentene på Dragvoll!');
};

// =====================================================================
// GLØSHAUGEN, STRIPA OG LIGAEN
// =====================================================================
E.glos_info = G => G.scene([['Gløshaugen-student', 'Ligaen er i Hovedbygningen under Bedriftsdagen. Man kommer inn via Stripa.'], ['Gløshaugen-student', `Du har ${G.medals()} av 8 medaljer. ${nextGoal()}`]]);
E.hovedbygning_stengt = G => G.say(G.flag('league_cleared') ? 'Hovedinngangen er stengt etter Bedriftsdagen. Bruk Stripa.' : 'Hovedinngangen er stengt under Bedriftsdagen. Kvalifiserte studenter går inn via Stripa.');
E.stripa_vakt = async G => {
  const q = SCENES.stripa_gate;
  await G.scene(G.medals() >= 8 && G.flag('dragvoll_cleared') ? q.ok : q.laast);
};

E.liga_entry = async G => {
  if (!G.flag('league_entry_seen')) { await G.scene(SCENES.league_entry); G.set('league_entry_seen'); }
  return G.yes('Vert: «Er du klar?»');
};
function resetLeague() { for (let i = 1; i <= 4; i++) delete S_().flags['liga_' + i]; }
async function eliteBattle(G, n, id) {
  if (G.flag('liga_' + n)) return G.scene([[TRAINERS[id].name, 'Rektor venter lenger inne.']]);
  if (n === 1 && !await E.liga_entry(G)) return;
  if (n === 1) S_().respawn = { map: 'hovedbygningen', x: 2, y: 5 };
  const r = await G.battle(id, { noBlackout: true });
  if (r === 'win') { G.set('liga_' + n); return; }
  resetLeague();
  await G.say('Ligaserien er brutt. Du må begynne på nytt fra første rom.');
  await G.blackout();
}
E.liga_e1 = G => eliteBattle(G, 1, 'elite_math');
E.liga_e2 = G => eliteBattle(G, 2, 'elite_physics');
E.liga_e3 = G => eliteBattle(G, 3, 'elite_mechanics');
E.liga_e4 = G => eliteBattle(G, 4, 'elite_thermo');
E.liga_rektor = async G => {
  const s = S_();
  if (G.flag('league_cleared') && !G.flag('liga_4')) return G.scene([['Rektor', 'Gratulerer igjen, {player}. Har du sjekket Studentweb?']]);
  if (!G.flag('liga_4')) return G.scene([['Rektor', 'Eliteprofessorene først.']]);
  const r = await G.battle('rektor', {
    noBlackout: true,
    onSendOut: async (mon, say) => { if (mon.species === ID.Mannhullmonsteret) await say('Rektor: «Mannhullmonsteret. Eldre enn NTH selv. Dette er den siste prøven i ligaen.»'); },
  });
  resetLeague();
  if (r !== 'win') { await G.say('Ligaserien starter på nytt fra første rom.'); return G.blackout(); }
  const first = !G.flag('league_cleared');
  s.hallOfFame.push({ date: new Date().toISOString().slice(0, 10), time: s.playtime, team: s.party.map(m => ({ species: m.species, level: m.level, nick: m.nick || null })) });
  if (first) { G.set('league_cleared'); s.leagueTime = s.playtime; G.cv('Sivilingeniørmester – vant Siving-ligaen'); }
  G.heal();
  await credits();
  await G.scene(SCENES.after_credits);
  if (first) {
    await G.say('Du tar bussen hjem og sovner som en stein.');
    await G.warpAnchor('hybel', 'entry', 'up');
    await E.sluppen_message(G);
  }
};
function credits() {
  return UI.panel('Hall of Fame', (body, close) => {
    const s = S_();
    body.innerHTML = `<p class="lead">Gratulerer, ${esc(s.name)}! Du er årets Sivilingeniørmester.</p>
      <div class="cards">${s.party.map(m => monCard(m)).join('')}</div>
      <h3>Rulletekst</h3>
      <p>Siving-Mon – laget for gøy av og for noen kompiser på NTNU.<br>
      Takk til alle linjeforeningene som (helt uten å vite det) inspirerte byene: Mannhullet, HC, Smørekoppen, Omega, Berg, Aarhønen, Nabla og Abakus.<br>
      Alle personer, Team Dragvoll og hendelser er oppdiktet.</p>
      <p class="muted">Spilletid: ${fmtTime(s.playtime)}</p>
      <button class="big" data-a="ok">Videre</button>`;
    paintMonCanvases(body);
    body.querySelector('[data-a=ok]').onclick = () => close();
  });
}
E.hall_of_fame = async G => {
  const hof = S_().hallOfFame;
  if (!hof.length) return G.say('Hall of Fame: Ingen lag er registrert ennå. Det kan bli ditt.');
  await G.say(`Hall of Fame: ${hof.length} registrerte lag.`);
  const last = hof[hof.length - 1];
  await G.say(`Siste: ${last.date} – ${last.team.map(t => `${t.nick || SPECIES[t.species].name} (lv ${t.level})`).join(', ')}`);
};

// ---------- Postgame: Masteroppgaven, Kontinuasjonssesongen, Bedriftsligaen, NTH-Titan ----------
E.postgame_hoved = async G => {
  if (once(G, 'post_master_seen')) await G.scene(SCENES.post_master);
  const caught = n => S_().dex.caught.includes(ID[n]);
  while (true) {
    const i = await G.choose('Marinprofessoren: «Hva vil du ta fatt på?»', ['Masteroppgaven', 'Kontinuasjonssesongen', 'Bedriftsligaen', 'Titanens prøve', 'Ha det']);
    if (i === 0) {
      const req = [QUEST_RARES.hav, QUEST_RARES.berg, QUEST_RARES.nabla], got = req.filter(caught);
      await G.say(`Registrerte observasjoner: ${got.length} av 3 (${req.map(n => `${n} ${caught(n) ? '✓' : '–'}`).join(', ')}).`);
      if (got.length === 3 && once(G, 'masteroppgave_done')) { await G.scene([['Marinprofessoren', 'Godkjent. Nå mangler bare formateringen.']]); G.give('masterkapsel', 1); G.cv('Masteroppgave: sjeldne Siving-Mon i Trondheim'); await G.say('Du fikk en Masterkapsel!'); }
      else if (got.length < 3) await G.say('Hint: fjorden (dykk dypt med Induksjon), den dype gruva i Berg og akseleratoren i Nabla.');
    } else if (i === 1) {
      const [intro, done] = LEGEND_TEXT.post_retake;
      await G.scene([['Sensor', intro]]);
      const gyms = Object.keys(REMATCH_LEVEL);
      const g = await G.choose('Hvilken fagmester?', [...gyms.map(id => TRAINERS[id].name + (G.flag('rematch_' + id) ? ' ✓' : '')), 'Avbryt']);
      if (g >= gyms.length) continue;
      const id = gyms[g], tr = TRAINERS[id], base = REMATCH_LEVEL[id], top = Math.max(...tr.team.map(t => t[1]));
      const r = await G.battleTeam(tr.name, tr.team.map(([n, l]) => [n, base - (top - l)]));
      if (r === 'win') { G.set('rematch_' + id); await G.scene([['Sensor', done]]); if (gyms.every(k => G.flag('rematch_' + k)) && once(G, 'kont_done')) { G.give('konteeksamen', 3); await G.say('Du fikk 3 Kontinuasjonseksamen!'); } }
      return;
    } else if (i === 2) {
      const [intro, done] = LEGEND_TEXT.post_industry;
      await G.scene([['Bedriftsvert', intro], ['Bedriftsvert', 'Fire representanter på rad. Ingen RAPIDO mellom kampene.']]);
      if (!await G.yes('Starte Bedriftsligaen?')) continue;
      for (const b of BEDRIFTSLIGA) {
        const r = await G.battleTeam(b.name, b.team);
        if (r !== 'win') return;
      }
      G.heal(); await G.scene([['Bedriftsvert', done]]);
      if (once(G, 'bedriftsliga_cleared')) { G.cv('Vant Bedriftsligaen'); G.give('semesterferie', 3); await G.say('Du fikk 3 Semesterferie!'); }
      return;
    } else if (i === 3) {
      const [intro, done] = LEGEND_TEXT.legend_nth;
      if (G.flag('legend_nth_done')) { await G.scene([['Rektor', done]]); continue; }
      if (G.medals() < 8) { await G.say('Titanens prøve krever alle åtte medaljer.'); continue; }
      await G.scene([['Rektor', intro]]);
      // Titanens prøve: Rektors lag ti nivåer høyere, uten RAPIDO-pause.
      const r = await G.battleTeam('Rektor', TRAINERS.rektor.team.map(([n, l, k]) => [n, Math.min(100, l + 10), k, null]), { noBlackout: true });
      if (r === 'win') { G.set('legend_nth_done'); G.cv('Bestod Titanens prøve'); await G.scene([['Rektor', done]]); }
      return;
    } else return;
  }
};

// =====================================================================
// SLUPPEN – Eksamen
// =====================================================================
E.sluppen_message = async G => {
  if (G.flag('sluppen_unlocked')) return;
  await G.scene(SCENES.sluppen_message);
  G.set('sluppen_unlocked'); G.give('eksamensbevis');
};
E.sluppen_enter = async G => {
  if (once(G, 'sluppen_bus_seen')) await G.scene(SCENES.sluppen_bus);
  if (G.flag('sluppen_checkin_seen')) return;
  await G.scene(SCENES.sluppen_checkin);
  G.set('sluppen_checkin_seen');
};
E.sluppen_ut = async G => {
  if (await G.yes('Ta bussen tilbake til Studentersamfundet?')) await G.warpAnchor(OW, 'rapido_samfundet', 'down');
};
D.sluppen_stud = { repeat: [[['Student', 'Jeg har lest hele pensum.'], ['Annen student', 'Har vi hatt det der i pensum?'], ['Første student', 'Nei. Ikke begynn.']], [['Student', 'Hva fikk du i oppgave fire?'], ['Annen', 'Vi hadde en oppgave fire?'], ['Første', 'La oss gå.']], [['Protesterende student', 'Vi krever fem minutter ekstra!'], ['Eksamensvakt', 'Eksamen har ikke startet.'], ['Protesterende student', 'Vi vil være tidlig ute.']]] };
const GRADES = ['A', 'B', 'C', 'D', 'E'];
E.eksamen = async G => {
  const q = SCENES.sluppen_final, s = S_();
  if (!G.beaten('sluppen_electro')) return G.say('En tom eksamenspult. Del A til D må leveres først.');
  if (G.flag('sluppen_cleared')) {
    const [intro] = LEGEND_TEXT.post_retake;
    if (!await G.yes(`Sensor: «${intro}» Ta eksamen på nytt?`)) return;
  } else await G.scene(G.flag('eksamen_tried') ? q.retry : q.pre);
  const r = await G.battle('eksamen', {
    quiet: true, noBlackout: true, fiveMinutes: true,
    onSendOut: async (mon, say) => { if (mon.nick && EKSAMEN_TRIGGERS[mon.nick]) await say(`Eksamen: «${EKSAMEN_TRIGGERS[mon.nick]}»`); },
  });
  if (r !== 'win') { G.set('eksamen_tried'); await G.scene(q.loss); return G.blackout(); }
  const fainted = s.party.filter(m => m.hp <= 0).length, grade = GRADES[Math.min(4, fainted)];
  if (!s.sluppenGrade || GRADES.indexOf(grade) < GRADES.indexOf(s.sluppenGrade)) s.sluppenGrade = grade;
  const first = !G.flag('sluppen_cleared');
  G.set('sluppen_cleared');
  await G.scene(first ? q.win : q.win.slice(0, 2), { grade });
  if (first) {
    G.cv('Bestått Sluppen – Overlevde Sluppen');
    G.give('formelark', 3); G.give('semesterferie', 2);
    await G.say('Du fikk 3 Formelark og 2 Semesterferie!');
  }
  G.heal();
};

// =====================================================================
// STUDENTERSAMFUNDET, SIDEOMRÅDER OG FRIVILLIGE OPPDRAG
// =====================================================================
const online = async G => { if (Api.enabled() && Api.token) return true; await G.scene([['Samfundet-vert', 'Vi får ikke kontakt med byttetavla. Du kan fortsatt spille hovedhistorien.']]); return false; };
E.samf_trade = async G => { await G.scene([['Trading-NPC', 'Du legger ut et tilbud. Den andre spilleren må godta før noe byttes. Se nøye på hvilket monster du velger.']]); if (await online(G)) await tradePanel(); };
E.samf_pvp = async G => { await G.scene([['PvP-NPC', 'Utfordre et lag en annen spiller har lagret. Du trenger ikke at vedkommende er pålogget.']]); if (await online(G)) await pvpPanel(); };
E.samf_leaderboard = async G => { await G.scene([['Leaderboard-NPC', 'Noen har fanget alle artene. Andre har brukt 40 timer på å optimalisere samme lag.']]); if (await online(G)) await leaderboardPanel(); };
E.samf_turnering = async G => { await G.scene([['Turneringsansvarlig', 'Lag en turnering med en kode, og del koden med vennene dine.']]); if (await online(G)) await tournamentPanel(); };
E.samf_venner = async G => { await G.scene([['Venneliste', 'Sammenlign studentbevis med andre spillere.']]); if (await online(G)) await profileComparePanel(); };
E.samf_vakt = G => G.scene(D.samf_vert.repeat);
E.samf_buss = async G => { await G.scene([['Bussjåfør', G.flag('sluppen_unlocked') ? 'Rutene går til alle stedene du har vært. Og Sluppen, dessverre.' : 'Hvor skal du?']]); await busPanel(); };
E.samf_uka = async G => {
  await G.scene(D.samf_uka.repeat);
  await G.say(isUkaWeek() ? 'UKA pågår denne uka! En UKA-frivillig står klar for kamp i salen.' : 'UKA arrangeres i oddetallsuker i dette spillet. Kom tilbake en annen uke.');
};
function isUkaWeek() { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7) % 2 === 1; }
E.samfundet_enter = async G => { S_().flags.uka_aktiv = isUkaWeek(); };
E.samf_cup = async G => {
  if (G.medals() < 4) return G.scene([['Cup-ansvarlig', 'Samfundet-cupen krever minst fire medaljer. Kom tilbake senere!']]);
  if (G.flag('samf_cup_won')) return G.scene([['Cup-ansvarlig', 'Du vant årets cup. Gratulerer igjen!']]);
  if (!await G.yes('Cup-ansvarlig: «Tre kamper på rad, ingen RAPIDO mellom. Vil du melde deg på?»')) return;
  for (const id of ['samf1', 'samf2', 'samf3']) {
    const r = await G.battle(id);
    if (r !== 'win') return;
  }
  G.set('samf_cup_won'); G.cv('Vant Samfundet-cupen');
  await G.say('Du vant Samfundet-cupen!');
};
E.broderskabet_leder = async G => {
  if (!mapState('broderskabet').seq['gs:done']) return G.scene([['Broderskabet-inspirert NPC', 'Et bygg skal ikke bare stå. Det skal også være et godt sted å være.'], ['Broderskabet-inspirert NPC', 'Løs søyleoppgaven, så får du en premie.']]);
  if (G.flag('brod_reward')) return G.scene([['Broderskabet-inspirert NPC', 'Proporsjonene stemmer. Det gylne snitt er ikke bare pynt.']]);
  await G.scene([['Broderskabet-inspirert NPC', 'Riktig rekkefølge! Du har sans for proporsjoner.']]);
  await G.reward('feltkapsel', 3, 'brod_reward');
};
E.stolavs_lege = async G => {
  await G.scene([['Medisinstudent', 'Du kommer vel ikke hit for å få RAPIDO-reparasjon på deg selv?']]);
  G.heal(); await G.scene([['Medisinstudent', 'Jeg har sjekket laget ditt likevel. Alt ser fint ut nå.']]);
};
E.moholt_hybelnabo = async G => {
  const q = { start: [['Kollektiv-NPC', 'Det er fellesvask i dag. Og jeg har mistet nøkkelbrikken min. Den ligger sikkert et sted her inne.']], done: [['Kollektiv-NPC', 'Takk! Nå kommer jeg meg inn igjen etter vasken.']] };
  if (G.flag('side_keys_done')) return G.scene([['Kollektiv-NPC', 'Jeg har en stekepanne og ingen lokk. Romkameraten har tre lokk og ingen stekepanne.']]);
  if (!G.flag('side_moholt_keys')) { G.set('side_moholt_keys'); return G.scene(q.start); }
  if (!G.has('nokkelbrikke')) return G.scene(q.start);
  G.take('nokkelbrikke'); G.set('side_keys_done'); await G.scene(q.done); await G.reward('kaffe', 5);
};
D.moholt_amb = { repeat: [[['Nablist', 'Jeg har laget en optimal vaskeliste.'], ['Abakul', 'Jeg har laget en app til den.'], ['Byggstudent', 'Jeg vasket kjøkkenet.'], ['Alle', 'Å.']], [['Student', 'Det er ikke tung bagasje. Det er prøvemateriale.']]] };
E.rival_moholt = async G => {
  const s = S_();
  if (G.flag('sluppen_cleared') && s.dex.caught.length >= Object.keys(SPECIES).length) return G.scene(SCENES.post_alt);
  if (G.flag('league_cleared')) {
    if (G.beaten('rival_postgame')) return G.scene([['{rival}', 'Du er fortsatt best. Men Sluppen har ikke sett karakterene dine.']]);
    return void await G.battle('rival_postgame', { ask: true });
  }
  await G.scene([['{rival}', `Jeg har ${Math.max(0, G.medals() - 1)} medaljer, tror jeg. Du har ${G.medals()}. Ikke at jeg teller.`], ['{rival}', nextGoal()]]);
};

// =====================================================================
// Kartkoblinger: intro til prøvene, områdeinnganger
// =====================================================================
const TRIAL_MAPS = { havbasseng: 'man_trial', hc_lab: 'hc_trial', smor_gym: 'sm_trial', omega_gym: 'omega_trial', berg_gym: 'berg_trial', aar_gym: 'aar_trial', nabla_gym: 'nabla_trial', abakus_gym: 'abak_trial' };
E.trial_intro = async G => {
  const id = game.save.map, d = D[TRIAL_MAPS[id]];
  if (d && once(G, 'trial_intro_' + id)) await G.scene(d.intro);
};
for (const id of Object.keys(TRIAL_MAPS)) MAP_DEFS[id].onEnter = 'trial_intro';
MAP_DEFS.hybel.onEnter = 'hybel_enter';
MAP_DEFS.gruve1.onEnter = 'berg_mine_start';
MAP_DEFS.base5.onEnter = 'base5_enter';
MAP_DEFS.base1.onEnter = 'base1_enter';
MAP_DEFS.sluppen.onEnter = 'sluppen_enter';
MAP_DEFS.samfundet.onEnter = 'samfundet_enter';

// Hendelser som bare er dører
E.rapido = (G, o) => rapido(o);
E.shop = async (G, o) => { await shopPanel(o && o.shop); };
