// Siving-Mon – kampsprites for trenere og bosser (img/). Statiske bilder, vises i dialog og ved kampstart.
// Kartfigurene tegnes fortsatt som enkle former i world.js.
//
// Oppslag: først TRAINER_SPRITE[trener-ID], deretter første prefiks i SPRITE_PREFIX som passer.
// Mangler begge, vises ingen sprite. Nye bilder: legg filen i img/trenere/ og legg ID-en inn her.

const SPRITE_DIR = 'img/';
const TRAINER_SPRITE = {
  // Midtveisene og superbossen
  gym1: 'bosser/mannhullet.png', gym2: 'bosser/hc.png', gym3: 'bosser/smorekoppen.png', gym4: 'bosser/omega.png',
  gym5: 'bosser/berg.png', gym6: 'bosser/aarhonen.png', gym7: 'bosser/nabla.png', gym8: 'bosser/abakus.png',
  eksamen: 'bosser/sluppen_eksamen.png',
  // Mannhullet
  man_first: 'trenere/mannhullitt_01.png', man_third: 'trenere/mannhullitt_02.png', man_taakelur: 'trenere/tipsy_mannhullitt.png',
  man_model: 'trenere/mannhullitt_01.png', man_dive: 'trenere/mannhullitt_02.png', man_stability: 'trenere/mannhullitt_01.png',
  man_offshore: 'trenere/offshoreentusiast_01.png', str_offshore: 'trenere/offshoreentusiast_02.png',
  // Medisin / Øya
  med_student: 'trenere/medisinstudent_01.png', str_med: 'trenere/medisinstudent_01.png',
  oya_placebo: 'trenere/medisinstudent_02.png', oya_turnus: 'trenere/medisinstudent_02.png',
  // HC
  hc_finland: 'trenere/chemicker_finland.png', hc_hms: 'trenere/labassistent_01.png', hc_glass: 'trenere/chemicker_01.png',
  // Smørekoppen
  sm_bjoerk: 'trenere/maskinstudent_01.png', sm_cad: 'trenere/maskinstudent_01.png', sm_workshop: 'trenere/verkstedstudent_02.png',
  // Samfundet
  uka: 'trenere/frivillig_01.png', samf1: 'trenere/frivillig_01.png', samf2: 'trenere/frivillig_01.png', samf3: 'trenere/frivillig_01.png',
  // Dragvoll
  drag_protest: 'trenere/protestant_02.png', drag_political: 'trenere/protestant_01.png', protest_debatt: 'trenere/protestant_01.png',
  drag_debate: 'trenere/debattant_01.png', drag_phil: 'trenere/debattant_02.png',
};
// [prefiks, [bilder]] – bildet velges fast ut fra trener-ID-en, så samme trener alltid ser lik ut.
const SPRITE_PREFIX = [
  ['man_', ['trenere/mannhullitt_01.png', 'trenere/mannhullitt_02.png']],
  ['hc_', ['trenere/chemicker_01.png', 'trenere/chemicker_02.png']],
  ['sm_', ['trenere/verkstedstudent_01.png', 'trenere/maskinstudent_01.png']],
  ['omega_', ['trenere/elektrostudent_01.png', 'trenere/elektrostudent_02.png']],
  ['berg_', ['trenere/bergstudent_01.png', 'trenere/bergstudent_02.png']],
  ['aar_', ['trenere/byggstudent_01.png', 'trenere/byggstudent_02.png']],
  ['nabla_', ['trenere/nabla_student_01.png']],
  ['abak_', ['trenere/abakuler_01.png']],
  ['drag_', ['trenere/debattant_01.png', 'trenere/debattant_02.png', 'trenere/protestant_01.png']],
  ['str_', ['trenere/standstudent_01.png']],
  ['ntnui', ['trenere/frivillig_01.png']],
];
function trainerSprite(id) {
  if (!id) return null;
  if (TRAINER_SPRITE[id]) return SPRITE_DIR + TRAINER_SPRITE[id];
  const hit = SPRITE_PREFIX.find(([p]) => id.startsWith(p));
  if (!hit) return null;
  const list = hit[1];
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return SPRITE_DIR + list[h % list.length];
}
const RAPIDO_SPRITE = SPRITE_DIR + 'trenere/helbredelse_01.png';

// ---------- Kart: gangfigurer og fasader (pakkens V5-grafikk, assets/overworld og assets/buildings|landmarks) ----------
const WALKER_CLASS = [
  ['rival', 'rival'], ['gym', 'professor'], ['elite_', 'professor'], ['professor', 'professor'], ['rektor', 'rektor'], ['liga_rektor', 'rektor'],
  ['liga_', 'professor'], ['postgame', 'professor'], ['agent_', 'team_dragvoll'], ['admin_', 'team_dragvoll'], ['base_', 'team_dragvoll'],
  ['dragvoll_boss', 'team_dragvoll'], ['leder', 'team_dragvoll'], ['man_offshore', 'offshore'], ['str_offshore', 'offshore'], ['man_aegir', 'aegir'],
  ['med_', 'medisin'], ['oya_', 'medisin'], ['stolavs', 'medisin'], ['str_med', 'medisin'], ['str_', 'stripa'], ['stripa', 'stripa'],
  ['sluppen', 'eksamensvakt'], ['eksamen', 'eksamensvakt'], ['samf', 'samfundet'], ['uka', 'samfundet'], ['broderskabet', 'samfundet'],
  ['man_', 'mannhullet'], ['mh_', 'mannhullet'], ['skipslogen', 'mannhullet'], ['laven', 'mannhullet'], ['hc_', 'hc'], ['chemie', 'hc'], ['fossil', 'hc'],
  ['sm_', 'smorekoppen'], ['omega', 'omega'], ['om_', 'omega'], ['tarn_omega', 'omega'], ['berg', 'berg'], ['savnet', 'berg'],
  ['aar_', 'aarhonen'], ['bakk_bybro', 'aarhonen'], ['nabla', 'nabla'], ['gruppeprosjekt', 'nabla'], ['abak', 'abakus'],
  ['drag', 'dragvoll'], ['protest', 'dragvoll'], ['moholt', 'samfundet'], ['ntnui', 'samfundet'], ['intern', 'stripa'], ['dnv', 'stripa'],
];
const WALKER_FALLBACK = ['mannhullet', 'samfundet', 'sit', 'stripa', 'medisin', 'hc', 'omega', 'berg'];
function hashStr(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function walkerFor(o) {
  const id = o.trainer || o.talk || '';
  if (o.walker) return o.walker;
  const hit = WALKER_CLASS.find(([p]) => id.startsWith(p));
  const cls = hit ? hit[1] : WALKER_FALLBACK[hashStr(id + o.x + ',' + o.y) % WALKER_FALLBACK.length];
  if (cls === 'rektor') return 'rektor_01';
  return `${cls}_0${hashStr(id || o.x + ',' + o.y) % 6 + 1}`;
}
// Bygningsnavn (etiketten i kartet) → fasadebilde.
const FACADES = [
  ['RAPIDO', 'landmarks/rapido.png'], ['Sit-kiosk', 'landmarks/sit_kiosk.png'], ['St. Olavs', 'buildings/st_olavs.png'], ['NTNUI', 'buildings/ntnui_hall.png'],
  ['Låven', 'buildings/mannhullet_club.png'], ['Skipslogen', 'buildings/mannhullet_club.png'], ['Hovedlaboratoriet', 'buildings/hc_lab.png'],
  ['Fossillaben', 'buildings/hc_fossil.png'], ['Havbassenget', 'landmarks/havbassenget.png'], ['Marinteknisk', 'buildings/house_blue.png'],
  ['Maskinhallen', 'buildings/smorekoppen_maskinhall.png'], ['Verkstedhallen', 'buildings/smorekoppen_verksted.png'], ['Trebyggeriet', 'buildings/aarhonen_treverksted.png'],
  ['Realfagbygget', 'buildings/nabla_realfag.png'], ['Observatoriet', 'buildings/nabla_observatorium.png'], ['Akseleratoren', 'buildings/nabla_akselerator.png'],
  ['Bølgelaben', 'buildings/nabla_lab.png'], ['Gruva', 'buildings/berg_gruve.png'], ['Bergbygget', 'buildings/berg_feltstasjon.png'],
  ['Gamle Elektro', 'buildings/omega_hoyspent.png'], ['Det gamle biblioteket', 'buildings/bibliotek.png'], ['Biblioteket', 'landmarks/dragvoll.png'],
  ['Datasalen', 'buildings/abakus_serverhall.png'], ['Serverrommet', 'buildings/abakus_kontor.png'], ['Kjernen', 'buildings/abakus_kjerne.png'],
  ['Munkholmen', 'landmarks/munkholmen.png'], ['Hybelblokka', 'landmarks/moholt.png'], ['Tyholttårnet', 'landmarks/tyholttarnet.png'],
  ['Studenthybel', 'buildings/student_hybel.png'], ['Broderskabet', 'buildings/house_yellow.png'], ['Rederiet', 'buildings/house_red.png'],
  ['Kjelleren', 'buildings/hc_kjeller.png'], ['Brakka', 'buildings/brakke.png'], ['Lageret', 'buildings/lager.png'], ['Båthuset', 'buildings/house_red.png'],
];
function facadeFor(text) { const hit = FACADES.find(([k]) => text.startsWith(k)); return hit ? hit[1] : null; }
