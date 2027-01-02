/* ===== ONLINE: sala de hasta 8 casas (WebRTC directo) + rollback =====
   El que crea la sala es el centro: cada amigo se conecta directo con su PC y ella reparte los botones.
   El servidor público de PeerJS solo los presenta; la pelea no pasa por ahí. */
const VERSION = 'p25', MAXPC = 8;
const NETCFG = {
  signal: 'wss://0.peerjs.com/peerjs',
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }],
  /* servidor puente (TURN) para las casas que no se pueden conectar directo: { urls: 'turn:…', username: '…', credential: '…' } */
  turn: []
};
const ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ', rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => ABC[v % ABC.length]).join('');

/* Una conexión con otra PC. pid = número de jugador en la sala (0 = quien la creó). */
class Link {
  constructor(peer) { this.peer = peer; this.pid = -1; this.st = 'link'; this.rtt = 0; this.last = performance.now(); this.pend = []; this.cid = ''; this.pc = this.ctl = this.inp = null; }
  msg(o) { if (this.ctl && this.ctl.readyState === 'open') this.ctl.send(JSON.stringify(o)); }
  raw(b) { if (this.via && (this.alt = (this.alt | 0) + 1) % this.via) return; if (this.inp && this.inp.readyState === 'open' && this.inp.bufferedAmount < 60000) this.inp.send(b); }
  kill() { clearTimeout(this.to); clearTimeout(this.tp); if (this.pu) this.pu.cerrar(); this.st = 'off'; try { if (this.pc) this.pc.close(); } catch (_) { } }
}
const Net = {
  st: 'off', host: false, pid: 0, code: '', links: [], cb: {},
  fire(k, a, b) { if (this.cb[k]) this.cb[k](a, b); },
  on() { return this.links.filter(l => l.st === 'on'); },
  get hub() { return this.links[0]; },
  /* servidor que presenta */
  open(id) {
    const ws = this.ws = new WebSocket(`${NETCFG.signal}?key=peerjs&id=${id}&token=${this.tok}&version=1.5.4`), live = () => this.ws === ws;
    ws.onmessage = e => { if (!live()) return; let m; try { m = JSON.parse(e.data); } catch (_) { return; } this.sig(m).catch(() => { if (!this.host) this.fail('No se pudo negociar la conexión.'); }); };
    ws.onclose = ws.onerror = () => {
      if (!live()) return; this.ws = null;
      if (this.host && this.st === 'on') { clearTimeout(this.re); this.re = setTimeout(() => { if (this.host && this.st === 'on' && !this.ws) this.open(id); }, 2500); return; } // la sala sigue: vuelve a anotarse sola
      if (this.st !== 'on' && this.st !== 'off') this.fail('No hay conexión con el servidor que presenta a los jugadores. Revisá internet y probá de nuevo.');
    };
  },
  beat() { if (this.ws && this.ws.readyState === 1) this.ws.send('{"type":"HEARTBEAT"}'); },
  create() { this.close(); this.host = true; this.pid = 0; this.st = 'opening'; this.tok = rid(8); this.code = rid(4); this.open('alaspinas-' + this.code); this.timer(); },
  join(code) { this.close(); this.host = false; this.pid = -1; this.st = 'opening'; this.tok = rid(8); this.code = code; this.open('alaspinas-g-' + rid(10)); this.timer(); },
  send(type, payload, dst) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, payload, dst })); },
  async sig(m) {
    const by = () => this.links.find(l => l.peer === m.src);
    if (m.type === 'OPEN') {
      if (this.host) { if (this.st === 'opening') { this.st = 'on'; this.fire('state', 'room'); } return; }
      this.st = 'link'; this.fire('state', 'link'); const l = this.add('alaspinas-' + this.code); l.cid = 'dc_' + rid(10).toLowerCase(); l.k = rid(26);
      this.chan(l, l.pc.createDataChannel('ctl')); this.chan(l, l.pc.createDataChannel('inp', { ordered: false, maxRetransmits: 0 })); await l.pc.setLocalDescription(await l.pc.createOffer());
      this.send('OFFER', { sdp: this.sdp(l), type: 'data', connectionId: l.cid, metadata: { v: VERSION, k: l.k }, label: l.cid, reliable: false, serialization: 'binary' }, l.peer);
    } else if (m.type === 'ID-TAKEN') { if (this.host && this.st === 'opening') this.create(); }
    else if (m.type === 'EXPIRE') { if (!this.host && this.st === 'link') this.fail('No encontré esa sala. Revisá el código, y que tu amigo la tenga abierta.'); }
    else if (m.type === 'OFFER' && this.host) {
      // Formato oficial de PeerJS: el servidor corta los mensajes que no lo respetan.
      if (!m.payload || !m.payload.sdp || by() || this.links.length > MAXPC + 4) return;
      const l = this.add(m.src); l.cid = m.payload.connectionId; l.k = String(m.payload.metadata && m.payload.metadata.k || ''); l.ans = true; l.pc.ondatachannel = e => this.chan(l, e.channel); await l.pc.setRemoteDescription(m.payload.sdp); await this.drain(l); await l.pc.setLocalDescription(await l.pc.createAnswer());
      this.send('ANSWER', { sdp: this.sdp(l), type: 'data', connectionId: l.cid }, l.peer);
    } else if (m.type === 'ANSWER' && !this.host && by()) { const l = by(); l.ans = true; if (l.pc.signalingState === 'closed') return; await l.pc.setRemoteDescription(m.payload.sdp); await this.drain(l); }
    else if (m.type === 'CANDIDATE' && by() && m.payload && m.payload.candidate) { const l = by(); this.anota(l.rem, m.payload.candidate.candidate); if (l.pc.remoteDescription) await l.pc.addIceCandidate(m.payload.candidate).catch(() => { }); else l.pend.push(m.payload.candidate); }
  },
  sdp(l) { const d = l.pc.localDescription; return { type: d.type, sdp: d.sdp }; },
  async drain(l) { const q = l.pend; l.pend = []; for (const c of q) await l.pc.addIceCandidate(c).catch(() => { }); },
  /* cuántos caminos ofreció cada PC: h = red de la casa, s = internet, r = servidor puente */
  anota(o, c) { const k = / typ (host|srflx|prflx|relay)/.exec(c || ''); if (k && / udp /i.test(c)) o[k[1][0]] = (o[k[1][0]] || 0) + 1; },
  porque(l) {
    const a = l.loc, b = l.rem, yo = this.host ? 'Alguien quiso entrar y no pudo. ' : '', k = o => 'h' + (o.h || 0) + 's' + (o.s || 0) + 'r' + (o.r || 0), cod = (l.pu ? ' Tampoco se pudo por el puente.' : '') + ` (código ${k(a)}-${k(b)})`;
    if (!l.ans) return 'La sala existe pero no contestó. El que la creó tiene que tener el juego abierto y a la vista.' + cod;
    if (!a.s && !a.r) return yo + 'Tu internet no deja salir la conexión directa. Suele ser una VPN, el antivirus o el firewall: apagá la VPN y permití el navegador.' + cod;
    if (!b.s && !b.r) return yo + 'El internet del otro no deja salir la conexión directa. Suele ser una VPN, el antivirus o el firewall de esa PC.' + cod;
    if (a.s > (a.h || 0)) return yo + 'Tu router no deja que otra casa se conecte directo. Probá con otra red.' + cod;
    if (b.s > (b.h || 0)) return yo + 'El router del otro no deja que se conecten directo. Que pruebe con otra red.' + cod;
    return yo + 'Se encontraron, pero las dos redes no se dejan conectar directo. Prueben con otra red en una de las dos PC.' + cod;
  },
  add(peer) {
    const l = new Link(peer), pc = l.pc = new RTCPeerConnection({ iceServers: NETCFG.ice.concat(NETCFG.turn) }); this.links.push(l); l.loc = {}; l.rem = {};
    pc.onicecandidate = e => { if (e.candidate) this.anota(l.loc, e.candidate.candidate); if (e.candidate) this.send('CANDIDATE', { candidate: e.candidate.toJSON(), type: 'data', connectionId: l.cid }, l.peer); };
    pc.onconnectionstatechange = () => { if (pc.connectionState !== 'failed' && pc.connectionState !== 'closed') return; if (l.st === 'link' && l.k && Puente.hay) this.puente(l); else this.gone(l, l.st === 'link' ? this.porque(l) : ''); };
    l.tp = setTimeout(() => this.puente(l), 2200);
    l.to = setTimeout(() => { if (l.st === 'link') this.gone(l, this.porque(l)); }, 32000);
    return l;
  },
  /* la conexión directa tarda o falló: se prueba también por el puente, y gana la que abra primero. Decide el que entra */
  puente(l) {
    if (l.st !== 'link' || l.pu || l.up && !this.host || !l.k || !Puente.hay) return; if (!this.host) this.fire('state', 'puente');
    l.pu = Puente.abrir(l.k, this.host, {
      corta: () => { if (l.st !== 'link' || l.up && !this.host) return false; l.pc.onconnectionstatechange = l.pc.ondatachannel = null; for (const d of [l.ctl, l.inp]) if (d) d.onopen = d.onclose = d.onmessage = null; l.ctl = l.inp = null; l.up = false; l.pc.close(); return true; },
      up: (a, b, cada) => { l.via = cada; this.chan(l, a); this.chan(l, b); }, fin: () => this.gone(l)
    });
  },
  chan(l, d) {
    d.binaryType = 'arraybuffer'; l[d.label] = d;
    const up = () => { if (!l.up && l.ctl && l.inp && l.ctl.readyState === 'open' && l.inp.readyState === 'open') { l.up = true; if (l.pu && !l.via && !this.host) l.pu.cerrar(); l.msg({ t: 'hi', v: VERSION }); } };
    d.onopen = up; d.onclose = () => this.gone(l);
    d.onmessage = e => { l.last = performance.now(); if (d.label === 'inp') return this.fire('inp', e.data, l); let m; try { m = JSON.parse(e.data); } catch (_) { return; } this.ctlMsg(l, m); };
    if (d.readyState === 'open') up();
  },
  ctlMsg(l, m) {
    const dif = 'Tienen versiones distintas del juego. Usen todos el mismo archivo.';
    if (m.t === 'hi') {
      if (m.v !== VERSION) return void setTimeout(() => this.host ? this.gone(l, dif) : this.fail(dif), 300);
      if (!this.host || l.st !== 'link') return;
      const used = this.on().map(q => q.pid), pid = [1, 2, 3, 4, 5, 6, 7].find(k => k < MAXPC && !used.includes(k));
      if (!pid) { l.msg({ t: 'full' }); return void setTimeout(() => this.gone(l), 600); }
      l.pid = pid; l.st = 'on'; clearTimeout(l.to); clearTimeout(l.tp); if (l.pu && !l.via) l.pu.cerrar(); l.msg({ t: 'you', pid }); this.fire('join', l);
    } else if (m.t === 'full') this.fail('Esa sala ya está llena: entran ' + MAXPC + '.');
    else if (m.t === 'you' && !this.host) { this.pid = m.pid | 0; l.pid = 0; l.st = this.st = 'on'; clearTimeout(l.to); clearTimeout(l.tp); const w = this.ws; setTimeout(() => { if (this.ws === w && w && !this.host) { this.ws = null; w.close(); } }, 2500); this.fire('state', 'on'); }
    else if (m.t === 'ping') l.msg({ t: 'pong', a: m.a });
    else if (m.t === 'pong') { const r = performance.now() - m.a; l.rtt = l.rtt ? l.rtt * .8 + r * .2 : r; }
    else if (l.st === 'on') this.fire('msg', m, l);
  },
  timer() { clearInterval(this.pi); this.pi = setInterval(() => { for (const l of this.on()) { l.msg({ t: 'ping', a: performance.now() }); if (performance.now() - l.last > 9000) this.gone(l); } }, 1000); },
  all(o, but) { for (const l of this.on()) if (l !== but) l.msg(o); },
  /* se cayó una conexión */
  gone(l, why) {
    if (l.st === 'off') return; const was = l.st; l.kill(); if (!this.links.includes(l)) return;
    if (this.host) { this.links = this.links.filter(q => q !== l); if (was === 'on') this.fire('leave', l); else if (why) this.fire('miss', why); }
    else if (was === 'on') { this.close(); this.fire('lost'); } else this.fail(why || 'No se pudo conectar con la sala. Probá de nuevo.');
  },
  fail(t) { this.close(); this.st = 'err'; this.fire('fail', t); },
  close() { clearInterval(this.pi); clearTimeout(this.re); const { ws, links } = this; this.ws = null; this.links = []; this.st = 'off'; for (const l of links) l.kill(); try { if (ws) ws.close(); } catch (_) { } }
};

/* Todos los juegos hablan el mismo idioma: crear, avanzar un cuadro, copiar, controlar y compu. bits: qué parte de los 16 bits usa cada cuadro */
const ENG = { corridas: Corridas, aguante: Object.assign({ bits: 65535 }, Aguante), metegol: Object.assign({ bits: 65535 }, Metegol), hoyo: Object.assign({ bits: 65535 }, Hoyo), pool: Object.assign({ bits: 65535 }, Pool), papa: Papa, impostor: Impostor, pulsador: Pulsador, truco: { make: Truco.make, step: Truco.step, clone: Truco.clone, hash: Truco.hash, ai: Truco.ai }, petardos: { make: Petardos.make, step: Petardos.step, clone: Petardos.clone, hash: Petardos.hash, ai: Petardos.ai }, aro: { make: Aro.make, step: Aro.step, clone: Aro.clone, hash: Aro.hash, ai: Aro.ai }, tejo: { make: Tejo.make, step: Tejo.step, clone: Tejo.clone, hash: Tejo.hash, ai: Tejo.ai }, timba: { make: Timba.make, step: Timba.step, clone: Timba.clone, hash: Timba.hash, ai: Timba.ai }, tutti: { make: Tutti.make, step: Tutti.step, clone: Tutti.clone, hash: Tutti.hash, ai: Tutti.ai }, tenis: { make: Tenis.make, step: Tenis.step, clone: Tenis.clone, hash: Tenis.hash, ai: Tenis.ai }, esconder: { make: Esconder.make, step: Esconder.step, clone: Esconder.clone, hash: Esconder.hash, ai: Esconder.ai, bits: 65535 }, traicion: { make: Traicion.make, step: Traicion.step, clone: Traicion.clone, hash: Traicion.hash, ai: Traicion.ai }, pinas: { make: (F, te, rot) => newMatch(F, te, rot), step, clone: cloneS, hash: hashS, ai: aiInput }, volar: { make: Volar.make, step: Volar.step, clone: Volar.clone, hash: Volar.hash, ai: aiVolar }, fondo: { make: Fondo.make, step: Fondo.step, clone: Fondo.clone, hash: Fondo.hash, ai: Fondo.drive }, tiros: { make: Tiros.make, step: Tiros.step, clone: Tiros.clone, hash: Tiros.hash, ai: Tiros.ai, bits: 65535 }, pelotas: { make: Pelotas.make, step: Pelotas.step, clone: Pelotas.clone, hash: Pelotas.hash, ai: Pelotas.ai }, verso: { make: Verso.make, step: Verso.step, clone: Verso.clone, hash: Verso.hash, ai: Verso.ai }, fierros: { make: Fierros.make, step: Fierros.step, clone: Fierros.clone, hash: Fierros.hash, ai: Fierros.ai }, voley: { make: Voley.make, step: Voley.step, clone: Voley.clone, hash: Voley.hash, ai: Voley.ai, bits: 65535 }, calle: { make: Calle.make, step: Calle.step, clone: Calle.clone, hash: Calle.hash, ai: Calle.ai } };
const CRIT = { lcorden: 1, lcya: 1, lcbien: 1, lcmal: 1, lcres: 1, lcsube: 1, lcjefe: 1, aqnoche: 1, aqjefe: 1, aqcae: 1, aqlevanta: 1, aqsale: 1, aqferia: 1, aqelige: 1, aqagarra: 1, aqsalvo: 1, aqperdio: 1, mgsaca: 1, mggol: 1, mgoro: 1, mgapura: 1, mgcambia: 1, gohoyo: 1, goya: 1, gomete: 1, gofuera: 1, gosolo: 1, goapura: 1, goagua: 1, gocuenta: 1, popartida: 1, poturno: 1, poemboca: 1, pogrupo: 1, pofalta: 1, potarde: 1, potic: 1, podoble: 1, povuelve: 1, poapura: 1, popone: 1, pogana: 1, zronda: 1, zagarra: 1, zpasa: 1, zbum: 1, zgana: 1, zpatina: 1, wpalabra: 1, wdesempate: 1, wturno: 1, wpista: 1, wvoto: 1, wlisto: 1, wtic: 1, wcuenta: 1, wera: 1, wadivina: 1, wacierta: 1, werra: 1, wtabla: 1, nanuncia: 1, npregunta: 1, nya: 1, nresp: 1, ntic: 1, npulsa: 1, nmal: 1, nresul: 1, agol: 1, areloj: 1, aapura: 1, aoro: 1, afuego: 1, aapaga: 1, asaca: 1, atapon: 1, bronda: 1, bmuere: 1, bapura: 1, bgana: 1, bcasco: 1, bitem: 1, ureparte: 1, qturno: 1, qtira: 1, qcanta: 1, qquiero: 1, qno: 1, qmazo: 1, qpunto: 1, qsena: 1, qtantos: 1, qvuelve: 1, qbaza: 1, qmano: 1, qapura: 1, jronda: 1, jturno: 1, jelige: 1, jcarga: 1, jtic: 1, jtira: 1, jancla: 1, jcae: 1, jcorto: 1, jpara: 1, jcuenta: 1, jsuma: 1, jcerca: 1, jempate: 1, mnoche: 1, mabre: 1, mapuesta: 1, mgira: 1, mgana: 1, mpierde: 1, mempata: 1, mzafa: 1, mexplota: 1, msalta: 1, mcarta: 1, mpega: 1, moro: 1, mdesa: 1, mfiado: 1, mchan: 1, mtic: 1, mapura: 1, mcierra: 1, mcuenta: 1, mtienda: 1, mcompra: 1, mlisto: 1, uletra: 1, uya: 1, ubasta: 1, utic: 1, ucierra: 1, uvoto: 1, ures: 1, utabla: 1, udesempate: 1, tpunto: 1, tfalta: 1, tsaque: 1, tcambia: 1, erol: 1, ecuenta: 1, ecinco: 1, ebusca: 1, eapura: 1, esilba: 1, epunto: 1, epega: 1, ehalla: 1, eronda: 1, yrol: 1, yarranca: 1, ysigue: 1, ytarea: 1, ysab: 1, yarregla: 1, yduerme: 1, yllama: 1, yvoto: 1, ydice: 1, yvotos: 1, yecha: 1, yapura: 1, vpunto: 1, vsaque: 1, csaca: 1, cgol: 1, plisto: 1, capura: 1, coro: 1, fbaja: 1, vreparte: 1, vmano: 1, vtrampa: 1, vagarra: 1, vfalso: 1, vsube: 1, vturno: 1, vpasa: 1, vido: 1, vsubo: 1, vmesa: 1, vcara: 1, vapura: 1, vmuestra: 1, vgana: 1, vroba: 1, vabre: 1, velige: 1, vpuerta: 1, vcaja: 1, vpina: 1, vzafa: 1, vfuera: 1, pgol: 1, pasa: 1, pfuera: 1, patapum: 1, kcnt: 1, kgo: 1, klap: 1, kfin: 1, over: 1, sudden: 1, hold: 1, beep: 1, elige: 1, carta: 1, punto: 1, apuren: 1, round: 1, fight: 1, ko: 1, time: 1, out: 1, finish: 1, fatal: 1, match: 1, winpose: 1, remate: 1 }, MAXP = 9;
/* Rollback: tu PC no espera a las otras; si adivinó mal un botón, rebobina y recalcula en el mismo cuadro.
   F = luchadores, te = equipos, rot = sorteo de lugares, own = lugares que maneja esta PC (los suyos y, en la que creó la sala, los de la compu),
   peers = [{ pid, own }] con quién habla. La que creó la sala reenvía a cada una los botones de las demás. */
class Session {
  constructor(F, te, rot, own, delay, ep, peers, host, send, hash, eng, op) {
    this.E = eng || ENG.pinas; this.s = this.E.make(F, te, rot, op); this.n = F.length; this.own = own; this.dl = delay; this.ep = ep; this.host = host; this.send = send; this.hash = hash;
    this.I = F.map(() => new Array(delay).fill(0)); this.top = F.map(() => delay - 1); this.used = F.map(() => []); // botones conocidos y hasta qué cuadro
    this.links = new Map(peers.map(p => [p.pid, { own: p.own, ack: F.map(() => -1), rc: 0, radv: 0, adv: 0 }]));
    this.snap = []; this.log = []; this.mis = -1; this.seen = new Map(); this.crit = 0; this.nck = 60; this.ck = new Map(); this.wait = 0; this.stall = 0; this.rb = 0;
  }
  sure() { let m = 1e9; for (let i = 0; i < this.n; i++) if (!this.own.includes(i)) m = Math.min(m, this.top[i]); return Math.min(m, this.s.f + this.dl); }
  adv1(out) {
    const f = this.s.f, v = []; for (let i = 0; i < this.n; i++) { const t = this.top[i]; this.used[i][f] = v[i] = f <= t ? this.I[i][f] : t >= 0 ? this.I[i][t] : 0; }
    this.snap[f % 64] = this.E.clone(this.s); this.E.step(this.s, v); this.log[f % 64] = { f, ev: this.s.ev };
    for (const e of this.s.ev) if (!CRIT[e.k]) { const k = f + e.k + (e.i === undefined ? '' : e.i) + (e.a === undefined ? '' : 'a' + e.a); if (!this.seen.has(k)) { this.seen.set(k, f); out.push(e); } }
  }
  /* inp(i, s) devuelve los botones del lugar i */
  tick(inp) {
    const out = [], cur = this.s.f;
    if (this.mis >= 0) { this.s = this.E.clone(this.snap[this.mis % 64]); this.rb = Math.max(this.rb, cur - this.mis); this.mis = -1; while (this.s.f < cur) this.adv1(out); }
    let moved = false; const lim = cur - this.sure() > MAXP;
    let lead = -9; for (const l of this.links.values()) if (l.own.length || !this.host) lead = Math.max(lead, l.adv - l.radv);
    if (!lim && !(lead > 2.4 && ++this.wait % 6 === 0)) {
      for (const i of this.own) { const f = cur + this.dl; if (f > this.top[i]) { const v = inp(i, this.s); while (this.top[i] < f) this.I[i][++this.top[i]] = v; } }
      this.adv1(out); moved = true; this.stall = 0;
    } else if (lim) this.stall++;
    const ok = this.sure();
    for (; this.crit < Math.min(ok + 1, this.s.f); this.crit++) { const g = this.log[this.crit % 64]; if (g && g.f === this.crit) for (const e of g.ev) if (CRIT[e.k]) out.push(e); }
    while (this.nck <= ok && this.nck < this.s.f && this.mis < 0) { const h = this.E.hash(this.snap[this.nck % 64]); this.cmp(this.nck, h, 'yo'); this.hash(this.nck, h); this.nck += 60; }
    if (this.seen.size > 600) for (const [k, f] of this.seen) if (f < this.s.f - 90) this.seen.delete(k);
    this.flush(); return { out, moved };
  }
  /* control: cada segundo se compara que todas las PCs hayan calculado lo mismo */
  cmp(f, h, who) { const o = this.ck.get(f) || {}; o[who] = h; this.ck.set(f, o); if (o.yo !== undefined) for (const k in o) if (o[k] !== o.yo) this.desync = f; for (const k of this.ck.keys()) if (k < f - 600) this.ck.delete(k); }
  flush() {
    for (const [pid, l] of this.links) {
      const B2 = []; let z = 7 + this.n * 4;
      for (let i = 0; i < this.n; i++) { if (this.host ? l.own.includes(i) : !this.own.includes(i)) continue; const a = l.ack[i] + 1, n = Math.max(0, Math.min(this.top[i] + 1, a + 60) - a); B2.push([i, a, n]); z += 6 + n * 2; }
      const v = new DataView(new ArrayBuffer(z)); v.setUint8(0, this.ep); v.setInt8(1, clamp(Math.round(l.adv * 4), -120, 120)); v.setInt32(2, this.s.f); v.setUint8(6, B2.length); let o = 7;
      for (let i = 0; i < this.n; i++, o += 4) v.setInt32(o, this.top[i]);
      for (const [i, a, n] of B2) { v.setUint8(o, i); v.setInt32(o + 1, a); v.setUint8(o + 5, n); o += 6; for (let k = 0; k < n; k++, o += 2) v.setUint16(o, this.I[i][a + k] || 0); }
      this.send(pid, v.buffer);
    }
  }
  recv(pid, buf, rtt) {
    const l = this.links.get(pid), v = new DataView(buf), N = buf.byteLength; if (!l || N < 7 + this.n * 4 || v.getUint8(0) !== this.ep) return;
    const rc = v.getInt32(2), nb = v.getUint8(6); let o = 7;
    if (rc >= l.rc) { l.rc = rc; l.radv = v.getInt8(1) / 4; l.adv = l.adv * .8 + (this.s.f - (rc + (rtt || 0) / 2 / 16.67)) * .2; }
    for (let i = 0; i < this.n; i++, o += 4) l.ack[i] = Math.max(l.ack[i], Math.min(v.getInt32(o), this.top[i]));
    for (let b = 0; b < nb && o + 6 <= N; b++) {
      const i = v.getUint8(o), a = v.getInt32(o + 1), n = v.getUint8(o + 5); o += 6; if (o + n * 2 > N) return;
      const mine = i >= this.n || this.own.includes(i) || (this.host && !l.own.includes(i));
      for (let k = 0; k < n; k++, o += 2) { const f = a + k; if (mine || f !== this.top[i] + 1) continue; const x = v.getUint16(o) & (this.E.bits || 16383); this.I[i][f] = x; this.top[i] = f; if (f < this.s.f && this.used[i][f] !== x && (this.mis < 0 || f < this.mis)) this.mis = f; }
    }
  }
  /* Se fue un jugador: la PC de la sala toma su lugar desde el último botón que llegó. Las demás ni se enteran del cambio. */
  drop(pid) { const l = this.links.get(pid); if (!l) return; this.links.delete(pid); for (const i of l.own) { const t = this.top[i], v = t >= 0 ? this.I[i][t] : 0, to = this.s.f + this.dl - 1; while (this.top[i] < to) this.I[i][++this.top[i]] = v; this.own.push(i); } }
}
