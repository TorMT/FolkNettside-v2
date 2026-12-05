// V13: nye artsnavn er standard. Gamle navn virker fortsatt som oppslag (ID['Krillo'] === ID['Krillik']), så trenerlag,
// spawn-tabeller, gamle lagringer og dialog som nevner gamle navn fungerer. Innstillingen «Artsnavn: klassiske» viser
// de gamle navnene i stedet (gjelder fra neste innlasting). Lastes rett etter pack.js, før alt som viser navn.
(() => {
  let mode = 'ny';
  try { mode = (JSON.parse(localStorage.getItem('sivingmon-settings') || '{}').speciesNames) || 'ny'; } catch (e) { /* standard */ }
  // Gamle navn vinner ved oppslag (alle data bruker dem). Ett nytt navn er likt et annet artsnavn fra før
  // (Integralion → «Integralis», som var navnet på 1203); da gir det nye navnet ikke noe eget oppslag.
  const olds = new Set(Object.values(V13.names).map(n => n[0]));
  for (const [id, [oldName, newName]] of Object.entries(V13.names)) {
    const sp = SPECIES[id]; if (!sp) continue;
    ID[oldName] = sp.id; if (!olds.has(newName)) ID[newName] = sp.id;
    sp.oldName = oldName; sp.newName = newName;
    if (mode !== 'klassisk') sp.name = newName;
  }
})();
