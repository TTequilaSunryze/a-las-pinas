/* ===== LAS PREGUNTAS DEL GRUPO =====
   Cada uno escribe las suyas en su PC y quedan guardadas ahí. Al entrar a una sala se mandan a quien la creó, que las mezcla
   con las otras sin mostrárselas a nadie: recién se ven cuando salen en el juego. */
const Preg = (() => {
  const KEY = 'alp-preguntas', VIS = 'alp-preguntas-vistas', MX = 40, ENV = 12, lee = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (_) { return []; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } };
  const filtra = (L, m) => (Array.isArray(L) ? L : []).slice(0, m).map(Preguntas.limpia).filter(Boolean); let mias = filtra(lee(KEY), MX), sala = {};
  return {
    MX, get mias() { return mias; }, borra(i) { mias.splice(i, 1); pon(KEY, mias); this.manda(); },
    suma(q) { const x = Preguntas.limpia(q); if (!x || mias.length >= MX) return false; mias.push(x); pon(KEY, mias); this.manda(); return true; },
    /* las que viajan: las últimas que escribió */
    manda() { if (online() && !Net.host && Net.hub) Net.hub.msg({ t: 'preg', L: mias.slice(-ENV) }); else if (online() && Net.host) sync(); }, llega(pid, L) { sala[pid] = filtra(L, ENV); }, seFue(pid) { delete sala[pid]; }, vacia() { sala = {}; },
    /* las de los que juegan. a: qué lugar ocupa quien la escribió, que no la contesta. Sin sala no se sabe quién fue, y contestan todos */
    de(S) { return online() ? S.flatMap((q, i) => q.k !== 'pc' ? [] : (q.pid === Net.pid ? mias.slice(-ENV) : sala[q.pid] || []).map(x => ({ q: x.q, o: x.o, a: i }))) : mias.map(x => ({ q: x.q, o: x.o, a: -1 })); },
    cuantas() { return !online() ? mias.length : Net.host ? App.seats.filter(human).reduce((n, q) => n + (q.pid === Net.pid ? Math.min(ENV, mias.length) : (sala[q.pid] || []).length), 0) : App.gp | 0; },
    /* las reglas de una partida, con la lista ya armada */
    op(S, nq, ca, ti) { const us = lee(VIS).filter(Number.isInteger), hs = S.filter(human).length, L = Pulsador.lista(nq, ca, S.length, this.de(S), us, hs > 2); pon(VIS, us); return { L, ti, sd: Math.random() * 1e9 | 0 }; }
  };
})();
