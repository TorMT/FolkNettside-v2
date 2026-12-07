// V8 C2: oppdragslogg. Hovedmålet øverst (V10 main_goals: 22 steg fra Barsling til Sluppen), deretter sideoppdrag du har
// startet eller fullført, og V9-rommenes lokale oppdrag. Bare oppdaget innhold vises; ingen spoilere for TISK eller skjulte ting.
const MAIN_GOALS = [{"id":"barsling","title":"Barsling","minimal":"Gå ut av hybelen.","normal":"Gå til Barslingsplassen rett utenfor hybelen.","flag":"barsling_complete","badge":null},{"id":"starter","title":"Velg starter","minimal":"Finn Sverre Steen.","normal":"Gå til Professor Mørchs hus ved siden av hybelen, og opp spiraltrappen.","flag":"starter_chosen","badge":null},{"id":"modellskip","title":"Det savnede modellskipet","minimal":"Undersøk slepeforsøket.","normal":"Snakk med havbassengassistenten, finn sporene og undersøk Båthuset ved Tyholttårnet.","flag":"mh_quest_done","badge":null},{"id":"hav","title":"Hav-prøven","minimal":"Ta Hav-prøven.","normal":"Gå til Havbassenget i Mannhullet.","flag":null,"badge":1},{"id":"hc","title":"Reagensene","minimal":"Hjelp HC.","normal":"Lær Fremdrift til en kompatibel art. Kryss kystruta sørover og snakk med labsjefen.","flag":"hc_quest_done","badge":null},{"id":"kjemi","title":"Kjemi-prøven","minimal":"Ta Kjemi-prøven.","normal":"Gå til Hovedlaboratoriet.","flag":null,"badge":2},{"id":"verksted","title":"Maskinfeilen","minimal":"Hjelp Smørekoppen.","normal":"Lær Etsing, fjern avleiringen sør for HC og gå til Verkstedhallen.","flag":"sm_quest_done","badge":null},{"id":"stal","title":"Stål-prøven","minimal":"Ta Stål-prøven.","normal":"Gå til Maskinhallen.","flag":null,"badge":3},{"id":"omega","title":"Strømbruddet","minimal":"Undersøk Omega.","normal":"Lær Moment. Fjern blokkene sør for Smørekoppen. Snakk med kontrollromsvakten og aktiver tre stasjoner.","flag":"om_quest_done","badge":null},{"id":"strom","title":"Strøm-prøven","minimal":"Ta Strøm-prøven.","normal":"Gå til Gamle Elektro.","flag":null,"badge":4},{"id":"berg","title":"De savnede feltstudentene","minimal":"Undersøk gruva.","normal":"Lær Induksjon og Lys. Gå vest for Omega. Finn de to feltstudentene.","flag":"be_quest_done","badge":null},{"id":"bergproven","title":"Berg-prøven","minimal":"Ta Berg-prøven.","normal":"Gå til Bergbygget.","flag":null,"badge":5},{"id":"bro","title":"Den ødelagte broen","minimal":"Hjelp Aarhønen.","normal":"Lær Boring, gå vest for Berg og snakk med byggstudenten.","flag":"aar_bridge","badge":null},{"id":"tre","title":"Tre-prøven","minimal":"Ta Tre-prøven.","normal":"Gå til Trebyggeriet.","flag":null,"badge":6},{"id":"nabla","title":"Anomalien","minimal":"Undersøk Nabla.","normal":"Lær Konstruksjon. Gå nord for Aarhønen og undersøk de tre laboratoriene.","flag":"na_quest_done","badge":null},{"id":"fysikk","title":"Fysikk-prøven","minimal":"Ta Fysikk-prøven.","normal":"Gå til Realfagbygget.","flag":null,"badge":7},{"id":"abakus","title":"Systemfeilen","minimal":"Hjelp Abakus.","normal":"Lær Gravitasjon. Gå vest for Nabla, snakk med nettverksstudenten og reparer tjenestene.","flag":"ab_quest_done","badge":null},{"id":"data","title":"Data-prøven","minimal":"Ta Data-prøven.","normal":"Gå til Datasalen.","flag":null,"badge":8},{"id":"dragvoll","title":"Team Dragvoll","minimal":"Undersøk Dragvoll.","normal":"Lær Overstyring til en kompatibel art, gå via Moholt og åpne den digitale bommen. Finn biblioteket og stopp Exmatrikulatoren.","flag":"dragvoll_cleared","badge":null},{"id":"liga","title":"Siving-ligaen","minimal":"Ta ligaen.","normal":"Dra til Stripa på Gløshaugen og beseire eliteprofessorene og Rektor.","flag":"league_cleared","badge":null},{"id":"studentweb","title":"Melding fra Studentweb","minimal":"Gå hjem.","normal":"Dra til hybelen og les meldingen om Sluppen.","flag":"sluppen_unlocked","badge":null},{"id":"eksamen","title":"Eksamen på Sluppen","minimal":"Ta eksamen.","normal":"Ta bussen til Sluppen og fullfør eksamen.","flag":"sluppen_cleared","badge":null}];
const SIDE_QUESTS = [
  { title: 'Fenderne til seilforeningen', start: 'fender_started', done: 'fender_done', text: 'Finn de tre fenderne som har drevet av i Mannhullet og lever dem til seileren.' },
  { title: 'MBKs motorbåt (for 100. gang)', start: 'mbk_started', done: 'mbk_done', text: 'Finn den sunkne motorbåten i sundet. Se etter bobler i vannet.' },
  { title: 'Bjørka', start: 'side_bjoerk', done: 'side_bjoerk_done', text: 'Hjelp personen som er bekymret for bjørka.' },
  { title: 'Nøklene på Moholt', start: 'side_moholt_keys', done: 'side_keys_done', text: 'Noen har mistet nøklene sine på Moholt.' },
  { title: 'Den blå dressen', start: 'side_blue_suit', done: 'side_suit_done', text: 'En dress er sporløst borte.' },
  { title: 'Tårnet', start: 'side_tower', done: 'side_tower_done', text: 'Noen trenger hjelp med en måling.' },
  { title: 'Kalenderen', start: 'side_tisk_calendar', done: 'side_tisk_done', text: 'En kalender med merkelige avkrysninger.' },
  { title: 'Fossiletiketten', start: 'side_fossil_label', done: 'side_label_done', text: 'En etikett i samlingen mangler.' },
];
function mainGoalReached(g, s) { return !!((g.flag && s.flags[g.flag]) || (g.badge && s.medals.length >= g.badge)); }
// Historien går bare framover: er et senere mål nådd, regnes alle før det som gjort
function mainGoalIndex(s = game.save) { let last = -1; MAIN_GOALS.forEach((g, i) => { if (mainGoalReached(g, s)) last = i; }); return last + 1; }
function mainGoalDone(g, s = game.save) { return MAIN_GOALS.indexOf(g) < mainGoalIndex(s); }
function currentMainGoal(s = game.save) { return MAIN_GOALS[mainGoalIndex(s)] || null; }
function questLog() {
  const s = game.save, out = { main: currentMainGoal(s), done: MAIN_GOALS.filter(g => mainGoalDone(g, s)).length, active: [], finished: [] };
  for (const q of SIDE_QUESTS) {
    if (s.flags[q.done]) out.finished.push({ title: q.title });
    else if (s.flags[q.start]) out.active.push({ title: q.title, text: q.text });
  }
  if (typeof V9_CONTENT !== 'undefined' && s.v9 && s.v9.quests) {
    for (const q of V9_CONTENT.quests) {
      const st = s.v9.quests[q.id]; if (!st || !st.started) continue;
      const area = V9_CONTENT.areas.find(a => a.id === q.area);
      if (st.done) out.finished.push({ title: `${area ? area.name : q.area}: ${q.npc}` });
      else out.active.push({ title: `${area ? area.name : q.area}: ${q.npc}`, text: st.found ? 'Du har funnet det. Gå tilbake til ' + q.npc + '.' : q.active[0] });
    }
  }
  return out;
}
function questPanel() {
  const L = questLog(), detail = Settings.cfg.questHints !== 'minimal', V = typeof V10P !== 'undefined' ? V10P : null, mode = V ? V.mode() : (detail ? 'normal' : 'minimal');
  return UI.panel('Oppdrag', body => {
    body.innerHTML = `<div class="card quest-main"><small class="muted">Hovedmål · ${L.done}/${MAIN_GOALS.length}</small>
        ${L.main ? `<h3>${esc(L.main.title)}</h3><p>${V ? V.goalHtml(L.main, game.save) : esc(detail ? L.main.normal : L.main.minimal)}</p>` : '<h3>Alt i hovedhistorien er gjort!</h3><p>Utforsk, fang og hjelp folk i byen.</p>'}
        <div class="row seg">Veiledning: ${[['minimal', 'Kort'], ['normal', 'Normal'], ['detail', 'Detaljert']].map(([k, t]) => `<button data-hint="${k}" class="${mode === k ? 'sel' : ''}">${t}</button>`).join('')}</div></div>
      <h3>Pågår (${L.active.length})</h3>${L.active.map(q => `<div class="item"><div><b>${esc(q.title)}</b><br><small class="muted">${esc(q.text)}</small></div></div>`).join('') || '<p class="muted">Ingen sideoppdrag ennå. Snakk med folk!</p>'}
      ${L.finished.length ? `<h3>Fullført (${L.finished.length})</h3><p class="small muted">${L.finished.map(q => esc(q.title)).join(' · ')}</p>` : ''}`;
    body.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { Settings.set('questHints', b.dataset.hint); close(); questPanel(); });
    const close = () => document.querySelector('#panel .close')?.click();
  });
}
