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
async function inflar(u) { // los datos viajan comprimidos
  if (u[0] !== 0x1f || u[1] !== 0x8b) return u;
  if (typeof DecompressionStream === 'undefined') throw new Error('viejo');
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function cargar(f, id, kek) {
  const e = f.usuarios.find(x => x.id === id);
  if (!e) throw new Error('clave');
  D = leer(await inflar(await abrir(await abrir(kek, e), f)));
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
    $('aviso').textContent = x.message === 'clave' ? 'Usuario o contraseña incorrectos.' : x.message === 'viejo' ? 'Tu navegador es antiguo. Actualízalo para ver el tablero.' : 'No se pudo cargar el tablero. Revisa tu conexión e inténtalo de nuevo.';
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
const PEST = ['Inicio', '1. Tablero gerencial', '2. Precio histórico y ventas', '3. Rentabilidad por finca', '4. Costos consolidados', '5. Productividad y eficiencia', '6. Detalle · Labores de campo', '7. Detalle · Empaque y cosecha', '8. Detalle · Materiales y servicios'];
const est = { p: 0, s: null, w: null, h: 'T', r: 'T', c: 'T' }; // w: semana elegida; s: semana que usa la hoja abierta
let SEM, FIN, ULT, PMAX; // PMAX: última semana con datos de cada hoja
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
const con = (x, f) => x == null || !isFinite(x) ? '' : f(x);
const usd = x => con(x, v => (Math.round(v) < 0 ? '-$' : '$') + N0.format(Math.abs(Math.round(v))));
const us2 = x => con(x, v => (v <= -0.005 ? '-$' : '$') + N2.format(Math.abs(v)));
const ent = x => con(x, v => N0.format(v)), de2 = x => con(x, v => N2.format(v));
const pct = x => con(x, v => N1.format(v * 100) + '%'), psg = x => con(x, v => (v > 0 ? '+' : '') + N1.format(v * 100) + '%');
const cor = x => Math.abs(x) >= 1e4 ? (x < 0 ? '-' : '') + '$' + N0.format(Math.abs(x) / 1000) + ' mil' : usd(x);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const us3 = x => con(x, v => (v <= -0.0005 ? '-$' : '$') + nf(3).format(Math.abs(v))), de3 = x => con(x, v => nf(3).format(v)), de1 = x => con(x, v => N1.format(v));
const par = f => x => x != null && x < 0 && f(x)[0] === '-' ? `(${f(x).slice(1)})` : f(x); // negativos entre paréntesis
const pce = x => con(x, v => N1.format(v * 100) + ' %'), pc0 = x => con(x, v => N0.format(v * 100) + '%');
const cero = (x, f) => x ? f(x) : '';
const rango = s => Array.from({ length: s }, (_, i) => i + 1);
const enF = (fs, f) => !fs || fs.includes(f);
const hasDe = set => [...set].reduce((a, i) => a + (D.fincas[i]?.has || 0), 0);
const varc = (a, b) => b ? (a - b) / Math.abs(b) : null;
const nomF = i => D.fincas[i].n;
const semA = () => est.s === 'A' ? ULT : +est.s;
const semsSel = () => est.s === 'A' ? SEM : [+est.s];
const cuadrillas = () => [...new Set(D.det.cu)].filter(c => c >= 0).map(c => [c, D.det.cu.map((q, i) => q === c ? i : -1).filter(i => i >= 0)]);
const sel = () => est.p === 2 ? null : est.p === 7 ? (est.c === 'T' ? null : cuadrillas().find(x => x[0] === +est.c)[1]) : est.h === 'T' ? null : [+est.h];
const visibles = () => D.fincas.map((f, i) => i).filter(i => !D.fincas[i].oculta && enF(sel(), i));
const conHas = () => D.fincas.map((f, i) => i).filter(i => D.fincas[i].has > 0 && enF(sel(), i));
