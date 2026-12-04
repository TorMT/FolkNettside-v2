// Siving-Mon – kall mot PHP-backenden. API_URL settes i config.js.

const Api = {
  token: null,
  enabled() { return !!API_URL; },

  async call(action, data = {}) {
    const body = new FormData();
    if (this.token) body.append('token', this.token);
    for (const [k, v] of Object.entries(data)) body.append(k, typeof v === 'object' ? JSON.stringify(v) : v);
    let res;
    try { res = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, { method: 'POST', body }); }
    catch (e) { throw Object.assign(new Error('Fikk ikke kontakt med serveren'), { offline: true }); }
    let json;
    try { json = await res.json(); } catch (e) { throw new Error(`Uventet svar fra serveren (${res.status})`); }
    if (!res.ok || json.error) throw Object.assign(new Error(json.error || `Feil ${res.status}`), { status: res.status, conflict: !!json.conflict });
    return json;
  },
};
