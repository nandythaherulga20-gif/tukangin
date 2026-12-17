// Klien HTTP kecil dengan cookie jar dan penanganan CSRF otomatis, untuk menguji API sungguhan.
class Klien {
  constructor(base) {
    this.base = base;
    this.jar = {};
    this.headerTambahan = {};
  }

  cookieHeader() {
    return Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; ');
  }

  async req(metode, path, body) {
    const h = { 'Content-Type': 'application/json', ...this.headerTambahan };
    if (Object.keys(this.jar).length) h.Cookie = this.cookieHeader();
    if (this.jar.tukangin_csrf && metode !== 'GET') h['X-CSRF-Token'] = this.jar.tukangin_csrf;
    const r = await fetch(this.base + path, { method: metode, headers: h, body: body ? JSON.stringify(body) : undefined });
    for (const s of r.headers.getSetCookie()) {
      const [kv] = s.split(';');
      const i = kv.indexOf('=');
      const nama = kv.slice(0, i);
      if (/Expires=Thu, 01 Jan 1970/i.test(s)) delete this.jar[nama]; else this.jar[nama] = kv.slice(i + 1);
    }
    let j = null;
    try { j = await r.json(); } catch (_) { /* bukan JSON */ }
    return { status: r.status, body: j, headers: r.headers };
  }

  get(p) { return this.req('GET', p); }
  post(p, b) { return this.req('POST', p, b); }
  put(p, b) { return this.req('PUT', p, b); }
  patch(p, b) { return this.req('PATCH', p, b); }
  del(p) { return this.req('DELETE', p); }
  salin() { const k = new Klien(this.base); k.jar = { ...this.jar }; return k; }
}

module.exports = { Klien };
