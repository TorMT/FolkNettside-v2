// Siving-Mon – kampsprites for trenere og bosser (img/). Statiske bilder, vises i dialog og ved kampstart.
// Kartfigurene tegnes fortsatt som enkle former i world.js.
//
// Oppslag: først TRAINER_SPRITE[trener-ID], deretter første prefiks i SPRITE_PREFIX som passer.
// Mangler begge, vises ingen sprite. Nye bilder: legg filen i img/trenere/ og legg ID-en inn her.

const SPRITE_DIR = 'img/';
const TRAINER_SPRITE = {
  // Fagprøvene og superbossen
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
