// La cotización y el recibo se mandan como imagen. Se dibujan aquí mismo, en el aparato: no se suben a ningún lado.
const IMG = { an: 1080, m: 64, negro: '#000', marfil: '#EDE8DC', gris: '#B9B0A5', rojo: '#CF0E0A' };
// Aviso (normas) que acompaña el recibo de cada venta. Si ella lo cambia, se guarda en negocio/calculadora.
const AVISO = `⚠️ *Importante, leer y avisar si existe alguna duda* ⚠️

Para entregas personales manejo un tiempo de tolerancia máximo de 15 minutos después de la hora acordada.

Si después de ese tiempo no llegas o cambias el horario sobre la marcha, me retiraré del punto de entrega y tu pedido únicamente podrá enviarse por Uber/Didi/paquetería, con costo cubierto por el cliente.

El apartado no es reembolsable en caso de cancelación, retrasos excesivos o incumplimiento de la entrega, ya que se toma como compensación por tiempo, traslado y gastos generados.

Si deseas volver a apartar la pieza después de perder la entrega, deberá liquidarse nuevamente desde cero.

Gracias por respetar mi tiempo, trabajo y organización 💖`;
const aviso = () => E.calc.aviso ?? AVISO;
const cargaImg = (src, cors) => new Promise(ok => {
  const i = new Image(), fin = x => { clearTimeout(t); ok(x); }, t = setTimeout(() => ok(null), cors ? 4000 : 15000);
  if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => fin(i); i.src = src;
  // Si se cortó la conexión, lo intenta una vez más
  let otra = true; i.onerror = () => { if (!otra) return fin(null); otra = false; setTimeout(() => { i.src = src + (src.includes('?') ? '&' : '?') + 'r=1'; }, 300); };
});
const letra = (peso, px) => `${peso} ${px}px Outfit, sans-serif`, cartel = px => `400 ${px}px "Bebas Neue", sans-serif`;
function renglones(x, texto, ancho) {
  const l = [''];
  texto.split(/\s+/).forEach(p => { const j = (l[l.length - 1] + ' ' + p).trim(); if (l[l.length - 1] && x.measureText(j).width > ancho) l.push(p); else l[l.length - 1] = j; });
  // Una palabra larguísima se corta para que no se salga
  return l.map(t => { while (t.length > 3 && x.measureText(t).width > ancho) t = t.slice(0, -2) + '…'; return t; });
}
const fechaLarga = f => { const [a, m, d] = f.split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
const corto = n => n.split('//')[0].trim();

// Cada hoja mide 1080 de ancho por 1350 (4:5) y se dibuja al doble. WhatsApp encoge las imágenes muy altas:
// por eso las normas van en su propia hoja y ninguna pasa de 1920.
const DOBLE = 2, TOPE = 1920;
const lapiz = document.createElement('canvas').getContext('2d');      // solo para medir
function hojaNueva(alto) {
  const c = document.createElement('canvas'); c.width = IMG.an * DOBLE; c.height = Math.round(alto) * DOBLE;
  const x = c.getContext('2d'); x.scale(DOBLE, DOBLE); x.imageSmoothingQuality = 'high';
  x.fillStyle = IMG.negro; x.fillRect(0, 0, IMG.an, alto);
  return [c, x];
}
const letras = () => Promise.all([cartel(200), letra(400, 34), letra(500, 38), letra(600, 48)].map(f => document.fonts.load(f, 'Áé¡$0')));
function cabe(x, texto, ancho, tam) { do { x.font = cartel(tam -= 2); } while (x.measureText(texto).width > ancho && tam > 20); return tam; }
function derecha(x, texto, px, py) { x.textAlign = 'right'; x.fillText(texto, px, py); x.textAlign = 'left'; }
function degradado(x, y0, y1, pasos) { const g = x.createLinearGradient(0, y0, 0, y1); pasos.forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`)); return g; }
// ---- Textura ----
// La misma foto de textura hace dos cosas: se suma al fondo y «se come» la pintura de títulos, franjas y sellos.
let textura = null;
async function cargaTextura() {
  if (textura) return textura;
  const img = await cargaImg('/panel/grunge.jpg'); if (!img) return null;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) p[i + 3] = Math.max(0, Math.min(255, (p[i] - 44) * 3.4));
  x.putImageData(d, 0, 0);
  return textura = { img, mordida: c };
}
function fondoTextura(x, alto) {
  if (!textura) return;
  const { img } = textura, k = Math.max(IMG.an / img.width, alto / img.height);
  x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = .5; x.drawImage(img, (IMG.an - img.width * k) / 2, (alto - img.height * k) / 2, img.width * k, img.height * k); x.restore();
}
// Pinta en una capa aparte entre y0 y y1, le quita lo que marca la textura y la pone en la hoja
function gastado(x, y0, y1, fuerza, pinta) {
  y0 = Math.floor(y0); const c = document.createElement('canvas'); c.width = IMG.an * DOBLE; c.height = Math.ceil(y1 - y0) * DOBLE;
  const l = c.getContext('2d'); l.scale(DOBLE, DOBLE); l.translate(0, -y0); l.save(); pinta(l); l.restore();
  if (textura && !x.limpia) { l.globalCompositeOperation = 'destination-out'; l.globalAlpha = fuerza; const t = textura.mordida, k = IMG.an / t.height * 1.02; l.save(); l.translate(IMG.an, y0 - 40); l.rotate(Math.PI / 2); for (let i = 0; i < (y1 - y0 + 40) / (t.width * k); i++) l.drawImage(t, i * t.width * k, 0, t.width * k, t.height * k); l.restore(); }
  x.drawImage(c, 0, y0, IMG.an, c.height / DOBLE);
}
// Título de cartel, inclinado y gastado
const GIRO = -.045;
function titular(x, texto, tam, y) {
  gastado(x, y - tam, y + 80, .85, l => { l.translate(IMG.m - 4, y); l.rotate(GIRO); l.fillStyle = IMG.marfil; l.font = cartel(tam); l.fillText(texto, 0, 0); });
}
// Etiqueta: letras sobre una pincelada corta
function etiqueta(x, texto, px, y, tam, color = IMG.rojo, ink = '#fff') {
  x.font = cartel(tam); const w = x.measureText(texto).width + tam * .9, h = tam * 1.12;
  gastado(x, y - h - 60, y + 90, .6, l => {
    l.translate(px, y); l.rotate(GIRO); l.fillStyle = color; let s = texto.length * 97 + 7; const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
    l.beginPath(); l.moveTo(0, -h);
    for (let i = 0; i <= w; i += 12) l.lineTo(i, -h + (azar() - .5) * 6);
    for (let i = 0; i <= h; i += 5) l.lineTo(w + azar() * 26 - 4, -h + i);
    for (let i = w; i >= 0; i -= 12) l.lineTo(i, (azar() - .5) * 6);
    for (let i = h; i >= 0; i -= 5) l.lineTo(-azar() * 20, i - h);
    l.fill();
  });
  x.save(); x.translate(px, y); x.rotate(GIRO); x.fillStyle = ink; x.font = cartel(tam); x.fillText(texto, tam * .42, -h / 2 + tam * .36); x.restore();
  return w;
}
// Sello de tinta
function sello(x, lineas, cx, cy, tam) {
  x.font = cartel(tam); const w = Math.max(...lineas.map(t => x.measureText(t).width)) + tam * .7, h = lineas.length * tam * .86 + tam * .42;
  // Fondo oscuro para que se lea encima de la foto
  x.save(); x.translate(cx, cy); x.rotate(-.2); x.fillStyle = 'rgba(0,0,0,.72)'; x.fillRect(-w / 2, -h / 2, w, h); x.restore();
  gastado(x, cy - w / 2 - 40, cy + w / 2 + 40, .8, l => {
    l.translate(cx, cy); l.rotate(-.2); l.strokeStyle = l.fillStyle = '#FF2A1E'; l.lineWidth = tam * .085; l.strokeRect(-w / 2, -h / 2, w, h); l.lineWidth = tam * .025; l.strokeRect(-w / 2 + tam * .11, -h / 2 + tam * .11, w - tam * .22, h - tam * .22);
    l.textAlign = 'center'; l.font = cartel(tam); lineas.forEach((t, i) => l.fillText(t, 0, -h / 2 + tam * .21 + (i + .5) * tam * .86 + tam * .36));
  });
}
// Raya de brocha seca para separar renglones
function raya(x, y, n) {
  let s = n * 131 + 17; const azar = () => (s = s * 16807 % 2147483647) / 2147483647, { m, an } = IMG;
  x.fillStyle = 'rgba(237,232,220,.42)'; x.beginPath(); x.moveTo(m, y);
  for (let i = m; i <= an - m; i += 14) x.lineTo(i, y - .6 - azar() * 1.8);
  for (let i = an - m; i >= m; i -= 14) x.lineTo(i, y + .4 + azar() * 1.8);
  x.fill();
}
// Franja de pintura, como el FX del logo: orillas disparejas, siempre iguales
function brochazo(x, y, alto, color) {
  let s = 11; const azar = () => (s = s * 16807 % 2147483647) / 2147483647, an = IMG.an;
  const orilla = (y0, dir) => { const p = []; let d = 0; for (let i = -20; i <= an + 20; i += 9) { d = d * .8 + (azar() - .5) * 5; p.push([i, y0 + d + Math.sin(i / 170 + dir) * 5 - (i / an - .5) * 14]); } return p; };
  const arriba = orilla(y, 0), abajo = orilla(y + alto, 2);
  x.fillStyle = color; x.beginPath(); arriba.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); abajo.reverse().forEach(([a, b]) => x.lineTo(a, b)); x.fill();
  // Cerdas sueltas de la brocha
  for (let i = 0; i < 26; i++) { const lado = i % 2, a = azar() * an, l = 60 + azar() * 260, yy = (lado ? y + alto : y) - (a / an - .5) * 14 + (lado ? 1 : -1) * (5 + azar() * 9); x.globalAlpha = .35 + azar() * .5; x.fillRect(a, yy, l, 1 + azar() * 2.2); }
  x.globalAlpha = 1;
}
function franja(x, y, alto, f) {
  const claro = f.color === 'marfil', { m, an } = IMG; gastado(x, y - 40, y + alto + 40, .5, l => brochazo(l, y, alto, claro ? IMG.marfil : IMG.rojo));
  const ink = claro ? '#000' : '#fff', med = y + alto / 2;
  x.fillStyle = ink; x.font = cartel(82); x.fillText(f.et, m, med + (f.sub ? 8 : 29)); let ancho = x.measureText(f.et).width;
  if (f.sub) { x.font = letra(500, 32); x.fillText(f.sub, m, med + 54); ancho = Math.max(ancho, x.measureText(f.sub).width); }
  const t = cabe(x, f.valor, an - m * 2 - ancho - 40, 216); derecha(x, f.valor, an - m, med + t * .35);
}
// Dos cantidades lado a lado
function pareja(x, y, l) {
  const { m, an, marfil, gris } = IMG, w = (an - m * 2) / 2;
  l.forEach((f, i) => {
    const px = m + i * w + (i ? 36 : 0);
    if (i) { x.fillStyle = 'rgba(237,232,220,.28)'; x.fillRect(m + w, y + 8, 2, 150); }
    x.fillStyle = '#FF5B50'; x.font = cartel(42); x.fillText(f.et.toUpperCase(), px, y + 36);
    x.fillStyle = marfil; const t = cabe(x, f.valor, w - 50, 102); x.fillText(f.valor, px, y + 50 + t * .7);
    if (f.sub) { x.fillStyle = gris; x.font = letra(400, 26); x.fillText(renglones(x, f.sub, w - 44)[0], px, y + 160); }
  });
}
function pie(x, alto) {
  const { m, an, marfil, gris } = IMG, y = alto - 46;
  x.fillStyle = marfil; x.font = letra(600, 32); x.fillText('boafx.mx', m, y);
  x.fillStyle = gris; x.font = letra(400, 30); derecha(x, '@boa.fx   ·   WhatsApp 55 6482 1935', an - m, y);
}
function marca(x, logo) {
  if (logo) x.drawImage(logo, IMG.m - 12, 44, 380, 380 * logo.height / logo.width);
}
function fotoFondo(x, foto, dx, dy, ancho, fin) {
  if (!foto) return;
  const { an, negro } = IMG;
  x.globalAlpha = .82; x.drawImage(foto, dx, dy, ancho, foto.height * ancho / foto.width); x.globalAlpha = 1;
  x.fillStyle = degradado(x, 0, 230, [[0, .7], [1, 0]]); x.fillRect(0, 0, an, 230);
  x.fillStyle = degradado(x, fin - 520, fin, [[0, 0], [.45, .5], [.8, .92], [1, 1]]); x.fillRect(0, fin - 520, an, 521);
  x.fillStyle = negro; x.fillRect(0, fin, an, TOPE);
}
// La cara sale de la sombra: oscura a la izquierda, donde va el logo, y hacia abajo, donde va el texto
function caraSombra(x, foto, w, dx, dy, fin) {
  if (!foto) return;
  const { an } = IMG; x.globalAlpha = .9; x.drawImage(foto, dx, dy, w, foto.height * w / foto.width); x.globalAlpha = 1;
  const g = x.createLinearGradient(dx, 0, dx + 330, 0); [[0, 1], [.25, .85], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`)); x.fillStyle = g; x.fillRect(dx - 2, 0, 334, fin);
  x.fillStyle = degradado(x, 0, 240, [[0, .55], [1, 0]]); x.fillRect(0, 0, an, 240);
  x.fillStyle = degradado(x, fin - 330, fin, [[0, 0], [.5, .55], [.85, .95], [1, 1]]); x.fillRect(0, fin - 330, an, 331); x.fillStyle = '#000'; x.fillRect(0, fin, an, TOPE);
}
const todasLetras = () => Promise.all([letras(), cargaTextura()]);

// La cotización vence sola: 7 días a partir del día en que se hace la imagen
const VIGENCIA = 7;
const venceCot = (d = new Date()) => { const f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + VIGENCIA, 12); return `${DIAS[f.getDay()].toLowerCase()} ${f.getDate()} de ${MESES[f.getMonth()]}`; };
async function hojaCotizacion() {
  await todasLetras();
  const [foto, logo] = await Promise.all([cargaImg('/panel/poster-cotizacion.jpg'), cargaImg('/panel/logo-estudio.png')]);
  const r = cotiza(C), { m, an, marfil, gris } = IMG, util = an - m * 2, alto = TOPE, [c, x] = hojaNueva(alto), ant = parteDe(r.total, antCot());
  x.font = letra(600, 56); const que = renglones(x, C.que.trim() || 'Prostético personalizado', util);
  const datos = [cuantos(C.n, 'pieza', 'piezas'), C.med.l && C.med.a && `${C.med.l} × ${C.med.a} cm`, C.pintado && (C.n > 1 ? 'pre-pigmentadas' : 'pre-pigmentada'), C.medida && 'molde a tu medida', C.maq && 'maquillaje y aplicación', C.urgente && 'entrega urgente'].filter(Boolean).join('  ·  ');
  x.font = letra(400, 34); const dat = renglones(x, datos, util);
  // De abajo hacia arriba: lo que lleve más texto sube la foto
  const yVal = alto - 178, yAnt = yVal - 196, yPre = yAnt - 206, yFr = yPre - 236, yDat = yFr - 44 - (dat.length - 1) * 44, yQue = yDat - 58 - (que.length - 1) * 62, tam = cabe(x, 'COTIZACIÓN', util + 8, 420), yTit = yQue - 74, techo = yTit - tam * .72;
  x.limpia = true;      // la cotización va sin textura
  // La cara completa, hasta los labios, queda siempre arriba del título
  if (foto) {
    const h = foto.height * an / foto.width; x.drawImage(foto, 0, Math.min(0, techo - 20 - h * .736), an, h);
    x.fillStyle = degradado(x, techo - 60, yTit + 40, [[0, 0], [.35, .5], [.75, .9], [1, 1]]); x.fillRect(0, techo - 60, an, yTit + 101 - techo); x.fillStyle = '#000'; x.fillRect(0, yTit + 40, an, alto);
  }
  if (logo) x.drawImage(logo, an - m - 372, 50, 380, 380 * logo.height / logo.width);
  titular(x, 'COTIZACIÓN', tam, yTit);
  x.fillStyle = '#fff'; x.font = letra(600, 56); que.forEach((t, i) => x.fillText(t, m, yQue + i * 62));
  x.fillStyle = gris; x.font = letra(400, 34); dat.forEach((t, i) => x.fillText(t, m, yDat + i * 44));
  franja(x, yFr, 200, { et: 'TOTAL', sub: C.n > 1 ? `Por las ${C.n} piezas` : '', valor: pesos(r.total) });
  pareja(x, yPre, [{ et: 'Primera pieza', valor: pesos(r.p1) }, { et: 'A partir de la segunda', valor: pesos(r.otra), sub: 'Cada pieza' }]);
  raya(x, yAnt - 22, 3);
  pareja(x, yAnt, [{ et: 'Anticipo para apartar', valor: pesos(ant), sub: `${antCot()}% del total` }, { et: 'Restante', valor: pesos(r.total - ant), sub: 'Se paga al entregar' }]);
  raya(x, yVal, 5);
  x.fillStyle = '#fff'; x.font = letra(600, 36); x.fillText(`Cotización válida por ${VIGENCIA} días`, m, yVal + 58);
  x.fillStyle = marfil; x.font = letra(400, 32); derecha(x, `Hasta el ${venceCot()}`, an - m, yVal + 58);
  pie(x, alto);
  return c;
}

// Foto de producto como polaroid, un poco chueca. (cx, cy) es el centro
function polaroid(x, mini, cx, cy, lado, giro) {
  const q = Math.min(mini.width, mini.height), b = lado * .065;
  x.save(); x.translate(cx, cy); x.rotate(giro); x.fillStyle = IMG.marfil; x.fillRect(-lado / 2, -lado * .54, lado, lado * 1.1);
  x.drawImage(mini, (mini.width - q) / 2, (mini.height - q) / 2, q, q, -lado / 2 + b, -lado * .54 + b, lado - b * 2, lado - b * 2); x.restore();
}
// Un renglón: nombre a la izquierda, precio a la derecha. Mide primero y pinta después
const TX = 38;
function mideFila(f, conFoto) {
  const x = lapiz; x.font = letra(600, 40); const av = x.measureText(pesos(f.monto)).width;
  x.font = letra(500, TX); f.l = renglones(x, f.nombre, IMG.an - IMG.m * 2 - conFoto - av - 40).slice(0, 2); f.alto = Math.max(80, f.l.length * 46 + 34); return f;
}
function pintaFila(x, f, y, alto, izq) {
  const { m, an, marfil, gris } = IMG, y0 = y + alto / 2 - (f.l.length - 1) * 23 + 13;
  x.fillStyle = f.suave ? gris : marfil; x.font = letra(500, TX); f.l.forEach((t, i) => x.fillText(t, m + izq, y0 + i * 46));
  x.font = letra(600, 40); if (!f.suave) x.fillStyle = '#fff'; derecha(x, pesos(f.monto), an - m, y0);
}

// El recibo. Si los productos no caben con aire, en esta hoja va el resumen y la lista completa va en las siguientes: nunca se esconde nada.
async function hojaCompra(v) {
  await todasLetras();
  const url = i => { const p = E.productos.find(p => p.id === i.pid), u = p && ((p.images && p.images[0]) || p.image); return !u ? '' : u.startsWith('imagenes/') ? '/' + u.replace(/\.(png|jpe?g)$/i, '.webp') : u.replace('/image/upload/v', '/image/upload/f_jpg,q_auto:best,w_400/v'); };
  const { m, an, marfil, gris } = IMG, util = an - m * 2, k = cuentas(v), ab = abonosDe(v), x0 = lapiz;
  const prods = (v.items || []).map(i => ({ nombre: `${i.cant > 1 ? i.cant + ' × ' : ''}${corto(nombreItem(i))}`, monto: i.precio * i.cant, img: url(i) })), extras = (v.extras || []).map(e => ({ nombre: e.nombre, monto: e.monto }));
  const desc = v.descuento ? [{ nombre: 'Descuento', monto: -v.descuento, suave: true }] : [];
  const pagos = ab.length > 1 ? ab.map((a, n) => ({ nombre: `${nombreAbono(n, k.resta, ab.length)}, ${fechaLarga(a.fecha).replace(/ de \d+$/, '')}, ${(PAGOS[a.pago] || a.pago).toLowerCase()}`, monto: a.monto, suave: true })) : [];
  const [foto, logo, ...minis] = await Promise.all([cargaImg('/panel/poster-compra.jpg'), cargaImg('/panel/logo-estudio.png'), ...prods.map(f => f.img ? cargaImg(f.img, true) : null)]);
  prods.forEach((f, n) => { f.mini = minis[n]; });
  // Cuándo y dónde se entrega. Las ventas de antes no guardaban el día: en esas no se inventa nada.
  const cuando = cuandoEntrega(v) || (v.entDia === '' ? 'Día por confirmar' : ''), donde = entregaDe(v) && [entregaDe(v), v.lugar].filter(Boolean).join(': '), info = [];
  const pon = (t, font, h, color) => { x0.font = font; renglones(x0, t, util).forEach(l => info.push({ t: l, font, h, color })); };
  if (donde) { pon(v.entrega === 'paqueteria' ? 'TU ENVÍO' : 'TU ENTREGA', cartel(46), 50, '#FF5B50'); if (cuando) pon(cuando, letra(600, 50), 58, '#fff'); pon(donde, letra(400, 36), 48, marfil); }
  if (v.cliente) pon(`Para ${v.cliente}`, letra(400, 34), 46, gris);
  const altoInf = info.reduce((n, l) => n + l.h, 0), conPareja = ab.length > 0, abajo = 90 + 200 + 24 + (conPareja ? 188 : 0) + 26;
  let titulo = k.resta ? 'APARTADO' : 'GRACIAS', tam = cabe(x0, titulo, util + 6, 380), minimo = 430 + tam * .72 + altoInf + 90, corta = false;
  const FOTO = 122, suma = l => l.reduce((n, f) => n + f.alto, 0);
  prods.forEach(f => { mideFila(f, f.mini ? FOTO : 0); if (f.mini) f.alto = Math.max(122, f.alto); }); [...extras, ...desc, ...pagos].forEach(f => mideFila(f, 0));
  let filas = [...prods, ...extras, ...desc, ...pagos], tira = 0;
  // Si falta poquito para que quepa, el título va en un renglón y todo queda en una sola hoja
  if (minimo + 60 + suma(filas) + abajo > TOPE) {
    const t = k.resta ? 'PEDIDO APARTADO' : 'GRACIAS POR TU COMPRA', q = cabe(x0, t, util + 6, 380), min = 370 + q * .72 + altoInf + 60;
    if (min + suma(filas) + abajo <= TOPE) { titulo = t; tam = q; minimo = min; corta = true; }
  }
  const aparte = !corta && minimo + 60 + suma(filas) + abajo > TOPE, piezas = (v.items || []).reduce((n, i) => n + i.cant, 0);
  if (aparte) {
    const total = l => red(l.reduce((n, f) => n + f.monto, 0)), cabeAqui = () => minimo + suma(filas) + tira + abajo <= TOPE;
    const res = mideFila({ nombre: cuantos(piezas, 'producto', 'productos'), monto: total(prods) }, 0), junto = extras.length > 1 ? [mideFila({ nombre: 'Extras', monto: total(extras) }, 0)] : extras;
    tira = prods.some(f => f.mini) ? 156 : 0; filas = [res, ...junto, ...desc, ...pagos];
    if (!cabeAqui()) tira = 0;
    if (!cabeAqui()) filas = [res, ...junto, ...desc];      // los pagos se ven uno por uno en la otra hoja
  }
  const arriba = Math.max(minimo, Math.min(minimo + 200, TOPE - suma(filas) - tira - abajo)), alto = Math.max(1350, Math.ceil(arriba + suma(filas) + tira + abajo)), [c, x] = hojaNueva(alto);
  const yFr = alto - 90 - 212, yPar = yFr - 40 - 160, yFil = (conPareja ? yPar : yFr) - 34 - suma(filas) - tira, yInf = yFil - 24 - altoInf, yTit = yInf - (k.resta || corta ? 34 : 106), techo = yTit - tam * .72;
  const ancho = Math.min(1080, Math.max(900, yTit * 1.25)); fotoFondo(x, foto, an - ancho + 40, yTit > 620 ? 10 : -40, ancho, yTit + 70); fondoTextura(x, alto);
  marca(x, logo);
  titular(x, titulo, tam, yTit);
  if (corta) ; else if (k.resta) etiqueta(x, 'TU PEDIDO ESTÁ', m, techo - 8, 78); else { x.font = cartel(78); etiqueta(x, 'POR TU COMPRA', an - m - x.measureText('POR TU COMPRA').width - 70, yTit + 52, 78); }
  if (!corta && techo > (k.resta ? 590 : 465)) sello(x, k.resta ? ['ANTICIPO', 'RECIBIDO'] : ['PAGADO'], k.resta ? 232 : 236, k.resta ? 372 : Math.min(400, techo - 118), k.resta ? 76 : 104);
  let y = yInf; info.forEach(l => { y += l.h; x.fillStyle = l.color; x.font = l.font; x.fillText(l.t, m, y - 11); });
  y = yFil;
  filas.forEach((f, n) => {
    raya(x, y, n + 1);
    if (f.mini) polaroid(x, f.mini, m + 50, y + f.alto / 2, 94, n % 2 ? .055 : -.06);
    pintaFila(x, f, y, f.alto, f.mini ? FOTO : 0); y += f.alto;
    if (!n && tira) {      // muestra de los productos, una junto a otra
      const con = prods.filter(p => p.mini), van = con.slice(0, con.length > 6 ? 5 : 6), faltan = prods.length - van.length;
      van.forEach((p, i) => polaroid(x, p.mini, m + 66 + i * 160, y + 62, 122, i % 2 ? .05 : -.05));
      if (faltan) { x.fillStyle = marfil; x.font = cartel(84); x.textAlign = 'center'; x.fillText(`+${faltan}`, m + 66 + van.length * 160, y + 92); x.textAlign = 'left'; }
      y += tira;
    }
  });
  if (conPareja) pareja(x, yPar, [{ et: 'Total', valor: pesos(k.total) }, ab.length === 1 ? { et: 'Anticipo', valor: pesos(ab[0].monto), sub: `${PAGOS[ab[0].pago] || ab[0].pago}, ${fechaLarga(ab[0].fecha).replace(/ de \d+$/, '')}` } : { et: 'Ya pagaste', valor: pesos(k.pagado), sub: `En ${ab.length} pagos` }]);
  franja(x, yFr, 200, k.resta ? { et: 'RESTANTE', sub: 'Falta por pagar', valor: pesos(k.resta) } : conPareja ? { et: 'RESTANTE', sub: 'Pagado completo', valor: '$0', color: 'marfil' } : { et: 'TOTAL PAGADO', sub: PAGOS[v.pago] || v.pago, valor: pesos(k.total), color: 'marfil' });
  pie(x, alto);
  return [c, ...(aparte ? hojasProductos(prods, [...extras, ...desc], filas.includes(pagos[0]) ? [] : pagos, k.total, logo, piezas) : [])];
}

// La lista completa, con fotos grandes. Se reparte pareja entre las hojas que hagan falta
function hojasProductos(prods, otros, pagos, total, logo, piezas) {
  const { m, an, marfil, gris } = IMG, util = an - m * 2, INI = 590, PIE = 110, CIERRE = 130, suma = l => l.reduce((n, f) => n + f.alto, 0), hojas = [];
  const todas = [...prods, ...otros, ...pagos]; prods.forEach(f => { f.alto = 136; mideFila(f, f.mini ? 156 : 0); f.alto = Math.max(136, f.alto); });
  const caben = TOPE - INI - PIE - CIERRE, partes = Math.max(1, Math.ceil(suma(todas) / caben)), meta = suma(todas) / partes;
  let act = [], van = 0;
  todas.forEach(f => { if (act.length && (suma(act) + f.alto > caben || (van + f.alto / 2 > meta * (hojas.length + 1) && hojas.length < partes - 1))) { hojas.push(act); act = []; } act.push(f); van += f.alto; });
  hojas.push(act);
  return hojas.map((l, h) => {
    const fin = h === hojas.length - 1 ? CIERRE : 0, base = suma(l), nFotos = l.filter(f => f.mini).length;
    // Con pocos productos las fotos crecen para llenar la hoja
    const extra = nFotos ? Math.max(0, Math.min(64, (1350 - INI - PIE - fin - base) / nFotos)) : 0, lado = 108 + extra * .8, alto = Math.max(1350, Math.ceil(INI + base + extra * nFotos + fin + PIE)), [c, x] = hojaNueva(alto);
    fondoTextura(x, alto); marca(x, logo);
    const tam = cabe(x, 'TU PEDIDO', util, 330); titular(x, 'TU PEDIDO', tam, 300 + tam * .72);
    const nota = hojas.length > 1 ? `Hoja ${h + 1} de ${hojas.length}` : cuantos(piezas, 'producto', 'productos'); x.fillStyle = gris; x.font = letra(500, 36); derecha(x, nota, an - m, 130);
    let y = INI;
    l.forEach((f, n) => {
      const a = f.alto + (f.mini ? extra : 0), izq = f.mini ? lado + 40 : 0; mideFila(f, izq);
      raya(x, y, n + 1); if (f.mini) polaroid(x, f.mini, m + lado / 2 + 4, y + a / 2, lado, n % 2 ? .05 : -.05);
      pintaFila(x, f, y, a, izq); f.alto = a; y += a;
    });
    if (fin) { raya(x, y, 40); x.fillStyle = marfil; x.font = cartel(84); x.fillText('TOTAL', m, y + 92); x.fillStyle = '#fff'; x.font = cartel(104); derecha(x, pesos(total), an - m, y + 98); }
    pie(x, alto); c.que = 'productos';
    return c;
  });
}

// Las normas en su propia hoja. El título sale del primer renglón del aviso y cada párrafo lleva un encabezado según de qué habla.
const TEMAS = [[/tolerancia/i, 'Puntualidad'], [/me retirar|no llegas/i, 'Si no llegas a tiempo'], [/reembolsa/i, 'Tu apartado'], [/volver a apartar|liquidarse/i, 'Si quieres volver a apartar']];
async function hojaNormas() {
  const parr = aviso().replace(/[*_~]|\p{Extended_Pictographic}|\uFE0F/gu, '').split(/\n+/).map(t => t.trim()).filter(Boolean);
  if (!parr.length) return null;
  await todasLetras();
  const [foto, logo] = await Promise.all([cargaImg('/panel/poster-terrifier.jpg'), cargaImg('/panel/logo-estudio.png')]), { m, an, marfil } = IMG, util = an - m * 2, x0 = lapiz;
  const [grande, ...resto] = parr[0].split(/,\s*/), sub = bonito(resto.join(', ')), cierre = parr.length > 2 && /^gracias/i.test(parr[parr.length - 1]) ? parr.pop() : '';
  const tam = cabe(x0, grande.toUpperCase(), util + 6, 320);
  x0.font = letra(500, 40); const subs = sub ? renglones(x0, sub, util) : [];
  let px = 40, bloques, alto, fin; const yTit = 470 + tam * .72;
  do {      // si el texto es largo, la letra baja un poco antes de crecer la hoja
    px--; x0.font = letra(400, px);
    bloques = parr.slice(1).map(t => ({ tema: (TEMAS.find(([re]) => re.test(t)) || [])[1], l: renglones(x0, t, util) }));
    bloques.forEach(b => { b.alto = (b.tema ? 66 : 0) + b.l.length * px * 1.36 + 42; });
    fin = yTit + 24 + subs.length * 52 + 40 + bloques.reduce((s, b) => s + b.alto, 0); alto = fin + (cierre ? 130 : 0) + 90;
  } while (alto > 1350 && px > 31);
  alto = Math.max(1350, Math.ceil(alto));
  const [c, x] = hojaNueva(alto), aire = Math.min(26, (alto - (fin + (cierre ? 130 : 0) + 90)) / Math.max(1, bloques.length));
  caraSombra(x, foto, 1000, 190, -275, yTit + 40);
  fondoTextura(x, alto);
  marca(x, logo);
  titular(x, grande.toUpperCase(), tam, yTit);
  let y = yTit + 24; x.fillStyle = '#fff'; x.font = letra(500, 40); subs.forEach(t => { y += 48; x.fillText(t, m, y); }); y += 40;
  bloques.forEach(b => {
    if (b.tema) { etiqueta(x, b.tema.toUpperCase(), m, y + 58, 46); y += 66; }
    x.fillStyle = '#EDE8DC'; x.font = letra(400, px); b.l.forEach(t => { y += px * 1.36; x.fillText(t, m, y); }); y += 42 + aire;
  });
  if (cierre) { x.fillStyle = marfil; const t = cabe(x, cierre.replace(/\.$/, '').toUpperCase(), util, 74); x.fillText(cierre.replace(/\.$/, '').toUpperCase(), m, alto - 128 + (74 - t) / 3); }
  pie(x, alto);
  return c;
}
const hojas = async l => (await Promise.all(l)).filter(Boolean);
const imagenCotizacion = () => hojas([hojaCotizacion()]);      // las políticas solo van con la venta
const imagenCompra = async v => { const [a, n] = await Promise.all([hojaCompra(v), hojaNormas()]); if (n) n.que = 'normas'; return [...a, n].filter(Boolean); };

// ---- Vista previa y envío ----
let lista = null;      // { paginas: [{ jpg, png, nombre }] } ya hechas: el celular solo deja compartir en el momento del toque
const aBlob = (c, tipo) => new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error('imagen')), tipo, .9));
let turnoImg = 0, otraVez = null;
async function muestraImagen(hacer, nombre, titulo) {
  const turno = ++turnoImg;
  otraVez = () => muestraImagen(hacer, nombre, titulo);
  lista = null;
  ventana(`<h2>${titulo}</h2><p class="vacio" id="imgEspera">Haciendo la imagen…</p>`);
  try {
    const cs = await hacer(), celu = matchMedia('(pointer: coarse)').matches;
    const paginas = await Promise.all(cs.map(async (c, i) => ({ que: c.que, nombre: `${nombre}${c.que ? `-${i + 1}-${c.que}` : ''}`, jpg: await aBlob(c, 'image/jpeg'), png: null })));
    if (turno !== turnoImg || !$('dlg').open || !$('imgEspera')) return;   // cerró la ventana o pidió otra
    lista = { paginas };
    // La copia para el portapapeles pesa más y tarda: se va haciendo mientras ella ve la imagen
    if (!celu) paginas.forEach((p, i) => { p.png = aBlob(cs[i], 'image/png'); p.png.catch(() => {}); });
    const celular = celu && navigator.canShare?.({ files: archivos() }), urls = paginas.map(p => URL.createObjectURL(p.jpg)), que = titulo.split(' ')[0].toLowerCase();
    ventana(`<h2>${titulo}</h2><div class="previas">${urls.map((u, i) => `<img class="previa" src="${u}" alt="${paginas[i].que || titulo}">`).join('')}</div>
      ${celular ? `<button class="btn btn-rojo btn-grande" data-ac="imgComparte">Mandar al cliente</button><p class="nota">Elige WhatsApp y luego el chat. ${paginas.length > 1 ? `Se van las ${paginas.length} hojas juntas. ` : ''}Para que llegue con toda la calidad, toca <b>HD</b> arriba antes de enviar.</p>`
      : `<div class="${paginas.length > 1 ? 'par' : 'dl'}">${paginas.map((p, i) => `<button class="btn btn-rojo btn-grande" data-ac="imgCopia" data-n="${i}">${paginas.length > 1 ? `${i + 1}. ` : ''}Copiar ${p.que || que}</button>`).join('')}</div><p class="nota" id="imgDice">${paginas.length > 1 ? 'Copia una hoja, pégala en el chat con Cmd + V y luego haz lo mismo con las demás.' : 'Cópiala y pégala en el chat con Cmd + V.'}</p><a class="btn" href="https://web.whatsapp.com/" target="_blank" rel="noopener">Abrir WhatsApp</a>`}
      ${nombre.startsWith('compra') ? '<div class="par"><button class="btn" data-ac="avisoEdita">Cambiar normas</button><button class="btn" data-ac="imgBaja">Descargar</button></div>' : '<button class="btn" data-ac="imgBaja">Descargar</button>'}
      <button class="btn" data-ac="cierra">Cerrar</button>`);
    $('dlg').addEventListener('close', () => urls.forEach(u => URL.revokeObjectURL(u)), { once: true });
  } catch (e) { console.error(e); if (turno !== turnoImg) return; if ($('dlg').open) $('dlg').close(); brindis('No se pudo hacer la imagen. Intenta otra vez.', true); }
}
const archivos = () => lista.paginas.map(p => new File([p.jpg], p.nombre + '.jpg', { type: 'image/jpeg' }));
AC.imgComparte = async () => {
  try { await navigator.share({ files: archivos() }); }
  catch (e) { if (e.name !== 'AbortError') brindis('No se pudo abrir WhatsApp. Usa «Descargar» y mándala desde tus fotos.', true); }
};
AC.avisoEdita = () => {
  ventana(`<form id="fAviso" class="dl"><h2>Normas para tus clientes</h2><p>Van en la última hoja del recibo de cada venta. El primer renglón sale como título.</p>
    <textarea id="faTxt" rows="13" maxlength="2000" aria-label="Normas">${esc(aviso())}</textarea>
    <button class="btn btn-rojo btn-grande">Guardar normas</button><div class="par"><button type="button" class="btn" data-ac="avisoOriginal">Poner el original</button><button type="button" class="btn" data-ac="avisoVuelve">Cancelar</button></div></form>`);
  $('fAviso').onsubmit = async e => {
    e.preventDefault(); const t = $('faTxt').value.trim();
    if (await guardar(db.collection('negocio').doc('calculadora').set({ aviso: t }, { merge: true }))) { E.calc.aviso = t; brindis('Normas guardadas'); otraVez?.(); }
  };
};
AC.avisoOriginal = () => { $('faTxt').value = AVISO; };
AC.avisoVuelve = () => otraVez?.();
AC.imgCopia = async b => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': lista.paginas[b.dataset.n].png })]);
    b.classList.remove('btn-rojo'); b.textContent = '✓ Copiada'; setTimeout(() => { if (b.isConnected) b.textContent = 'Copiar otra vez'; }, 4000);
    $('imgDice').textContent = 'Copiada. Pégala en el chat con Cmd + V.' + (lista.paginas.length > 1 ? ' Luego copia la siguiente hoja.' : '');
  } catch (e) { brindis('Este navegador no dejó copiarla. Usa «Descargar».', true); }
};
AC.imgBaja = () => lista.paginas.forEach((p, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(p.jpg); a.download = p.nombre + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, i * 500));
AC.cotManda = () => muestraImagen(imagenCotizacion, `cotizacion-boafx-${hoy()}`, 'Cotización para tu cliente');
const mandaRecibo = v => muestraImagen(() => imagenCompra(v), `compra-boafx-${v.fecha}`, 'Recibo para tu cliente');
AC.recibo = b => { const v = b.dataset.id ? E.ventas.find(x => x.id === b.dataset.id) : ultimaVenta; if (v) mandaRecibo(v); };
