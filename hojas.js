'use strict';
/* ---------- Encabezado de cada hoja, como en el Power BI ---------- */
const opS = () => `<option value="A">Todas</option>` + rango(PMAX[est.p]).reverse().map(s => `<option ${String(s) === est.s ? 'selected' : ''}>${s}</option>`).join('');
const filtro = (n, id, op) => `<label>${n}<select id="${id}">${op}</select></label>`;
const fSem = () => filtro('Semana', 'fSemana', opS());
const op1 = (v, n, s) => `<option value="${v}" ${s ? 'selected' : ''}>${esc(n)}</option>`;
const fHac = () => filtro('Hacienda', 'fHacienda', op1('T', 'Todas') + D.fincas.map((f, i) => f.oculta ? '' : op1(i, f.n, est.h === String(i))).join(''));
const banda = (t, s, der, y = 0, k = '') => pon(0, y, 1500, 76, `<div><h1>${t}</h1><p>${s}</p></div><div class="der">${der}</div>`, 'banda ' + k);
const bIni = '<button type="button" class="ini" data-p="0">⌂&nbsp; Inicio</button>';
const EMP = () => D.empresa ? esc(D.empresa) : 'Resultados', UB = () => `Unidad Banano · ${EMP()} &nbsp;|&nbsp; `;

/* ---------- Comparación con la semana anterior y con 4 semanas ---------- */
function comp(s, fs, f, sube, pp) {
  const v = f(ag([s], fs)), a = f(ag([s - 1], fs)), p = prom(s, fs, f); if (v == null) return ['Sin dato', GRIS];
  const d = q => q == null ? null : pp ? v - q : q ? (v - q) / Math.abs(q) : null, t = x => x == null ? 's/d' : `${x >= 0 ? '▲' : '▼'} ${N1.format(Math.abs(x) * 100)}${pp ? ' pp' : '%'}`, x = d(p), z = x == null ? null : x * sube;
  return [`Sem. ant. ${t(d(a))} · Prom. 4 sem. ${t(x)}`, z == null ? GRIS : z >= .02 ? VERDE : z <= -.02 ? ROJO : AMB];
}

/* ---------- Inicio ---------- */
const MENU = [['#2E7D4F', 'KPIs de la semana vs. semana anterior y promedio de 4 semanas, semáforo por finca, puente de utilidad y rubros con mayor variación.'], ['#2E7D4F', 'Precio spot vs. contrato y oficial por semana, semanas por encima o por debajo del oficial, e ingresos y cajas por finca.'], ['#B7791F', 'Ingreso neto, costos fijos y variables, utilidad, margen y utilidad por caja y por hectárea de cada finca.'], ['#3E5A8A', 'Estructura de costos fijos y variables por rubro, por hectárea y por caja, con su evolución semanal.'],
  ['#6B7280', 'Cajas por hectárea, mano de obra por caja, personas por hectárea y ejecución del presupuesto de campo.'], ['#6B7280', 'Costo real vs. presupuesto por sub-grupo y labor, personal por finca y tendencias.'], ['#6B7280', 'Costo de empaque y cosecha por caja, por cuadrilla, por hacienda y por día.'], ['#6B7280', 'Detalle de BASE_COST por labor, artículo y hacienda, con comparación semanal.']];
function hInicio() {
  const o = ag([ULT], null); pon(0, 0, 1500, 110, '<div><h1>UNIDAD BANANO · INFORME GERENCIAL SEMANAL</h1><p>' + EMP() + ' &nbsp;|&nbsp; Rentabilidad, costos, productividad y control presupuestario para la toma de decisiones</p></div>', 'banda gran');
  tit(24, 126, 900, `Resumen de la última semana completa · semana ${ULT}`);
  [['Utilidad · semana', usd(o.ut), VERDE, x => x.ut, 1], ['Margen sobre ingreso', pct(o.mg), VERDE, x => x.mg, 1, 1], ['Precio promedio por caja', us2(o.pb), NAVY, x => x.pb, 1], ['Costo total por caja', us2(o.cc), AMB, x => x.cc, -1]].forEach(([t, v, c, f, s, p], i) => { const [q, qc] = comp(ULT, null, f, s, p); kp(24 + 367 * i, 166, 351, 142, t, v, c, { s: q, sc: qc }); });
  MENU.forEach(([c, t], i) => pon(24 + 367 * (i % 4), i < 4 ? 356 : 546, 351, 170, `<button type="button" data-p="${i + 1}" style="border-color:${c}"><b style="color:${c}">${PEST[i + 1]}</b><span>${t}</span><em>Abrir &nbsp;›</em></button>`, 'menu'));
  return lienzo(756);
}

/* ---------- 1. Tablero gerencial ---------- */
function hTablero() {
  const s = semA(), fs = sel(), o = ag([s], fs), u = ag([s], null);
  banda('TABLERO GERENCIAL · TOMA DE DECISIONES', UB() + 'Resultados de la semana, semáforo por finca y causas de la variación de la utilidad', bIni + fSem() + fHac());
  tit(48, 90, 1100, `Semana ${s} · comparada con la semana ${s - 1} y con el promedio de las 4 semanas previas`, 'ac sin');
  [['Ingreso neto · semana', x => x.ing, usd, NAVY, 1], ['Utilidad · semana', x => x.ut, usd, VERDE, 1], ['Margen sobre ingreso', x => x.mg, pct, VERDE, 1, 1], ['Utilidad por caja', x => x.uc, us2, VERDE, 1],
    ['Cajas exportadas (43 lb)', x => x.k, ent, AZUL, 1], ['Precio promedio por caja', x => x.pb, us2, NAVY, 1], ['Costo total por caja', x => x.cc, us2, AMB, -1], ['Cajas por hectárea', x => x.ch, de2, AZUL, 1],
    ['Costo total · semana', x => x.ct, usd, AMB, -1], ['Costos fijos', x => x.cf, usd, AZUL, -1], ['Costos variables', x => x.cv, usd, AMB, -1], ['MO campo vs. presupuesto', x => x.ej, pct, NAVY, -1, 1]]
    .forEach(([t, f, m, c, sb, pp], i) => { const [q, qc] = comp(s, fs, f, sb, pp); kp(24 + 367 * (i % 4), 134 + 142 * Math.floor(i / 4), 351, 132, t, m(f(o)), c, { s: q, sc: qc }); });
  const x = ag(rango(semAc()), fs); acum(556, [['Ingreso neto acumulado', usd(x.ing)], ['Costo total acumulado', usd(x.ct)], ['Utilidad acumulada', usd(x.ut)], ['Margen % acumulado', pct(x.mg)], ['Cajas acumuladas', ent(x.k)], ['Utilidad/caja acumulada', us3(x.uc)]]);
  const luz = (v, g, y) => v == null ? '' : g(v) ? 'g' : y(v) ? 'y' : 'r';
  const fila = (n, a, fx, tot) => {
    const cc4 = prom(s, fx, q => q.cc), vc = a.cc != null && cc4 ? (a.cc - cc4) / Math.abs(cc4) : null, t = [];
    if (a.mg != null && a.mg < 0) t.push('Pérdida en la semana');
    if (a.uc != null && a.uc < u.uc - Math.abs(u.uc) * .1) t.push('Utilidad/caja bajo la unidad');
    if (vc > .05) t.push(`Costo/caja sube ${N0.format(vc * 100)}% vs. 4 sem.`);
    if (a.ej > 1.05) t.push(`MO campo ${N0.format((a.ej - 1) * 100)}% sobre presupuesto`);
    if (a.ch != null && a.ch < u.ch * .9) t.push('Productividad (cajas/ha) baja');
    const z = (q, c) => [q, tot ? '' : c];
    return { k: tot ? 'tot' : '', o: a.uc ?? 0, c: [esc(n), cero(a.k, ent), z(de2(a.ch), luz(a.ch, v => v >= u.ch, v => v >= u.ch * .9)), us2(a.pb), z(us2(a.cc), luz(a.cc, v => v <= u.cc, v => v <= u.cc * 1.1)),
      z(us2(a.uc), luz(a.uc, v => v >= u.uc, v => v >= u.uc - Math.abs(u.uc) * .1)), z(pct(a.mg), luz(a.mg, v => v >= u.mg - .02, v => v >= u.mg - .08)), usd(a.ut),
      z(psg(vc), luz(vc, v => v <= 0, v => v <= .05)), z(pct(a.ej), luz(a.ej, v => v <= 1, v => v <= 1.05)), [!a.k ? '' : t.length ? '⚠ ' + t.join(' · ') : '✔ En rango', 'tx largo']] };
  };
  const fl = conHas().map(i => [i, ag([s], [i])]).filter(([, a]) => !a.vacio).map(([i, a]) => fila(nomF(i), a, [i])).sort((a, b) => b.o - a.o);
  tit(24, 716, 900, 'Semáforo por finca · semana de análisis');
  caja(24, 750, 1452, 436, '', () => tbl([['Finca', 'Cajas ACT', 'Cajas/ha', 'Precio/caja', 'Costo/caja', 'Utilidad/caja', 'Margen %', 'Utilidad', 'Costo/caja vs. 4 sem.', 'MO campo vs. PPTO', 'Diagnóstico y alerta']], [...fl, fila('Total', o, fs, true)], 1, 'alta'));
  nota(24, 1190, 1452, 36, '<b>Semáforo (comparado con el total de la unidad en la misma semana):</b> verde = igual o mejor que la unidad · ámbar = hasta 10% peor · rojo = más de 10% peor. Costo/caja vs. 4 sem.: verde si baja, ámbar hasta +5%, rojo más de +5%. MO campo vs. PPTO: verde ≤ 100%, ámbar ≤ 105%, rojo &gt; 105%.');
  tit(24, 1228, 900, '¿Qué movió la utilidad? · semana anterior → semana de análisis');
  const a = ag([s - 1], fs), E = efectos(a, o);
  caja(24, 1260, 714, 380, 'Puente de utilidad (USD) · la última barra (Total) es la utilidad de la semana', (w, h) => a.k && o.k ? cascada(w, h, [['Utilidad sem. anterior', a.ut], ['Efecto precio', E.p], ['Efecto volumen (cajas)', E.v], ['Costos fijos', E.f], ['Costos variables', E.c]]) : '<p class="vacio">Sin datos de la semana anterior.</p>');
  const t = SEM.map(q => ag([q], fs)), dol = q => (q < 0 ? '-$' : '$') + N0.format(Math.abs(q));
  caja(754, 1260, 722, 380, 'Precio neto vs. costo por caja · todas las semanas (USD/caja)', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', fy: dol, ft: us2, l: [{ n: 'Ingreso neto/caja', c: AZUL, v: t.map(q => q.pn) }, { n: 'Costo total/caja', c: AMA, v: t.map(q => q.cc) }, { n: 'Utilidad/caja', c: VERDE, v: t.map(q => q.uc) }] }));
  tit(24, 1660, 900, 'Costos por rubro · semana vs. promedio de las 4 semanas previas');
  const rb = (n, f, k, g = '', gf) => { const v = f(o), p = prom(s, fs, f), vp = p ? (v - p) / Math.abs(p) : null, m = menos(v, p); return { k, c: [[g, 'neg'], n, usd(v), usd(p), m == null ? '' : (Math.round(m) > 0 ? '+' : '') + usd(m), psg(vp), us2(div(v, o.k)), us2(prom(s, fs, q => div(f(q), q.k)))], q: [n, div(v, o.k), prom(s, fs, q => div(f(q), q.k))] }; };
  const F = RUB.filter(q => q[2] === 'f').map(([n, c], i) => rb(n, q => q[c], '', i ? '' : 'Costos fijos')), V = RUB.filter(q => q[2] === 'v').map(([n, c], i) => rb(n, q => q[c], '', i ? '' : 'Costos variables'));
  caja(24, 1698, 980, 400, '', () => tbl([['Tipo de costo', 'Rubro', 'USD semana', 'USD prom. 4 sem.', 'Var. USD', 'Var. %', 'USD/caja semana', 'USD/caja prom. 4 sem.']], [...F, rb('Total', q => q.cf, 'neg'), ...V, rb('Total', q => q.cv, 'neg'), (r => (r.c[0] = 'Total', r.c[1] = '', r))(rb('', q => q.ct, 'tot'))], 2));
  const R = [...F, ...V].map(q => q.q).sort((p, q) => (q[1] || 0) - (p[1] || 0));
  caja(1020, 1698, 456, 400, 'USD por caja por rubro · semana vs. prom. 4 sem.', (w, h) => barH(w, h, { noms: R.map(q => q[0]), ft: us2, s: [{ n: 'Semana', c: NAVY, v: R.map(q => q[1]) }, { n: 'Prom. 4 sem.', c: CLARO, v: R.map(q => q[2]) }] }));
  nota(24, 2110, 1452, 40, 'Si no se elige semana, el tablero muestra la última semana completa (con producción, materiales/servicios y jornales). Todos los valores en USD. La cascada descompone el cambio de utilidad: efecto precio = (precio neto actual − anterior) × cajas actuales; efecto volumen = (cajas actuales − anteriores) × contribución marginal anterior por caja; costos variables = cambio del costo variable por caja × cajas actuales.');
  return lienzo(2166);
}
const efectos = (a, b) => ({ v: (b.k - a.k) * (a.pn - a.vc), p: (b.pn - a.pn) * b.k, c: -(b.vc - a.vc) * b.k, f: -(b.cf - a.cf) });

/* ---------- 2. Precio histórico y ventas ---------- */
function hPrecio() {
  const T0 = D.det.ph.filter(r => r[2] != null), med = (l, i) => { const v = l.map(r => r[i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const an = [...new Set(T0.map(r => r[0]))].sort(), res = l => ({ n: l.length, of: med(l, 4), sp: med(l, 2), co: med(l, 3), mx: Math.max(...l.map(r => r[2])), mn: Math.min(...l.map(r => r[2])), e: l.filter(r => r[2] > r[4]).length, d: l.filter(r => r[2] < r[4]).length });
  const act = an[an.length - 1], R = an.map(a => res(T0.filter(r => r[0] === a))), h = R[R.length - 1], u = T0[T0.length - 1];
  banda('PRECIO HISTÓRICO Y VENTAS POR HACIENDA', 'Precio spot vs. contrato y precio oficial por semana &nbsp;|&nbsp; Más abajo: ingresos y cajas por finca del año 2026', bIni);
  [['Precio oficial · año actual', us2(Math.max(...D.det.ph.filter(r => r[0] === act).map(r => r[4]))), NAVY], ['Spot promedio · año actual', us2(h.sp), AMA], ['Contrato promedio · año actual', us2(h.co), AZUL], ['Último precio spot', us2(u[2]), NAVY], ['Semanas spot vs. oficial · año actual', `${h.e} encima · ${h.d} debajo`, NAVY, { f: 20 }]].forEach(([t, v, c, o], i) => kp(24 + 293 * i, 96, 280, 100, t, v, c, o));
  caja(24, 219, 1452, 460, 'Precio histórico por semana (USD/caja)', (w, a) => graf(w, a - 12, { xs: T0.map(r => r[1]), rot: 90, ancho: T0.length * 20 + 60, fy: x => N0.format(x), ft: us2, ll: x => N1.format(x), fl: 9.5, l: [{ n: 'Precio contrato', c: AZUL, w: 2, r: 2.2, v: T0.map(r => r[3]) }, { n: 'Precio spot', c: AMA, w: 2, r: 2.2, v: T0.map(r => r[2]) }, { n: 'Precio oficial', c: VERDE, w: 2, r: 2, dash: 1, v: T0.map(r => r[4]) }] }), 'fin');
  caja(24, 696, 640, 400, 'Semanas con precio spot por encima / por debajo del precio oficial', (w, a) => graf(w, a, { xs: an, fy: ent, ft: ent, lb: ent, fl: 10.7, b: [{ n: 'Por encima del oficial', c: VERDE, v: R.map(r => r.e) }, { n: 'Por debajo del oficial', c: '#B42318', v: R.map(r => r.d) }] }));
  const fl = (n, r, k) => ({ k, c: [n, k ? '' : r.n, de2(r.of), de2(r.sp), de2(r.co), de2(r.mx), de2(r.mn), r.e, r.d, pc0(div(r.e, r.n))] });
  caja(678, 696, 798, 400, 'Resumen por año · precio spot vs. precio oficial', () => tbl([['Año', 'Número<br>semanas', 'Precio<br>oficial', 'Spot<br>promedio', 'Contrato<br>promedio', 'Spot máx.', 'Spot mín.', 'Sem. encima', 'Sem. debajo', '% encima']], [...an.map((a, i) => fl(a, R[i])), fl('Total', res(T0), 'tot')]));
  nota(24, 1106, 1452, 30, 'Fuente: hoja Precio histórico del Consolidado semanal. Precio oficial por caja: 2023 $6,50 · 2024 $6,85 · 2025 $7,25 · 2026 $7,50. El conteo solo incluye semanas con precio spot registrado.');
  banda('VENTAS POR HACIENDA · 2026', `Ingresos y cajas 43 lbs por finca · ${est.s === 'A' ? 'año 2026' : 'semana ' + est.s}`, fSem(), 1150, 'chica');
  const x = ag(rango(semAc()), null); acum(1240, [['Ingresos acumulados', usd(x.ing)], ['Cajas 43 lbs acumuladas', ent(x.k)], ['Precio promedio/caja acumulado', us2(x.pn)]]);
  const c = visibles().map(i => [nomF(i), ag(semsSel(), [i])]), b = (px, t, n, f, ft, col, eje) => { const l = c.map(([m, o]) => [m, f(o)]).sort((p, q) => q[1] - p[1]); caja(px, 1400, 718, 520, t, (w, a) => barH(w, a, { noms: l.map(q => q[0]), s: [{ n, c: col, v: l.map(q => q[1]) }], ft, eje, sinLey: 1, fl: 12, alto: 60 })); };
  b(24, 'INGRESOS POR HACIENDA · 2026 (USD)', 'Ingresos', o => o.ing, usd, AZUL, mill); b(758, 'CAJAS 43 LBS POR HACIENDA · 2026', 'Cajas', o => o.k, ent, AMA, mil);
  nota(24, 1930, 1452, 30, 'Fuente: tabla Producción del Consolidado semanal (ingreso neto = ingreso − descuentos; cajas convertidas a 43 lbs). Usa el filtro Semana para ver una semana.');
  return lienzo(1980);
}

/* ---------- 3. Rentabilidad por finca ---------- */
function hRenta() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), vis = visibles(), cj = c => x => div(c(x), x.k);
  banda('RENTABILIDAD · CONSOLIDADA Y POR FINCA', UB() + 'Ingreso por cajas (precio de la hoja Producción) menos costos fijos y variables consolidados', bIni + fSem() + fHac());
  fila6(92, [['Ingreso neto', usd(o.ing), NAVY], ['Costo total', usd(o.ct), AMB], ['Utilidad', usd(o.ut), VERDE], ['Margen sobre ingreso', pct(o.mg), VERDE], ['Precio promedio por caja', us2(o.pb), NAVY], ['Utilidad por caja', us2(o.uc), VERDE]]);
  fila6(197, [['Cajas exportadas (43 lb)', ent(o.k), AZUL], ['Costos fijos', usd(o.cf), AZUL], ['Costos variables', usd(o.cv), AMB], ['Costo total por caja', us2(o.cc), AMB], ['Transporte de fruta por caja', us2(div(o.tra, o.k)), GRIS], ['Utilidad por hectárea', us2(div(o.ut, o.ha)), VERDE]]);
  const x = ag(rango(semAc()), fs); acum(294, [['Ingreso neto acumulado', usd(x.ing)], ['Costo total acumulado', usd(x.ct)], ['Utilidad acumulada', usd(x.ut)], ['Margen % acumulado', pct(x.mg)], ['Precio/caja acumulado', us3(x.pb)], ['Costo total/caja acumulado', us3(x.cc)]]);
  const tt = ag(ss, vis), col = vis.map(i => ag(ss, [i])), todo = [...col, tt];
  pon(24, 448, 900, 48, `<h2>Resultados por finca – ${est.s === 'A' ? `Semanas 1 a ${ULT}` : 'Semana ' + est.s}</h2>`, 'cinta');
  fila6(500, [['Utilidad bruta USD', usd(tt.ut), VERDE], ['Margen bruto', pc0(tt.mg), VERDE], ['Utilidad por caja', us2(tt.uc), VERDE]], 24, 476, 488);
  const er = [['Cajas 43 lb - Real', q => q.k, ent, 1], ['Precio USD (neto)', q => q.pn, us2, 1], ['Costo variable', q => q.vc, us2, 1], ['Cosecha', cj(q => q.cos), us2, 0, 1], ['Empaque', cj(q => q.emp), us2, 0, 1], ['Transporte', cj(q => q.tra), us2, 0, 1],
    ['Contribución marginal', q => menos(q.pn, q.vc), us2, 1], ['% Contribución', q => div(menos(q.pn, q.vc), q.pn), pc0, 0, 0, 'ge'], ['Costos fijos', q => q.fc, us2, 1], ['Atención a la plantación', cj(q => q.mo + q.mat + q.ser + q.otr), us2, 0, 1], ['Mano de obra', cj(q => q.mo), us2, 0, 2, 'ge'], ['Materiales y servicios', cj(q => q.mat + q.ser + q.otr), us2, 0, 2, 'ge'], ['Administración hacienda', cj(q => q.adm), us2, 0, 1],
    ['Costo fruta', q => q.cc, us2, 1], ['Utilidad bruta por caja', q => q.uc, us2, 1, 0, 've'], ['Utilidad bruta USD', q => q.ut, usd, 1, 0, 've'], ['Margen bruto', q => q.mg, pc0, 0, 0, 'ge']].map(([n, f, m, r, nv, k]) => ({ c: [[n, nv ? 'n' + nv : ''], ...todo.map((q, i) => { const v = f(q); return [m(v), (r ? 'az ' : '') + (v < 0 ? 'ro' : k || '') + (i === vis.length ? ' neg' : '')]; })] }));
  caja(24, 608, 1452, 612, 'Estado de resultados por finca · USD por caja salvo cajas, USD y % &nbsp;(Total = total negocio)', () => tbl([['Concepto', ...vis.map(i => esc(nomF(i))), 'Total']], er, 1, 'baja'));
  const o1 = vis.map((i, j) => [nomF(i), col[j]]).filter(q => q[1].k), u1 = [...o1].sort((p, q) => q[1].uc - p[1].uc), u2 = [...o1].sort((p, q) => q[1].pn - p[1].pn);
  caja(24, 1236, 520, 360, 'Utilidad por caja · por finca (USD)', (w, h) => barH(w, h, { noms: u1.map(q => q[0]), s: [{ n: 'Utilidad por caja', c: VERDE, v: u1.map(q => q[1].uc) }], ft: us2, sinLey: 1, tx: 'Utilidad por caja' }));
  caja(556, 1236, 920, 360, 'Ingreso vs. costo por caja · por finca (USD)', (w, h) => barH(w, h, { noms: u2.map(q => q[0]), s: [{ n: 'Ingreso neto/caja', c: AZUL, v: u2.map(q => q[1].pn) }, { n: 'Costo total/caja', c: AMA, v: u2.map(q => q[1].cc) }], ft: us2, tx: 'Ingreso neto/caja y Costo total/caja' }));
  tit(24, 1612, 900, 'Análisis costo, volumen y utilidad · semana anterior vs. semana de análisis');
  const s = semA(), b = ag([s], fs), a = ag([s - 1], fs), hay = a.k && b.k, E = efectos(a, b), pe = par(ent), p2 = par(de2), ro = (v, f) => [v ? f(v) : '-', ''];
  pon(24, 1644, 900, 46, `<h2>Semana ${s - 1} vs. semana ${s} · expresado en dólares completos</h2>`, 'cinta');
  const G = [q => q.k, q => q.pn, q => q.vc, q => q.pn - q.vc, q => q.cf, q => q.ut, q => q.cc], M = [pe, p2, p2, p2, pe, pe, par(us2)];
  caja(24, 1690, 1452, 200, 'Volumen, precio, costos y utilidad · Var. USD = efecto sobre la utilidad', () => !hay ? '<p class="vacio">Sin datos de la semana anterior.</p>' : tbl([['Concepto', 'Volumen (cajas)', 'PV (USD/caja)', 'C. variable (USD/caja)', 'Contr. marginal (USD/caja)', 'Costos fijos (USD)', 'Utilidad bruta (USD)', 'Costo fruta (USD/caja)']], [
    { c: ['Semana anterior', ...G.map((f, i) => M[i](f(a)))] }, { c: ['Semana actual', ...G.map((f, i) => M[i](f(b)))] }, { c: ['Var. unitaria', ...G.map((f, i) => M[i](f(b) - f(a)))] }, { c: ['Var. USD', pe(E.v), pe(E.p), pe(E.c), pe(E.p + E.c), pe(E.f), pe(b.ut - a.ut), ''] }]));
  const rv = [['Por volumen', E.v], ['Por precio', E.p], ['Por costo fijo', E.f], ['Por costo variable', E.c]], sm = f => rv.reduce((t, q) => t + f(q[1]), 0), ln = (n, p, q, z, k) => ({ k, c: [n, [p ? ent(p) : '-', p ? 've' : ''], [q ? ent(q) : '-', q ? 'ro' : ''], pe(z)] });
  caja(24, 1902, 720, 230, 'Resumen de la variación de la utilidad (USD)', () => !hay ? '' : tbl([['Variación', 'Var. favorable', 'Var. desfavorable', 'Neto']], [...rv.map(([n, v]) => ln(n, Math.max(v, 0), Math.max(-v, 0), v)), ln('Total', sm(v => Math.max(v, 0)), sm(v => Math.max(-v, 0)), sm(v => v), 'tot')]));
  nota(772, 1910, 704, 90, 'Efecto volumen = Δ cajas × contribución marginal anterior · Efecto precio = Δ precio × cajas actuales · Efecto costo variable = − Δ costo variable/caja × cajas actuales · Efecto costo fijo = − Δ costos fijos. La suma de los efectos es la variación de la utilidad bruta.', 13.3);
  tit(24, 2150, 900, 'Resultados semanales · costo por caja por categoría (USD/caja) y cajas');
  const t = SEM.map(q => ag([q], fs)), Q = mat(SEM, fs, 'T', q => [q[0] + '|' + D.det.ml[q[2]]]), lm = n => SEM.map(q => (Q.get(q + '|' + n) || { u: 0 }).u), sg = lm('CONTROL SIGATOKA'), fe = lm('FERTILIZACION'), ne = lm('CONTROL DE PLAGAS'), pc = f => t.map((q, i) => div(f(q, i), q.k));
  caja(24, 2188, 1452, 440, 'Costo por caja (columnas apiladas, eje izquierdo) y cajas exportadas (línea, eje derecho)', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', ap: 1, izq: 1, der: 1, fy: q => '$' + N0.format(q), fd: mil, ft: us2, lt: us2, b: [['Costo variable', '#1F2A44', q => q.cv], ['Costo fijo (Sigatoka)', '#3E7CB1', (q, i) => sg[i]], ['Costo fijo (Fertilizantes)', '#9DB4D3', (q, i) => fe[i]], ['Costo nematicidas', '#E0A93B', (q, i) => ne[i]], ['Otros costos fijos', '#A3A3A3', (q, i) => q.cf - sg[i] - fe[i] - ne[i]]].map(([n, c, f]) => ({ n, c, v: pc(f) })), l: [{ n: 'Cajas', c: ROJO, w: 1.8, f: ent, v: t.map(q => q.k) }] }));
  nota(24, 2632, 1452, 34, 'Sigatoka = labor CONTROL SIGATOKA · Fertilizantes = FERTILIZACION · Nematicidas = CONTROL DE PLAGAS (Jaspe, Rugby, Mocap…) · Otros = resto de costos fijos (mano de obra de campo, demás materiales y servicios, administración). Materiales y servicios disponibles desde la semana 15.');
  tit(24, 2676, 900, 'Evolución semanal · todas las semanas');
  caja(24, 2714, 1452, 380, 'Ingreso neto vs. costo total por semana (USD) y margen %', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', der: 1, fy: mill, fd: pc0, ft: usd, b: [{ n: 'Ingreso neto', c: AZUL, v: t.map(q => q.ing) }, { n: 'Costo total', c: AMA, v: t.map(q => q.ct) }], l: [{ n: 'Margen %', c: VERDE, f: pct, v: t.map(q => q.mg) }] }));
  const fw = (n, q, k) => ({ k, c: [n, ent(q.k), us2(q.pb), usd(q.ing), usd(q.cf), usd(q.cv), usd(q.tra), usd(q.ct), [usd(q.ut), k ? '' : q.ut < 0 ? 'ro' : ''], pct(q.mg), us2(q.cc), us2(q.uc)] });
  caja(24, 3114, 1452, 560, 'Estado de resultados por semana', () => tbl([['Semana', 'Cajas', 'Precio/caja', 'Ingreso neto', 'Costos fijos', 'Costos variables', 'Transporte', 'Costo total', 'Utilidad', 'Margen %', 'Costo/caja', 'Utilidad/caja']], [...SEM.map((q, i) => fw(q, t[i])).reverse(), fw('Total', ag(SEM, fs), 'tot')]));
  nota(24, 3688, 1452, 40, 'Nota: el costo de materiales y servicios (BASE_COST) existe desde la semana 15; en semanas anteriores la utilidad no descuenta esos costos. El transporte de fruta sale de la columna COSTO DE TRANSPORTE de la hoja Producción; el ingreso neto es INGRESO menos DESCUENTO TOTA.');
  return lienzo(3750);
}

/* ---------- 4. Costos consolidados ---------- */
function hCostos() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), x = ag(rango(semAc()), fs), ch = q => div(q.ct, q.ha);
  banda('COSTOS CONSOLIDADOS · FIJOS Y VARIABLES', UB() + 'Mano de obra, materiales, servicios y transporte por semana y hacienda', bIni + fSem() + fHac());
  fila6(92, [['Costo total', usd(o.ct), NAVY], ['Costos fijos', usd(o.cf), AZUL], ['Costos variables', usd(o.cv), AMB], ['% costos fijos', pct(div(o.cf, o.ct)), NAVY], ['Costo total por caja 43 lb', us2(o.cc), VERDE]], 24, 281, 292.8);
  acum(196, [['Costo total acumulado', usd(x.ct)], ['Costos fijos acumulados', usd(x.cf)], ['Costos variables acumulados', usd(x.cv)], ['% costos fijos acumulado', pct(div(x.cf, x.ct))], ['Costo total/caja acumulado', us3(x.cc)], ['Costo total/ha acumulado', us2(ch(x))]]);
  tit(24, 358, 900, 'Consolidado por clasificación · fijos vs. variables');
  const r = (n, v, k, nv) => ({ k, c: [[n, nv ? 'n1' : ''], usd(v), pct(div(v, o.ct)), [us2(div(v, o.k)), 've'], us2(div(v, o.ha))] });
  caja(24, 396, 840, 356, 'Costo por rubro · período y haciendas seleccionados', () => tbl([['Tipo de costo', 'USD', '% del total', 'USD/caja', 'USD/ha']], [r('Costos fijos', o.cf, 'neg'), ...RUB.filter(q => q[2] === 'f').map(q => r(q[0], o[q[1]], '', 1)), r('Costos variables', o.cv, 'neg'), ...RUB.filter(q => q[2] === 'v').map(q => r(q[0], o[q[1]], '', 1)), r('Total', o.ct, 'neg')], 1, 'baja'));
  const col = conHas().map(i => [nomF(i), ag(ss, [i])]).filter(q => q[1].ct).sort((p, q) => ch(q[1]) - ch(p[1])), cs = [['Costos fijos', q => q.cf], ['Costos variables', q => q.cv]];
  caja(876, 396, 600, 340, 'Costo por hectárea · fijos y variables por hacienda', (w, h) => barH(w, h, { noms: col.map(q => q[0]), ap: 1, ft: us2, fi: usd, tx: 'USD/ha', s: cs.map(([n, f], i) => ({ n, c: TEMA[i], v: col.map(q => div(f(q[1]), q[1].ha)) })) }));
  tit(24, 758, 900, 'Evolución semanal del costo'); const t = SEM.map(q => ag([q], fs));
  caja(24, 794, 1452, 360, 'Costo consolidado por semana · fijos vs. variables (USD)', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', ap: 1, fy: mill, ft: usd, b: cs.map(([n, f], i) => ({ n, c: TEMA[i], v: t.map(f) })) }));
  const f3 = q => [usd(q.cf), us2(q.fc), pct(div(q.cf, q.ct)), usd(q.cv), us2(q.vc), pct(div(q.cv, q.ct)), [usd(q.ct), 'am'], [us2(q.cc), 'am'], [pct(q.ct ? 1 : null), 'am']], s3 = ['USD', 'USD/caja', '% del total'];
  caja(24, 1166, 1452, 460, 'Detalle semanal · costos fijos, variables y total', () => tbl([[['Semana', 1, 2], ['Costos fijos', 3], ['Costos variables', 3], ['Total', 3]], [...s3, ...s3, ...s3]], [...SEM.map((q, i) => ({ c: [q, ...f3(t[i])] })).reverse(), { k: 'tot', c: ['Total', ...f3(ag(SEM, fs))] }]));
  return lienzo(1650);
}

/* ---------- 5. Productividad y eficiencia ---------- */
const lFincas = (xs, f) => conHas().filter(i => !D.fincas[i].oculta).map((i, j) => ({ n: nomF(i), i, v: xs.map(s => f(s, i)) })).map(s => ({ ...s, c: TEMA[s.i % 8] }));
function hProd() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), x = ag(rango(semAc()), fs), an = q => q.ch == null ? null : q.ch * 52;
  banda('PRODUCTIVIDAD Y EFICIENCIA', UB() + 'Cajas por hectárea, mano de obra por caja y cumplimiento del presupuesto de labores de campo', bIni + fSem() + fHac());
  fila6(92, [['Cajas/ha por semana', de2(o.ch), AZUL], ['Cajas/ha proyectadas al año', ent(an(o)), AZUL], ['MO cosecha + empaque por caja', us3(o.mce), AMB], ['MO campo USD/ha (real)', us2(o.mha), NAVY], ['MO campo vs. presupuesto', pct(o.ej), NAVY], ['Personas por hectárea', de2(o.peh), GRIS]]);
  acum(196, [['Cajas acumuladas', ent(x.k)], ['Cajas/ha/semana (prom. acumulado)', de2(x.ch)], ['MO cosecha y empaque/caja acum.', us3(x.mce)], ['Costo/ha labores acumulado', us2(x.mha)], ['Ejecución PPTO MO campo acum.', pct(x.ej)], ['Costo caja cosecha acumulado', us2(div(x.cos, x.k))]]);
  tit(24, 356, 900, 'Productividad y eficiencia por finca · período seleccionado');
  const f = (n, q, k) => ({ k, o: q.ch || 0, c: [esc(n), de2(q.ha), cero(q.k, ent), de2(q.ch), ent(an(q)), us2(div(q.cos, q.k)), us2(div(q.emp, q.k)), us3(q.mce), us2(q.mha), us2(q.pha), pct(q.ej), de2(q.peh)] });
  caja(24, 394, 1452, 330, '', () => tbl([['Finca', 'Hectáreas', 'Cajas', 'Cajas/ha/sem.', 'Cajas/ha/año', 'Cosecha/caja', 'Empaque/caja', 'MO cos.+emp./caja', 'MO campo USD/ha', 'PPTO USD/ha', 'Ejecución PPTO', 'Personas/ha']], [...conHas().map(i => f(nomF(i), ag(ss, [i]))).sort((p, q) => q.o - p.o), f('Total', o, 'tot')]));
  tit(24, 744, 900, 'Tendencia semanal · todas las semanas'); const t = SEM.map(q => ag([q], fs));
  caja(24, 782, 1452, 380, 'Cajas por hectárea por finca y semana', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', fy: ent, ft: de2, l: lFincas(SEM, (s, i) => ag([s], [i]).ch).map(s => ({ ...s, w: 1.8, r: 3 })) }));
  caja(24, 1182, 1452, 380, 'Cajas/ha (barras) vs. mano de obra de cosecha y empaque por caja (línea)', (w, h) => graf(w, h, { xs: SEM, num: 1, pre: 'Semana ', der: 1, fy: ent, fd: us2, ft: de2, b: [{ n: 'Cajas/ha', c: AZUL, v: t.map(q => q.ch) }], l: [{ n: 'MO cosecha + empaque/caja', c: AMA, f: us3, v: t.map(q => q.mce) }] }));
  return lienzo(1590);
}

/* ---------- 6. Detalle · Labores de campo ---------- */
function hLabores() {
  const fs = sel(), mx = PMAX[6], un = est.s !== 'A', ss = un ? [+est.s] : rango(mx), w = un ? +est.s : mx, o = campo(ss, fs), a = campo([w - 1], fs), ac = campo(rango(semAc()), fs), NAR = '#B45309', L = D.det.labs, k = { k: 'jt' };
  banda('REPORTE DE NÓMINA · LABORES DE CAMPO', UB() + 'Presupuesto vs. real de mano de obra de campo por labor', bIni + fSem() + fHac());
  fila6(92, [['USD presupuesto', ent(o.p), NAVY, k], ['USD real', ent(o.u), NAVY, k], ['Variación USD', ent(o.u - o.p), MOS, k], ['Costo/ha presupuesto', us2(o.ph), VERDE, k], ['Costo/ha real', us2(o.rh), VERDE, k]], 24, 281, 292.8);
  fila6(197, [['USD real · sem. anterior', usd(a.u), VERDE, k], ['Var. USD vs. sem. anterior', un ? par(usd)(o.u - a.u) : '', NAR, k], ['Var. % vs. sem. anterior', un ? pce(varc(o.u, a.u)) : '', NAR, k], ['Costo/ha real · sem. anterior', us2(a.rh), VERDE, k], ['Var. costo/ha vs. sem. anterior', un ? par(us2)(menos(o.rh, a.rh)) : '', NAR, k]], 24, 281, 292.8);
  acum(293, [['Costo real acumulado', usd(ac.u)], ['Presupuesto acumulado', usd(ac.p)], ['Variación USD acumulada', usd(ac.u - ac.p)], ['Variación % acumulada', pce(varc(ac.u, ac.p))], ['Costo/ha real acumulado', us2(ac.rh)], ['Costo/ha PPTO acumulado', us2(ac.ph)]]);
  const G = new Map(), gr = (m, q) => m.forEach((v, l) => { const n = L[l][0] || 'Sin clasificar', z = G.get(n) || { n, u: 0, p: 0, a: 0, l: new Set() }; z[q] += v[1]; if (q !== 'a') z.l.add(l); G.set(n, z); }); gr(o.r, 'u'); gr(o.m, 'p'); if (un) gr(a.r, 'a');
  const gs = [...G.values()].sort((p, q) => q.u - p.u), g1 = gs.filter(q => q.u || q.a);
  caja(24, 457, 1452, 340, 'Costo/ha real por sub-grupo · semana seleccionada vs. semana anterior', (W, h) => graf(W, h, { xs: g1.map(q => q.n), rej: false, ancho: MOV ? 760 : 0, fy: q => '$' + N0.format(q), ft: us2, lb: us2, fl: 10.7, b: [{ n: 'Costo/ha real · sem. actual', c: AZUL, v: g1.map(q => div(q.u, o.hr)) }, ...(un ? [{ n: 'Costo/ha real · sem. anterior', c: CLARO, v: g1.map(q => div(q.a, a.hr)) }] : [])] }));
  const SJ = rango(mx), t = SJ.map(s => campo([s], fs));
  caja(24, 804, 1452, 372, 'Costo/ha real vs. presupuesto por semana (USD/ha)', (W, h) => graf(W, h, { xs: SJ, num: 1, pre: 'Semana ', tx: 'Semana', ty: 'USD / ha', fy: q => '$' + N0.format(q), ft: us2, ll: MOV ? null : us2, fl: 10.7, l: [{ n: 'Costo/ha real', c: VERDE, v: t.map(q => q.rh) }, { n: 'Costo/ha presupuesto', c: MOS, dash: 1, v: t.map(q => q.ph) }] }));
  const fl = (g, n, u, p, r, kk) => ({ k: kk, c: [[g, 'he'], [n, 'he'], [u, 'tx'], cero(p[0], de2), p[1] || r[1] ? de2(p[1]) : '', p[1] || r[1] ? us2(div(p[1], o.hp)) : '', cero(r[0], de2), cero(r[1], de2), cero(div(r[1], o.hr), us2), de2(r[1] - p[1]), p[1] ? pce(varc(r[1], p[1])) : '0,0 %'] });
  const filas = gs.flatMap(q => [...q.l].filter(l => (o.r.get(l) || [0, 0]).some(v => v) || (o.m.get(l) || [0, 0]).some(v => v)).sort((x, y) => (o.r.get(y)?.[1] || 0) - (o.r.get(x)?.[1] || 0)).map((l, i) => fl(i ? '' : esc(q.n), esc(L[l][1]), esc(L[l][2]), o.m.get(l) || [0, 0], o.r.get(l) || [0, 0])));
  caja(24, 1185, 1452, 1362, '', () => tbl([['SUB-GRUPO', 'Nombre Labor', 'UNID', 'AVANCE<br>PPTO', 'USD PPTO', 'COSTO/HA<br>PPTO', 'AVANCE<br>REAL', 'USD REAL', 'COSTO/HA<br>REAL', 'VARIACIÓN<br>USD', 'VARIACIÓN<br>%']], [...filas, fl('Total', '', '', [0, o.p], [0, o.u], 'tot')], 2, 'l2'));
  // Anexo por día
  const sd = est.s === 'A' ? ULT : +est.s, dd = new Map(), td = Array(9).fill(0), hay = new Set();
  for (const q of D.det.jd) if (q[0] === sd && enF(fs, q[1])) { const m = dd.get(q[2]) || Array.from({ length: 9 }, () => [0, 0]); m[q[3]][0] += q[4]; m[q[3]][1] += q[5]; dd.set(q[2], m); td[q[3]] += q[5]; hay.add(q[3]); }
  const ds = [...hay].sort(), con7 = ds.filter(d => d < 7), nd = ds.map(d => nomDia(sd, d)), av = v => nf(0, { maximumFractionDigits: 1 }).format(v), sum = m => m.reduce((q, z) => [q[0] + z[0], q[1] + z[1]], [0, 0]);
  titAc(2555, `Anexo · Labores por día · semana ${sd}${con7.length ? ` · del ${fechaDia(sd, con7[0]).slice(4)} al ${fechaDia(sd, con7[con7.length - 1]).slice(4)}` : ''}`);
  caja(24, 2606, 1452, 220, 'USD real por día', (W, h) => graf(W, h, { xs: nd, sinLey: 1, ejeNo: 1, rej: false, fy: usd, ft: usd, lb: usd, fl: 12.5, b: [{ n: 'USD real', c: AZUL, cs: ds.map(d => d > 6 ? '#A9B2C3' : AZUL), v: ds.map(d => td[d]) }] }));
  const junt = l => Array.from({ length: 9 }, (_, d) => l.reduce((q, z) => [q[0] + dd.get(z)[d][0], q[1] + dd.get(z)[d][1]], [0, 0]));
  const fd = (g, n, u, m, kk, cn) => { const z = sum(m); return { k: kk, c: [[g, 'he'], [n, 'he'], [u, 'tx'], ...ds.flatMap(d => [cn ? cero(m[d][0], av) : '', cero(m[d][1], usd)]), [cn ? cero(z[0], av) : '', 'am'], [usd(z[1]), 'am']] }; };
  const gd = new Map(); for (const l of dd.keys()) { const n = L[l][0] || 'Sin clasificar'; gd.has(n) ? gd.get(n).push(l) : gd.set(n, [l]); }
  const tu = l => sum(dd.get(l))[1], ord = [...gd].map(([n, l]) => [n, l.sort((x, y) => tu(y) - tu(x)), l.reduce((q, z) => q + tu(z), 0)]).sort((x, y) => y[2] - x[2]);
  const df = ord.flatMap(([n, l]) => [...l.map((q, i) => fd(i ? '' : esc(n), esc(L[q][1]), esc(L[q][2]), dd.get(q), '', 1)), fd('', 'Total', '', junt(l), 'sub')]); if (dd.size) df.push(fd('Total', '', '', junt([...dd.keys()]), 'tot'));
  caja(24, 2836, 1452, 1560, '', () => tbl([[['SUB-GRUPO', 1, 2], ['Nombre Labor', 1, 2], ['UNID', 1, 2], ...nd.map(q => [q, 2]), ['Total', 2]], [...nd, ''].flatMap(() => ['Avance', 'USD'])], df, 2, 'l2 dia'));
  // Personas por hectárea
  tit(24, 4430, 1452, 'Personas por hectárea · distribución por días trabajados · labores pagadas de campo fijo y variable');
  const p = campo([sd], fs), vis = visibles(), tc = q => q.pf + q.pv, dos = (x0, t0, v, n, c) => pon(x0, 4468, 474, 96, `<div><span>${t0}</span><b style="color:${c}">${de2(div(v, p.hr)) || '--'}</b></div><div><span>Personas</span><b style="color:${c}">${de1(n)}</b></div>`, 'kp doble');
  dos(24, 'Campo fijo · personas/ha', p.pf, p.pf, '#257DE0'); dos(513, 'Campo variable · personas/ha', p.pv, p.pv, '#C2541B'); dos(1002, 'Total campo · personas/ha', tc(p), tc(p), NAVY);
  const od = vis.map(i => [nomF(i), campo([sd], [i])]).filter(q => tc(q[1])).sort((x, y) => div(tc(y[1]), y[1].hr) - div(tc(x[1]), x[1].hr)), fp = (n, x, kk) => ({ k: kk, c: [esc(n), de2(x.hr), de1(x.pf), de1(x.pv), de1(tc(x)), de2(div(x.pf, x.hr)), de2(div(x.pv, x.hr)), [de2(div(tc(x), x.hr)), kk ? '' : 've']] });
  caja(24, 4576, 850, 380, '', () => tbl([['Haciendas', 'Hectáreas', 'Personas<br>fijo', 'Personas<br>variable', 'Personas<br>total', 'Fijo / ha', 'Variable / ha', 'Total / ha']], [...od.map(q => fp(...q)), fp('Total', p, 'tot')]));
  caja(886, 4576, 590, 380, 'Personas/ha por hacienda · campo fijo y variable', (W, h) => barH(W, h, { noms: od.map(q => q[0]), ap: 1, tot: 1, ft: de3, s: [{ n: 'Campo fijo', c: '#257DE0', v: od.map(q => div(q[1].pf, q[1].hr)) }, { n: 'Campo variable', c: '#F47230', v: od.map(q => div(q[1].pv, q[1].hr)) }] }));
  const sj = { xs: SJ, num: 1, pre: 'Semana ', tx: 'Semana' }, mm = {}, cf = (s, i) => mm[s + '|' + i] ||= campo([s], [i]), lf = f => lFincas(SJ, f).map(s => ({ ...s, c: FCOL[s.i] || s.c, w: 2.2 }));
  caja(24, 4968, 1452, 340, 'Personas/ha por semana · campo fijo y variable', (W, h) => graf(W, h, { ...sj, ty: 'Personas / ha', fy: de2, ft: de3, l: [{ n: 'Campo fijo', c: '#257DE0', v: t.map(q => div(q.pf, q.hr)) }, { n: 'Campo variable', c: '#F47230', v: t.map(q => div(q.pv, q.hr)) }] }));
  caja(24, 5320, 1452, 420, 'Costo/ha real por finca y semana (USD/ha)', (W, h) => graf(W, h, { ...sj, ty: 'USD / ha', fy: q => '$' + N0.format(q), ft: us2, l: lf((s, i) => cf(s, i).rh) }));
  caja(24, 5752, 1452, 420, 'Personas/ha por finca y semana · total campo', (W, h) => graf(W, h, { ...sj, ty: 'Personas / ha', fy: de2, ft: de2, l: lf((s, i) => div(tc(cf(s, i)), cf(s, i).hr) || null) }));
  return lienzo(6200);
}

/* ---------- 7. Detalle · Empaque y cosecha ---------- */
function hEmpaque() {
  const fs = sel(), mx = PMAX[7], un = est.s !== 'A', ss = un ? [+est.s] : rango(mx), w = un ? +est.s : mx, o = emp(ss, fs), a = emp([w - 1], fs), ac = emp(rango(semAc()), fs), CU = cuadrillas(), nc = i => 'Cuadrilla ' + (i + 1), L = D.det.labs;
  banda('REPORTE DE NÓMINA · LABORES DE EMPAQUE Y COSECHA', UB() + 'Costo de mano de obra de empaque por labor, hacienda y cuadrilla', bIni + fSem() + filtro('Cuadrilla', 'fCuadrilla', op1('T', 'Todas') + CU.map(q => op1(q[0], nc(q[0]), est.c === String(q[0]))).join('')));
  const k = { k: 'jt an' }; fila6(92, [['Cajas 43 lb', ent(o.c), NAVY, k], ['Labores (USD)', usd(o.e), NAVY, k], ['Integral (USD)', usd(o.i), NAVY, k], ['Total empaque (USD)', usd(o.t), NAVY, k], ['Costo labores / caja', us2(o.ce), VERDE, k], ['Costo integral / caja', us2(o.ci), VERDE, k], ['Costo total / caja', us2(o.ct), VERDE, k], ['Total cosecha (USD)', usd(o.h), VERDE, k], ['Costo cosecha / caja', us2(o.ch), VERDE, k]], 24, 152, 162.5);
  tit(24, 197, 900, 'Comparativo vs. semana anterior'); pon(1026, 191, 450, 38, `<span>${un ? `Semana ${w} vs. semana ${w - 1}` : 'Todas las semanas'}</span>`, 'pequ');
  const cmp = (f, m, sube) => { const x = f(o), y = f(a); if (!un || !x || !y) return ['Sin dato de semana anterior', GRIS]; const d = (x - y) / y; return [`${d >= 0 ? '▲ +' : '▼ '}${N1.format(d * 100)}% vs. S${w - 1}: ${m(y)}`, x === y ? GRIS : (x > y) === sube ? VERDE : '#B42318']; };
  pon(24, 231, 1452, 170, [['PRODUCCIÓN', AZUL, 'Cajas 43 lb', q => q.c, ent, true], ['EMPAQUE', MOS, 'Costo empaque (USD)', q => q.t, usd], ['EMPAQUE', MOS, 'Costo empaque / caja', q => q.ct, us3], ['COSECHA', VERDE, 'Costo cosecha (USD)', q => q.h, usd], ['COSECHA', VERDE, 'Costo cosecha / caja', q => q.ch, us3], ['EMPAQUE + COSECHA', NAVY, 'Costo M.O. total / caja', q => q.mo, us3]].map(([g, c, t, f, m, s]) => { const [q, qc] = cmp(f, m, !!s); return `<div><em style="color:${c}"><i style="background:${c}"></i>${g}</em><span>${t}</span><b>${m(f(o)) || '--'}</b><small style="color:${qc}">${q}</small></div>`; }).join(''), 'seis');
  acum(420, [['Cajas acumuladas', ent(ac.c)], ['Total empaque acumulado', usd(ac.t)], ['Costo empaque/caja acumulado', us2(ac.ct)], ['Total cosecha acumulado', usd(ac.h)], ['Costo cosecha/caja acumulado', us2(ac.ch)], ['Integral/caja acumulado', us3(ac.ci)]]);
  tit(24, 578, 900, 'Costo por labor y hacienda');
  const vis = visibles().filter(i => emp(ss, [i]).c || emp(ss, [i]).e), F = vis.map(i => emp(ss, [i])), S1 = new Set(ss), Z = new Map();
  for (const q of D.det.el) if (S1.has(q[0]) && enF(fs, q[1])) { const m = Z.get(q[2]) || {}; m[q[1]] = (m[q[1]] || 0) + q[3]; m.t = (m.t || 0) + q[3]; Z.set(q[2], m); }
  const c2 = q => ['Total USD', 'Costo/caja'], fe = (n, m, kk) => ({ k: kk, c: [n, ...vis.flatMap((i, j) => [cero(m[i], usd), [cero(div(m[i], F[j].c), us2), 'gc ve']]), [usd(m.t), 'am'], [us2(div(m.t, o.c)), 'am']] }), tm = { t: o.e }; vis.forEach((i, j) => tm[i] = F[j].e);
  caja(24, 612, 1452, 632, '', () => tbl([[['Nombre Labor', 1, 2], ...vis.map(i => [esc(nomF(i)), 2]), ['Total', 2]], [...vis, 0].flatMap(c2)], [...[...Z].sort((x, y) => L[x[0]][1].localeCompare(L[y[0]][1], 'es')).map(([l, m]) => fe(esc(L[l][1]), m)), fe('Total', tm, 'tot')], 1, 'l1'));
  const H = vis.map((i, j) => [nomF(i), F[j]]).filter(q => q[1].c).sort((x, y) => y[1].c - x[1].c), cc = CU.filter(q => est.c === 'T' || q[0] === +est.c).map(q => [nc(q[0]), emp(ss, q[1]), emp([w - 1], q[1])]), Cc = [...cc].sort((x, y) => y[1].c - x[1].c), Cd = [...cc].sort((x, y) => (y[1].ct || 0) - (x[1].ct || 0));
  const cb = (xs, d, dosL) => (W, h) => graf(W, h, { xs, der: 1, ejeNo: 0, rej: false, fy: ent, fd: us2, ft: ent, lb: ent, ll: us2, fl: 12, b: [{ n: 'Cajas 43 lb', c: TEMA[0], v: d.map(q => q.c) }], l: [{ n: dosL ? 'Costo total/caja incl. integral (USD)' : 'Costo/caja (USD)', c: MOS, f: us3, v: d.map(q => q.ct) }, ...(dosL ? [{ n: 'Costo cosecha/caja (USD)', c: VERDE, f: us3, v: d.map(q => q.ch) }] : [])] });
  caja(24, 1266, 720, 310, 'Por hacienda · cajas vs. costo total/caja (integral distribuido por cajas) y costo cosecha/caja', cb(H.map(q => q[0]), H.map(q => q[1]), 1));
  caja(756, 1266, 720, 310, 'Por cuadrilla · cajas vs. costo total/caja', cb(Cc.map(q => q[0]), Cc.map(q => q[1])));
  tit(24, 1596, 900, 'Tendencia semanal del costo total por caja'); const SE = rango(mx), t = SE.map(s => emp([s], fs));
  caja(24, 1634, 1452, 360, 'Tendencia semanal · cajas 43 lb (barras) vs. costo total/caja y costo cosecha/caja (líneas)', (W, h) => graf(W, h, { xs: SE, num: 1, pre: 'Semana ', der: 1, rej: false, ty: 'Cajas 43 lb', td: 'Costo/caja (USD)', fy: ent, fd: q => '$' + N1.format(q), ft: ent, ll: MOV ? null : us2, fl: 10.7, b: [{ n: 'Cajas 43 lb', c: TEMA[0], v: t.map(q => q.c) }], l: [{ n: 'Costo total/caja (USD)', c: MOS, f: us3, v: t.map(q => q.ct) }, { n: 'Costo cosecha/caja (USD)', c: VERDE, f: us3, v: t.map(q => q.ch) }] }));
  caja(24, 2010, 1452, 320, 'Costo total/caja por cuadrilla · semana seleccionada vs. semana anterior', (W, h) => graf(W, h, { xs: Cd.map(q => q[0]), rej: false, fy: q => '$' + N1.format(q), ft: us3, lb: us2, b: [{ n: 'Costo total/caja · sem. actual', c: MOS, v: Cd.map(q => q[1].ct) }, ...(un ? [{ n: 'Costo total/caja · sem. anterior', c: CLARO, v: Cd.map(q => q[2].ct) }] : [])] }));
  // Por día: el integral se reparte según las cajas de cada finca y día
  tit(24, 2350, 900, 'Resultados diarios de empaque · por día y finca');
  const sd = un ? w : ULT, E = D.det.ed.filter(q => q[0] === sd), ds = [...new Set(E.filter(q => enF(fs, q[1]) && q[1] >= 0).map(q => q[2]))].sort(), ig = {}, DL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  D.fincas.forEach((_, i) => { const z = emp([sd], [i]); ig[i] = z.c ? z.i / z.c : 0; });
  const cel = l => { const r = { c: 0, a: 0, b: 0, e: 0, h: 0, i: 0 }; for (const q of l) { r.c += q[3]; r.a += q[4]; r.b += q[5]; r.e += q[6]; r.h += q[7]; r.i += q[3] * ig[q[1]]; } return r; }, TT = { c: 0, a: 0, b: 0, e: 0, h: 0, i: 0 };
  const cols = ds.map(d => { const l = E.filter(q => q[2] === d && q[1] >= 0 && enF(fs, q[1])).sort((x, y) => x[1] - y[1]), r = cel(l); if (!fs) { const u = E.find(q => q[2] === d && q[1] === -1); r.a = u?.[4] || 0; r.b = u?.[5] || 0; } for (const q in TT) TT[q] += r[q]; return { d, l, r }; });
  const med = [['Cajas producidas (43 lb)', r => cero(r.c, ent)], ['Personal de proceso', r => cero(r.a, ent)], ['Personal de patio', r => cero(r.b, ent)], ['Total personal', r => cero(r.a + r.b, ent)], ['Rendimiento cajas/persona', r => cero(div(r.c, r.a + r.b), de1)], ['Integral distribuido (USD)', r => cero(r.i, usd)], ['Pago total incl. integral (USD)', r => usd(r.e + r.i)], ['Costo por caja incl. integral (USD)', r => us2(div(r.e + r.i, r.c)), 've'], ['Costo por caja cosecha (USD)', r => us2(div(r.h, r.c)), 've']];
  caja(24, 2388, 1452, 340, '', () => !ds.length ? '<p class="vacio">Sin datos por día.</p>' : tbl([['Fecha', ...cols.map(q => [q.d < 7 ? `${DL[q.d]} ${fechaDia(sd, q.d).slice(4)}` : nomDia(sd, q.d), q.l.length + 1]), ['Total', 1, 2]], ['', ...cols.flatMap(q => [...q.l.map(z => esc(nomF(z[1]))), 'Total'])]], med.map(([n, f, c = '']) => ({ c: [n, ...cols.flatMap(q => [...q.l.map(z => [f(cel([z])), c]), [f(q.r), 'am ' + c]]), [f(TT), 'am ' + c]] })), 1, 'l1'));
  return lienzo(2752);
}

/* ---------- 8. Detalle · Materiales y servicios ---------- */
function hMateriales() {
  const fs = sel(), r = est.r, mx = PMAX[8], un = est.s !== 'A', ss = un ? [+est.s] : rango(mx), w = un ? +est.s : mx, sa = rango(semAc()), o = mat(ss, fs, r), a = mat([w - 1], fs, r), ac = mat(sa, fs, r), R = (s, i) => r === 'T' || +r === i ? mat(s, fs, i).u : 0, cj = s => emp(s, fs).c;
  banda('REPORTE DE COSTOS · MATERIALES Y SERVICIOS', UB() + 'Detalle del costo de materiales, servicios y otros por labor, artículo y hacienda (BASE_COST)', bIni + filtro('Rubro', 'fRubro', op1('T', 'Todas') + RUBMS.map((n, i) => op1(i, n, r === String(i))).join('')) + fSem() + fHac());
  fila6(92, [['USD materiales y servicios', usd(o.u), NAVY], ['USD materiales', usd(R(ss, 0)), AZUL], ['USD servicios', usd(R(ss, 1)), AZUL], ['Costo/ha', us2(o.h), NAVY], ['Costo por caja 43 lb', us3(div(o.u, cj(ss))), VERDE]], 24, 281, 292.8);
  fila6(197, [['USD · sem. anterior', usd(a.u), GRIS], ['Var. USD vs. sem. anterior', un ? usd(o.u - a.u) : '', NAVY], ['Var. % vs. sem. anterior', un ? pct(varc(o.u, a.u)) : '', NAVY], ['Costo/ha · sem. anterior', us2(a.h), GRIS], ['Var. costo/ha vs. sem. anterior', un ? us2(menos(o.h, a.h)) : '', NAVY]], 24, 281, 292.8);
  acum(296, [['Materiales y servicios acum.', usd(ac.u)], ['Materiales acumulados', usd(R(sa, 0))], ['Servicios acumulados', usd(R(sa, 1))], ['Otros y transporte acumulados', usd(R(sa, 2) + R(sa, 3))], ['Costo/ha acumulado', us2(ac.h)], ['Costo/caja acumulado', us3(div(ac.u, cj(sa)))]]);
  const kk = q => [String(q[2]), q[2] + '|' + q[3]], M = mat(ss, fs, r, kk), N = un ? mat([w - 1], fs, r, kk) : new Map(), z = { q: 0, u: 0, h: null }, ks = [...new Set([...M.keys(), ...N.keys()])], u = q => (M.get(q) || z).u, h = q => (M.get(q) || z).h || 0;
  const la = ks.filter(q => !q.includes('|')), nl = q => D.det.ml[q] || 'Sin labor', lh = [...la].sort((x, y) => h(y) - h(x)), lu = [...la].sort((x, y) => u(y) - u(x));
  caja(24, 457, 1452, 340, 'Costo/ha por labor · semana seleccionada vs. semana anterior', (W, a0) => graf(W, a0, { xs: lh.map(nl), rot: 35, rej: false, ancho: MOV ? lh.length * 62 : 0, fy: q => '$' + N0.format(q), ft: us2, lb: us2, fl: 10.7, b: [{ n: 'Costo/ha · sem. actual', c: AZUL, v: lh.map(q => (M.get(q) || z).h) }, ...(un ? [{ n: 'Costo/ha · sem. anterior', c: CLARO, v: lh.map(q => (N.get(q) || z).h) }] : [])] }));
  tit(24, 812, 900, 'Detalle por labor y artículo');
  const fl = (g, n, x, y, k, q) => ({ k, c: [[g, 'he'], n, q ? cero(x.q, de2) : '', cero(x.u, usd), [cero(x.h, us2), k === 'tot' ? '' : 've'], x.u ? pct(div(x.u, o.u)) : '', ...(un ? [cero(y.u, usd), usd(x.u - y.u), pct(varc(x.u, y.u))] : [])] }), G = (m, q) => m.get(q) || z;
  const tb = lu.flatMap(q => [...ks.filter(v => v.startsWith(q + '|')).sort((x, y) => u(y) - u(x)).map((v, i) => fl(i ? '' : esc(nl(q)), esc(D.det.ma[v.split('|')[1]]), G(M, v), G(N, v), '', 1)), fl('', 'Total', G(M, q), G(N, q), 'sub')]);
  caja(24, 850, 1452, 900, '', () => tbl([['LABOR', 'ARTICULO', 'Cantidad', 'USD', 'USD/ha', '% del total', ...(un ? ['USD sem. anterior', 'Var. USD', 'Var. %'] : [])]], [...tb, fl('Total', '', o, a, 'tot')], 2, 'l2 art'));
  tit(24, 1770, 900, 'Por hacienda · materiales, servicios y otros');
  const vis = visibles(), H = mat(ss, fs, r, q => [q[1] + '|' + q[4], q[1] + '|', '|' + q[4]]), rs = [0, 2, 1, 3].filter(i => H.has('|' + i)), hz = q => H.get(q) || z, CR = { 0: TEMA[0], 2: TEMA[1], 1: TEMA[2], 3: TEMA[3] };
  const fh = (n, p, x, k) => ({ k, c: [n, ...rs.flatMap(i => [cero(hz(p + '|' + i).u, usd), cero(hz(p + '|' + i).h, us2)]), [usd(x.u), 'am'], [us2(x.h), 'am']] });
  caja(24, 1808, 860, 380, 'USD y USD/ha por hacienda y rubro · ' + (un ? 'semana seleccionada' : 'todas las semanas'), () => tbl([[['Haciendas', 1, 2], ...rs.map(i => [RUBMS[i], 2]), ['Total', 2]], [...rs, 0].flatMap(() => ['USD', 'USD/ha'])], [...vis.map(i => fh(esc(nomF(i)), i, hz(i + '|'))), fh('Total', '', o, 'tot')]));
  const vh = vis.filter(i => hz(i + '|').u).sort((x, y) => hz(y + '|').h - hz(x + '|').h);
  caja(896, 1808, 580, 380, 'Costo/ha por hacienda y rubro', (W, a0) => barH(W, a0, { noms: vh.map(nomF), ap: 1, ft: us2, fi: q => '$' + N1.format(q), tx: 'USD/ha', s: rs.map(i => ({ n: RUBMS[i], c: CR[i], v: vh.map(f => div(hz(f + '|' + i).u, hz(f + '|').ha)) })) }));
  tit(24, 2208, 900, 'Tendencia semanal · todas las semanas');
  const Q = mat(rango(mx), fs, r, q => [q[0] + '|' + q[1], q[0] + '#' + q[4], q[0] + '']), SM = rango(mx).filter(s => Q.has(String(s)));
  caja(24, 2246, 1452, 420, 'Costo/ha de materiales y servicios por finca y semana (USD/ha)', (W, a0) => graf(W, a0, { xs: SM, num: 1, pre: 'Semana ', tx: 'Semana', ty: 'USD / ha', fy: q => '$' + N0.format(q), ft: us2, l: lFincas(SM, (s, i) => (Q.get(s + '|' + i) || z).h) }));
  caja(24, 2686, 1452, 380, 'USD por semana y rubro (materiales, servicios, otros, transporte)', (W, a0) => graf(W, a0, { xs: SM, num: 1, pre: 'Semana ', ap: 1, fy: q => '$' + N0.format(q / 1000) + ' mil', ft: usd, b: [0, 2, 1, 3].map(i => ({ n: RUBMS[i], c: CR[i], v: SM.map(s => (Q.get(s + '#' + i) || z).u) })).filter(q => q.v.some(v => v)) }));
  return lienzo(3090);
}

/* ---------- Página ---------- */
const HOJAS = [hInicio, hTablero, hPrecio, hRenta, hCostos, hProd, hLabores, hEmpaque, hMateriales];
let altoH = 756;
function ajustar() { // escala el lienzo de 1500 al ancho de la pantalla, como Power BI
  const z = MOV ? 1 : Math.min(1.6, document.documentElement.clientWidth / 1500), h = $('hoja'); h.classList.toggle('movil', MOV);
  h.style.width = MOV ? '' : '1500px'; h.style.height = MOV ? '' : altoH + 'px'; h.style.zoom = z; h.style.marginLeft = MOV ? '' : Math.max(0, (document.documentElement.clientWidth / z - 1500) / 2) + 'px';
}
function pintar() {
  const p = est.p; tips.length = 0; $('globo').hidden = true; MOV = innerWidth < 900;
  est.s = est.w === 'A' ? 'A' : String(Math.min(est.w == null ? PMAX[p] : +est.w, PMAX[p]));
  const foco = document.activeElement?.id; [$('hoja').innerHTML, altoH] = HOJAS[p](); ajustar();
  if (foco && foco !== document.activeElement?.id && $('hoja').querySelector('#' + CSS.escape(foco))) $(foco).focus({ preventScroll: true });
  $('pestanas').innerHTML = PEST.map((t, i) => `<button type="button" data-p="${i}" ${i === p ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  const n = $('pestanas'), b = n.querySelector('[aria-current]'); n.scrollLeft = b.offsetLeft - n.offsetLeft - 60;
}
function iniciar() {
  SEM = [...new Set(D.filas.map(r => r[0]))].sort((a, b) => a - b); ULT = SEM[SEM.length - 1];
  const mx = l => l.reduce((a, r) => Math.max(a, r[0]), 0); PMAX = [ULT, ULT, ULT, ULT, ULT, ULT, mx(D.det.jd), mx(D.det.el), mx(D.det.ms)];
  document.title = $('titulo').textContent = D.titulo;
  document.addEventListener('change', e => { const k = { fSemana: 'w', fHacienda: 'h', fRubro: 'r', fCuadrilla: 'c' }[e.target.id]; if (k) { est[k] = e.target.value; pintar(); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { est.p = +b.dataset.p; pintar(); scrollTo(0, 0); } });
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth === an) return; an = innerWidth; if (MOV || (innerWidth < 900) !== MOV) pintar(); else ajustar(); });
  $('pie').textContent = `Datos del Power BI guardado el ${D.guardado}. Información confidencial: no la compartas.`;
  $('acceso').hidden = true; $('app').hidden = false; prepararCuentas(); pintar();
}
