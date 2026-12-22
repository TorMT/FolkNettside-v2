// Mobil stående: stripen under spillbildet er satt av til dialog. Når ingen snakker viser vi hvor du er,
// neste mål og laget ditt i stedet for et tomt felt. Trykk på den for å åpne telefonen.
(function () {
  const screen = document.querySelector('.screen');
  if (!screen) return;
  const hud = document.createElement('button');
  hud.id = 'hud'; hud.type = 'button'; hud.hidden = true;
  hud.setAttribute('aria-label', 'Hvor du er, neste mål og laget ditt. Åpner menyen.');
  screen.append(hud);
  hud.addEventListener('click', () => openMenu());
  const narrow = matchMedia('(max-width: 700px) and (orientation: portrait)');
  let last = '';
  function placeName(s) {
    const m = curMap();
    return (s.map === OW && typeof REGION_NAMES !== 'undefined' && REGION_NAMES[regionAt(m, s.x, s.y)]) || m.name || '';
  }
  function render() {
    const s = game.save;
    if (!narrow.matches || !s || !s.party.length) { hud.hidden = true; return; }
    const goal = currentMainGoal(s);
    const party = s.party.map(mon => {
      const sp = SPECIES[mon.species], p = Math.max(0, Math.min(1, mon.hp / maxHp(mon)));
      const src = sp.sprite ? `<img src="${esc(sp.sprite)}" alt="">` : `<i style="background:${esc(sp.color || '#64748b')}"></i>`;
      return `<span class="hud-mon${mon.hp > 0 ? '' : ' out'}">${src}<em><u class="${p > .5 ? 'ok' : p > .2 ? 'mid' : 'low'}" style="width:${Math.round(p * 100)}%"></u></em><small>Lv ${mon.level}</small></span>`;
    }).join('');
    const html = `<span class="hud-top"><b>📍 ${esc(placeName(s))}</b><span>🏅 ${s.medals.length}/8</span></span>` +
      (goal ? `<span class="hud-goal"><b>${esc(goal.title)}</b>${esc(goal.normal)}</span>` : '') +
      `<span class="hud-party">${party}</span>`;
    if (html !== last) { hud.innerHTML = html; last = html; }
    hud.hidden = false;
  }
  setInterval(() => { try { render(); } catch (e) { hud.hidden = true; } }, 400);
})();
