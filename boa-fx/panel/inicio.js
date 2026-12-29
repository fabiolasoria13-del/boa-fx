// Entrar, salir, escuchar los datos y cambiar de sección. Va al final porque usa todo lo demás.
const PINTA = { inicio: pintaInicio, cotizar: pintaCotizar, vender: pintaVender, ventas: pintaVentas, ganancias: pintaGanancias, catalogo: pintaCatalogo, gastos: pintaGastos };
function pinta() { pintaMes(); PINTA[E.sec](); if (E.sec !== 'vender') pintaTotales(); }
function ir(sec) {
  E.sec = PINTA[sec] ? sec : 'inicio';
  document.querySelectorAll('.sec').forEach(s => { s.hidden = s.id !== 'sec-' + E.sec; });
  document.querySelectorAll('#menu [data-sec]').forEach(b => { const on = b.dataset.sec === E.sec; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  document.querySelector('.menu-mas').classList.toggle('on', ['ventas', 'catalogo', 'gastos'].includes(E.sec));
  history.replaceState(null, '', '#' + E.sec);
  window.scrollTo(0, 0); pinta();
}
AC.masSecciones = () => ventana(`<h2>Más</h2><div class="mas">${[...document.querySelectorAll('#menu .extra')].map(b => `<button class="btn" data-ac="ir" data-sec="${b.dataset.sec}">${b.querySelector('svg').outerHTML}${b.querySelector('span').textContent}</button>`).join('')}</div><button class="btn" data-ac="cierra">Cerrar</button>`);
AC.ir = b => { if ($('dlg').open) $('dlg').close(); document.activeElement?.blur(); ir(b.dataset.sec); };

AC.ayuda = () => ventana(`<h2>Cómo se usa</h2><ol>
  <li><b>Inicio:</b> escribe o toca lo que vendiste y se abre la venta. También ves cómo va el día.</li>
  <li><b>Vender:</b> toca lo que se llevó el cliente, di si pagó todo o solo un anticipo, y presiona «Registrar venta».</li>
  <li><b>Cotizar:</b> elige a cuáles de tus piezas se parece lo que te piden, y te da un precio estimado para tu cliente.</li>
  <li><b>Ventas:</b> aquí queda cada venta por día. Arriba ves lo que falta por cobrar. Toca una venta para corregirla, borrarla o mandar el recibo.</li>
  <li><b>Ganancias:</b> cuánto vendiste, cuánto te quedó y cómo vas contra otros meses.</li>
  <li><b>Catálogo:</b> cambia precios, fotos y costos. Lo que cambies se ve en la tienda, menos los costos.</li>
  <li><b>Gastos:</b> anota renta, envíos o publicidad para que tu ganancia salga bien.</li></ol>
  <button class="btn btn-rojo btn-grande" data-ac="cierra">Entendido</button>`);

// ---- Datos en vivo ----
let sueltas = [];
function escucha() {
  const falla = que => e => {
    console.error(que, e);
    $('avisoReglas').hidden = false;
    $('avisoReglas').textContent = e.code === 'permission-denied'
      ? 'Firebase no deja ver tus ventas todavía. Falta publicar las reglas nuevas, o entraste con otra cuenta.'
      : 'No se pudieron cargar tus datos. Revisa el internet y vuelve a abrir el panel.';
  };
  const oye = (consulta, que, usa) => sueltas.push(consulta.onSnapshot(s => { usa(s); E.listo[que] = true; pinta(); }, falla(que)));
  const lista = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  oye(db.collection('productos'), 'productos', s => { E.productos = lista(s).filter(p => p.name); });
  oye(db.collection('negocio').doc('costos'), 'costos', s => { E.costos = s.data() || {}; });
  sueltas.push(db.collection('negocio').doc('calculadora').onSnapshot(s => { E.calc = s.data() || {}; pinta(); }, falla('calculadora')));
  oye(db.collection('ventas').where('fecha', '>=', PRIMER_MES + '-01'), 'ventas', s => { E.ventas = lista(s); });
  oye(db.collection('gastos').where('fecha', '>=', PRIMER_MES + '-01'), 'gastos', s => { E.gastos = lista(s); });
}

// ---- Entrar y salir ----
// La sesión se cierra sola tras 12 horas sin usar el panel. Sin internet no se cierra: no podría volver a entrar para vender.
const LIMITE = 12 * 3600e3, USO = 'boafx_uso';
const ultimoUso = () => { try { return +localStorage.getItem(USO) || 0; } catch (e) { return 0; } };
const anotaUso = () => { try { localStorage.setItem(USO, Date.now()); } catch (e) {} };
const vencida = () => { const u = ultimoUso(); return u > 0 && Date.now() - u > LIMITE; };
let cerrando = false;
// Primero manda lo que falte por guardar. Si no se puede, no cierra: así nunca se pierde una venta.
async function cierraSesion() {
  if (cerrando) return false;
  cerrando = true;
  const listo = await Promise.race([db.waitForPendingWrites().then(() => true, () => false), new Promise(r => setTimeout(() => r(false), 6000))]);
  if (!listo) { cerrando = false; return false; }
  sueltas.forEach(f => f()); sueltas = [];
  await firebase.auth().signOut();
  try { localStorage.removeItem(USO); } catch (e) {}
  // Borra del aparato la copia de ventas y costos
  try { await db.terminate(); await db.clearPersistence(); } catch (e) {}
  location.replace('/panel');
  return true;
}
const revisaSesion = () => { if (!$('app').hidden && navigator.onLine && vencida()) cierraSesion(); };
let anotado = 0;
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => {
  if ($('app').hidden || Date.now() - anotado < 30000) return;
  if (vencida()) { revisaSesion(); return; }
  anotado = Date.now(); anotaUso();
}, true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) revisaSesion(); });
window.addEventListener('online', revisaSesion);
setInterval(revisaSesion, 60000);
db.enablePersistence({ synchronizeTabs: true }).then(() => { conCopiaLocal = true; }).catch(() => {}).finally(() => {
  firebase.auth().onAuthStateChanged(async u => {
    if (u && vencida() && navigator.onLine && await cierraSesion()) return;
    document.body.classList.remove('cargando');
    $('entrar').hidden = !!u; $('app').hidden = !u;
    sueltas.forEach(f => f()); sueltas = [];
    if (u) { if (!ultimoUso()) anotaUso(); escucha(); ir(location.hash.slice(1)); }
  });
});
const ERRORES = { 'auth/too-many-requests': 'Muchos intentos seguidos. Espera unos minutos.', 'auth/network-request-failed': 'No hay internet. Intenta otra vez.' };
$('formEntrar').addEventListener('submit', async e => {
  e.preventDefault();
  $('entError').hidden = true; $('entBtn').disabled = true; $('entBtn').textContent = 'Entrando…';
  anotaUso();
  try { await firebase.auth().signInWithEmailAndPassword($('entCorreo').value.trim(), $('entClave').value); $('entClave').value = ''; }
  catch (err) { $('entError').textContent = ERRORES[err.code] || 'El correo o la contraseña no son correctos.'; $('entError').hidden = false; }
  $('entBtn').disabled = false; $('entBtn').textContent = 'Entrar';
});
AC.olvide = async () => {
  const c = $('entCorreo').value.trim();
  if (!c) { brindis('Primero escribe tu correo.', true); $('entCorreo').focus(); return; }
  try { await firebase.auth().sendPasswordResetEmail(c); } catch (e) { if (e.code !== 'auth/user-not-found') { brindis(ERRORES[e.code] || 'No se pudo mandar el correo.', true); return; } }
  brindis('Si ese correo tiene cuenta, te llegará un mensaje para cambiar la contraseña.');
};
AC.salir = async () => {
  if (!await confirmar('¿Salir del panel?', 'Para volver a entrar vas a necesitar tu correo y contraseña.', 'Salir')) return;
  const borrador = sessionStorage.getItem('boafx_venta');
  sessionStorage.removeItem('boafx_venta');
  if (await cierraSesion()) return;
  if (borrador) sessionStorage.setItem('boafx_venta', borrador);
  brindis('Todavía hay cambios sin guardar. Conéctate a internet y vuelve a tocar Salir.', true);
};
