// La cotización y el recibo se mandan como imagen. Se dibujan aquí mismo, en el aparato: no se suben a ningún lado.
const IMG = { an: 1080, m: 64, negro: '#000', marfil: '#EDE8DC', gris: '#B9B0A5', rojo: '#C41E2E' };
// Aviso (normas) que acompaña cada cotización y cada recibo. Si ella lo cambia, se guarda en negocio/calculadora.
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
  i.onload = () => fin(i); i.onerror = () => fin(null); i.src = src;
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
  const claro = f.color === 'marfil', { m, an } = IMG; brochazo(x, y, alto, claro ? IMG.marfil : IMG.rojo);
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
    x.fillStyle = gris; x.font = letra(500, 32); x.fillText(f.et, px, y + 34);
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
  x.fillStyle = IMG.marfil; x.font = cartel(38); derecha(x, 'ARTE PARA ARTISTAS', IMG.an - IMG.m, 92);
}
function fotoFondo(x, foto, dx, dy, ancho, fin) {
  if (!foto) return;
  const { an, negro } = IMG;
  x.globalAlpha = .82; x.drawImage(foto, dx, dy, ancho, foto.height * ancho / foto.width); x.globalAlpha = 1;
  x.fillStyle = degradado(x, 0, 230, [[0, .7], [1, 0]]); x.fillRect(0, 0, an, 230);
  x.fillStyle = degradado(x, fin - 520, fin, [[0, 0], [.45, .5], [.8, .92], [1, 1]]); x.fillRect(0, fin - 520, an, 521);
  x.fillStyle = negro; x.fillRect(0, fin, an, TOPE);
}

async function hojaCotizacion() {
  await letras();
  const [foto, logo] = await Promise.all([cargaImg('/panel/poster-cotizacion.jpg'), cargaImg('/panel/logo-grande.png')]);
  const r = cotiza(C), { m, an, marfil, gris } = IMG, util = an - m * 2, alto = 1350, [c, x] = hojaNueva(alto), ant = parteDe(r.total, antCot());
  x.font = letra(600, 56); const que = renglones(x, C.que.trim() || 'Prostético personalizado', util);
  const datos = [cuantos(C.n, 'pieza', 'piezas'), C.med.l && C.med.a && `${C.med.l} × ${C.med.a} cm`, C.pintado && 'pintura', C.medida && 'molde a tu medida', C.maq && 'maquillaje y aplicación', C.urgente && 'entrega urgente'].filter(Boolean).join('  ·  ');
  x.font = letra(400, 34); const dat = renglones(x, datos, util);
  // De abajo hacia arriba: lo que lleve más texto sube sobre la foto
  const yPar = alto - 280, yFr = yPar - 236, yDat = yFr - 44 - (dat.length - 1) * 44, yQue = yDat - 58 - (que.length - 1) * 62, tam = cabe(x, 'COTIZACIÓN', util + 8, 420), yTit = yQue - 78;
  fotoFondo(x, foto, 0, -70, an, yTit + 90);
  marca(x, logo);
  x.fillStyle = marfil; x.font = cartel(tam); x.fillText('COTIZACIÓN', m - 6, yTit);
  x.fillStyle = '#fff'; x.font = letra(600, 56); que.forEach((t, i) => x.fillText(t, m, yQue + i * 62));
  x.fillStyle = gris; x.font = letra(400, 34); dat.forEach((t, i) => x.fillText(t, m, yDat + i * 44));
  franja(x, yFr, 200, { et: C.fijo ? 'TOTAL' : 'TOTAL ESTIMADO', sub: C.fijo ? fechaLarga(hoy()) : 'Se confirma antes de empezar', valor: pesos(r.total) });
  pareja(x, yPar, [{ et: 'Anticipo para apartar', valor: pesos(ant), sub: `${antCot()}% del total` }, { et: 'Restante', valor: pesos(r.total - ant), sub: 'Se paga al entregar' }]);
  pie(x, alto);
  return c;
}

async function hojaCompra(v) {
  await letras();
  const url = i => { const p = E.productos.find(p => p.id === i.pid), u = p && ((p.images && p.images[0]) || p.image); return !u ? '' : u.startsWith('imagenes/') ? '/' + u.replace(/\.(png|jpe?g)$/i, '.webp') : u.replace('/image/upload/v', '/image/upload/f_jpg,q_auto:best,w_300/v'); };
  const { m, an, marfil, gris } = IMG, util = an - m * 2, k = cuentas(v), ab = abonosDe(v), x0 = lapiz;
  let filas = [...(v.items || []).map(i => ({ nombre: `${i.cant > 1 ? i.cant + ' × ' : ''}${corto(nombreItem(i))}`, monto: i.precio * i.cant, img: url(i) })), ...(v.extras || []).map(e => ({ nombre: e.nombre, monto: e.monto }))];
  const cola = [...(v.descuento ? [{ nombre: 'Descuento', monto: -v.descuento, suave: true }] : []), ...(ab.length > 1 ? ab.map((a, n) => ({ nombre: `${nombreAbono(n, k.resta, ab.length)}, ${fechaLarga(a.fecha).replace(/ de \d+$/, '')}, ${(PAGOS[a.pago] || a.pago).toLowerCase()}`, monto: a.monto, suave: true })) : [])];
  const mide = f => { x0.font = letra(600, 40); const av = x0.measureText(pesos(f.monto)).width; x0.font = letra(500, 38); f.l = renglones(x0, f.nombre, util - (f.img ? 122 : 0) - av - 36).slice(0, 2); f.alto = Math.max(f.img ? 118 : 78, f.l.length * 46 + 30); return f; };
  const titulo = k.resta ? 'PEDIDO APARTADO' : 'GRACIAS POR TU COMPRA', tam = cabe(x0, titulo, util + 6, 300);
  const info = [[fechaLarga(v.fecha), v.cliente].filter(Boolean).join('  ·  '), entregaDe(v) && [entregaDe(v), v.lugar].filter(Boolean).join(': ')].filter(Boolean);
  x0.font = letra(400, 34); const inf = info.flatMap(t => renglones(x0, t, util));
  const conPareja = ab.length > 0, abajo = 90 + 200 + 24 + (conPareja ? 188 : 0) + 26, minimo = 480 + inf.length * 46 + 26;
  [...filas, ...cola].forEach(mide);
  const suma = () => [...filas, ...cola].reduce((s, f) => s + f.alto, 0);
  // Una compra enorme no puede hacer la hoja infinita: lo que no cabe se junta en un renglón
  if (minimo + suma() + abajo > TOPE) {
    const fuera = []; while (filas.length > 1 && minimo + suma() + 78 + abajo > TOPE) fuera.unshift(filas.pop());
    filas.push(mide({ nombre: `Y ${cuantos(fuera.length, 'producto más', 'productos más')}`, monto: red(fuera.reduce((s, f) => s + f.monto, 0)) }));
  }
  const [foto, logo, ...minis] = await Promise.all([cargaImg('/panel/poster-compra.jpg'), cargaImg('/panel/logo-grande.png'), ...filas.map(f => f.img ? cargaImg(f.img, true) : null)]);
  const arriba = Math.max(minimo, Math.min(minimo + 300, TOPE - suma() - abajo));      // si hay lugar, que se le vea la cara
  const alto = Math.max(1350, Math.ceil(arriba + suma() + abajo)), [c, x] = hojaNueva(alto);
  const yFr = alto - 90 - 212, yPar = yFr - 40 - 160, yFil = (conPareja ? yPar : yFr) - 34 - suma(), yInf = yFil - 34 - (inf.length - 1) * 46, yTit = yInf - 62;
  const ancho = Math.min(1080, Math.max(900, yTit * 1.25)); fotoFondo(x, foto, an - ancho + 40, yTit > 620 ? 10 : -40, ancho, yTit + 70);
  marca(x, logo);
  x.fillStyle = marfil; x.font = cartel(tam); x.fillText(titulo, m - 4, yTit);
  x.fillStyle = '#D9D2C7'; x.font = letra(400, 34); inf.forEach((t, i) => x.fillText(t, m, yInf + i * 46));
  let y = yFil;
  [...filas, ...cola].forEach((f, n) => {
    const mini = minis[n], izq = mini ? 122 : 0;
    x.fillStyle = 'rgba(237,232,220,.2)'; x.fillRect(m, y, util, 1.5);
    if (mini) { const q = Math.min(mini.width, mini.height); x.save(); x.beginPath(); x.roundRect ? x.roundRect(m, y + 10, 98, 98, 10) : x.rect(m, y + 10, 98, 98); x.clip(); x.drawImage(mini, (mini.width - q) / 2, (mini.height - q) / 2, q, q, m, y + 10, 98, 98); x.restore(); }
    const y0 = y + f.alto / 2 - (f.l.length - 1) * 23 + 13;
    x.fillStyle = f.suave ? gris : marfil; x.font = letra(500, 38); f.l.forEach((t, i) => x.fillText(t, m + izq, y0 + i * 46));
    x.font = letra(600, 40); if (!f.suave) x.fillStyle = '#fff'; derecha(x, pesos(f.monto), an - m, y0);
    y += f.alto;
  });
  if (conPareja) pareja(x, yPar, [{ et: 'Total', valor: pesos(k.total) }, ab.length === 1 ? { et: 'Anticipo', valor: pesos(ab[0].monto), sub: `${PAGOS[ab[0].pago] || ab[0].pago}, ${fechaLarga(ab[0].fecha).replace(/ de \d+$/, '')}` } : { et: 'Ya pagaste', valor: pesos(k.pagado), sub: `En ${ab.length} pagos` }]);
  franja(x, yFr, 200, k.resta ? { et: 'RESTANTE', sub: 'Falta por pagar', valor: pesos(k.resta) } : conPareja ? { et: 'RESTANTE', sub: 'Pagado completo', valor: '$0', color: 'marfil' } : { et: 'TOTAL PAGADO', sub: PAGOS[v.pago] || v.pago, valor: pesos(k.total), color: 'marfil' });
  pie(x, alto);
  return c;
}

// Las normas en su propia hoja. El título sale del primer renglón del aviso y cada párrafo lleva un encabezado según de qué habla.
const TEMAS = [[/tolerancia/i, 'Puntualidad'], [/me retirar|no llegas/i, 'Si no llegas a tiempo'], [/reembolsa/i, 'Tu apartado'], [/volver a apartar|liquidarse/i, 'Si quieres volver a apartar']];
async function hojaNormas() {
  const parr = aviso().replace(/[*_~]|\p{Extended_Pictographic}|\uFE0F/gu, '').split(/\n+/).map(t => t.trim()).filter(Boolean);
  if (!parr.length) return null;
  await letras();
  const [fx, logo] = await Promise.all([cargaImg('/panel/fx.png'), cargaImg('/panel/logo-grande.png')]), { m, an, marfil } = IMG, util = an - m * 2, x0 = lapiz;
  const [grande, ...resto] = parr[0].split(/,\s*/), sub = bonito(resto.join(', ')), cierre = parr.length > 2 && /^gracias/i.test(parr[parr.length - 1]) ? parr.pop() : '';
  const tam = cabe(x0, grande.toUpperCase(), util + 6, 320);
  x0.font = letra(500, 40); const subs = sub ? renglones(x0, sub, util) : [];
  let px = 40, bloques, alto, fin; const yTit = 278 + tam * .72;
  do {      // si el texto es largo, la letra baja un poco antes de crecer la hoja
    px--; x0.font = letra(400, px);
    bloques = parr.slice(1).map(t => ({ tema: (TEMAS.find(([re]) => re.test(t)) || [])[1], l: renglones(x0, t, util) }));
    bloques.forEach(b => { b.alto = (b.tema ? 56 : 0) + b.l.length * px * 1.36 + 34; });
    fin = yTit + 24 + subs.length * 52 + 40 + bloques.reduce((s, b) => s + b.alto, 0); alto = fin + (cierre ? 130 : 0) + 90;
  } while (alto > 1350 && px > 31);
  alto = Math.max(1350, Math.ceil(alto));
  const [c, x] = hojaNueva(alto), aire = Math.min(26, (alto - (fin + (cierre ? 130 : 0) + 90)) / Math.max(1, bloques.length));
  if (fx) { x.globalAlpha = .34; x.drawImage(fx, 330, -70, 1000, 1000 * fx.height / fx.width); x.globalAlpha = 1; x.fillStyle = degradado(x, 120, 860, [[0, 0], [1, 1]]); x.fillRect(0, 120, an, 741); }
  marca(x, logo);
  x.fillStyle = marfil; x.font = cartel(tam); x.fillText(grande.toUpperCase(), m - 4, yTit);
  let y = yTit + 24; x.fillStyle = '#fff'; x.font = letra(500, 40); subs.forEach(t => { y += 48; x.fillText(t, m, y); }); y += 40;
  bloques.forEach(b => {
    if (b.tema) { x.fillStyle = '#FF5A55'; x.font = cartel(52); x.fillText(b.tema.toUpperCase(), m, y + 46); y += 56; }
    x.fillStyle = '#EDE8DC'; x.font = letra(400, px); b.l.forEach(t => { y += px * 1.36; x.fillText(t, m, y); }); y += 34 + aire;
  });
  if (cierre) { x.fillStyle = marfil; const t = cabe(x, cierre.replace(/\.$/, '').toUpperCase(), util, 74); x.fillText(cierre.replace(/\.$/, '').toUpperCase(), m, alto - 128 + (74 - t) / 3); }
  pie(x, alto);
  return c;
}
const hojas = async l => (await Promise.all(l)).filter(Boolean);
const imagenCotizacion = () => hojas([hojaCotizacion(), hojaNormas()]);
const imagenCompra = v => hojas([hojaCompra(v), hojaNormas()]);

// ---- Vista previa y envío ----
let lista = null;      // { paginas: [{ jpg, png, nombre }] } ya hechas: el celular solo deja compartir en el momento del toque
const aBlob = (c, tipo) => new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error('imagen')), tipo, .95));
let turnoImg = 0, otraVez = null;
async function muestraImagen(hacer, nombre, titulo) {
  const turno = ++turnoImg;
  otraVez = () => muestraImagen(hacer, nombre, titulo);
  lista = null;
  ventana(`<h2>${titulo}</h2><p class="vacio" id="imgEspera">Haciendo la imagen…</p>`);
  try {
    const cs = await hacer(), celu = matchMedia('(pointer: coarse)').matches;
    const paginas = await Promise.all(cs.map(async (c, i) => ({ nombre: `${nombre}${i ? '-normas' : ''}`, jpg: await aBlob(c, 'image/jpeg'), png: null })));
    if (turno !== turnoImg || !$('dlg').open || !$('imgEspera')) return;   // cerró la ventana o pidió otra
    lista = { paginas };
    // La copia para el portapapeles pesa más y tarda: se va haciendo mientras ella ve la imagen
    if (!celu) paginas.forEach((p, i) => { p.png = aBlob(cs[i], 'image/png'); p.png.catch(() => {}); });
    const celular = celu && navigator.canShare?.({ files: archivos() }), urls = paginas.map(p => URL.createObjectURL(p.jpg)), que = titulo.split(' ')[0].toLowerCase();
    ventana(`<h2>${titulo}</h2><div class="previas">${urls.map((u, i) => `<img class="previa" src="${u}" alt="${i ? 'Normas de entrega' : titulo}">`).join('')}</div>
      ${celular ? `<button class="btn btn-rojo btn-grande" data-ac="imgComparte">Mandar al cliente</button><p class="nota">Elige WhatsApp y luego el chat. ${paginas.length > 1 ? 'Se van las dos hojas juntas. ' : ''}Para que llegue con toda la calidad, toca <b>HD</b> arriba antes de enviar.</p>`
      : `<div class="par">${paginas.map((p, i) => `<button class="btn btn-rojo btn-grande" data-ac="imgCopia" data-n="${i}">${paginas.length > 1 ? `${i + 1}. ` : ''}Copiar ${i ? 'normas' : que}</button>`).join('')}</div><p class="nota" id="imgDice">${paginas.length > 1 ? 'Copia una hoja, pégala en el chat con Cmd + V y luego haz lo mismo con la otra.' : 'Cópiala y pégala en el chat con Cmd + V.'}</p><a class="btn" href="https://web.whatsapp.com/" target="_blank" rel="noopener">Abrir WhatsApp</a>`}
      <div class="par"><button class="btn" data-ac="avisoEdita">Cambiar normas</button><button class="btn" data-ac="imgBaja">Descargar</button></div>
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
  ventana(`<form id="fAviso" class="dl"><h2>Normas para tus clientes</h2><p>Van en la segunda hoja de cada cotización y recibo. El primer renglón sale como título.</p>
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
    $('imgDice').textContent = 'Copiada. Pégala en el chat con Cmd + V.' + (lista.paginas.length > 1 ? ' Luego copia la otra hoja.' : '');
  } catch (e) { brindis('Este navegador no dejó copiarla. Usa «Descargar».', true); }
};
AC.imgBaja = () => lista.paginas.forEach((p, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(p.jpg); a.download = p.nombre + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, i * 500));
AC.cotManda = () => muestraImagen(imagenCotizacion, `cotizacion-boafx-${hoy()}`, 'Cotización para tu cliente');
AC.recibo = b => { const v = b.dataset.id ? E.ventas.find(x => x.id === b.dataset.id) : ultimaVenta; if (v) muestraImagen(() => imagenCompra(v), `compra-boafx-${v.fecha}`, 'Recibo para tu cliente'); };
