// Lo que comparten todas las secciones: datos, dinero, fechas, ventanas y guardado.
// Las ventas, los costos y los gastos son privados: solo la cuenta admin puede leerlos (firestore.rules).
const $ = id => document.getElementById(id);
const AC = {};              // acciones de los botones: <button data-ac="nombre"> llama a AC.nombre(boton)
const E = {                 // estado del panel
  sec: 'inicio',
  productos: [], costos: {}, calc: {}, ventas: [], gastos: [],
  listo: { productos: false, costos: false, ventas: false, gastos: false },
  mes: '',                  // mes que se está viendo, 'AAAA-MM'
};
const CATS = [['Prostéticos', 'Prostéticos'], ['Complementos', 'Complementos'], ['Materiales', 'Materiales'], ['Servicios', 'Servicios']];
// Cada venta cuenta como un paquete. El segundo texto es lo que se pregunta al elegirla.
const ENTREGAS = { personal: ['Entrega personal', '¿En dónde?', 'Ej. Metro Chapultepec'], paqueteria: ['Paquetería', '¿Cuál paquetería o número de guía?', 'Ej. Estafeta'], uber: ['Uber o Didi', '¿A dónde va?', 'Ej. Colonia Roma'], otro: ['Otro', '¿Cómo se entrega?', 'Ej. Pasa al taller'] };
const entregaDe = v => ENTREGAS[v.entrega] ? ENTREGAS[v.entrega][0] : '';
const PAGOS = { efectivo: 'Efectivo', transferencia: 'Transferencia', tarjeta: 'Tarjeta' };
const PINTADO = 50;         // lo que se cobra por el pre-pigmentado, igual que en la tienda

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sinAcentos = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const red = n => Math.round(n * 100) / 100;
const num = v => red(parseFloat(String(v).replace(/[^\d.]/g, '')) || 0);
const pesos = n => (n < 0 ? '−' : '') + '$' + Math.abs(red(n)).toLocaleString('es-MX', { maximumFractionDigits: 2 });
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const bonito = s => { s = String(s || '').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };

// ---- Fechas (siempre las del aparato, no UTC) ----
const p2 = n => String(n).padStart(2, '0');
const isoDe = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hoy = () => isoDe(new Date());
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const mesDe = f => f.slice(0, 7);
const mesMas = (m, n) => { const [a, b] = m.split('-').map(Number); const d = new Date(a, b - 1 + n, 1); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; };
const mesNombre = m => MESES[+m.slice(5) - 1];
const diaNombre = f => {
  if (f === hoy()) return 'Hoy';
  const d = new Date(f + 'T12:00:00');
  return `${bonito(DIAS[d.getDay()])} ${d.getDate()} de ${MESES[d.getMonth()]}`;
};
// Cuándo se entrega, para el cliente: siempre con el día completo, nunca «Hoy»
const horaBonita = h => { const [a, b] = h.split(':').map(Number); return `${a % 12 || 12}:${p2(b)} ${a < 12 ? 'am' : 'pm'}`; };
const cuandoEntrega = v => { if (!v.entDia) return ''; const d = new Date(v.entDia + 'T12:00:00'); return `${bonito(DIAS[d.getDay()])} ${d.getDate()} de ${MESES[d.getMonth()]}${v.entHora ? ', ' + horaBonita(v.entHora) : ''}`; };
const preguntaDia = k => k === 'paqueteria' ? '¿Qué día se envía?' : '¿Qué día se entrega?';
const PRIMER_MES = `${new Date().getFullYear() - 1}-01`;   // se cargan este año y el anterior
E.mes = mesDe(hoy());

// ---- Fotos: se piden en versión ligera ----
function foto(p, clase = 'foto') {
  const u = (p.images && p.images[0]) || p.image;
  if (!u) return `<span class="${clase}">${esc(p.icon || '📦')}</span>`;
  let ligera = u;
  if (u.startsWith('imagenes/')) ligera = '/' + u.replace(/\.(png|jpe?g)$/i, '.webp');
  else if (u.includes('res.cloudinary.com/') && u.includes('/image/upload/v')) ligera = u.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_400/');
  return `<span class="${clase}"><img src="${esc(ligera)}" data-original="${esc(u.startsWith('imagenes/') ? '/' + u : u)}" alt="" loading="lazy"></span>`;
}
document.addEventListener('error', e => {
  const i = e.target;
  if (i.tagName !== 'IMG' || !i.dataset.original) return;
  if (i.dataset.fallo) { i.remove(); return; }
  i.dataset.fallo = 1; i.src = i.dataset.original;
}, true);

// ---- Pagos ----
// Una venta con anticipo guarda abonos: [{ monto, pago, fecha }], y el primero es el anticipo.
// Sin abonos, la venta se pagó completa (así están todas las de antes).
const abonosDe = v => Array.isArray(v.abonos) ? v.abonos : [];
const anticipoNormal = () => Math.min(99, Math.max(1, E.calc.anticipo || 50));     // % que pide de anticipo
const opcionesAnticipo = () => [...new Set([30, 50, 70, anticipoNormal()])].sort((a, b) => a - b);
const parteDe = (total, por) => Math.round(total * por / 100);
const nombreAbono = (n, resta, cuantosHay) => n === 0 ? 'Anticipo' : resta <= 0 && n === cuantosHay - 1 ? 'Pago final' : 'Abono';
const porCobrar = () => E.ventas.filter(v => cuentas(v).resta > 0).sort((a, b) => a.fecha.localeCompare(b.fecha));

// ---- Cuentas de una venta ----
// El costo se guarda con la venta; si ese día no se sabía, se usa el que haya ahora en el catálogo.
const costoDe = it => it.costo ?? E.costos[it.pid] ?? null;
function cuentas(v) {
  const items = v.items || [], extras = v.extras || [];
  const sub = red(items.reduce((s, i) => s + i.precio * i.cant, 0) + extras.reduce((s, x) => s + x.monto, 0));
  const total = red(Math.max(0, sub - (v.descuento || 0)));
  const costo = red(items.reduce((s, i) => s + (costoDe(i) || 0) * i.cant, 0) + extras.reduce((s, x) => s + (x.costo || 0), 0));
  const ab = abonosDe(v), pagado = ab.length ? red(ab.reduce((s, a) => s + a.monto, 0)) : total;
  return {
    pagado, resta: red(Math.max(0, total - pagado)),
    sub, total, costo, gana: red(total - costo),
    piezas: items.reduce((s, i) => s + i.cant, 0),
    faltan: items.filter(i => costoDe(i) == null).map(i => i.pid),
  };
}
const nombreItem = i => bonito(i.nombre) + (i.pintado ? ' pre-pigmentado' : '');
const textoVenta = v => [...(v.items || []).map(i => (i.cant > 1 ? i.cant + ' × ' : '') + nombreItem(i)), ...(v.extras || []).map(x => x.nombre)].join(', ');

// ---- Avisos y ventanas ----
let relojBrindis;
function brindis(txt, mal) {
  const b = $('brindis');
  b.textContent = txt; b.className = 'brindis on' + (mal ? ' mal' : '');
  clearTimeout(relojBrindis); relojBrindis = setTimeout(() => b.classList.remove('on'), mal ? 6000 : 2800);
}
function ventana(html) {
  const d = $('dlg');
  d.innerHTML = `<div class="dl">${html}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
AC.cierra = () => $('dlg').close();
$('dlg').addEventListener('click', e => { if (e.target === e.currentTarget && !e.currentTarget.querySelector('form')) e.currentTarget.close(); });
function confirmar(titulo, texto, boton) {
  return new Promise(ok => {
    ventana(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="par"><button class="btn" data-ac="cierra">Cancelar</button><button class="btn btn-peligro" id="dlgSi">${esc(boton)}</button></div>`);
    const d = $('dlg');
    $('dlgSi').onclick = () => { d.close(); ok(true); };
    d.addEventListener('close', () => ok(false), { once: true });
  });
}

// ---- Guardar ----
// Sin internet Firestore deja el cambio en el aparato y lo manda después. Por eso no se espera para siempre.
let conCopiaLocal = false;
function guardar(promesa) {
  let ya = false;
  promesa.then(() => { ya = true; }, e => { ya = true; brindis(porQue(e), true); });
  return Promise.race([promesa.then(() => true), new Promise(r => setTimeout(() => {
    if (ya) return;
    brindis(conCopiaLocal ? 'No hay internet. Se guardará solo cuando vuelva.' : 'No hay internet. No cierres esta página hasta que vuelva.', true);
    r(true);
  }, navigator.onLine ? 7000 : 300))]).catch(() => false);
}
const porQue = e => e && e.code === 'permission-denied'
  ? 'Firebase no dejó guardar. Falta publicar las reglas nuevas.'
  : 'No se pudo guardar. Revisa el internet e intenta otra vez.';

// ---- Mes ----
function pintaMes() {
  const ult = mesDe(hoy());
  document.querySelectorAll('[data-mes]').forEach(m => {
    m.innerHTML = `<button data-ac="mesAtras" aria-label="Mes anterior" ${E.mes <= PRIMER_MES ? 'disabled' : ''}>‹</button><b>${bonito(mesNombre(E.mes))} ${E.mes.slice(0, 4)}</b><button data-ac="mesAdelante" aria-label="Mes siguiente" ${E.mes >= ult ? 'disabled' : ''}>›</button>`;
  });
}
AC.mesAtras = () => { E.mes = mesMas(E.mes, -1); pinta(); };
AC.mesAdelante = () => { E.mes = mesMas(E.mes, 1); pinta(); };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-ac]');
  if (b && !b.disabled && AC[b.dataset.ac]) AC[b.dataset.ac](b);
});
