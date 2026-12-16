'use strict';
/* ---------- Cálculos de las hojas de detalle (mismas reglas que el Power BI) ---------- */
const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const RUBMS = ['Materiales', 'Servicios', 'Otros', 'Transporte de fruta'];
function fechaDia(s, d) { const f = new Date(Date.UTC(2025, 11, 29 + 7 * (s - 1) + d)); return `${DIAS[d]} ${String(f.getUTCDate()).padStart(2, '0')}/${String(f.getUTCMonth() + 1).padStart(2, '0')}`; }
const nomDia = (s, d) => d === 7 ? 'Otra fecha' : d === 8 ? 'Sin fecha' : fechaDia(s, d);
function campo(sems, fs) { // real y presupuesto por labor
  const S1 = new Set(sems), r = new Map(), p = new Map(), hr = {}, hp = {}, o = { u: 0, p: 0, r, m: p };
  const mas = (m, k, q, u) => { const x = m.get(k) || [0, 0]; x[0] += q; x[1] += u; m.set(k, x); };
  for (const x of D.det.jd) if (S1.has(x[0]) && enF(fs, x[1])) { mas(r, x[2], x[4], x[5]); hr[x[1]] = (hr[x[1]] || 0) + x[5]; o.u += x[5]; }
  for (const x of D.det.pp) if (S1.has(x[0]) && enF(fs, x[1])) { mas(p, x[2], x[3], x[4]); hp[x[1]] = (hp[x[1]] || 0) + x[4]; o.p += x[4]; }
  const con0 = h => hasDe(Object.keys(h).filter(k => Math.abs(h[k]) > 1e-6));
  o.hr = con0(hr); o.hp = con0(hp); o.rh = div(o.u, o.hr); o.ph = div(o.p, o.hp); o.pf = o.pv = 0;
  for (const x of D.det.sf) if (S1.has(x[0]) && enF(fs, x[1])) { o.pf += x[6]; o.pv += x[7]; }
  return o;
}
function emp(sems, fs) {
  const S1 = new Set(sems), o = { c: 0, e: 0, i: 0, h: 0 };
  for (const x of D.det.sf) if (S1.has(x[0]) && enF(fs, x[1])) { o.c += x[2]; o.e += x[3]; o.i += x[4]; o.h += x[5]; }
  o.t = o.e + o.i; o.ce = div(o.e, o.c); o.ci = div(o.i, o.c); o.ct = div(o.t, o.c); o.ch = div(o.h, o.c); o.mo = div(o.t + o.h, o.c); return o;
}
function mat(sems, fs, r, k) { // k: agrupar por función; las hectáreas son las de fincas con costo en cada grupo
  const S1 = new Set(sems), m = new Map();
  for (const x of D.det.ms) if (S1.has(x[0]) && enF(fs, x[1]) && (r === 'T' || x[4] === +r)) for (const q of k ? k(x) : ['']) { const o = m.get(q) || { q: 0, u: 0, f: {} }; o.q += x[5]; o.u += x[6]; o.f[x[1]] = (o.f[x[1]] || 0) + x[6]; m.set(q, o); }
  for (const o of m.values()) { o.ha = hasDe(Object.keys(o.f).filter(i => Math.abs(o.f[i]) > 1e-6)); o.h = div(o.u, o.ha); }
  return k ? m : m.get('') || { q: 0, u: 0, h: null };
}
