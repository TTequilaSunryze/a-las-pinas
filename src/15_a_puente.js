/* ===== PUENTE: cuando dos casas no se pueden conectar directo =====
   Las dos PC se cuelgan de un servidor público de mensajes (MQTT por WebSocket) y se pasan por ahí lo mismo que irían por la conexión directa.
   Se usa el primero de la lista; si en 11 segundos no contesta, el que sigue. Todo va cifrado (AES) con una clave al azar que cambia en cada intento.
   Imita dos canales de WebRTC: 'ctl' llega siempre y en orden; 'inp' manda los botones y, si uno se pierde, el que sigue lo trae de nuevo. */
const Puente = {
  /* dirección y cada cuántos cuadros se mandan los botones: EMQX corta a unos 10 mensajes por segundo */
  SV: [['wss://broker.hivemq.com:8884/mqtt', 2], ['wss://broker.emqx.io:8084/mqtt', 8]],
  get hay() { return !!(window.crypto && crypto.subtle); },
  /* k: clave que conocen los dos · host: si es la PC de la sala · cb: { corta() antes de pasarse al puente (false = ya no hace falta), up(ctl, inp), fin() } */
  abrir(k, host, cb) {
    const E = new TextEncoder(), D = new TextDecoder(), CC = [], P = { listo: false, off: false, c: null }; let llave, tema, env = Promise.resolve(), rec = Promise.resolve(), iv, sale = [], ns = 0, ne = 0; const t0 = performance.now(), guarda = new Map();
    const str = s => { const b = E.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const paq = (h, b) => { const L = []; let n = b.length; do { const d = n % 128; n >>= 7; L.push(n ? d | 128 : d); } while (n); const o = new Uint8Array(1 + L.length + b.length); o[0] = h; o.set(L, 1); o.set(b, 1 + L.length); return o; };
    /* cada mensaje: 12 bytes al azar + cifrado de [tipo, datos] */
    const manda = (c, t, d) => { const m = new Uint8Array(1 + (d ? d.length : 0)); m[0] = t; if (d) m.set(d, 1); return env = env.then(async () => { if (c.ws.readyState !== 1) return; const v = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: v }, llave, m)), q = str(tema + (host ? 'g' : 'h')), b = new Uint8Array(q.length + 12 + x.length); b.set(q); b.set(v, q.length); b.set(x, q.length + 12); if (c.ws.readyState === 1) c.ws.send(paq(0x30, b)); }).catch(() => { }); };
    const u32 = (n, r) => { const b = new Uint8Array(4 + (r ? r.length : 0)); new DataView(b.buffer).setUint32(0, n); if (r) b.set(r, 4); return b; };
    const canal = (label, send) => ({ label, readyState: 'open', send, get bufferedAmount() { return P.c ? P.c.ws.bufferedAmount : 0; } });
    const ctl = canal('ctl', s => { const q = { n: ns++, b: E.encode(s), t: performance.now() }; sale.push(q); manda(P.c, 5, u32(q.n, q.b)); }), inp = canal('inp', b => { manda(P.c, 7, new Uint8Array(b)); });
    const arriba = c => { if (P.listo || P.off) return; P.listo = true; P.c = c; for (const q of CC) if (q !== c) q.ws.close(); cb.up(ctl, inp, c.cada); };
    /* el que entra elige: el mejor en cuanto contesta, o el de repuesto si el mejor no aparece */
    const elige = () => { if (host || P.off || P.c) return; const c = CC[0] && CC[0].oye ? CC[0] : performance.now() - t0 > 11000 && CC.find(q => q.oye); if (!c) return; if (!cb.corta()) return P.cerrar(); P.c = c; manda(c, 3); };
    const llega = (c, t, d) => {
      if (P.off) return; const V = new DataView(d.buffer, d.byteOffset, d.byteLength);
      if (t === 1 && host && !P.listo) manda(c, 2, d);
      else if (t === 2 && !host && !P.listo) { c.oye = true; elige(); }
      else if (t === 3 && host) { if (!P.listo) { if (!cb.corta()) return; manda(c, 4); arriba(c); } else if (c === P.c) manda(c, 4); }
      else if (t === 4 && !host && c === P.c) arriba(c);
      else if (t >= 5 && !host && c === P.c && !P.listo) arriba(c), llega(c, t, d); // se perdió el aviso, pero la sala ya está hablando
      else if (!P.listo || c !== P.c) return;
      else if (t === 5) { const n = V.getUint32(0); if (n >= ne) guarda.set(n, d.slice(4)); const L = []; while (guarda.has(ne)) { L.push(guarda.get(ne)); guarda.delete(ne++); } manda(c, 6, u32(ne)); for (const b of L) if (ctl.onmessage) ctl.onmessage({ data: D.decode(b) }); }
      else if (t === 6) { const n = V.getUint32(0); sale = sale.filter(q => q.n >= n); }
      else if (t === 7) { if (inp.onmessage) inp.onmessage({ data: d.slice().buffer }); }
      else if (t === 8) { P.off = true; clearInterval(iv); for (const q of CC) q.ws.close(); cb.fin(); }
    };
    const conecta = ([url, cada]) => {
      let ws; try { ws = new WebSocket(url, 'mqtt'); } catch (_) { ws = { readyState: 3, close() { } }; } const c = { ws, cada, ok: false, oye: false }; CC.push(c); ws.binaryType = 'arraybuffer'; const mio = tema + (host ? 'h' : 'g');
      ws.onopen = () => ws.send(paq(0x10, [...str('MQTT'), 4, 2, 0, 0, ...str('p' + Array.from(crypto.getRandomValues(new Uint8Array(9)), v => v.toString(16).padStart(2, '0')).join(''))]));
      ws.onclose = () => { c.ok = false; if (P.c === c && !P.off) { P.off = true; clearInterval(iv); if (P.listo) cb.fin(); } };
      ws.onmessage = e => {
        const d = new Uint8Array(e.data); if (d[0] === 0x20) { if (d[3]) ws.close(); else ws.send(paq(0x82, [0, 1, ...str(mio), 0])); } else if (d[0] === 0x90) c.ok = d[d.length - 1] < 3;
        else if (d[0] >> 4 === 3) { let i = 1; while (d[i] & 128) i++; const o = i + 3 + (d[i + 1] << 8 | d[i + 2]), v = d.slice(o, o + 12), x = d.slice(o + 12); rec = rec.then(async () => { const m = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v }, llave, x)); llega(c, m[0], m.subarray(1)); }).catch(() => { }); }
      };
    };
    P.cerrar = () => { if (P.off) return; P.off = true; clearInterval(iv); const ya = () => { for (const c of CC) try { c.ws.close(); } catch (_) { } }; if (P.listo) manda(P.c, 8).then(ya); else ya(); };
    (async () => {
      const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', E.encode(s))); tema = Array.from((await h('tema ' + k)).slice(0, 12), v => v.toString(16).padStart(2, '0')).join('') + '/'; llave = await crypto.subtle.importKey('raw', await h('llave ' + k), 'AES-GCM', false, ['encrypt', 'decrypt']); if (P.off) return; for (const s of this.SV) conecta(s);
      iv = setInterval(() => {
        if (P.listo) { const t = performance.now(); for (const q of sale) if (t - q.t > 450) { q.t = t; manda(P.c, 5, u32(q.n, q.b)); } }
        else if (!host) { elige(); if (P.c) manda(P.c, 3); else for (const c of CC) if (c.ok) { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, performance.now()); manda(c, 1, b); } }
      }, 300);
    })().catch(() => { });
    return P;
  }
};
