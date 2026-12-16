'use strict';
/* ---------- Acceso y descifrado ---------- */
const $ = id => document.getElementById(id);
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const aB64 = u => btoa(String.fromCharCode(...u));
const junta = (a, b) => { const r = new Uint8Array(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
const S = crypto.subtle;
let D = null, P = {}, SES = null; // datos, perfil del usuario y sesion

async function abrir(llave64, caja) { // verifica (HMAC-SHA256) y descifra (AES-256-CBC)
  const iv = b64(caja.iv), ct = b64(caja.ct);
  const hk = await S.importKey('raw', llave64.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  if (!await S.verify('HMAC', hk, b64(caja.mac), junta(iv, ct))) throw new Error('clave');
  const ak = await S.importKey('raw', llave64.slice(0, 32), 'AES-CBC', false, ['decrypt']);
  return new Uint8Array(await S.decrypt({ name: 'AES-CBC', iv }, ak, ct));
}
async function idUsuario(u) {
  const h = new Uint8Array(await S.digest('SHA-256', new TextEncoder().encode('tablero-web|' + u.trim().toLowerCase())));
  return aB64(h.slice(0, 12));
}
async function bajar() {
  const r = await fetch('datos.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('red');
  return r.json();
}
const leer = u => JSON.parse(new TextDecoder().decode(u));
async function cargar(f, id, kek) {
  const e = f.usuarios.find(x => x.id === id);
  if (!e) throw new Error('clave');
  D = leer(await abrir(await abrir(kek, e), f));
  P = e.p ? leer(await abrir(kek, e.p)) : {};
  SES = { id, kek, sal: e.salt, iter: f.iter };
}
$('formulario').addEventListener('submit', async ev => {
  ev.preventDefault();
  const b = $('entrar'); b.disabled = true; b.textContent = 'Comprobando…'; $('aviso').textContent = '';
  try {
    const f = await bajar(), id = await idUsuario($('usuario').value), e = f.usuarios.find(x => x.id === id);
    const pk = await S.importKey('raw', new TextEncoder().encode($('clave').value), 'PBKDF2', false, ['deriveBits']);
    const kek = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: f.iter, salt: e ? b64(e.salt) : new Uint8Array(16) }, pk, 512));
    if (!e) throw new Error('clave');
    await cargar(f, id, kek);
    sessionStorage.setItem('tablero', JSON.stringify({ id, k: aB64(kek) })); // solo dura hasta cerrar la pestaña
    $('clave').value = '';
    iniciar();
  } catch (x) {
    $('aviso').textContent = x.message === 'clave' ? 'Usuario o contraseña incorrectos.' : 'No se pudo cargar el tablero. Revisa tu conexión e inténtalo de nuevo.';
  }
  b.disabled = false; b.textContent = 'Entrar';
});
$('salir').addEventListener('click', () => { sessionStorage.removeItem('tablero'); location.reload(); });
(async () => {
  const g = sessionStorage.getItem('tablero'); if (!g) return;
  try { if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r)); const j = JSON.parse(g); await cargar(await bajar(), j.id, b64(j.k)); iniciar(); } catch { sessionStorage.removeItem('tablero'); }
})();

/* ---------- Cálculos (mismas reglas que el Power BI) ---------- */
const C = ['k', 'ib', 'de', 'mo', 'mat', 'ser', 'otr', 'adm', 'tra', 'cos', 'emp', 'pp', 'pe'];
const RUB = [['Mano de obra labores de campo', 'mo', 'f'], ['Materiales', 'mat', 'f'], ['Servicios', 'ser', 'f'], ['Otros', 'otr', 'f'], ['Administración hacienda', 'adm', 'f'],
  ['Transporte de fruta', 'tra', 'v'], ['Mano de obra cosecha', 'cos', 'v'], ['Mano de obra empaque', 'emp', 'v']];
const PEST = ['Tablero gerencial', 'Rentabilidad por finca', 'Costos consolidados', 'Productividad'];
const est = { p: 0, s: null, h: 'T' };
let SEM, FIN, ULT;
const div = (a, b) => (a == null || !b) ? null : a / b;
const menos = (a, b) => a == null || b == null ? null : a - b;
function ag(sems, fs) { // suma semanas y fincas; fs=null es toda la unidad
  const o = {}; C.forEach(c => o[c] = 0);
  const conS = new Set(sems), conP = new Set(), conMO = new Set(), conPP = new Set();
  for (const r of D.filas) {
    if (!conS.has(r[0]) || (fs && !fs.includes(r[1]))) continue;
    C.forEach((c, i) => o[c] += r[i + 2] || 0);
    if (r[2] > 0) conP.add(r[0]);
    if (r[5]) conMO.add(r[1]);
    if (r[13]) conPP.add(r[1]);
  }
  const has = l => D.fincas.filter((f, i) => l(i)).reduce((a, f) => a + f.has, 0);
  o.ha = has(i => !fs || fs.includes(i)); o.haMO = has(i => conMO.has(i)); o.haPP = has(i => conPP.has(i));
  o.ing = o.ib - o.de; o.cf = o.mo + o.mat + o.ser + o.otr + o.adm; o.cv = o.tra + o.cos + o.emp; o.ct = o.cf + o.cv;
  o.ut = o.ing - o.ct; o.mg = div(o.ut, o.ing); o.pb = div(o.ib, o.k); o.pn = div(o.ing, o.k);
  o.cc = div(o.ct, o.k); o.uc = div(o.ut, o.k); o.vc = div(o.cv, o.k); o.fc = div(o.cf, o.k);
  o.ns = conP.size; o.ch = div(div(o.k, o.ha), o.ns) || null; o.ej = div(o.mo, o.pp);
  o.mce = div(o.cos + o.emp, o.k); o.mha = div(o.mo, o.haMO); o.pha = div(o.pp, o.haPP); o.peh = sems.length === 1 ? div(o.pe, o.haMO) : null;
  o.vacio = !o.k && !o.ct;
  return o;
}
const previas = s => [4, 3, 2, 1].map(d => s - d).filter(x => x >= 1);
function prom(s, fs, f) { // promedio simple de las 4 semanas previas
  const v = previas(s).map(x => ag([x], fs)).filter(o => !o.vacio).map(f).filter(x => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/* ---------- Formatos ---------- */
const nf = (d, o) => new Intl.NumberFormat('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always', ...o });
const N0 = nf(0), N2 = nf(2), N1 = nf(1);
const con = (x, f) => x == null || !isFinite(x) ? '—' : f(x);
const usd = x => con(x, v => (Math.round(v) < 0 ? '-$' : '$') + N0.format(Math.abs(Math.round(v))));
const us2 = x => con(x, v => (v <= -0.005 ? '-$' : '$') + N2.format(Math.abs(v)));
const ent = x => con(x, v => N0.format(v)), de2 = x => con(x, v => N2.format(v));
const pct = x => con(x, v => N1.format(v * 100) + '%'), psg = x => con(x, v => (v > 0 ? '+' : '') + N1.format(v * 100) + '%');
const cor = x => Math.abs(x) >= 1e4 ? (x < 0 ? '-' : '') + '$' + N0.format(Math.abs(x) / 1000) + ' mil' : usd(x);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Piezas ---------- */
const kpi = (t, v, n = '', c = '') => `<div class="kpi"><span>${t}</span><b>${v}</b><small class="${c}">${n}</small></div>`;
const tarj = (t, cuerpo, nota = '') => `<section class="tarjeta"><h2>${t}</h2>${nota ? `<p class="nota">${nota}</p>` : ''}${cuerpo}</section>`;
// filas: {c:[celdas], k:clase de fila, n:nivel}; celda = texto o [texto, clase]
function tabla(cab, filas, txt = -1) {
  return `<div class="desliza" tabindex="0"><table><thead><tr>${cab.map((h, i) => `<th scope="col" class="${i === txt ? 'txt' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr class="${f.k || ''}">${f.c.map((x, i) => { const [t, k] = Array.isArray(x) ? x : [x, '']; return `<td class="${k} ${i === txt ? 'txt' : ''} ${f.n ? 'n' + f.n : ''}">${t}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const ley = s => s.length < 2 ? '' : `<div class="leyenda">${s.map(x => `<span><i style="background:${x.c}"></i>${esc(x.n)}</span>`).join('')}</div>`;
const tips = [];
const tip = (t, l) => { tips.push(`<b>${esc(t)}</b>` + l.map(([n, v, c]) => `<div>${c ? `<i style="background:${c}"></i>` : ''}${esc(n)}: ${v}</div>`).join('')); return tips.length - 1; };
function escala(lo, hi, n = 5) {
  lo = Math.min(0, lo); hi = Math.max(0, hi); if (lo === hi) hi = 1;
  const p = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(p)), q = [1, 2, 2.5, 5, 10].find(k => k * m >= p) * m, t = [];
  for (let v = Math.floor(lo / q) * q; v < hi + q * .999; v += q) t.push(Math.abs(v) < 1e-9 ? 0 : v);
  return t;
}
function marco(W, H, t, fy, P) {
  const a = t[0], b = t[t.length - 1], y = v => P.t + (b - v) / (b - a) * (H - P.t - P.b);
  return { y, g: t.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#c2c2c2' : '#e7e7e7'}"/><text x="${P.l - 6}" y="${y(v) + 4}" text-anchor="end">${fy(v)}</text>`).join('') };
}
const barra = (x, w, y0, y1, c) => { // extremo redondeado, base recta
  const h = Math.abs(y1 - y0), r = Math.min(4, h, w / 2), s = y1 < y0 ? 1 : -1;
  return h < .3 ? '' : `<path fill="${c}" d="M${x},${y0}V${y1 + s * r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + s * r}V${y0}Z"/>`;
};
function lineas(xs, ser, fy, ft = fy) {
  const W = 640, H = 270, P = { l: 58, r: 54, t: 12, b: 26 }, v = ser.flatMap(s => s.v.filter(x => x != null));
  const m = marco(W, H, escala(Math.min(...v, 0), Math.max(...v, 0)), fy, P), pw = (W - P.l - P.r) / Math.max(1, xs.length - 1), x = i => P.l + i * pw;
  const cada = Math.ceil(xs.length / 12);
  let g = m.g + xs.map((s, i) => i % cada ? '' : `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${s}</text>`).join('');
  ser.forEach(s => {
    let d = '', on = false; s.v.forEach((q, i) => { if (q == null) { on = false; return; } d += `${on ? 'L' : 'M'}${x(i)},${m.y(q)}`; on = true; });
    const i = s.v.findLastIndex(q => q != null);
    g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (i >= 0) g += `<circle cx="${x(i)}" cy="${m.y(s.v[i])}" r="4" fill="${s.c}" stroke="#fff" stroke-width="2"/>`;
  });
  const fin = ser.map(s => ({ q: s.v[s.v.length - 1] })).filter(o => o.q != null).map(o => ({ ...o, y: m.y(o.q) })).sort((a, b) => a.y - b.y);
  if (fin.every((o, i) => !i || o.y - fin[i - 1].y > 13)) g += fin.map(o => `<text class="v" x="${W - P.r + 9}" y="${o.y + 4}">${ft(o.q)}</text>`).join('');
  g += xs.map((s, i) => `<rect data-t="${tip('Semana ' + s, ser.map(q => [q.n, ft(q.v[i]), q.c]))}" x="${x(i) - pw / 2}" y="${P.t}" width="${pw}" height="${H - P.t - P.b}" fill="transparent"/>`).join('');
  return ley(ser) + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de líneas por semana">${g}</svg>`;
}
function columnas(xs, ser, fy, ft) { // apiladas
  const W = 1280, H = 300, P = { l: 64, r: 8, t: 12, b: 26 }, tot = xs.map((_, i) => ser.reduce((a, s) => a + (s.v[i] || 0), 0));
  const m = marco(W, H, escala(0, Math.max(...tot)), fy, P), pw = (W - P.l - P.r) / xs.length, w = Math.min(24, pw * .7);
  let g = m.g;
  xs.forEach((s, i) => {
    const x = P.l + pw * (i + .5) - w / 2; let a = 0; const ult = ser.findLastIndex(q => q.v[i] > 0);
    ser.forEach((q, j) => { const v = q.v[i] || 0; if (v <= 0) return; const y0 = m.y(a) - (a ? 2 : 0), y1 = m.y(a + v); if (y0 > y1) g += j === ult ? barra(x, w, y0, y1, q.c) : `<rect x="${x}" y="${y1}" width="${w}" height="${y0 - y1}" fill="${q.c}"/>`; a += v; });
    if (!(i % Math.ceil(xs.length / 25))) g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${s}</text>`;
    g += `<rect data-t="${tip('Semana ' + s, [...ser.map(q => [q.n, ft(q.v[i]), q.c]), ...(ser.length > 1 ? [['Total', ft(tot[i])]] : [])])}" x="${P.l + pw * i}" y="${P.t}" width="${pw}" height="${H - P.t - P.b}" fill="transparent"/>`;
  });
  return ley(ser) + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de columnas por semana">${g}</svg>`;
}
function barrasH(noms, ser, ft) {
  const g1 = ser.length > 1 ? 12 : 18, alto = ser.length * (g1 + 2) + 12, W = 640, H = noms.length * alto + 6, L = 176, R = 62;
  const v = ser.flatMap(s => s.v.map(x => x || 0)), lo = Math.min(0, ...v), hi = Math.max(0, ...v) || 1, izq = lo < 0 ? 56 : 0, x = q => L + izq + (q - lo) / (hi - lo) * (W - L - R - izq);
  let g = '';
  noms.forEach((n, i) => {
    const y = i * alto + 6; g += `<text x="${L - 8}" y="${y + (alto - 12) / 2 + 4}" text-anchor="end">${esc(n)}</text>`;
    ser.forEach((s, j) => { const q = s.v[i]; if (q == null) return; const a = x(0), b = x(q), yy = y + j * (g1 + 2), w = Math.abs(b - a), r = Math.min(4, w), d = b >= a ? 1 : -1;
      if (w > .3) g += `<path fill="${s.c}" d="M${a},${yy}H${b - d * r}Q${b},${yy} ${b},${yy + r}V${yy + g1 - r}Q${b},${yy + g1} ${b - d * r},${yy + g1}H${a}Z"/>`;
      g += `<text class="v" x="${b + d * 5}" y="${yy + g1 / 2 + 4}" text-anchor="${d > 0 ? 'start' : 'end'}">${ft(q)}</text>`; });
    g += `<rect data-t="${tip(n, ser.map(s => [s.n, ft(s.v[i]), s.c]))}" x="0" y="${y - 4}" width="${W}" height="${alto}" fill="transparent"/>`;
  });
  return ley(ser) + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras"><line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${H}" stroke="#c2c2c2"/>${g}</svg>`;
}
function cascada(p) { // [nombre, valor, esTotal]
  const W = 640, H = 290, P = { l: 64, r: 8, t: 22, b: 38 }; let a = 0; const b = p.map(([n, v, t]) => { const r = t ? [0, v] : [a, a + v]; a = r[1]; return { n, v, t, r }; });
  const todo = b.flatMap(q => q.r), m = marco(W, H, escala(Math.min(...todo), Math.max(...todo)), cor, P), pw = (W - P.l - P.r) / p.length, w = Math.min(54, pw * .6);
  let g = m.g;
  b.forEach((q, i) => {
    const x = P.l + pw * (i + .5) - w / 2, c = q.t ? '#1f2a44' : q.v >= 0 ? '#0aac23' : '#dc3c3d';
    g += barra(x, w, m.y(q.r[0]), m.y(q.r[1]), c) + `<text class="v" x="${x + w / 2}" y="${Math.min(m.y(q.r[0]), m.y(q.r[1])) - 6}" text-anchor="middle">${q.t ? usd(q.v) : (q.v > 0 ? '+' : '') + usd(q.v)}</text>`;
    if (i < b.length - 1) g += `<line x1="${x + w}" x2="${x + pw}" y1="${m.y(q.r[1])}" y2="${m.y(q.r[1])}" stroke="#c2c2c2"/>`;
    q.n.split('|').forEach((l, k) => g += `<text x="${x + w / 2}" y="${H - 22 + k * 14}" text-anchor="middle">${l}</text>`);
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Puente de utilidad">${g}</svg>`;
}
document.addEventListener('pointermove', e => {
  const r = e.target.closest?.('[data-t]'), g = $('globo'); if (!r) { g.hidden = true; return; }
  g.innerHTML = tips[r.dataset.t]; g.hidden = false;
  g.style.left = Math.max(4, Math.min(e.clientX + 14, innerWidth - g.offsetWidth - 8)) + 'px';
  g.style.top = Math.max(4, Math.min(e.clientY + 14, innerHeight - g.offsetHeight - 8)) + 'px';
});

addEventListener('scroll', () => { $('globo').hidden = true; }, true);

/* ---------- Hojas ---------- */
const sel = () => est.h === 'T' ? null : [+est.h];
const visibles = () => D.fincas.map((f, i) => i).filter(i => !D.fincas[i].oculta && (est.h === 'T' || i === +est.h));
const nomF = i => D.fincas[i].n;
const semsSel = () => est.s === 'A' ? SEM : [+est.s];
const semA = () => est.s === 'A' ? ULT : +est.s;

function hTablero() {
  const s = semA(), fs = sel(), o = ag([s], fs), u = ag([s], null);
  const k = (t, f, fmt, sube, abs) => { // comparación con el promedio de 4 semanas
    const v = f(o), p = prom(s, fs, f), d = abs ? menos(v, p) : p ? (v - p) / Math.abs(p) : null;
    const txt = d == null ? '' : `${d >= 0 ? '▲' : '▼'} ${abs ? N1.format(Math.abs(d) * 100) + ' pts' : N1.format(Math.abs(d) * 100) + '%'} vs. prom. 4 sem.`;
    return kpi(t, fmt(v), txt, d == null || Math.abs(d) < .0005 || sube == null ? '' : (d > 0) === sube ? 'bien' : 'mal');
  };
  const k1 = `<div class="kpis">${k('Ingreso neto', x => x.ing, usd, true)}${k('Utilidad', x => x.ut, usd, true)}${k('Margen sobre ingreso', x => x.mg, pct, true, true)}${k('Utilidad por caja', x => x.uc, us2, true)}
    ${k('Cajas exportadas (43 lb)', x => x.k, ent, true)}${k('Precio por caja', x => x.pb, us2, true)}${k('Costo por caja', x => x.cc, us2, false)}${k('Cajas por hectárea', x => x.ch, de2, true)}
    ${k('Costo total', x => x.ct, usd, false)}${k('Costos fijos', x => x.cf, usd, false)}${k('Costos variables', x => x.cv, usd, false)}${k('MO campo vs. presupuesto', x => x.ej, pct, false, true)}</div>`;
  const luz = (v, g, y) => v == null ? '' : g(v) ? 'g' : y(v) ? 'y' : 'r';
  const fila = (n, a, fx, tot) => {
    const cc4 = prom(s, fx, x => x.cc), vc = a.cc != null && cc4 ? (a.cc - cc4) / Math.abs(cc4) : null; const t = [];
    if (a.mg != null && a.mg < 0) t.push('Pérdida en la semana');
    if (a.uc != null && a.uc < u.uc - Math.abs(u.uc) * .1) t.push('Utilidad/caja bajo la unidad');
    if (vc > .05) t.push(`Costo/caja sube ${N0.format(vc * 100)}% vs. 4 sem.`);
    if (a.ej > 1.05) t.push(`MO campo ${N0.format((a.ej - 1) * 100)}% sobre presupuesto`);
    if (a.ch != null && a.ch < u.ch * .9) t.push('Productividad (cajas/ha) baja');
    const z = (x, c) => [x, tot ? '' : c];
    return { k: tot ? 'tot' : '', o: a.uc ?? -1e9, c: [esc(n), z(de2(a.ch), luz(a.ch, v => v >= u.ch, v => v >= u.ch * .9)), us2(a.pb), z(us2(a.cc), luz(a.cc, v => v <= u.cc, v => v <= u.cc * 1.1)),
      z(us2(a.uc), luz(a.uc, v => v >= u.uc, v => v >= u.uc - Math.abs(u.uc) * .1)), z(pct(a.mg), luz(a.mg, v => v >= u.mg - .02, v => v >= u.mg - .08)), usd(a.ut),
      z(psg(vc), luz(vc, v => v <= 0, v => v <= .05)), z(pct(a.ej), luz(a.ej, v => v <= 1, v => v <= 1.05)), !a.k ? '' : t.length ? '⚠ ' + t.join(' · ') : '✔ En rango'] };
  };
  const fl = D.fincas.map((f, i) => i).filter(i => est.h === 'T' || i === +est.h).map(i => [i, ag([s], [i])]).filter(([, a]) => !a.vacio).map(([i, a]) => fila(nomF(i), a, [i])).sort((a, b) => b.o - a.o);
  const sema = tarj(`Semáforo por finca · semana ${s}`, tabla(['Finca', 'Cajas/ha', 'Precio/caja', 'Costo/caja', 'Utilidad/caja', 'Margen %', 'Utilidad', 'Costo/caja vs. 4 sem.', 'MO campo vs. PPTO', 'Diagnóstico'], [...fl, fila('Total', o, fs, true)], 9),
    'Verde: igual o mejor que la unidad. Ámbar: hasta 10% peor. Rojo: más de 10% peor.');
  const a = ag([s - 1], fs), ev = (o.k - a.k) * (a.pn - a.vc), ep = (o.pn - a.pn) * o.k, ecv = -(o.vc - a.vc) * o.k, ecf = -(o.cf - a.cf);
  const pu = a.k && o.k ? tarj(`Puente de utilidad · semana ${s - 1} a ${s} (USD)`, cascada([[`Semana|${s - 1}`, a.ut, 1], ['Efecto|precio', ep], ['Efecto|volumen', ev], ['Costos|fijos', ecf], ['Costos|variables', ecv], [`Semana|${s}`, o.ut, 1]])) : '';
  const t = SEM.map(x => ag([x], fs)), li = tarj('Precio neto y costo por caja, por semana (USD/caja)', lineas(SEM, [{ n: 'Precio neto', c: 'var(--s1)', v: t.map(x => x.pn) }, { n: 'Costo', c: 'var(--s2)', v: t.map(x => x.cc) }], us2));
  const rb = RUB.map(([n, c]) => { const v = o[c], p = prom(s, fs, x => x[c]), vp = p ? (v - p) / Math.abs(p) : null; return { c: [n, usd(v), usd(p), usd(menos(v, p)), [psg(vp), luz(vp, q => q <= 0, q => q <= .1)], us2(div(v, o.k)), us2(prom(s, fs, x => div(x[c], x.k)))] }; });
  rb.push({ k: 'tot', c: ['Total', usd(o.ct), usd(prom(s, fs, x => x.ct)), usd(menos(o.ct, prom(s, fs, x => x.ct))), psg(div(menos(o.ct, prom(s, fs, x => x.ct)), prom(s, fs, x => x.ct))), us2(o.cc), us2(prom(s, fs, x => x.cc))] });
  return k1 + sema + `<div class="dos">${pu}${li}</div>` + tarj(`Costo por rubro · semana ${s} y promedio de 4 semanas`, tabla(['Rubro', 'USD semana', 'USD prom. 4 sem.', 'Variación USD', 'Variación %', 'USD/caja', 'USD/caja prom. 4 sem.'], rb));
}
function hRenta() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), vis = visibles(), nt = est.s === 'A' ? 'todas las semanas' : 'semana ' + est.s;
  const k1 = `<div class="kpis">${[['Ingreso neto', usd(o.ing)], ['Costo total', usd(o.ct)], ['Utilidad', usd(o.ut)], ['Margen sobre ingreso', pct(o.mg)], ['Precio por caja', us2(o.pb)], ['Utilidad por caja', us2(o.uc)], ['Cajas exportadas (43 lb)', ent(o.k)], ['Costos fijos', usd(o.cf)], ['Costos variables', usd(o.cv)], ['Costo por caja', us2(o.cc)], ['Transporte por caja', us2(div(o.tra, o.k))], ['Utilidad por hectárea', us2(div(o.ut, o.ha))]].map(x => kpi(...x)).join('')}</div>`;
  const col = vis.map(i => ag(ss, [i])), tt = ag(ss, vis), todo = [...col, tt], cj = c => x => div(c(x), x.k);
  const er = [['Cajas 43 lb - Real', x => x.k, ent, 1], ['Precio USD (neto)', x => x.pn, us2, 1], ['Costo variable', x => x.vc, us2, 1], ['Cosecha', cj(x => x.cos), us2, 0, 1], ['Empaque', cj(x => x.emp), us2, 0, 1], ['Transporte', cj(x => x.tra), us2, 0, 1],
    ['Contribución marginal', x => menos(x.pn, x.vc), us2, 1], ['% Contribución', x => div(menos(x.pn, x.vc), x.pn), pct], ['Costos fijos', x => x.fc, us2, 1], ['Atención a la plantación', cj(x => x.mo + x.mat + x.ser + x.otr), us2, 0, 1], ['Mano de obra', cj(x => x.mo), us2, 0, 2], ['Materiales y servicios', cj(x => x.mat + x.ser + x.otr), us2, 0, 2], ['Administración hacienda', cj(x => x.adm), us2, 0, 1],
    ['Costo fruta', x => x.cc, us2, 1], ['Utilidad bruta por caja', x => x.uc, us2, 1], ['Utilidad bruta USD', x => x.ut, usd, 1], ['Margen bruto', x => x.mg, pct, 1]].map(([n, f, m, r, nv]) => ({ k: r ? 'sub' : '', n: nv, c: [n, ...todo.map(x => m(f(x)))] }));
  const t1 = tarj(`Estado de resultados por finca · ${nt}`, tabla(['Concepto', ...vis.map(i => esc(nomF(i))), 'Total'], er), 'USD por caja, salvo cajas, USD y %. No incluye TRES MARIAS.');
  const noms = vis.map(nomF);
  const g = `<div class="dos">${tarj(`Utilidad por caja · ${nt} (USD)`, barrasH(noms, [{ n: 'Utilidad por caja', c: 'var(--s1)', v: col.map(x => x.uc) }], us2))}${tarj(`Precio neto y costo por caja · ${nt} (USD)`, barrasH(noms, [{ n: 'Precio neto', c: 'var(--s1)', v: col.map(x => x.pn) }, { n: 'Costo', c: 'var(--s2)', v: col.map(x => x.cc) }], us2))}</div>`;
  const s = semA(), b = ag([s], fs), a = ag([s - 1], fs); let cv = '';
  if (a.k && b.k) {
    const ev = (b.k - a.k) * (a.pn - a.vc), ep = (b.pn - a.pn) * b.k, ecv = -(b.vc - a.vc) * b.k, ecf = -(b.cf - a.cf), F = [x => x.k, x => x.pn, x => x.vc, x => x.pn - x.vc, x => x.cf, x => x.ut, x => x.cc], m = [ent, us2, us2, us2, usd, usd, us2];
    cv = tarj(`Costo, volumen y utilidad · semana ${s - 1} y ${s}`, tabla(['', 'Volumen', 'Precio', 'Costo variable', 'Contrib. marginal', 'Costos fijos', 'Utilidad bruta', 'Costo fruta'], [
      { c: ['Semana ' + (s - 1), ...F.map((f, i) => m[i](f(a)))] }, { c: ['Semana ' + s, ...F.map((f, i) => m[i](f(b)))] }, { c: ['Variación', ...F.map((f, i) => m[i](f(b) - f(a)))] },
      { k: 'sub', c: ['Efecto en la utilidad (USD)', usd(ev), usd(ep), usd(ecv), '', usd(ecf), usd(b.ut - a.ut), ''] }]));
  }
  const t = SEM.map(x => ag([x], fs)), q = 1, f = (x, d) => d ? cj(x) : x;
  const it = [['Ingreso', x => x.ing], ['MO cosecha', x => x.cos], ['MO empaque', x => x.emp], ['Transporte', x => x.tra], ['Total variable', x => x.cv], ['Costos fijos', x => x.cf], ['Costo total', x => x.ct], ['Utilidad', x => x.ut]];
  const fsem = (n, x, k) => ({ k, c: [n, ent(x.k), ...it.map(([, g]) => usd(g(x))), pct(x.mg), ...it.map(([, g]) => us2(f(g, q)(x)))] });
  const sm = tarj('Estado de resultados por semana · dólares totales y por caja', tabla(['Semana', 'Cajas', ...it.map(x => x[0] + '<br>USD'), 'Margen %', ...it.map(x => x[0] + '<br>por caja')], [...SEM.map((w, i) => fsem(w, t[i])).reverse(), fsem('Total', ag(SEM, fs), 'tot')]));
  const li = `<div class="dos">${tarj('Ingreso neto y costo total por semana (USD)', lineas(SEM, [{ n: 'Ingreso neto', c: 'var(--s1)', v: t.map(x => x.ing) }, { n: 'Costo total', c: 'var(--s2)', v: t.map(x => x.ct) }], cor, usd))}${tarj('Margen sobre ingreso por semana', lineas(SEM, [{ n: 'Margen', c: 'var(--s1)', v: t.map(x => x.mg) }], pct))}</div>`;
  return k1 + t1 + g + cv + sm + li;
}
function hCostos() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), nt = est.s === 'A' ? 'todas las semanas' : 'semana ' + est.s;
  const k1 = `<div class="kpis">${kpi('Costo total', usd(o.ct))}${kpi('Costos fijos', usd(o.cf), pct(div(o.cf, o.ct)) + ' del total')}${kpi('Costos variables', usd(o.cv), pct(div(o.cv, o.ct)) + ' del total')}${kpi('Costo total por caja', us2(o.cc))}</div>`;
  const r = (n, v, k, nv) => ({ k, n: nv, c: [n, usd(v), pct(div(v, o.ct)), us2(div(v, o.k)), us2(div(v, o.ha))] });
  const rb = [r('Costos fijos', o.cf, 'sub'), ...RUB.filter(x => x[2] === 'f').map(x => r(x[0], o[x[1]], '', 1)), r('Costos variables', o.cv, 'sub'), ...RUB.filter(x => x[2] === 'v').map(x => r(x[0], o[x[1]], '', 1)), r('Total', o.ct, 'tot')];
  const vis = visibles(), col = vis.map(i => ag(ss, [i])), t = SEM.map(x => ag([x], fs));
  const cs = [['Fijos', x => x.cf], ['Variables', x => x.cv]];
  return k1 + `<div class="dos">${tarj(`Costo por rubro · ${nt}`, tabla(['Rubro', 'USD', '% del total', 'USD/caja', 'USD/ha'], rb))}${tarj(`Costo por hectárea por finca · ${nt} (USD/ha)`, barrasH(vis.map(nomF), cs.map(([n, f], i) => ({ n, c: `var(--s${i + 1})`, v: col.map(x => div(f(x), x.ha)) })), us2))}</div>`
    + tarj('Costo consolidado por semana · fijos y variables (USD)', columnas(SEM, cs.map(([n, f], i) => ({ n, c: `var(--s${i + 1})`, v: t.map(f) })), cor, usd))
    + tarj('Detalle semanal de costos', tabla(['Semana', 'Fijos USD', 'Fijos/caja', 'Fijos %', 'Variables USD', 'Variables/caja', 'Variables %', 'Total USD', 'Total/caja'], [...SEM.map((w, i) => [w, t[i]]).reverse(), ['Total', ag(SEM, fs)]].map(([w, x], i, l) => ({ k: i === l.length - 1 ? 'tot' : '', c: [w, usd(x.cf), us2(x.fc), pct(div(x.cf, x.ct)), usd(x.cv), us2(x.vc), pct(div(x.cv, x.ct)), usd(x.ct), us2(x.cc)] }))));
}
function hProd() {
  const ss = semsSel(), fs = sel(), o = ag(ss, fs), nt = est.s === 'A' ? 'todas las semanas' : 'semana ' + est.s;
  const k1 = `<div class="kpis">${kpi('Cajas/ha por semana', de2(o.ch))}${kpi('Cajas/ha por año', ent(o.ch == null ? null : o.ch * 52), 'Proyección a 52 semanas')}${kpi('MO cosecha y empaque por caja', us2(o.mce))}${kpi('MO campo por ha', us2(o.mha))}${kpi('MO campo vs. presupuesto', pct(o.ej))}${kpi('Personas por ha', de2(o.peh), est.s === 'A' ? 'Elige una semana' : '')}</div>`;
  const f = (n, x, k) => ({ k, c: [esc(n), N2.format(x.ha), ent(x.k), de2(x.ch), ent(x.ch == null ? null : x.ch * 52), us2(div(x.cos, x.k)), us2(div(x.emp, x.k)), us2(x.mce), us2(x.mha), us2(x.pha), pct(x.ej), de2(x.peh)] });
  const tb = tarj(`Productividad por finca · ${nt}`, tabla(['Finca', 'Hectáreas', 'Cajas', 'Cajas/ha/sem.', 'Cajas/ha/año', 'Cosecha/caja', 'Empaque/caja', 'Cos. + emp./caja', 'MO campo/ha real', 'MO campo/ha PPTO', 'Real vs. PPTO', 'Personas/ha'], [...visibles().map(i => f(nomF(i), ag(ss, [i]))), f('Total', o, 'tot')]));
  const t = SEM.map(x => ag([x], fs)), u = SEM.map(x => ag([x], null)), se = [{ n: est.h === 'T' ? 'Unidad' : nomF(+est.h), c: 'var(--s1)', v: t.map(x => x.ch) }];
  if (est.h !== 'T') se.push({ n: 'Toda la unidad', c: 'var(--s2)', v: u.map(x => x.ch) });
  const s2 = [{ n: se[0].n, c: 'var(--s1)', v: t.map(x => x.mce) }]; if (est.h !== 'T') s2.push({ n: 'Toda la unidad', c: 'var(--s2)', v: u.map(x => x.mce) });
  return k1 + tb + `<div class="dos">${tarj('Cajas por hectárea, por semana', lineas(SEM, se, x => N0.format(x), de2))}${tarj('Mano de obra de cosecha y empaque por caja (USD)', lineas(SEM, s2, us2))}</div>`;
}
function pintar() {
  tips.length = 0; $('globo').hidden = true;
  if (est.p === 0 && est.s === 'A') { est.s = String(ULT); $('fSemana').value = est.s; }
  $('fSemana').querySelector('[value=A]').disabled = est.p === 0;
  $('pestanas').innerHTML = PEST.map((p, i) => `<button type="button" data-p="${i}" ${i === est.p ? 'aria-current="page"' : ''}>${p}</button>`).join('');
  $('subtitulo').textContent = `${PEST[est.p]} · ${est.h === 'T' ? 'todas las haciendas' : nomF(+est.h)}`;
  $('contenido').innerHTML = [hTablero, hRenta, hCostos, hProd][est.p]();
}
function iniciar() {
  SEM = [...new Set(D.filas.map(r => r[0]))].sort((a, b) => a - b); ULT = SEM[SEM.length - 1]; est.s = String(ULT);
  $('titulo').textContent = document.title = D.titulo;
  $('fSemana').innerHTML = '<option value="A">Todas</option>' + [...SEM].reverse().map(s => `<option>${s}</option>`).join(''); $('fSemana').value = est.s;
  $('fHacienda').innerHTML = '<option value="T">Todas</option>' + D.fincas.map((f, i) => f.oculta ? '' : `<option value="${i}">${esc(f.n)}</option>`).join('');
  $('fSemana').onchange = e => { est.s = e.target.value; pintar(); };
  $('fHacienda').onchange = e => { est.h = e.target.value; pintar(); };
  $('pestanas').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { est.p = +b.dataset.p; pintar(); scrollTo(0, 0); } };
  $('pie').textContent = `Datos del Power BI guardado el ${D.guardado}. Información confidencial: no la compartas.`;
  $('acceso').hidden = true; $('app').hidden = false; prepararCuentas(); pintar();
}
