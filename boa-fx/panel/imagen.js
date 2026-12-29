// La cotización y el recibo se mandan como imagen. Se dibujan aquí mismo, en el aparato: no se suben a ningún lado.
const IMG = { an: 1080, m: 72, negro: '#000', marfil: '#EDE8DC', gris: '#B9B0A5', rojo: '#C41E2E' };
// Aviso que acompaña cada cotización y cada recibo. Si ella lo cambia, se guarda en negocio/calculadora.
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

// d: { fondo, titulo, fecha, texto, filas: [{ nombre, valor, img }], dinero: [{ et, sub, valor, fuerte }] } fuerte: 'rojo' o 'marfil', la franja grande
async function dibuja(d) {
  await Promise.all([cartel(200), letra(400, 34), letra(500, 38), letra(600, 48)].map(f => document.fonts.load(f, 'Áé¡$0')));
  const [fondo, logo, ...minis] = await Promise.all([cargaImg(d.fondo), cargaImg('/panel/logo-grande.png'), ...d.filas.map(f => f.img ? cargaImg(f.img, true) : null)]);
  const { an, m, negro, marfil, gris, rojo } = IMG, util = an - m * 2;
  const c = document.createElement('canvas'); c.width = an; c.height = 10;
  let x = c.getContext('2d');

  // Primero se mide todo, para saber qué tan alta sale
  let tam = 230; do { x.font = cartel(tam -= 2); } while (x.measureText(d.titulo).width > util);
  x.font = letra(600, 50); const texto = d.texto ? renglones(x, d.texto, util) : [];
  x.font = letra(500, 38);
  const filas = d.filas.map((f, i) => {
    const mini = minis[i], izq = mini ? 122 : 0;
    x.font = letra(600, 38); const av = x.measureText(f.valor).width;
    x.font = letra(500, 38); const l = renglones(x, f.nombre, util - izq - av - 36);
    return { ...f, mini, izq, l, alto: Math.max(mini ? 124 : 82, l.length * 48 + 34) };
  });
  const base = 800 + tam * .74, yFecha = base + 58, yTexto = yFecha + (texto.length ? 84 : 0);
  const yFilas = yTexto + Math.max(0, texto.length - 1) * 60 + 44, yTotal = yFilas + filas.reduce((s, f) => s + f.alto, 0) + 40;
  // El aviso va dentro de la imagen, sin asteriscos ni emojis: el primer renglón es el título
  const parr = aviso().replace(/[*_~]|\p{Extended_Pictographic}|\uFE0F/gu, '').split(/\n+/).map(t => t.trim()).filter(Boolean);
  x.font = cartel(46); const avTit = parr.length ? renglones(x, parr[0].toUpperCase(), util) : [];
  x.font = letra(400, 32); const avTxt = parr.slice(1).map(p => renglones(x, p, util));
  const avAlto = parr.length ? 64 + avTit.length * 50 + avTxt.reduce((s, l) => s + l.length * 44 + 22, 0) : 0;
  const altoD = f => f.fuerte ? 210 : 136, dinAlto = d.dinero.reduce((s, f) => s + altoD(f), 0);
  c.height = Math.max(1350, Math.round(yTotal + dinAlto + avAlto + 150));
  x = c.getContext('2d'); x.textBaseline = 'alphabetic';

  // Foto que se desvanece hacia el negro
  x.fillStyle = negro; x.fillRect(0, 0, an, c.height);
  if (fondo) {
    x.globalAlpha = .72;                    // la foto va tenue, para que mande el texto
    x.drawImage(fondo, d.dx || 0, d.dy || 0, an, fondo.height * an / fondo.width); x.globalAlpha = 1;
    const g = x.createLinearGradient(0, 430, 0, 1010);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.5)'); g.addColorStop(.8, 'rgba(0,0,0,.93)'); g.addColorStop(1, negro);
    x.fillStyle = g; x.fillRect(0, 430, an, c.height - 430);
    const s = x.createLinearGradient(0, 0, 0, 260); s.addColorStop(0, 'rgba(0,0,0,.6)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = s; x.fillRect(0, 0, an, 260);
  }
  if (logo) x.drawImage(logo, m - 8, 56, 330, 330 * logo.height / logo.width);

  x.fillStyle = marfil; x.font = cartel(tam); x.fillText(d.titulo, m - 4, base);
  x.fillStyle = gris; x.font = letra(400, 34); x.fillText(d.fecha, m, yFecha);
  x.fillStyle = '#fff'; x.font = letra(600, 50); texto.forEach((t, i) => x.fillText(t, m, yTexto + i * 60));

  let y = yFilas;
  filas.forEach(f => {
    x.fillStyle = 'rgba(237,232,220,.2)'; x.fillRect(m, y, util, 2);
    if (f.mini) {
      const q = Math.min(f.mini.width, f.mini.height); x.save(); x.beginPath(); x.roundRect ? x.roundRect(m, y + 14, 98, 98, 12) : x.rect(m, y + 14, 98, 98); x.clip();
      x.drawImage(f.mini, (f.mini.width - q) / 2, (f.mini.height - q) / 2, q, q, m, y + 14, 98, 98); x.restore();
    }
    const y0 = y + f.alto / 2 - (f.l.length - 1) * 24 + 14;
    x.fillStyle = f.suave ? gris : marfil; x.font = letra(500, 38); f.l.forEach((t, i) => x.fillText(t, m + f.izq, y0 + i * 48));
    x.textAlign = 'right'; x.font = letra(600, 38); x.fillStyle = marfil; x.fillText(f.valor, an - m, y0); x.textAlign = 'left';
    y += f.alto;
  });

  // El dinero a todo lo ancho, un renglón por concepto; debajo el aviso y el pie
  const yt = c.height - 150 - avAlto - dinAlto;
  let yd = yt;
  d.dinero.forEach(f => {
    const h = altoD(f), g = !!f.fuerte, ink = f.fuerte === 'marfil' ? negro : g ? '#fff' : marfil;
    x.fillStyle = f.fuerte === 'marfil' ? marfil : g ? rojo : '#1B1918'; x.fillRect(0, yd, an, h);
    if (!g) { x.fillStyle = 'rgba(237,232,220,.2)'; x.fillRect(0, yd, an, 2); }
    const tl = g ? 72 : 54, mitad = yd + h / 2;
    x.fillStyle = ink; x.font = cartel(tl); x.fillText(f.et, m, mitad + tl * .35 - (f.sub ? (g ? 22 : 18) : 0));
    let ancho = x.measureText(f.et).width;
    if (f.sub) { x.font = letra(g ? 500 : 400, g ? 34 : 30); if (!g) x.fillStyle = gris; x.fillText(f.sub, m, mitad + (g ? 54 : 42)); ancho = Math.max(ancho, x.measureText(f.sub).width); }
    let t = g ? 184 : 92; do { x.font = cartel(t -= 4); } while (x.measureText(f.valor).width > util - ancho - 40);
    x.fillStyle = ink; x.textAlign = 'right'; x.fillText(f.valor, an - m, mitad + t * .35); x.textAlign = 'left';
    yd += h;
  });
  let ya = yt + dinAlto + 84;
  x.fillStyle = '#FF5A55'; x.font = cartel(46); avTit.forEach(t => { x.fillText(t, m, ya); ya += 50; });
  x.fillStyle = '#D9D2C7'; x.font = letra(400, 32); ya += 8;
  avTxt.forEach(l => { l.forEach(t => { x.fillText(t, m, ya); ya += 44; }); ya += 22; });
  const yp = c.height - 68;
  x.fillStyle = marfil; x.font = letra(600, 36); x.fillText('boafx.mx', m, yp);
  x.fillStyle = gris; x.font = letra(400, 34); x.textAlign = 'right'; x.fillText('@boa.fx   ·   WhatsApp 55 6482 1935', an - m, yp); x.textAlign = 'left';
  return c;
}

function imagenCotizacion() {
  const r = cotiza(C), incluye = [C.pintado && 'Pintura', C.medida && 'Molde a tu medida', C.maq && 'Maquillaje y aplicación'].filter(Boolean);
  return dibuja({ fondo: '/panel/fondo-cotizacion.jpg', titulo: 'COTIZACIÓN', fecha: fechaLarga(hoy()), texto: C.que.trim() || 'Prostético personalizado',
    filas: [...(C.med.l && C.med.a ? [{ nombre: 'Medidas', valor: `${C.med.l} × ${C.med.a} cm` }] : C.refs.length ? [] : [{ nombre: 'Tamaño', valor: TAMANOS[C.t][0] }]), { nombre: 'Acabado', valor: NIVELES[claseFinal()[1]][0] }, { nombre: 'Piezas', valor: String(C.n) },
      ...incluye.map((t, i) => ({ nombre: i ? '' : 'Incluye', valor: t })), ...(C.urgente ? [{ nombre: 'Entrega', valor: 'Urgente' }] : [])].map(f => ({ ...f, suave: true })),
    dinero: [{ et: C.fijo ? 'TOTAL' : 'TOTAL ESTIMADO', sub: C.fijo ? '' : 'Se confirma antes de empezar', valor: pesos(r.total), fuerte: 'rojo' },
      { et: 'ANTICIPO', sub: `Para apartar tu pedido (${antCot()}%)`, valor: pesos(parteDe(r.total, antCot())) },
      { et: 'RESTANTE', sub: 'Se paga al entregar', valor: pesos(r.total - parteDe(r.total, antCot())) }] });
}
function imagenCompra(v) {
  const k = cuentas(v), ab = abonosDe(v);
  const dinero = !ab.length ? [{ et: 'TOTAL PAGADO', valor: pesos(k.total), fuerte: 'marfil' }]
    : [{ et: 'TOTAL', valor: pesos(k.total) },
      ...ab.map((a, n) => ({ et: nombreAbono(n, k.resta, ab.length).toUpperCase(), sub: `${PAGOS[a.pago] || a.pago}, ${fechaLarga(a.fecha)}`, valor: pesos(a.monto) })),
      k.resta ? { et: 'RESTANTE', sub: 'Falta por pagar', valor: pesos(k.resta), fuerte: 'rojo' } : { et: 'RESTANTE', sub: 'Pagado completo', valor: '$0', fuerte: 'marfil' }];
  const mini = i => { const p = E.productos.find(p => p.id === i.pid), u = p && ((p.images && p.images[0]) || p.image); return !u ? '' : u.startsWith('imagenes/') ? '/' + u.replace(/\.(png|jpe?g)$/i, '.webp') : u.replace('/image/upload/v', '/image/upload/f_jpg,q_auto,w_200/v'); };
  return dibuja({ fondo: '/panel/fondo-compra.jpg', dx: 90, dy: 50, titulo: k.resta ? 'PEDIDO APARTADO' : 'GRACIAS POR TU COMPRA',
    fecha: [fechaLarga(v.fecha), v.cliente].filter(Boolean).join('   ·   '),
    filas: [...(v.items || []).map(i => ({ nombre: `${i.cant > 1 ? i.cant + ' × ' : ''}${corto(nombreItem(i))}`, valor: pesos(i.precio * i.cant), img: mini(i) })),
      ...(v.extras || []).map(e => ({ nombre: e.nombre, valor: pesos(e.monto) })),
      ...(v.descuento ? [{ nombre: 'Descuento', valor: '−' + pesos(v.descuento), suave: true }] : []),
      ...(ab.length ? [] : [{ nombre: 'Forma de pago', valor: PAGOS[v.pago] || v.pago, suave: true }]),
      ...(entregaDe(v) ? [{ nombre: v.lugar ? `Entrega: ${v.lugar}` : 'Entrega', valor: entregaDe(v) === 'Entrega personal' ? 'Personal' : entregaDe(v), suave: true }] : [])],
    dinero });
}

// ---- Vista previa y envío ----
let lista = null;      // { jpg, png, nombre } ya hechos: el celular solo deja compartir en el momento del toque
const aBlob = (c, tipo) => new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error('imagen')), tipo, .92));
let turnoImg = 0, otraVez = null;
async function muestraImagen(hacer, nombre, titulo) {
  const turno = ++turnoImg;
  otraVez = () => muestraImagen(hacer, nombre, titulo);
  lista = null;
  ventana(`<h2>${titulo}</h2><p class="vacio" id="imgEspera">Haciendo la imagen…</p>`);
  try {
    const c = await hacer(), [jpg, png] = await Promise.all([aBlob(c, 'image/jpeg'), aBlob(c, 'image/png')]);
    if (turno !== turnoImg || !$('dlg').open || !$('imgEspera')) return;   // cerró la ventana o pidió otra
    lista = { jpg, png, nombre };
    const archivo = new File([jpg], nombre + '.jpg', { type: 'image/jpeg' });
    const celular = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] });
    const url = URL.createObjectURL(jpg);
    ventana(`<h2>${titulo}</h2><img class="previa" src="${url}" alt="${titulo}">
      ${celular ? '<button class="btn btn-rojo btn-grande" data-ac="imgComparte">Mandar al cliente</button><p class="nota">Elige WhatsApp y luego el chat. El aviso ya va dentro de la imagen.</p>'
      : '<button class="btn btn-rojo btn-grande" data-ac="imgCopia">Copiar imagen</button><p class="nota" id="imgDice">Luego la pegas en el chat de WhatsApp con Cmd + V. El aviso ya va dentro de la imagen.</p>'}
      <div class="par"><button class="btn" data-ac="avisoCopia">Copiar aviso en texto</button><button class="btn" data-ac="avisoEdita">Cambiar aviso</button></div>
      <div class="par"><button class="btn" data-ac="imgBaja">Descargar</button><button class="btn" data-ac="cierra">Cerrar</button></div>`);
    $('dlg').addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
  } catch (e) { console.error(e); if (turno !== turnoImg) return; if ($('dlg').open) $('dlg').close(); brindis('No se pudo hacer la imagen. Intenta otra vez.', true); }
}
AC.imgComparte = async () => {
  try { await navigator.share({ files: [new File([lista.jpg], lista.nombre + '.jpg', { type: 'image/jpeg' })], ...(aviso().trim() ? { text: aviso() } : {}) }); }
  catch (e) { if (e.name !== 'AbortError') brindis('No se pudo abrir WhatsApp. Usa «Descargar» y mándala desde tus fotos.', true); }
};
AC.avisoCopia = async () => { try { await navigator.clipboard.writeText(aviso()); brindis('Aviso copiado. Pégalo en el chat.'); } catch (e) { brindis('No se pudo copiar el aviso.', true); } };
AC.avisoEdita = () => {
  ventana(`<form id="fAviso" class="dl"><h2>Aviso para tus clientes</h2><p>Va en cada cotización y en cada recibo. El primer renglón sale como título.</p>
    <textarea id="faTxt" rows="13" maxlength="2000" aria-label="Aviso">${esc(aviso())}</textarea>
    <button class="btn btn-rojo btn-grande">Guardar aviso</button><div class="par"><button type="button" class="btn" data-ac="avisoOriginal">Poner el original</button><button type="button" class="btn" data-ac="avisoVuelve">Cancelar</button></div></form>`);
  $('fAviso').onsubmit = async e => {
    e.preventDefault(); const t = $('faTxt').value.trim();
    if (await guardar(db.collection('negocio').doc('calculadora').set({ aviso: t }, { merge: true }))) { E.calc.aviso = t; brindis('Aviso guardado'); otraVez?.(); }
  };
};
AC.avisoOriginal = () => { $('faTxt').value = AVISO; };
AC.avisoVuelve = () => otraVez?.();
AC.imgCopia = async b => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': lista.png })]);
    b.outerHTML = '<a class="btn btn-rojo btn-grande" href="https://web.whatsapp.com/" target="_blank" rel="noopener">Abrir WhatsApp</a>';
    $('imgDice').textContent = 'Imagen copiada, con el aviso incluido. Abre el chat y pégala con Cmd + V.';
  } catch (e) { brindis('Este navegador no dejó copiarla. Usa «Descargar».', true); }
};
AC.imgBaja = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(lista.jpg); a.download = lista.nombre + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
AC.cotManda = () => muestraImagen(imagenCotizacion, `cotizacion-boafx-${hoy()}`, 'Cotización para tu cliente');
AC.recibo = b => { const v = b.dataset.id ? E.ventas.find(x => x.id === b.dataset.id) : ultimaVenta; if (v) muestraImagen(() => imagenCompra(v), `compra-boafx-${v.fecha}`, 'Recibo para tu cliente'); };
