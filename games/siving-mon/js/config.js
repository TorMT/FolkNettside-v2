// Hvor spillet finner backenden (sivingmon.php).
// På FolkNettside leses adressen fra ../../data/service-endpoints.json ("sivingMon").
// Bare den eksakte NTNU-adressen godtas derfra, slik som for sidens andre tjenester.
// For lokal testing kan ?api=http://localhost:PORT/... brukes (bare localhost/127.0.0.1).
const SIVINGMON_ENDPOINT = 'https://tormt.folk.ntnu.no/v2-api/sivingmon.php';
let API_URL = '';

async function loadApiConfig() {
  const override = new URLSearchParams(location.search).get('api');
  if (override) {
    try {
      const u = new URL(override);
      if (u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname)) { API_URL = u.href; return; }
    } catch (e) { /* ugyldig adresse */ }
  }
  try {
    const res = await fetch('../../data/service-endpoints.json', { cache: 'no-store' });
    const cfg = (await res.json()).sivingMon;
    if (cfg && cfg.enabled === true && cfg.endpoint === SIVINGMON_ENDPOINT) API_URL = SIVINGMON_ENDPOINT;
  } catch (e) { /* uten server: lokal lagring */ }
}
