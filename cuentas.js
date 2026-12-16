'use strict';
/* Usuarios y claves. La pagina manda cada cambio cifrado a un buzon en GitHub;
   la PC de la oficina lo descifra, comprueba quien lo pide y lo aplica. La clave escrita nunca sale del navegador. */
const MIN = 14;
const azar = n => crypto.getRandomValues(new Uint8Array(n));
const utf = s => new TextEncoder().encode(s);

async function derivar(clave, sal, iter) {
  const pk = await S.importKey('raw', utf(clave), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: iter, salt: sal }, pk, 512));
}
async function firmar(llave, datos) {
  const k = await S.importKey('raw', llave, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await S.sign('HMAC', k, datos));
}
async function enviar(tipo, datos) {
  if (!P.token || !P.pub) throw new Error('Falta activar esta función en la PC de la oficina.');
  // 1) el pedido va firmado con la llave del usuario que lo hace
  const cuerpo = JSON.stringify({ id: SES.id, n: aB64(azar(16)), t: Math.floor(Date.now() / 1000), tipo, ...datos });
  const sobre = utf(JSON.stringify({ c: cuerpo, f: aB64(await firmar(SES.kek.slice(32), utf('pedido|' + cuerpo))) }));
  // 2) y cifrado para que solo lo lea la PC de la oficina
  const k = azar(64), iv = azar(16);
  const ak = await S.importKey('raw', k.slice(0, 32), 'AES-CBC', false, ['encrypt']);
  const ct = new Uint8Array(await S.encrypt({ name: 'AES-CBC', iv }, ak, sobre));
  const mac = await firmar(k.slice(32), junta(iv, ct));
  const rsa = await S.importKey('jwk', { kty: 'RSA', n: P.pub.n, e: P.pub.e, alg: 'RSA-OAEP-256', ext: true }, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const kc = new Uint8Array(await S.encrypt({ name: 'RSA-OAEP' }, rsa, k));
  const body = 'TW1:' + [kc, iv, ct, mac].map(aB64).join(':');
  const r = await fetch(P.buzon, { method: 'POST', headers: { Authorization: 'Bearer ' + P.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: JSON.stringify({ body }) });
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error('GitHub no aceptó el cambio. El permiso pudo haber vencido: avisa al administrador.');
  if (!r.ok) throw new Error('No se pudo enviar el cambio. Inténtalo de nuevo.');
}
function revisar(clave, rep, usuario) {
  if (clave !== rep) return 'Las dos claves no coinciden.';
  if (clave.length < MIN) return `Usa al menos ${MIN} caracteres. Puede ser una frase.`;
  const c = clave.toLowerCase();
  if (new Set(c).size < 7 || /123456|abcdef|qwerty|viesfrut|contrase|password/.test(c) || (usuario && c.includes(usuario))) return 'Esa clave es fácil de adivinar. Elige otra.';
  return '';
}
function generar() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = '';
  while (s.length < 12) for (const b of azar(40)) if (b < 248 && s.length < 12) s += a[b % 31];
  return s.replace(/(.{4})(?!$)/g, '$1-');
}
const ESPERA = 'Enviado. Se aplica en unos 5 a 10 minutos, siempre que la PC de la oficina esté encendida.';
const dlg = $('ventana');
function ventana(titulo, html) { dlg.innerHTML = `<h2>${titulo}</h2>${html}<p class="msj" role="status"></p><div class="pie"><button type="button" data-cerrar>Cerrar</button></div>`; if (!dlg.open) dlg.showModal(); }
const decir = (t, ok) => { const m = dlg.querySelector('.msj'); m.textContent = t; m.className = 'msj ' + (ok ? 'bien' : 'mal'); };
dlg.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) dlg.close(); });
dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
async function ocupado(b, f) { // evita envios dobles
  const t = b.textContent; b.disabled = true; b.textContent = 'Enviando…'; decir('', true);
  try { await f(); } catch (x) { decir(x instanceof TypeError ? 'No hay conexión con GitHub. Inténtalo de nuevo.' : x.message); }
  if (b.isConnected) { b.disabled = false; b.textContent = t; }
}
const dosClaves = `<label>Clave nueva<input name="c1" type="password" autocomplete="new-password" required></label><label>Repite la clave nueva<input name="c2" type="password" autocomplete="new-password" required></label>
  <button type="button" class="enlace" data-generar>Crear una clave segura</button><p class="clave" hidden></p><p class="ayuda">Mínimo ${MIN} caracteres. Puede ser una frase que solo tú conozcas.</p>`;
dlg.addEventListener('click', e => {
  if (!e.target.closest('[data-generar]')) return;
  const f = e.target.closest('form'), c = generar(), p = f.querySelector('.clave');
  f.c1.value = f.c2.value = c; p.hidden = false; p.textContent = 'Anótala ahora: ' + c;
});

function verClave() {
  ventana('Cambiar mi clave', `<form id="fClave"><label>Clave actual<input name="c0" type="password" autocomplete="current-password" required></label>${dosClaves}<button class="principal">Cambiar clave</button></form>`);
  $('fClave').addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target;
    ocupado(f.querySelector('.principal'), async () => {
      const m = revisar(f.c1.value, f.c2.value, P.u); if (m) throw new Error(m);
      const act = await derivar(f.c0.value, b64(SES.sal), SES.iter);
      if (aB64(act) !== aB64(SES.kek)) throw new Error('La clave actual no es correcta.');
      const sal = azar(16), kek = await derivar(f.c1.value, sal, SES.iter);
      await enviar('clave', { salt: aB64(sal), kek: aB64(kek) });
      f.hidden = true; decir(ESPERA + ' Mientras tanto sigue funcionando la clave anterior.', true);
    });
  });
}
function verUsuarios() {
  const filas = P.lista.map(x => `<tr><td>${esc(x.u)}${x.u === P.u ? ' (tú)' : ''}</td><td>${x.a ? 'Administrador' : 'Solo ver'}</td><td>${x.u === P.u ? '' : `<button type="button" class="enlace" data-rest="${esc(x.u)}">Nueva clave</button> <button type="button" class="enlace mal" data-quitar="${esc(x.u)}">Quitar</button>`}</td></tr>`).join('');
  ventana('Usuarios', `<table class="lista"><thead><tr><th scope="col">Usuario</th><th scope="col">Permiso</th><th scope="col">Acciones</th></tr></thead><tbody>${filas}</tbody></table><button type="button" class="principal" data-agregar>Agregar usuario</button>`);
}
function formUsuario(nombre) { // nombre = restablecer clave; vacio = usuario nuevo
  ventana(nombre ? `Nueva clave para ${esc(nombre)}` : 'Agregar usuario', `<form id="fUsr">${nombre ? '' : '<label>Nombre de usuario<input name="u" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="gerencia" required></label>'}${dosClaves}
    ${nombre ? '' : '<label class="marca"><input name="a" type="checkbox"> También puede administrar usuarios</label>'}<button class="principal">${nombre ? 'Guardar clave' : 'Agregar'}</button> <button type="button" class="enlace" data-volver>Volver</button></form>`);
  $('fUsr').addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target;
    ocupado(f.querySelector('.principal'), async () => {
      const u = nombre || f.u.value.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) throw new Error('El usuario lleva de 3 a 30 letras sin tildes, números, punto o guion.');
      if (!nombre && P.lista.some(x => x.u === u)) throw new Error('Ese usuario ya existe.');
      const m = revisar(f.c1.value, f.c2.value, u); if (m) throw new Error(m);
      const sal = azar(16), kek = await derivar(f.c1.value, sal, SES.iter);
      await enviar(nombre ? 'restablecer' : 'agregar', { u, a: !nombre && f.a.checked, salt: aB64(sal), kek: aB64(kek) });
      f.hidden = true; decir(`${ESPERA} Entrégale a ${u} su usuario y su clave en persona.`, true);
    });
  });
}
dlg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('agregar' in b.dataset) formUsuario('');
  else if ('volver' in b.dataset) verUsuarios();
  else if (b.dataset.rest) formUsuario(b.dataset.rest);
  else if (b.dataset.quitar) {
    if (b.dataset.ok) ocupado(b, async () => { await enviar('quitar', { u: b.dataset.quitar }); b.closest('tr').remove(); decir(ESPERA, true); });
    else { b.dataset.ok = 1; b.textContent = '¿Confirmas quitarlo?'; }
  }
});
$('bUsuarios').addEventListener('click', verUsuarios);
$('bClave').addEventListener('click', verClave);
function prepararCuentas() { $('bUsuarios').hidden = !(P.a && P.lista); $('bClave').hidden = !P.u; }
