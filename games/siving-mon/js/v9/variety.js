// Mindre repetitive romoppdrag (V9): alle 44 rom hadde samme oppskrift («finn det merkede objektet, gå tilbake,
// ta dette som takk»). Her får hvert oppdrag en egen vri, og naborommene i samme by får ulike vrier:
//   finn   – som før, men med navnet på tingen og egen takk
//   gåte   – en kort faglig oppgave ved tingen før du kan ta den med (feil koster ingenting)
//   velg   – tre ting ligner; velg den riktige ut fra beskrivelsen
//   vis    – personen vil se et monster av en bestemt type på laget ditt før oppdraget er ferdig
// Oppdragsstatus, flagg og belønning er uendret (save.v9), så gamle lagringer fungerer som før.
const V9_VARIETY = (() => {
  if (typeof V9_CONTENT === 'undefined' || typeof V8D_RT === 'undefined' || V8D_RT.off) return null;
  const C = V9_CONTENT, Q = Object.fromEntries(C.quests.map(q => [q.id, q]));
  const AREA = Object.fromEntries(C.areas.map(a => [a.quest, a]));
  const s = () => game.save, v9 = () => s().v9 || (s().v9 = { quests: {}, visited: {}, collections: {}, items: {} });

  // Hva tingen heter, hentet fra oppdragsteksten («Finn loggboka i naustet.» → «loggboka»)
  const thing = q => {
    const t = (q.start[1] || q.start[0] || '').split(/[.!?]\s/)[0].replace(/^.*?(?:finn|hent|registrer)\s+/i, '').replace(/\s+(i|ved|på|til|fra|og)\s.*$/i, '').replace(/^(den|det) merkede /i, '').replace(/[.!]$/, '');
    return t && t.length < 40 ? t : 'det merkede objektet';
  };
  const THANKS = ['Takk! Ta med deg dette.', 'Perfekt. Her, du har fortjent det.', 'Endelig! Dette er til deg.', 'Det reddet dagen min. Ta denne.',
    'Supert. Jeg skylder deg en kaffe, men her er noe bedre.', 'Akkurat det jeg trengte. Behold dette.', 'Du er gull verdt. Værsågod.'];
  const TYPE_OF = { mannhullet: 'HAV', trondheim: 'HAV', hc: 'KJEMI', smorekoppen: 'STAL', omega: 'STROM', berg: 'BERG', aarhonen: 'TRE', nabla: 'PSYKISK',
    abakus: 'DATA', dragvoll: 'KAPITAL', moholt: 'VANLIG', samfundet: 'VANLIG', glos: 'VANLIG' };
  // Korte oppgaver per tema (fiktive, idealiserte; ingen ekte prosedyrer)
  const BANK = {
    sea: [['Et modellskip flyter. Hva er oppdriften lik?', ['Vekten av fortrengt vann', 'Vekten av skipet pluss vannet', 'Null'], 'Vekten av fortrengt vann'],
      ['Ekkoloddet hører ekkoet etter 0,4 s. Lyd i vann ≈ 1500 m/s. Hvor dypt?', ['300 m', '600 m', '150 m'], '300 m'],
      ['Hvilken side er babord?', ['Venstre sett forover', 'Høyre sett forover', 'Akter'], 'Venstre sett forover']],
    lab: [['pH 3 mot pH 5: hvor mye surere er pH 3?', ['2 ganger', '20 ganger', '100 ganger'], '100 ganger'],
      ['Du fortynner 10 mL til 100 mL. Konsentrasjonen blir …', ['1/10', '1/100', '10 ganger større'], '1/10'],
      ['Hva gjør en katalysator i spillets fiktive reaksjon?', ['Senker aktiveringsenergien', 'Brukes opp', 'Endrer produktet'], 'Senker aktiveringsenergien']],
    mech: [['Drivhjul 12 tenner, drevet hjul 36. Utveksling?', ['3:1', '1:3', '24:1'], '3:1'],
      ['En vektstang: 100 N 1 m fra omdreiningspunktet. Hvor stor kraft 2 m på andre siden?', ['50 N', '200 N', '100 N'], '50 N'],
      ['Hvilken form avstiver et fagverk best?', ['Trekant', 'Firkant', 'Sirkel'], 'Trekant']],
    power: [['230 V over 46 Ω. Strøm?', ['5 A', '0,2 A', '10 580 A'], '5 A'],
      ['To like lyspærer i serie i stedet for én. Lyset blir …', ['Svakere', 'Sterkere', 'Det samme'], 'Svakere'],
      ['Hva måler et amperemeter?', ['Strøm', 'Spenning', 'Motstand'], 'Strøm']],
    rock: [['Hvilket mineral riper glass (Mohs ~5,5)?', ['Kvarts (7)', 'Kalsitt (3)', 'Talk (1)'], 'Kvarts (7)'],
      ['Basalt er en …', ['Størkningsbergart', 'Sedimentær bergart', 'Metamorf bergart'], 'Størkningsbergart'],
      ['Hvorfor er krystaller ofte regelmessige?', ['Atomene ligger i et gitter', 'De er slipt', 'Tilfeldighet'], 'Atomene ligger i et gitter']],
    data: [['Hva er 1011 i titallssystemet?', ['11', '13', '9'], '11'],
      ['Binærsøk i 1024 sorterte elementer trenger maks …', ['10 sammenligninger', '512', '1024'], '10 sammenligninger'],
      ['En sikkerhetskopi som ligger på samme disk som originalen er …', ['Ikke en ekte sikkerhetskopi', 'Helt trygg', 'Raskere'], 'Ikke en ekte sikkerhetskopi']],
    sky: [['Lys fra sola bruker omtrent …', ['8 minutter', '8 sekunder', '8 timer'], '8 minutter'],
      ['I vektløshet faller en ball …', ['Ikke ned', 'Fortere', 'Saktere ned'], 'Ikke ned'],
      ['Hvorfor ser vi alltid samme side av månen?', ['Bunden rotasjon', 'Den roterer ikke', 'Jorda skygger'], 'Bunden rotasjon']],
    life: [['Hva trenger plantene i potta mest for fotosyntese?', ['Lys, vann og CO₂', 'Bare vann', 'Mørke'], 'Lys, vann og CO₂'],
      ['Treet har 60 årringer. Hvor gammelt er det omtrent?', ['60 år', '6 år', '600 år'], '60 år'],
      ['Mose på nordsiden av trærne skyldes oftest …', ['Mer fukt og skygge', 'Magnetisme', 'Vinden fra sør'], 'Mer fukt og skygge']],
    home: [['Tre nøkler: rød, blå, grønn. Rød åpner ikke boden, grønn er til sykkelen. Hvilken åpner boden?', ['Blå', 'Rød', 'Grønn'], 'Blå'],
      ['Programmet sier 19:00 lydprøve, 20:00 dører, 21:00 konsert. Når er det lurest å møte opp for å hjelpe?', ['18:45', '20:30', '21:15'], '18:45'],
      ['Arkivet er sortert alfabetisk. «Måke» står mellom …', ['«Molo» og «Mus»', '«Bro» og «Fjell»', '«Ås» og «Ø»'], '«Molo» og «Mus»']],
  };
  const THEME_BANK = { harbor: 'sea', wreck: 'sea', deep: 'sea', lake: 'sea', club: 'home', house: 'home', archive: 'home', lab: 'lab', greenhouse: 'life',
    workshop: 'mech', factory: 'mech', construction: 'mech', power: 'power', museum: 'rock', mine: 'rock', crystal: 'rock', magma: 'rock',
    forest: 'life', observatory: 'sky', space: 'sky', office: 'data', server: 'data' };
  // «Velg»: tre ting som ligner, med en beskrivelse av den riktige
  const LOOKALIKE = t => [`${t} med merkelappen`, `${t} uten merkelapp`, `en kopi av ${t}`];

  const KINDS = ['finn', 'gåte', 'vis', 'velg'], plan = {}, used = {};
  const byRegion = {};
  for (const a of C.areas) (byRegion[a.region] ||= []).push(a);
  for (const list of Object.values(byRegion)) list.forEach((a, i) => {
    const q = Q[a.quest], bank = BANK[THEME_BANK[a.theme] || 'home'], k = KINDS[(i + list.length) % KINDS.length];
    const n = (used[THEME_BANK[a.theme]] = (used[THEME_BANK[a.theme]] || 0) + 1) - 1;
    plan[q.id] = { kind: k, thing: thing(q), thanks: THANKS[(i * 3 + a.id.length) % THANKS.length], type: TYPE_OF[a.region] || 'VANLIG', task: bank[n % bank.length] };
  });

  // Egne tekster i stedet for «Du fant det merkede objektet» og «Ta dette som takk»
  for (const q of C.quests) {
    const p = plan[q.id]; if (!p) continue;
    const T = p.thing.charAt(0).toUpperCase() + p.thing.slice(1);
    const who = /^[A-ZÆØÅ]{2}/.test(q.npc) ? q.npc : q.npc.charAt(0).toLowerCase() + q.npc.slice(1);
    q.found = [`Du har ${p.thing}. Gå tilbake til ${who} med funnet.`];
    q.active = p.kind === 'vis' ? [`Finn ${p.thing}. Og ta gjerne med et ${TYPES[p.type].name}-monster på laget når du kommer tilbake. Jeg har aldri sett et på nært hold.`] : [`Har du funnet ${p.thing} ennå?`];
    q.done = [q.done[0], p.thanks];
  }

  const say = l => UI.say(l);
  const goalBase = {}, questBase = {};
  for (const q of C.quests) {
    goalBase[q.id] = EVENTS[q.id + '_goal']; questBase[q.id] = EVENTS[q.id];
    const p = plan[q.id]; if (!p) continue;
    EVENTS[q.id + '_goal'] = async (G, o) => {
      const st = v9().quests[q.id];
      if (!st?.started || st.found) return goalBase[q.id](G, o);
      if (p.kind === 'gåte') {
        await say(`${p.thing.charAt(0).toUpperCase() + p.thing.slice(1)} sitter fast bak en lapp med en oppgave.`);
        const r = await V8D_RT.playGame({ id: 'v9_' + q.id, title: q.npc + ': oppgaven', engine: 'choice', note: '', solution: 'Les oppgaven en gang til.',
          feedback: ['Riktig! Lappen løsner.', 'Ikke helt. Prøv igjen.'], levels: [{ prompt: p.task[0], options: p.task[1], answer: p.task[2] }] });
        if (!r || !r.completed) return say('Du lar den ligge til du har tenkt deg om.');
      }
      if (p.kind === 'velg') {
        const opts = LOOKALIKE(p.thing), order = [1, 0, 2];
        const i = await UI.choose(`Tre ting ligner. Hvilken er ${p.thing}?`, order.map(j => opts[j]));
        if (order[i] !== 0) return say('Det var ikke den. Se etter merkelappen.');
      }
      return goalBase[q.id](G, o);
    };
    EVENTS[q.id] = async (G, o) => {
      const st = v9().quests[q.id];
      if (p.kind === 'vis' && st?.found && !st.done && !s().party.some(m => monTypes(m).includes(p.type))) {
        return say(`${q.npc}: «Du fant den! Men har du et ${TYPES[p.type].name}-monster på laget? Jeg vil så gjerne se et.»`);
      }
      return questBase[q.id](G, o);
    };
  }
  return { plan };
})();
