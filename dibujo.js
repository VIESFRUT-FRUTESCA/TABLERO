'use strict';
/* ---------- Piezas del diseño (medidas del Power BI: lienzo de 1500 de ancho) ---------- */
let MOV = false;
const NAVY = '#1F2A44', ORO = '#F2C230', AZUL = '#3E5A8A', VERDE = '#2E7D4F', AMB = '#B7791F', AMA = '#E0A93B', MOS = '#E0A100', GRIS = '#6B7280', CLARO = '#A7B4CC', ROJO = '#C0392B';
const TEMA = ['#8BC7F7', '#46B3F3', '#009FEF', '#008CEE', '#0078ED', '#0050EB', '#0641C8', '#0B31A5'];
const FCOL = ['#1F77B4', '#9467BD', '#8C564B', '#FF7F0E', '#D62728', '#2CA02C', '#E377C2', '#4D4D4D']; // en el orden de las haciendas
let IT = [];
const pon = (x, y, w, h, html, k = '') => { IT.push({ x, y, h: `<div class="o ${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${html}</div>` }); };
const lienzo = alto => { const l = IT.map((o, i) => ({ ...o, i })).sort((a, b) => a.y - b.y || a.x - b.x || a.i - b.i).map(o => o.h).join(''); IT = []; return [l, alto]; };
const kp = (x, y, w, h, t, v, c, o = {}) => pon(x, y, w, h, `<span>${t}</span><b style="color:${c};${o.f ? `font-size:${o.f}px` : ''}">${v || '--'}</b>${o.s ? `<small style="color:${o.sc}">${o.s}</small>` : ''}`, 'kp ' + (o.k || ''));
const fila6 = (y, l, x0 = 24, w = 232, dx = 244) => l.forEach(([t, v, cc, o], i) => kp(x0 + dx * i, y, w, 96, t, v, cc || AZUL, o));
const tit = (x, y, w, t, k = '') => pon(x, y, w, 30, `<h2><i></i>${t}</h2>`, 'tit ' + k);
const titAc = (y, t) => tit(48, y + 6, 1400, t, 'ac');
const semAc = () => est.s === 'A' ? ULT : +est.s;
const acum = (y, l) => { titAc(y, `Acumulado del año · semanas 1 a ${semAc()} · ${est.s === 'A' ? 'hasta la última semana completa' : 'hasta la semana seleccionada'}`); fila6(y + 44, l, 24, l.length === 3 ? 472 : 232, l.length === 3 ? 490 : 244); };
const nota = (x, y, w, h, t, f = 12) => pon(x, y, w, h, `<p style="font-size:${f}px">${t}</p>`, 'nota');
// tarjeta con gráfico o tabla: fn recibe el ancho y alto libres
const caja = (x, y, w, h, t, fn, k = '') => { const W = MOV ? Math.max(280, innerWidth - 40) : w - 20, H = (MOV ? Math.min(h, 380) : h) - (t ? 38 : 8) - 12; pon(x, y, w, h, (t ? `<h3>${t}</h3>` : '') + `<div class="cu">${fn(W, H)}</div>`, 'caja ' + k); };
// tabla: cab = filas de encabezado, celda [texto, columnas, filas]; fila {k, c}; celda [texto, clase]; izq = columnas de texto
function tbl(cab, filas, izq = 1, k = '') {
  const cel = (x, i, t) => { const [a, c = '', n = 1] = Array.isArray(x) ? x : [x]; return `<td class="${i < izq ? 'tx ' : ''}${c}"${n > 1 ? ` colspan="${n}"` : ''}>${a ?? ''}</td>`; };
  return `<div class="desliza" tabindex="0"><table class="${k}"><thead>${cab.map(r => `<tr>${r.map(h => { const [a, c = 1, f = 1] = Array.isArray(h) ? h : [h]; return `<th scope="col"${c > 1 ? ` colspan="${c}"` : ''}${f > 1 ? ` rowspan="${f}"` : ''}>${a}</th>`; }).join('')}</tr>`).join('')}</thead><tbody>${filas.map(f => `<tr class="${f.k || ''}">${f.c.map(cel).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const tips = [];
const tip = (t, l) => { tips.push(`<b>${esc(t)}</b>` + l.map(([n, v, c]) => `<div>${c ? `<i style="background:${c}"></i>` : ''}${esc(n)}: ${v || '—'}</div>`).join('')); return tips.length - 1; };
const ley = (s, k = '') => `<div class="leyenda ${k}">${s.map(x => `<span><i style="background:${x.c}"></i>${esc(x.n)}</span>`).join('')}</div>`;
const mill = x => { const a = Math.abs(x), s = x < 0 ? '-$' : '$'; return a >= 1e6 ? s + N1.format(a / 1e6) + ' mill.' : a >= 1000 ? s + N0.format(a / 1000) + ' mil' : s + N0.format(a); };
const mil = x => Math.abs(x) >= 1000 ? N0.format(x / 1000) + ' mil' : N0.format(x);
function escala(lo, hi, n = 4) {
  if (lo === hi) { hi += Math.abs(hi) || 1; }
  const p = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(p)), q = [1, 2, 2.5, 5, 10].find(k => k * m >= p * .999) * m, t = [];
  for (let v = Math.floor(lo / q + 1e-9) * q; v < hi + q * .999; v += q) t.push(Math.abs(v) < q * 1e-6 ? 0 : v);
  return t;
}
const T = (x, y, t, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${o.a || 'middle'}" style="font-size:${o.f || 12}px;fill:${o.c || '#605E5C'};${o.b ? 'font-weight:600' : ''}"${o.r ? ` transform="rotate(${o.r} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${esc(t)}</text>`;
const corta = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
const partir = (t, n) => { const r = ['']; for (const p of t.split(' ')) { const u = r[r.length - 1]; if (u && (u + ' ' + p).length > n) r.push(p); else r[r.length - 1] = u ? u + ' ' + p : p; } return r.slice(0, 2).map((x, i) => i === 1 && r.length > 2 ? corta(x + '…', n) : corta(x, n + 2)); };
/* Columnas (agrupadas o apiladas) y líneas, con eje derecho opcional.
   o: {xs, b:[{n,c,v,f,cs}], l:[{n,c,v,f,dash,w,r}], ap, der, fy, fd, rej, ty, td, tx, lb, ll, lt, izq, rot, pre, ejeNo, ancho} */
function graf(W0, H, o) {
  const B = o.b || [], L = o.l || [], xs = o.xs, W = o.ancho && !MOV ? Math.max(W0, o.ancho) : o.ancho ? Math.max(W0, o.ancho * .8) : W0, hl = o.sinLey ? 0 : MOV && B.length + L.length > 3 ? 62 : 24;
  H -= hl; const f = MOV ? 11 : 12, val = s => s.v.filter(x => x != null && isFinite(x)), tot = xs.map((_, i) => B.reduce((a, s) => a + (s.v[i] || 0), 0));
  const vb = B.length ? [0, ...(o.ap ? tot : B.flatMap(val))] : [], vl = L.flatMap(val), vi = [...vb, ...(o.der ? [] : vl)]; if (!vi.length) vi.push(0, 1);
  const te = o.tk || (H < 220 ? 3 : 4), t1 = escala(Math.min(...vi), Math.max(...vi), te), t2 = o.der && vl.length ? escala(Math.min(...vl, ...(o.der0 ? [0] : [])), Math.max(...vl), te) : null;
  const an = (t, fy) => Math.max(...t.map(v => fy(v).length)) * 6.1 + 10, Pl = o.ejeNo ? 10 : an(t1, o.fy) + (o.ty ? 18 : 0), Pr = t2 ? an(t2, o.fd) + (o.td ? 18 : 0) : 10;
  const pw = (W - Pl - Pr) / xs.length, lin = !o.rot && !o.num, noms = xs.map(x => String(x)), Pb = o.rot === 90 ? 62 : o.rot ? 66 : (lin && noms.some(n => n.length * 6.4 > pw) ? 34 : 20) + (o.tx ? 18 : 0), Pt = 20;
  const ey = (t, v) => Pt + (t[t.length - 1] - v) / (t[t.length - 1] - t[0]) * (H - Pt - Pb), y1 = v => ey(t1, v), y2 = v => ey(t2 || t1, v), X = i => Pl + pw * (i + .5);
  let g = '', et = ''; const caj = []; const libre = (x, y, w) => { const c = [x - w / 2, y - 9, x + w / 2, y + 2]; if (c[0] < 0 || c[2] > W + 2 || c[1] < -2 || caj.some(q => c[0] < q[2] && c[2] > q[0] && c[1] < q[3] && c[3] > q[1])) return false; caj.push(c); return true; };
  if (!o.ejeNo) for (const v of t1) g += (o.rej === false ? '' : `<line x1="${Pl}" x2="${W - Pr}" y1="${y1(v)}" y2="${y1(v)}" stroke="#D9D9D9" stroke-dasharray="1 4"/>`) + T(Pl - 6, y1(v) + 4, o.fy(v), { a: 'end', f: 10.7 });
  if (t2) for (const v of t2) g += T(W - Pr + 6, y2(v) + 4, o.fd(v), { a: 'start', f: 10.7 });
  if (o.ty) g += T(12, (H - Pb + Pt) / 2, o.ty, { r: -90, f: 12.5, c: '#252423' }); if (o.td) g += T(W - 5, (H - Pb + Pt) / 2, o.td, { r: -90, f: 12.5, c: '#252423' }); if (o.tx) g += T(W / 2, H - 3, o.tx, { f: 12.5, c: '#252423' });
  const n = o.ap ? 1 : B.length, w = Math.min(o.wmax || 1e3, pw * (n > 1 ? .78 : .8)) / Math.max(1, n);
  xs.forEach((_, i) => {
    let a = 0; B.forEach((s, j) => { const v = s.v[i]; if (!v) return; const x = X(i) - w * n / 2 + (o.ap ? 0 : w * j), p0 = y1(o.ap ? a : 0), p1 = y1((o.ap ? a : 0) + v); a += v;
      g += `<rect x="${x.toFixed(1)}" y="${Math.min(p0, p1).toFixed(1)}" width="${Math.max(1, w - (n > 1 ? 0 : 0)).toFixed(1)}" height="${Math.abs(p0 - p1).toFixed(1)}" fill="${s.cs ? s.cs[i] : s.c}"/>`;
      if (o.lb) { const t = o.lb(v), yy = Math.min(p0, p1) - 5; if (libre(x + w / 2, yy, t.length * 5.9)) et += T(x + w / 2, yy, t, { f: o.fl || 12, c: '#374151' }); } });
    if (o.lt && tot[i]) { const t = o.lt(tot[i]); if (libre(X(i), y1(tot[i]) - 5, t.length * 5.6)) et += T(X(i), y1(tot[i]) - 5, t, { f: 10.7 }); }
  });
  for (const s of L) { let d = '', on = false; s.v.forEach((q, i) => { if (q == null || !isFinite(q)) { on = false; return; } d += `${on ? 'L' : 'M'}${X(i).toFixed(1)},${y2(q).toFixed(1)}`; on = true; });
    g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.5}" stroke-linejoin="round"${s.dash ? ' stroke-dasharray="6 4"' : ''}/>` + s.v.map((q, i) => q == null || !isFinite(q) ? '' : `<circle cx="${X(i).toFixed(1)}" cy="${y2(q).toFixed(1)}" r="${s.r || 3.4}" fill="${s.c}"/>`).join(''); }
  if (o.ll) for (const s of L) s.v.forEach((q, i) => { if (q == null || !isFinite(q)) return; const t = o.ll(q), wt = t.length * (o.fl || 11) * .52 + 6, up = !(s.v[i - 1] > q && s.v[i + 1] > q); for (const k of up ? [-9, 17] : [17, -9]) if (libre(X(i), y2(q) + k, wt)) { et += (o.b ? `<rect x="${(X(i) - wt / 2).toFixed(1)}" y="${(y2(q) + k - 11).toFixed(1)}" width="${wt.toFixed(1)}" height="15" rx="2" fill="#fff" opacity=".72"/>` : '') + T(X(i), y2(q) + k, t, { f: o.fl || 11, c: '#374151' }); break; } });
  const cada = o.rot ? 1 : Math.max(1, Math.ceil((Math.max(...noms.map(q => q.length)) * 6.4 + 4) / pw)), yb = H - Pb;
  noms.forEach((q, i) => { if (o.rot === 90) g += T(X(i) + 4, yb + 6, q, { a: 'end', r: -90, f: 11 }); else if (o.rot) g += T(X(i) + 4, yb + 14, corta(q, 14), { a: 'end', r: -35, f: 11 }); else if (o.num) { if (!(i % cada)) g += T(X(i), yb + 15, q, { f }); } else partir(q, Math.max(5, Math.floor(pw / 6.6))).forEach((p, k) => g += T(X(i), yb + 15 + k * 13, p, { f })); });
  g += et + xs.map((q, i) => `<rect data-t="${tip((o.pre || '') + q, [...B, ...L].map(s => [s.n, (s.f || o.ft)(s.v[i]), s.cs ? s.cs[i] : s.c]).concat(o.ap && B.length > 1 ? [['Total', (B[0].f || o.ft)(tot[i])]] : []))}" x="${(X(i) - pw / 2).toFixed(1)}" y="0" width="${pw.toFixed(1)}" height="${H - 1}" fill="transparent"/>`).join('');
  return (o.sinLey ? '' : ley([...B, ...L], o.izq ? 'iz' : '')) + `<div class="${W > W0 ? 'corre' : ''}"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc([...B, ...L].map(s => s.n).join(', '))}">${g}</svg></div>`;
}
/* Barras horizontales. o: {noms, s:[{n,c,v}], ap, ft, fi (etiqueta interior), tot, eje (formato), tx, sinLey} */
function barH(W, H, o) {
  const hl = o.sinLey ? 0 : 26; H -= hl; const N = o.noms.length || 1, S1 = o.s, L = Math.min(W * .32, Math.max(...o.noms.map(n => n.length), 4) * 7 + 12), Pb = (o.eje ? 20 : 4) + (o.tx ? 20 : 0), al = Math.min(o.alto || 46, (H - Pb - 4) / N);
  const tt = o.noms.map((_, i) => S1.reduce((a, s) => a + Math.max(0, s.v[i] || 0), 0)), v = o.ap ? tt : S1.flatMap(s => s.v.map(x => x || 0)), hi = Math.max(0, ...v) || 1, lo = Math.min(0, ...v), R = o.ap && !o.tot ? 14 : 62, iz = lo < 0 ? 56 : 0;
  const tk = o.eje ? escala(0, hi, 3) : null, mx = tk ? tk[tk.length - 1] : hi, x = q => L + iz + (q - lo) / (mx - lo) * (W - L - R - iz), g1 = al * .78 / (o.ap ? 1 : S1.length); let g = '';
  if (tk) for (const q of tk) g += `<line x1="${x(q)}" x2="${x(q)}" y1="0" y2="${al * N}" stroke="#D9D9D9" stroke-dasharray="1 4"/>` + T(x(q), al * N + 14, o.eje(q), { f: 10.7 });
  o.noms.forEach((n, i) => { const y = i * al + al * .11; let a = 0; g += T(L - 8, y + al * .39 + 4, corta(n, Math.floor((L - 8) / 6.6)), { a: 'end' });
    S1.forEach((s, j) => { const q = s.v[i]; if (q == null || !isFinite(q)) return;
      if (o.ap) { const x0 = x(a), x1 = x(a + Math.max(0, q)); a += Math.max(0, q); g += `<rect x="${x0}" y="${y}" width="${Math.max(0, x1 - x0)}" height="${g1}" fill="${s.c}"/>`; const t = (o.fi || o.ft)(q); if (x1 - x0 > t.length * 6 + 6) g += T((x0 + x1) / 2, y + g1 / 2 + 4, t, { f: 10.7, c: '#fff', b: 1 }); return; }
      const x0 = x(0), x1 = x(q), yy = y + g1 * j; g += `<rect x="${Math.min(x0, x1)}" y="${yy}" width="${Math.abs(x1 - x0)}" height="${g1}" fill="${s.c}"/>` + T(q < 0 ? x1 - 5 : x1 + 6, yy + g1 / 2 + 4, (o.fi || o.ft)(q), { a: q < 0 ? 'end' : 'start', f: o.fl || 10.7, c: '#374151' }); });
    if (o.tot && tt[i]) g += T(x(tt[i]) + 6, y + g1 / 2 + 4, o.ft(tt[i]), { a: 'start', b: 1, f: 11.5 });
    g += `<rect data-t="${tip(n, S1.map(s => [s.n, o.ft(s.v[i]), s.c]).concat(o.ap && S1.length > 1 ? [['Total', o.ft(tt[i])]] : []))}" x="0" y="${i * al}" width="${W}" height="${al}" fill="transparent"/>`; });
  if (o.tx) g += T((L + W) / 2, Math.min(H - 4, al * N + Pb - 3), o.tx, { f: 13, c: '#252423' });
  return (o.sinLey ? '' : ley(S1)) + `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(S1.map(s => s.n).join(', '))}">${g}</svg>`;
}
function cascada(W, H, p) { // [nombre, valor]; la primera barra es la utilidad anterior y se agrega el Total
  let a = 0; const b = p.map(([n, v]) => { const r = [a, a + v]; a += v; return { n, v, r, c: v >= 0 ? VERDE : ROJO }; }); b.push({ n: 'Total', v: a, r: [0, a], c: NAVY });
  const q = b.flatMap(z => z.r), hi = Math.max(0, ...q), lo = Math.min(0, ...q), Pt = 24, Pb = 44, y = v => Pt + (hi - v) / ((hi - lo) || 1) * (H - Pt - Pb - (lo < 0 ? 16 : 0)), Pl = 28, pw = (W - Pl) / b.length, w = pw * .8; let g = T(12, H / 2 - 10, 'USD', { r: -90, f: 12.5, c: '#252423' });
  b.forEach((z, i) => { const x = Pl + pw * (i + .5) - w / 2, t = Math.min(y(z.r[0]), y(z.r[1])), h = Math.abs(y(z.r[0]) - y(z.r[1]));
    g += `<rect x="${x}" y="${t}" width="${w}" height="${Math.max(1, h)}" fill="${z.c}"/>` + T(x + w / 2, z.v < 0 ? t + h + 15 : t - 7, usd(z.v), { c: '#374151' });
    if (i < b.length - 1) g += `<line x1="${x + w}" x2="${x + pw}" y1="${y(z.r[1])}" y2="${y(z.r[1])}" stroke="#B3B0AD"/>`;
    partir(z.n, Math.floor(pw / 6.4)).forEach((l, k) => g += T(x + w / 2, H - 24 + k * 14, l)); g += `<rect data-t="${tip(z.n, [['USD', usd(z.v), z.c]])}" x="${x}" y="0" width="${w}" height="${H}" fill="transparent"/>`; });
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Puente de utilidad">${g}</svg>`;
}
document.addEventListener('pointermove', e => {
  const r = e.target.closest?.('[data-t]'), g = $('globo'); if (!r) { g.hidden = true; return; }
  g.innerHTML = tips[r.dataset.t]; g.hidden = false;
  g.style.left = Math.max(4, Math.min(e.clientX + 14, innerWidth - g.offsetWidth - 8)) + 'px';
  g.style.top = Math.max(4, Math.min(e.clientY + 14, innerHeight - g.offsetHeight - 8)) + 'px';
});
addEventListener('scroll', () => { $('globo').hidden = true; }, true);
