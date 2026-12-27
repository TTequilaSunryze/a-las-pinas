/* ===== A FONDO: DIBUJO 3D =====
   WebGL propio, sin librerías. Todo se modela con código: autos, pilotos, pistas y carteles.
   Ejes: x a la derecha, y arriba, z adelante. El contorno negro es la misma figura, inflada y dada vuelta. */
const G3 = (() => {
  let gl = null, cv = null, pr = null, U0 = {}, tex = null, st = 0, part = null;
  const VS = `attribute vec3 p;attribute vec4 n,s,c;attribute vec2 q;uniform mat4 V,M;uniform float O,T;uniform vec3 E;varying vec3 vN,vW;varying vec4 vC;varying vec2 vQ;varying float vD;
void main(){vec4 w=M*vec4(p,1.);vN=mat3(M)*n.xyz;float m=floor(c.a*255.+.5);if(m==16.)w.xz+=sin(T*1.6+w.x*.4+w.z*.3)*.09*max(0.,p.y-w.y+1.);float d=distance(w.xyz,E);if(O>0.)w.xyz+=normalize(mat3(M)*s.xyz)*O*clamp(d*.085,.55,5.);vW=w.xyz;vC=c;vQ=q;vD=d;gl_Position=V*w;}`;
  const FS = `precision highp float;varying vec3 vN,vW;varying vec4 vC;varying vec2 vQ;varying float vD;uniform sampler2D X;uniform vec3 L,E,FC,SH,SU,S0,S1,S2,RC,PC,KP,KD;uniform vec2 FR;uniform vec4 TI;uniform float T,O,DK,AL,NI;
float h2(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float fg=smoothstep(FR.x,FR.y,vD);
if(O>0.){vec3 k=mix(vec3(.08,.07,.11),FC,fg*.9);gl_FragColor=vec4(mix(k,k*.2,DK),1.);return;}
float m=floor(vC.a*255.+.5),em=0.,fm=1.,a=AL;vec3 c=vC.rgb,n=normalize(vN);vec4 t=texture2D(X,vQ);
if(m==1.||m==23.){if(t.a<.35)discard;c*=t.rgb;if(m==23.)em=1.;}
else if(m==2.)em=1.;
else if(m==3.){vec2 g=fract(vQ),i=floor(vQ);float w=step(.2,g.x)*step(g.x,.8)*step(.22,g.y)*step(g.y,.8),l=step(NI,h2(i+floor(vW.xz*.02)));vec3 k=mix(vec3(.23,.3,.44),vec3(1.,.83,.45),l);c=mix(c,k,w);em=w*l*.9;if(w>.5&&g.y>.72)c*=.8;}
else if(m>=4.&&m<=10.){float hw=vC.r*40.,la=vQ.x,al=vQ.y,r=ns(vW.xz*1.7),e=abs(la);
 if(m==4.){c=vec3(.33,.34,.4)*(.93+.12*r);if(e>hw-1.05&&e<hw-.65)c=vec3(.95);if(e<.17&&fract(al/9.)<.55)c=vec3(1.,.82,.25);}
 else if(m==5.){c=RC*(.9+.18*r);float u=abs(e-2.3);c*=1.-.13*smoothstep(1.,.2,u+.4*r);c*=1.-.1*step(.62,ns(vW.xz*.35));if(e>hw-.9+r)c*=.86;}
 else if(m==6.){float k=abs(ns(vW.xz*.33)-.5);c=mix(vec3(.66,.88,.97),vec3(.86,.96,1.),ns(vW.xz*.12));c=mix(vec3(.42,.72,.9),c,smoothstep(.0,.035,k));c+=.22*step(.93,ns(vW.xz*.8+E.xz*.06));}
 else if(m==7.){float b=al*1.15,i=floor(b);c=vec3(.66,.44,.27)*(.82+.32*h2(vec2(i,3.)));c*=mix(.45,1.,step(.09,fract(b)));if(e>hw-.7)c*=.75;}
 else if(m==8.){float k=abs(ns(vW.xz*.4)-.5);c=mix(vec3(.78,.76,.74),vec3(.97,.96,.94),smoothstep(0.,.05,k));}
 else if(m==9.){vec2 b=vec2(la*1.3,al*1.3);b.x+=.5*mod(floor(b.y),2.);vec2 g=fract(b);c=vec3(.5,.47,.5)*(.8+.35*h2(floor(b)));if(g.x<.1||g.y<.1)c*=.6;if(e>hw-.8)c=vec3(.78,.76,.74);}
 else{c=mix(vec3(.55,.56,.62),vec3(.93,.95,1.),smoothstep(.3,.62,ns(vW.xz*.5)*.75+.25*ns(vW.xz*2.1)));float u=abs(e-2.4);c=mix(c,vec3(.52,.52,.58),.6*smoothstep(1.1,.4,u));}}
else if(m==11.){float r=ns(vW.xz*.16);c*=.92+.16*step(.5,r)+.05*ns(vW.xz*2.);}
else if(m==12.){float r=ns(vW.xz*.12+T*.12),k=ns(vW.xz*.3-T*.2+r*2.);c=mix(c,vec3(1.),smoothstep(.72,.78,k)*.55);em=.25;}
else if(m==13.){float r=ns(vec2(vQ.x*1.3,vQ.y*.22+T*2.6)),k=ns(vec2(vQ.x*4.,vQ.y*.5+T*4.));c=mix(vec3(.62,.84,.92),vec3(1.),step(.42,r*.65+k*.45));em=.35;}
else if(m==14.){vec3 d=normalize(vW-E);float y=d.y;c=y>.28?mix(S1,S0,smoothstep(.28,.85,y)):mix(S2,S1,smoothstep(-.02,.28,y));float q=dot(d,L);c+=smoothstep(.9975,.998,q)*vec3(.9,.8,.5)+pow(max(q,0.),24.)*.16;if(NI<.45&&y>.12){vec2 g=floor(d.xz/(d.y+.3)*70.);c+=step(.992,h2(g))*.7;}gl_FragColor=vec4(mix(c,c*.12,DK),1.);return;}
else if(m==15.){float y=vW.y*.105+ns(vW.xz*.035)*1.7,i=mod(floor(y),7.);vec3 k=i<1.?vec3(.86,.45,.36):i<2.?vec3(.95,.8,.55):i<3.?vec3(.72,.36,.42):i<4.?vec3(.93,.9,.82):i<5.?vec3(.55,.66,.55):i<6.?vec3(.9,.58,.36):vec3(.62,.42,.56);c=k*c;fm=.55;}
else if(m==17.){c=fract(vQ.y/2.6)<.5?c:vec3(.96);}
else if(m==18.){float k=fract((vQ.x+vQ.y)*.9);c=mix(c,vec3(.75,.9,1.),step(.62,k)*step(k,.78)*.55);em=.15;}
else if(m==19.){float r=length(vQ);if(r>1.)discard;a=.36*smoothstep(1.,.55,r);c=vec3(.03,.02,.08);gl_FragColor=vec4(c,a*AL);return;}
else if(m==20.){float r=length(vQ);if(r>1.)discard;a=TI.a;if(TI.r>.5&&r>.78)c=vec3(.08,.07,.11);em=1.;}
else if(m==21.)c*=PC;
else if(m==22.){float k=fract(vQ.y*1.6-T*2.2+abs(vQ.x)*.8);c=mix(vec3(1.,.42,.12),vec3(1.,.9,.25),step(.5,k));em=1.;}
else if(m==24.)fm=.6;
float d=dot(n,L),k=smoothstep(-.02,.07,d);vec3 li=mix(SH,SU,k)+.07*max(0.,n.y);c*=mix(li,vec3(1.),em);
if(m!=20.&&TI.a>0.)c=mix(c,TI.rgb,TI.a);
c=mix(c,FC,fg*fm);if(DK>0.){vec3 r=vW-KP;float f=dot(r,KD),s=length(r-KD*f),b=smoothstep(1.+f*.42,f*.3,s)*step(0.,f)*smoothstep(46.,8.,f)+.35*smoothstep(7.,2.,length(r));c=mix(c,c*(.09+vec3(1.05,1.,.8)*b),DK);}
gl_FragColor=vec4(c,a);}`;
  /* ---------- armado de figuras ---------- */
  const hx = {}, rgb = h => typeof h !== 'string' ? h : hx[h] || (hx[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)), sh = (h, k) => rgb(h).map(v => Math.min(1, v * k));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; };
  class Geo {
    constructor() { this.a = []; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; }
    /* f dibuja con el origen corrido a x,y,z, girado y escalado */
    at(x, y, z, ry, sc, f, rx, rz) {
      const o = this.m, c = Math.cos(ry || 0), s = Math.sin(ry || 0), a = Math.cos(rx || 0), b = Math.sin(rx || 0), e = Math.cos(rz || 0), g = Math.sin(rz || 0), k = Array.isArray(sc) ? sc : [sc || 1, sc || 1, sc || 1];
      const X = [c * e + s * b * g, a * g, -s * e + c * b * g], Y = [-c * g + s * b * e, a * e, s * g + c * b * e], Z = [s * a, -b, c * a], T = v => [o[0] * v[0] + o[3] * v[1] + o[6] * v[2], o[1] * v[0] + o[4] * v[1] + o[7] * v[2], o[2] * v[0] + o[5] * v[1] + o[8] * v[2]];
      this.m = [...T(X).map(v => v * k[0]), ...T(Y).map(v => v * k[1]), ...T(Z).map(v => v * k[2]), ...T([x, y, z]).map((v, i) => v + o[9 + i])]; f(this); this.m = o; return this;
    }
    w(v) { const o = this.m; return [o[0] * v[0] + o[3] * v[1] + o[6] * v[2] + o[9], o[1] * v[0] + o[4] * v[1] + o[7] * v[2] + o[10], o[2] * v[0] + o[5] * v[1] + o[8] * v[2] + o[11]]; }
    /* polígono; ref: un punto de adentro (la cara mira para el otro lado); ns: normales suaves */
    poly(P, col, ref, mat, uv, ns) {
      let W = P.map(p => this.w(p)), Q = uv || P.map(() => [0, 0]), N = ns; const c = rgb(col), r = ref ? this.w(ref) : null; let n = crs(sub(W[1], W[0]), sub(W[2], W[0])); if (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) < 1e-9 && W.length > 3) n = crs(sub(W[2], W[0]), sub(W[3], W[0])); n = nrm(n);
      if (r) { const m = [0, 1, 2].map(k => W.reduce((s, p) => s + p[k], 0) / W.length); if (dot(n, sub(m, r)) < 0) { W = W.slice().reverse(); Q = Q.slice().reverse(); if (N) N = N.slice().reverse(); n = n.map(v => -v); } }
      for (let i = 1; i < W.length - 1; i++) for (const j of [0, i, i + 1]) { const q = N ? N[j] : n; this.a.push(W[j][0], W[j][1], W[j][2], q[0], q[1], q[2], c[0], c[1], c[2], mat || 0, Q[j][0], Q[j][1]); }
      return this;
    }
    up(P, col, mat, uv) { const W = P.map(p => this.w(p)), n = crs(sub(W[1], W[0]), sub(W[2], W[0])), m = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length, s[2] + p[2] / P.length], [0, 0, 0]); return this.poly(P, col, [m[0], m[1] - 5, m[2]], mat, uv, n ? null : null); }
    box(x, y, z, w, h, d, col, mat, o) { // centro abajo; o.t: cuánto se angosta arriba
      const a = w / 2, b = d / 2, k = o && o.t !== undefined ? o.t : 1, kz = o && o.tz !== undefined ? o.tz : k, r = [x, y + h / 2, z], A = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]], C = [[x - a * k, y + h, z - b * kz], [x + a * k, y + h, z - b * kz], [x + a * k, y + h, z + b * kz], [x - a * k, y + h, z + b * kz]], q = o && o.q, top = o && o.top || col;
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, l = i % 2 ? d : w; this.poly([A[i], A[j], C[j], C[i]], col, r, mat, q ? [[0, 0], [Math.round(l / q), 0], [Math.round(l / q), Math.round(h / q)], [0, Math.round(h / q)]] : [[0, 0], [l, 0], [l, h], [0, h]]); }
      this.poly(C, top, r, mat === 3 ? 0 : mat, [[0, 0], [w, 0], [w, d], [0, d]]); if (!(o && o.nb)) this.poly(A, col, r, mat === 3 ? 0 : mat, [[0, 0], [w, 0], [w, d], [0, d]]); return this;
    }
    ball(x, y, z, rx, ry, rz, col, mat, n, m, f) { // esfera; f(ang, alt) recorta: devuelve hasta qué ángulo desde arriba llega
      n = n || 10; m = m || 6; const V = (i, j) => { const a = i / n * TAU, e = f ? f(a) : Math.PI, s0 = f && f.from ? f.from(a) : 0, b = s0 + (e - s0) * j / m; return [Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)]; };
      const o = this.m, NN = v => nrm([o[0] * v[0] / rx + o[3] * v[1] / ry + o[6] * v[2] / rz, o[1] * v[0] / rx + o[4] * v[1] / ry + o[7] * v[2] / rz, o[2] * v[0] / rx + o[5] * v[1] / ry + o[8] * v[2] / rz]), S = v => [x + v[0] * rx, y + v[1] * ry, z + v[2] * rz];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], P = j === 0 && !(f && f.from) ? [q[0], q[2], q[3]] : j === m - 1 && !f ? [q[0], q[1], q[2]] : q, c = typeof col === 'function' ? col(i, j) : col; this.poly(P.map(S), c, [x, y, z], mat, null, P.map(NN)); } return this;
    }
    cyl(x, y, z, r0, r1, h, col, n, mat, top) { n = n || 10; const A = i => i / n * TAU, p = (i, r, yy) => [x + Math.sin(A(i)) * r, yy, z + Math.cos(A(i)) * r], o = this.m, N = i => nrm([o[0] * Math.sin(A(i)) + o[6] * Math.cos(A(i)), o[1] * Math.sin(A(i)) + o[7] * Math.cos(A(i)), o[2] * Math.sin(A(i)) + o[8] * Math.cos(A(i))]), q = [x, y + h / 2, z], T = [], D = []; for (let i = 0; i < n; i++) { const c = typeof col === 'function' ? col(i) : col; this.poly(r1 ? [p(i, r0, y), p(i + 1, r0, y), p(i + 1, r1, y + h), p(i, r1, y + h)] : [p(i, r0, y), p(i + 1, r0, y), [x, y + h, z]], c, q, mat, [[i, 0], [i + 1, 0], [i + 1, h], [i, h]], [N(i), N(i + 1), N(i + 1), N(i)].slice(0, r1 ? 4 : 3)); T.push(p(i, r1, y + h)); D.push(p(i, r0, y)); } if (r1) this.poly(T, top || (typeof col === 'function' ? col(0) : col), q, mat); this.poly(D, top || (typeof col === 'function' ? col(0) : col), q, mat); return this; }
    /* une cortes a lo largo de z. S: [{z, p: [[x, y]…]}], col(i, j) color de cada cara */
    loft(S, col, soft) {
      const n = S[0].p.length, C = S.map(q => [q.p.reduce((s, p) => s + p[0], 0) / n, q.p.reduce((s, p) => s + p[1], 0) / n, q.z]), V = S.map(q => q.p.map(p => [p[0], p[1], q.z])), get = (i, j) => { const c = typeof col === 'function' ? col(i, j) : col; return Array.isArray(c) && typeof c[1] === 'number' && c.length === 2 ? c : [c, 21]; };
      let N = null; if (soft) { N = V.map(r => r.map(() => [0, 0, 0])); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, P = [V[i][j], V[i][k], V[i + 1][k], V[i + 1][j]].map(p => this.w(p)); let q = crs(sub(P[2], P[0]), sub(P[3], P[1])); const m = [0, 1, 2].map(a => (P[0][a] + P[1][a] + P[2][a] + P[3][a]) / 4), r = this.w([(C[i][0] + C[i + 1][0]) / 2, (C[i][1] + C[i + 1][1]) / 2, (C[i][2] + C[i + 1][2]) / 2]); if (dot(q, sub(m, r)) < 0) q = q.map(v => -v); for (const [a, b] of [[i, j], [i, k], [i + 1, k], [i + 1, j]]) for (let e = 0; e < 3; e++) N[a][b][e] += q[e]; } N = N.map(r => r.map(nrm)); }
      for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, [c, m] = get(i, j), l = S[i + 1].z - S[i].z; this.poly([V[i][j], V[i][k], V[i + 1][k], V[i + 1][j]], c, [(C[i][0] + C[i + 1][0]) / 2, (C[i][1] + C[i + 1][1]) / 2, (C[i][2] + C[i + 1][2]) / 2], m, [[0, 0], [1, 0], [1, l], [0, l]], N && [N[i][j], N[i][k], N[i + 1][k], N[i + 1][j]]); }
      for (const [i, d] of [[0, 1], [S.length - 1, -1]]) { const [c, m] = get(i ? i - 1 : 0, -1); this.poly(V[i], c, [C[i][0], C[i][1], C[i][2] + d], m); } return this;
    }
    /* cartel con un dibujo del atlas; mira hacia atrás (-z) y, si dos, a los dos lados */
    sign(x, y, z, w, h, name, both, mat) { const [a, b, c, d] = At.r[name] || [0, 0, 0, 0], P = [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]]; this.poly(P, '#ffffff', [x, y + h / 2, z + 1], mat || 1, [[a, d], [c, d], [c, b], [a, b]]); if (both) this.poly(P.map(p => [p[0], p[1], p[2] + .02]), '#ffffff', [x, y + h / 2, z - 1], mat || 1, [[c, d], [a, d], [a, b], [c, b]]); return this; }
    mesh(fast) { // fast: sin contorno. Pasa todo a la placa de video; s: normal promediada por posición, para inflar el contorno
      const A = this.a, n = A.length / 12, buf = new ArrayBuffer(n * 32), F = new Float32Array(buf), I = new Int8Array(buf), B = new Uint8Array(buf), H = new Map(), key = i => { const k = i * 12; return Math.round(A[k] * 50) + ',' + Math.round(A[k + 1] * 50) + ',' + Math.round(A[k + 2] * 50); }, KS = new Array(n);
      if (!fast) for (let i = 0; i < n; i++) { const k = i * 12, id = KS[i] = key(i); let q = H.get(id); if (!q) H.set(id, q = [0, 0, 0, []]); const s = q[3], u = [A[k + 3], A[k + 4], A[k + 5]]; if (!s.some(e => dot(e, u) > .98)) { s.push(u); q[0] += u[0]; q[1] += u[1]; q[2] += u[2]; } }
      for (let i = 0; i < n; i++) { const k = i * 12, f = i * 8, b = i * 32, s = fast ? [0, 1, 0] : nrm(H.get(KS[i])); F[f] = A[k]; F[f + 1] = A[k + 1]; F[f + 2] = A[k + 2]; for (let j = 0; j < 3; j++) { I[b + 12 + j] = A[k + 3 + j] * 127; I[b + 16 + j] = s[j] * 127; B[b + 20 + j] = clamp(A[k + 6 + j], 0, 1) * 255; } B[b + 23] = A[k + 9]; F[f + 6] = A[k + 10]; F[f + 7] = A[k + 11]; }
      this.a = null; const o = { n, b: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, o.b); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); return o;
    }
  }
  /* ---------- atlas: todos los carteles en una sola imagen ---------- */
  const At = {
    r: {}, x: 4, y: 4, h: 0, cv: null, S: 2048,
    add(name, w, h, f) { if (this.x + w + 4 > this.S) { this.x = 4; this.y += this.h + 6; this.h = 0; } const c = this.cv.getContext('2d'), S = this.S; c.save(); c.translate(this.x, this.y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(c, w, h); c.restore(); this.r[name] = [(this.x + 1) / S, (this.y + 1) / S, (this.x + w - 1) / S, (this.y + h - 1) / S]; this.x += w + 6; this.h = Math.max(this.h, h); },
    text(name, s, w, h, bg, fg, o) { o = o || {}; this.add(name, w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); if (o.bd) { c.lineWidth = h * .07; c.strokeStyle = o.bd; c.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14); } const L = s.split('\n'), sz = h * (o.k || .62) / L.length; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg; L.forEach((q, i) => { let z = sz; c.font = `400 ${z}px ${DISP}`; const m = c.measureText(q).width; if (m > w * .88) { z *= w * .88 / m; c.font = `400 ${z}px ${DISP}`; } c.fillText(q, w / 2, h * (i + .5 + (L.length > 1 ? (i ? -.06 : .06) : 0)) / L.length + z * .05); }); }); },
    build() {
      this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = this.S; this.r = {}; this.x = this.y = 4; this.h = 0; const t = this.text.bind(this);
      t('meta', 'A FONDO', 760, 120, '#14121c', '#ffd23a'); this.add('cuadros', 512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#14121c'; c.fillRect(i * 32, j * 32, 32, 32); } }); this.add('flechas', 512, 110, (c, w, h) => { c.fillStyle = '#e5352b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = 26 + i * 122; c.beginPath(); c.moveTo(x, 14); c.lineTo(x + 40, 14); c.lineTo(x + 92, h / 2); c.lineTo(x + 40, h - 14); c.lineTo(x, h - 14); c.lineTo(x + 52, h / 2); c.fill(); } });
      t('teatro', 'TEATRO', 420, 110, '#c2203a', '#ffe27a', { bd: '#ffe27a' }); t('pizza', 'PIZZA', 340, 110, '#1f7a43', '#fff', { bd: '#ffd23a' }); t('libros', 'LIBROS', 360, 110, '#1f4fa8', '#fff', { bd: '#fff' }); t('cafe', 'CAFÉ', 300, 110, '#3a2016', '#ffcf8a', { bd: '#ffcf8a' }); t('milonga', 'MILONGA', 420, 110, '#6b1f8a', '#ff9ad5', { bd: '#ff9ad5' }); t('kiosco', 'KIOSCO 24 HS', 440, 100, '#ffd23a', '#14121c'); t('corrientes', 'AV. CORRIENTES', 520, 90, '#14121c', '#fff'); t('empanadas', 'EMPANADAS', 440, 100, '#b5432a', '#ffe9b0', { bd: '#ffe9b0' });
      t('piñas', 'A LAS PIÑAS', 520, 120, '#ffd23a', '#e5352b', { bd: '#14121c' }); t('sesenta', '60', 150, 110, '#14121c', '#ffd23a'); t('ramal', 'CONSTITUCIÓN', 420, 70, '#14121c', '#ffd23a'); t('taxi', 'TAXI', 190, 80, '#ffd23a', '#14121c'); t('libre', 'LIBRE', 170, 70, '#e5352b', '#fff'); t('ushuaia', 'USHUAIA\nFIN DEL MUNDO', 560, 210, '#2c6b8f', '#fff', { bd: '#fff', k: .7 }); t('cataratas', 'CATARATAS', 520, 110, '#2f7a3a', '#fff', { bd: '#ffd23a' }); t('garganta', 'GARGANTA\nDEL DIABLO', 420, 170, '#6b3f22', '#ffe9b0', { bd: '#ffe9b0', k: .72 }); t('purma', 'QUEBRADA', 440, 110, '#a5432d', '#ffe9b0', { bd: '#ffe9b0' }); t('salinas', 'SALINAS GRANDES', 560, 100, '#fff', '#c2203a', { bd: '#c2203a' }); t('llamas', 'CRUCE DE\nLLAMAS', 260, 170, '#ffd23a', '#14121c', { bd: '#14121c', k: .7 }); t('coaties', 'CRUCE DE\nCOATÍES', 260, 170, '#ffd23a', '#14121c', { bd: '#14121c', k: .7 }); t('pinguinos', 'CRUCE DE\nPINGÜINOS', 260, 170, '#ffd23a', '#14121c', { bd: '#14121c', k: .7 }); t('ruta3', 'RUTA 3\nFIN', 200, 170, '#1f4fa8', '#fff', { bd: '#fff', k: .7 }); t('boca', 'LA RIBERA', 420, 110, '#1f3fa0', '#ffd23a', { bd: '#ffd23a' }); t('pelotazos', 'A LOS PELOTAZOS', 620, 100, '#1f7a43', '#ffffff', { bd: '#ffffff' }); t('balneario', 'BALNEARIO', 460, 100, '#ffffff', '#2558c0', { bd: '#2558c0' }); t('churros', 'CHURROS', 380, 100, '#ffd23a', '#a8341f', { bd: '#a8341f' }); t('sortija', 'LA SORTIJA', 460, 100, '#c2203a', '#ffe27a', { bd: '#ffe27a' }); t('pochoclos', 'POCHOCLOS', 440, 100, '#fff', '#e5352b', { bd: '#e5352b' }); for (const [n, s, w, a, b] of [['palermo', 'PALERMO', 480, '#2f7a3a', '#ffffff'], ['rosedal', 'EL ROSEDAL', 480, '#c2305a', '#ffffff'], ['planetario', 'PLANETARIO', 520, '#1f3a6a', '#8fe0ff'], ['japones', 'JARDÍN JAPONÉS', 560, '#ffffff', '#c2203a'], ['caminito', 'CAMINITO', 520, '#1f4fa8', '#ffd23a'], ['bombonera', 'LA BOMBONERA', 640, '#1f3fa0', '#ffd23a'], ['tango', 'TANGO', 360, '#14121c', '#ff5a6a'], ['parrilla', 'PARRILLA', 420, '#7a2a1c', '#ffe9b0'], ['mardel', 'MAR DEL PLATA', 620, '#1f6fb8', '#ffffff'], ['torreon', 'EL TORREÓN', 500, '#7a5a34', '#ffe9b0'], ['tanque', 'TORRE TANQUE', 480, '#4f6a4a', '#ffffff'], ['alfajores', 'ALFAJORES', 440, '#5a2f1c', '#ffd98a'], ['bariloche', 'BARILOCHE', 520, '#2c4f7a', '#ffffff'], ['nahuel', 'LAGO NAHUEL HUAPI', 640, '#1f6f8f', '#ffffff'], ['civico', 'CENTRO CÍVICO', 640, '#4a3022', '#ffe9b0'], ['chocolate', 'CHOCOLATES', 460, '#4a2616', '#ffcf8a'], ['fondue', 'FONDUE', 360, '#a8341f', '#ffe9b0'], ['refugio', 'REFUGIO', 380, '#2f5a44', '#ffffff']]) t(n, s, w, 104, a, b, { bd: b }); for (const [n, s] of [['gansos', 'GANSOS'], ['milongueros', 'MILONGUEROS'], ['lobos', 'LOBOS MARINOS'], ['perros', 'SAN BERNARDOS']]) t(n, 'CRUCE DE\n' + s, 260, 170, '#ffd23a', '#14121c', { bd: '#14121c', k: .7 }); t('boliche', 'BOLICHE', 420, 110, '#14121c', '#ff5ad0', { bd: '#ff5ad0' }); t('barra', 'BARRA LIBRE', 480, 100, '#14121c', '#5ff0e0', { bd: '#5ff0e0' });
      for (const n of [1, 7, 8, 9]) this.add('n' + n, 110, 110, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 52, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#14121c'; c.stroke(); c.fillStyle = '#14121c'; c.font = `400 72px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n + '', w / 2, h / 2 + 4); });
      for (const F of ROSTER) t('pat_' + F.id, F.name, 230, 74, '#14121c', '#ffffff', { bd: '#ffffff' });
      this.add('sol', 200, 200, (c, w, h) => { c.fillStyle = '#7ec8f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, h * .33, w, h * .34); c.translate(w / 2, h / 2); c.fillStyle = '#f2b01e'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-9, 24); c.lineTo(0, 54); c.lineTo(9, 24); c.fill(); } c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#8a5a10'; c.stroke(); c.fillStyle = '#8a5a10'; for (const x of [-10, 10]) { c.beginPath(); c.arc(x, -4, 4, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 6, 10, .3, 2.84); c.stroke(); });
    }
  };
  /* ---------- placa de video ---------- */
  function init() {
    if (st) return st > 0; st = -1; cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; try { gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (_) { } if (!gl) return false;
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) { G3.err = gl.getShaderInfoLog(o); console.error(G3.err); } return o; };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 's', 'c', 'q'].forEach((k, i) => gl.bindAttribLocation(pr, i, k)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { G3.err = G3.err || gl.getProgramInfoLog(pr); return false; } gl.useProgram(pr);
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); U0 = {}; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(pr, i).name; U0[a] = gl.getUniformLocation(pr, a); }
    tex = gl.createTexture(); atlas(); part = gl.createBuffer(); for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); st = -2; }); cv.addEventListener('webglcontextrestored', () => { st = 0; for (const k in G3.memo) delete G3.memo[k]; });
    st = 1; return true;
  }
  function atlas() { At.build(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, At.cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 32, 12); gl.vertexAttribPointer(2, 4, gl.BYTE, true, 32, 16); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 32, 20); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 32, 24); };
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  /* matriz de un objeto: dónde está, hacia dónde mira (a), cabeceo (p) e inclinación (q) */
  function mat(x, y, z, a, p, q, sc) { const ca = Math.cos(a || 0), sa = Math.sin(a || 0), cp = Math.cos(p || 0), sp = Math.sin(p || 0), F = [sa * cp, sp, ca * cp], R = [ca, 0, -sa], W = crs(F, R), c = Math.cos(q || 0), s = Math.sin(q || 0), k = Array.isArray(sc) ? sc : [sc || 1, sc || 1, sc || 1]; return [0, 1, 2].map(i => (R[i] * c - W[i] * s) * k[0]).concat(0, [0, 1, 2].map(i => (W[i] * c + R[i] * s) * k[1]), 0, F.map(v => v * k[2]), 0, x, y, z, 1); }
  const mul = (A, B) => { const r = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = A[j] * B[i * 4] + A[4 + j] * B[i * 4 + 1] + A[8 + j] * B[i * 4 + 2] + A[12 + j] * B[i * 4 + 3]; return r; };
  let cur = null;
  function size(w, h) { w = Math.round(w); h = Math.round(h); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  /* cámara: e ojo, t a dónde mira, f apertura (grados), r inclinación. Rectángulo en proporción 0–1, y desde arriba */
  function view(x, y, w, h, C, env, T) {
    const W = cv.width, H = cv.height, F = nrm(sub(C.t, C.e)); let R = nrm(crs([0, 1, 0], F)), Y = crs(F, R); if (C.r) { const c = Math.cos(C.r), s = Math.sin(C.r), a = R, b = Y; R = a.map((v, i) => v * c + b[i] * s); Y = b.map((v, i) => v * c - a[i] * s); }
    const X = [Math.round(x * W), Math.round((1 - y - h) * H), Math.round(w * W), Math.round(h * H)]; gl.viewport(...X); gl.enable(gl.SCISSOR_TEST); gl.scissor(...X); const asp = X[2] / X[3], fy = 1 / Math.tan(C.f * Math.PI / 360) * (C.zy || 1), fx = fy / asp, n = .25, f = 1500, A = (f + n) / (f - n), B = -2 * f * n / (f - n), e = C.e;
    gl.uniformMatrix4fv(U0.V, false, [fx * R[0], fy * Y[0], A * F[0], F[0], fx * R[1], fy * Y[1], A * F[1], F[1], fx * R[2], fy * Y[2], A * F[2], F[2], -fx * dot(R, e), -fy * dot(Y, e), -A * dot(F, e) + B, -dot(F, e)]);
    const u3 = (k, v) => gl.uniform3f(U0[k], v[0], v[1], v[2]); u3('E', e); u3('L', nrm(env.L)); u3('FC', rgb(env.fc)); u3('SH', env.sh); u3('SU', env.su); u3('S0', rgb(env.s0)); u3('S1', rgb(env.s1)); u3('S2', rgb(env.s2)); u3('RC', rgb(env.rc)); u3('PC', [1, 1, 1]); u3('KP', C.kp || [0, 0, 0]); u3('KD', C.kd || [0, 0, 1]); gl.uniform2f(U0.FR, env.fr[0], env.fr[1]); gl.uniform1f(U0.T, T); gl.uniform1f(U0.DK, C.dk || 0); gl.uniform1f(U0.NI, env.ni); gl.uniform1f(U0.AL, 1); gl.uniform4f(U0.TI, 0, 0, 0, 0); cur = { R, Y, F, e };
  }
  /* L: [malla, matriz, {pc: pintura, ti: tinte, al}]; primero relleno, después contorno */
  function draw(L, line) {
    gl.disable(gl.BLEND); gl.depthMask(true); gl.cullFace(gl.BACK); gl.uniform1f(U0.O, 0); let lb = null, lp = '', lt = ''; const go = (m, M) => { if (lb !== m.b) bind(lb = m.b); gl.uniformMatrix4fv(U0.M, false, M || ID); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
    for (const [m, M, o] of L) { const p = o && o.pc || '#ffffff', t = o && o.ti || ''; if (p !== lp) { const c = rgb(p); gl.uniform3f(U0.PC, c[0], c[1], c[2]); lp = p; } if (t !== lt) { gl.uniform4f(U0.TI, ...(t || [0, 0, 0, 0])); lt = t; } go(m, M); } gl.uniform4f(U0.TI, 0, 0, 0, 0);
    if (!line) return; gl.cullFace(gl.FRONT); gl.uniform1f(U0.O, line); for (const [m, M, o] of L) if (!(o && o.no)) go(m, M); gl.uniform1f(U0.O, 0); gl.cullFace(gl.BACK);
  }
  /* sombras y partículas. P: [x, y, z, radio, color, alfa, borde] ; S: [x, y, z, rx, rz, ángulo, alfa] */
  function blobs(S, P) {
    gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(U0.M, false, ID); const go = (V, al, ti) => { const n = V.length / 8, b = new ArrayBuffer(n * 32), F = new Float32Array(b), B = new Uint8Array(b); for (let i = 0; i < n; i++) { const k = i * 8; F[k] = V[k]; F[k + 1] = V[k + 1]; F[k + 2] = V[k + 2]; F[k + 6] = V[k + 3]; F[k + 7] = V[k + 4]; const c = V[k + 5]; B[i * 32 + 20] = c[0] * 255; B[i * 32 + 21] = c[1] * 255; B[i * 32 + 22] = c[2] * 255; B[i * 32 + 23] = V[k + 6]; } gl.bindBuffer(gl.ARRAY_BUFFER, part); gl.bufferData(gl.ARRAY_BUFFER, b, gl.DYNAMIC_DRAW); bind(part); gl.uniform1f(U0.AL, al); gl.uniform4f(U0.TI, ...ti); gl.drawArrays(gl.TRIANGLES, 0, n); };
    const Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; if (S.length) { const V = []; for (const [x, y, z, a, b, r] of S) { const c = Math.cos(r), s = Math.sin(r); for (const [u, v] of Q) V.push(x + c * u * a + s * v * b, y, z - s * u * a + c * v * b, u, v, [0, 0, 0], 19, 0); } gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); go(V, 1, [0, 0, 0, 0]); gl.disable(gl.POLYGON_OFFSET_FILL); }
    const G = {}; for (const p of P) (G[(Math.round(p[5] * 5) / 5) + (p[6] ? 'b' : '')] = G[(Math.round(p[5] * 5) / 5) + (p[6] ? 'b' : '')] || []).push(p); for (const k in G) { const V = []; for (const [x, y, z, r, col] of G[k]) { const c = rgb(col); for (const [u, v] of Q) V.push(x + cur.R[0] * u * r + cur.Y[0] * v * r, y + cur.R[1] * u * r + cur.Y[1] * v * r, z + cur.R[2] * u * r + cur.Y[2] * v * r, u, v, c, 20, 0); } go(V, 1, [k.endsWith('b') ? 1 : 0, 0, 0, Math.max(.2, parseFloat(k))]); }
    gl.uniform4f(U0.TI, 0, 0, 0, 0); gl.uniform1f(U0.AL, 1); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  /* punto del mundo a pantalla (0–1), o null si queda atrás */
  const spot = (p, C, asp) => { const d = sub(p, cur.e), z = dot(d, cur.F); if (z < .5) return null; const fy = 1 / Math.tan(C.f * Math.PI / 360) * (C.zy || 1); return [.5 + dot(d, cur.R) / z * fy / asp / 2, .5 - dot(d, cur.Y) / z * fy / 2, z]; };
  const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
  return { init, Geo, At, atlas, mat, mul, size, view, draw, blobs, spot, once, memo, rgb, sh, nrm, sub, crs, dot, get cv() { return cv; }, get ok() { return st > 0; }, err: '' };
})();
