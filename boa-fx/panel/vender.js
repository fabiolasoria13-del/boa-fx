// VENDER: tocas los productos, revisas la venta y la registras.
const ventaVacia = () => ({ id: null, items: [], extras: [], descuento: 0, plan: 'todo', por: 0, anticipo: 0, abonos: null, pago: '', entrega: '', lugar: '', entDia: '', entHora: '', fecha: '', cliente: '', nota: '' });
let V = ventaVacia();
let venCat = '';
let conCuanto = 0;
try { V = { ...V, ...JSON.parse(sessionStorage.getItem('boafx_venta') || '{}') }; } catch (e) {}
const guardaBorrador = () => { try { sessionStorage.setItem('boafx_venta', JSON.stringify(V)); } catch (e) {} };

const chipsCats = (sel, ac, mas = '') => [['', 'Todo'], ...CATS].map(([v, t]) => `<button data-ac="${ac}" data-v="${v}" class="${v === sel ? 'on' : ''}" aria-pressed="${v === sel}">${t}</button>`).join('') + mas;
AC.venCat = b => { venCat = b.dataset.v; pintaGrid(); };
$('venBusca').addEventListener('input', () => pintaGrid());

function pintaVender() {
  const deHoy = E.ventas.filter(v => v.fecha === hoy());
  $('venHoy').innerHTML = !E.listo.ventas ? '' : deHoy.length
    ? `Hoy llevas <b>${pesos(deHoy.reduce((s, v) => s + cuentas(v).total, 0))}</b> en ${cuantos(deHoy.length, 'venta', 'ventas')}`
    : 'Hoy todavía no hay ventas';
  $('venCorrige').hidden = !V.id;
  $('venCorrige').innerHTML = 'Estás corrigiendo una venta que ya estaba registrada. <button data-ac="dejaCorregir">Dejarla como estaba</button>';
  pintaGrid();
  // Si llega un dato nuevo mientras se escribe en la venta, no se redibuja
  if (!document.activeElement?.matches('#ticket input:not([type=checkbox])')) pintaTicket();
}

function pintaGrid() {
  $('venCats').innerHTML = chipsCats(venCat, 'venCat');
  const q = sinAcentos($('venBusca').value.trim());
  // Lo que más se vende va primero
  const veces = {};
  E.ventas.forEach(v => (v.items || []).forEach(i => { veces[i.pid] = (veces[i.pid] || 0) + i.cant; }));
  const lista = E.productos
    .filter(p => (!venCat || p.cat === venCat) && (!q || sinAcentos(p.name).includes(q)))
    .sort((a, b) => (veces[b.id] || 0) - (veces[a.id] || 0) || a.name.localeCompare(b.name, 'es'));
  $('venGrid').innerHTML = lista.map(p => {
    const n = V.items.filter(i => i.pid === p.id).reduce((s, i) => s + i.cant, 0);
    return `<button class="prod${n ? ' en' : ''}" data-ac="agrega" data-id="${esc(p.id)}">${foto(p)}<span class="prod-tx"><span>${esc(bonito(p.name))}</span><b>${p.cotiza || !p.price ? 'Pones el precio' : pesos(p.price)}</b></span>${p.disponible === false ? '<em>No disponible</em>' : ''}${n ? `<i>${n}</i>` : ''}</button>`;
  }).join('') || `<p class="vacio">${E.listo.productos ? 'No encontré ese producto. Si no está en el catálogo, usa «Agregar extra» en la venta.' : 'Cargando productos…'}</p>`;
}

AC.agrega = b => {
  const p = E.productos.find(x => x.id === b.dataset.id);
  if (!p) return;
  const ya = V.items.find(i => i.pid === p.id && !i.pintado);
  if (ya) ya.cant++;
  else V.items.push({ pid: p.id, nombre: p.name, cat: p.cat, precio: p.cotiza ? 0 : (p.price || 0), cant: 1, costo: E.costos[p.id] ?? null, pintado: false });
  cambioVenta();
  if (p.cotiza || !p.price) pidePrecio(V.items.find(i => i.pid === p.id && !i.pintado));
};
function pidePrecio(it) {
  if (!it || it.precio) return;
  ventana(`<form id="fPrecio" class="dl"><h2>${esc(nombreItem(it))}</h2><label>¿Cuánto vas a cobrar?<span class="pesos"><input id="fpMonto" inputmode="decimal" required></span></label><button class="btn btn-rojo btn-grande">Listo</button></form>`);
  $('fpMonto').focus();
  $('fPrecio').onsubmit = e => { e.preventDefault(); it.precio = num($('fpMonto').value); $('dlg').close(); cambioVenta(); };
}
function cambioVenta() { guardaBorrador(); pintaGrid(); pintaTicket(); }

// ---- La venta actual ----
function pintaTicket() {
  const t = $('ticket'), arriba = t.querySelector('.tk-cuerpo')?.scrollTop || 0;
  const hay = V.items.length || V.extras.length;
  const cierra = '<button class="enlace tk-cierra" data-ac="cierraTicket">Seguir agregando</button>';
  if (!hay) {
    t.classList.remove('abierto');
    t.innerHTML = `<div class="tk-cab"><h2>Venta nueva</h2></div><div class="tk-cuerpo"><p class="vacio">Toca un producto para agregarlo.</p><button class="btn" style="width:100%" data-ac="extra">Agregar algo que no está en el catálogo</button></div>`;
    pintaTotales(); return;
  }
  t.innerHTML = `
    <div class="tk-cab"><h2>${V.id ? 'Corregir venta' : 'Venta nueva'}</h2>${cierra}</div>
    <div class="tk-cuerpo">
      ${V.items.map((i, n) => `<div class="linea">
        <div class="linea-a"><span>${esc(nombreItem(i))}</span><button class="quita" data-ac="quita" data-n="${n}" aria-label="Quitar ${esc(nombreItem(i))}">✕</button></div>
        <div class="linea-b"><span class="cant"><button data-ac="menos" data-n="${n}" aria-label="Uno menos">−</button><b>${i.cant}</b><button data-ac="mas" data-n="${n}" aria-label="Uno más">+</button></span>
        <span class="pesos"><input inputmode="decimal" value="${i.precio || ''}" data-precio="${n}" aria-label="Precio de cada pieza"></span></div>
        ${i.cat === 'Prostéticos' ? `<label class="marca"><input type="checkbox" data-pintado="${n}" ${i.pintado ? 'checked' : ''}>Pre-pigmentado (+${pesos(PINTADO)})</label>` : ''}
      </div>`).join('')}
      ${V.extras.map((x, n) => `<div class="linea"><div class="linea-a"><span>${esc(x.nombre)}<br><b class="num">${pesos(x.monto)}</b></span><button class="quita" data-ac="quitaExtra" data-n="${n}" aria-label="Quitar ${esc(x.nombre)}">✕</button></div></div>`).join('')}
      <div class="tk-mas"><button class="enlace" data-ac="extra">Agregar extra</button><button class="enlace" data-ac="descuento">${V.descuento ? 'Cambiar descuento' : 'Hacer descuento'}</button></div>
      <div class="campo"><span>¿Cuánto te pagó?</span><div class="opciones">${[['todo', 'Todo'], ['anticipo', 'Solo un anticipo']].map(([k, x]) => `<button data-ac="plan" data-v="${k}" class="${V.plan === k ? 'on' : ''}" aria-pressed="${V.plan === k}">${x}</button>`).join('')}</div></div>
      ${V.plan === 'anticipo' ? `<div class="campo"><label for="tkAnt">¿De cuánto fue el anticipo?</label><div class="opciones">${opcionesAnticipo().map(p => `<button data-ac="antPor" data-v="${p}">${p}%</button>`).join('')}</div><span class="pesos"><input id="tkAnt" inputmode="decimal"></span></div>
        ${despues().map((a, n) => `<div class="linea-a" style="padding-top:12px"><span>Después pagó ${pesos(a.monto)}<br><small class="nota">${esc(diaNombre(a.fecha))}, ${esc(PAGOS[a.pago] || a.pago)}</small></span><button class="quita" data-ac="quitaAbono" data-n="${n + 1}" aria-label="Quitar este pago">✕</button></div>`).join('')}` : ''}
      <div class="campo"><span id="pagoTit">${V.plan === 'anticipo' ? '¿Cómo pagó el anticipo?' : '¿Cómo pagó?'}</span><div class="opciones">${Object.entries(PAGOS).map(([k, x]) => `<button data-ac="pago" data-v="${k}" class="${V.pago === k ? 'on' : ''}" aria-pressed="${V.pago === k}">${x}</button>`).join('')}</div></div>
      ${V.pago === 'efectivo' ? `<div class="campo"><label>¿Con cuánto pagó? (opcional)<span class="pesos"><input id="tkCon" inputmode="decimal" value="${conCuanto || ''}"></span></label><b id="tkCambio" class="num"></b></div>` : ''}
      <div class="campo"><span id="entTit">¿Cómo se entrega?</span><div class="opciones">${Object.entries(ENTREGAS).map(([k, x]) => `<button data-ac="entrega" data-v="${k}" class="${V.entrega === k ? 'on' : ''}" aria-pressed="${V.entrega === k}">${x[0]}</button>`).join('')}</div></div>
      ${ENTREGAS[V.entrega] ? `<div class="campo"><label>${ENTREGAS[V.entrega][1]} (opcional)<input id="tkLugar" maxlength="100" placeholder="${ENTREGAS[V.entrega][2]}" value="${esc(V.lugar)}"></label></div>
      <div class="campo"><span>${preguntaDia(V.entrega)}</span><div class="opciones">${[['Hoy', hoy()], ['Mañana', manana()]].map(([n, f]) => `<button data-ac="entDia" data-v="${f}" class="${V.entDia === f ? 'on' : ''}" aria-pressed="${V.entDia === f}">${n}</button>`).join('')}</div>
        <div class="par"><label>Día<input type="date" id="tkEntDia" value="${V.entDia || ''}"></label><label>Hora (opcional)<input type="time" id="tkEntHora" value="${V.entHora || ''}"></label></div><p class="nota">Sale en el recibo de tu cliente.</p></div>` : ''}
      <div class="campo"><label>¿Qué día fue la venta?<input type="date" id="tkFecha" max="${hoy()}" min="${PRIMER_MES}-01" value="${V.fecha || hoy()}"></label></div>
      <div class="campo"><label>Cliente (opcional)<input id="tkCliente" maxlength="80" value="${esc(V.cliente)}"></label></div>
      <div class="campo"><label>Nota (opcional)<input id="tkNota" maxlength="200" value="${esc(V.nota)}"></label></div>
    </div>
    <div class="tk-pie"><div id="tkDesc" class="fila"></div><div class="total"><span>Total</span><b id="tkTotal"></b></div><div id="tkPlan" class="plan"></div>
      <button class="btn btn-rojo btn-grande" data-ac="registra" id="tkBtn">${V.id ? 'Guardar cambios' : 'Registrar venta'}</button></div>`;
  t.querySelector('.tk-cuerpo').scrollTop = arriba;
  pintaTotales();
}
// Lo que paga hoy: todo, un porcentaje del total o la cantidad que ella escribió
const despues = () => V.plan === 'anticipo' ? abonosDe(V).slice(1) : [];
const pagaHoy = total => V.plan !== 'anticipo' ? total : V.por ? parteDe(total, V.por) : V.anticipo;
AC.plan = b => { V.plan = b.dataset.v; if (V.plan === 'anticipo' && !V.anticipo && !V.por) V.por = anticipoNormal(); cambioVenta(); };
AC.antPor = b => { V.por = +b.dataset.v; V.anticipo = 0; cambioVenta(); };
AC.quitaAbono = b => { V.abonos.splice(b.dataset.n, 1); cambioVenta(); };
function pintaTotales() {
  const c = cuentas(V), n = c.piezas + V.extras.length;
  if ($('tkTotal')) {
    $('tkTotal').textContent = pesos(c.total);
    $('tkDesc').hidden = !V.descuento;
    $('tkDesc').innerHTML = `<span>Descuento</span><b class="num">−${pesos(V.descuento)}</b>`;
  }
  const paga = pagaHoy(c.total), luego = red(despues().reduce((s, a) => s + a.monto, 0));
  if ($('tkPlan')) {
    $('tkPlan').hidden = V.plan !== 'anticipo';
    $('tkPlan').innerHTML = `<div class="fila"><span>Anticipo</span><b class="num">${pesos(paga)}</b></div>${luego ? `<div class="fila"><span>Pagó después</span><b class="num">${pesos(luego)}</b></div>` : ''}<div class="fila resta"><span>Restante</span><b class="num">${pesos(Math.max(0, c.total - paga - luego))}</b></div>`;
  }
  if ($('tkAnt') && document.activeElement !== $('tkAnt')) $('tkAnt').value = paga || '';
  $('ticket').querySelectorAll('[data-ac=antPor]').forEach(b => { b.classList.toggle('on', +b.dataset.v === V.por); b.setAttribute('aria-pressed', +b.dataset.v === V.por); });
  if ($('tkCambio')) $('tkCambio').textContent = !conCuanto ? '' : conCuanto >= paga ? `Dale ${pesos(conCuanto - paga)} de cambio` : `Faltan ${pesos(paga - conCuanto)}`;
  pintaMenu();
  $('verTicket').hidden = !n;
  $('verTicket').innerHTML = `<span>Ver venta (${n})</span><span class="num">${pesos(c.total)}</span>`;
}
AC.abreTicket = () => { $('ticket').classList.add('abierto'); };
AC.cierraTicket = () => { $('ticket').classList.remove('abierto'); };
AC.mas = b => { V.items[b.dataset.n].cant++; cambioVenta(); };
AC.menos = b => { const i = V.items[b.dataset.n]; if (i.cant > 1) i.cant--; else V.items.splice(b.dataset.n, 1); cambioVenta(); };
AC.quita = b => { V.items.splice(b.dataset.n, 1); cambioVenta(); };
AC.quitaExtra = b => { V.extras.splice(b.dataset.n, 1); cambioVenta(); };
AC.pago = b => { V.pago = b.dataset.v; if (V.pago !== 'efectivo') conCuanto = 0; cambioVenta(); };
const manana = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDe(d); };
AC.entDia = b => { V.entDia = V.entDia === b.dataset.v ? '' : b.dataset.v; cambioVenta(); };
AC.entrega = b => { if (V.entrega !== b.dataset.v) V.lugar = ''; V.entrega = b.dataset.v; cambioVenta(); };
// Al escribir solo cambian los números: si se redibujara todo, se perdería el cursor
$('ticket').addEventListener('input', e => {
  const x = e.target;
  if (x.dataset.precio) V.items[x.dataset.precio].precio = num(x.value);
  else if (x.id === 'tkCon') conCuanto = num(x.value);
  else if (x.id === 'tkAnt') { V.anticipo = num(x.value); V.por = 0; }
  else if (x.id === 'tkFecha') V.fecha = x.value === hoy() ? '' : x.value;
  else if (x.id === 'tkLugar') V.lugar = x.value;
  else if (x.id === 'tkEntHora') V.entHora = x.value;
  else if (x.id === 'tkEntDia') { V.entDia = x.value; $('ticket').querySelectorAll('[data-ac=entDia]').forEach(b => { b.classList.toggle('on', b.dataset.v === x.value); b.setAttribute('aria-pressed', b.dataset.v === x.value); }); }
  else if (x.id === 'tkCliente') V.cliente = x.value;
  else if (x.id === 'tkNota') V.nota = x.value;
  else return;
  guardaBorrador(); pintaTotales();
});
$('ticket').addEventListener('change', e => {
  const n = e.target.dataset.pintado;
  if (n === undefined) return;
  const i = V.items[n];
  i.pintado = e.target.checked;
  i.precio = red(Math.max(0, i.precio + (i.pintado ? PINTADO : -PINTADO)));
  cambioVenta();
});

AC.extra = () => {
  ventana(`<form id="fExtra" class="dl"><h2>Agregar extra</h2>
    <div class="opciones">${['Envío', 'Maquillaje', 'Trabajo especial'].map(x => `<button type="button" data-ac="extraNombre" data-v="${x}">${x}</button>`).join('')}</div>
    <label>¿Qué es?<input id="feNombre" maxlength="60" required></label>
    <label>¿Cuánto cobras?<span class="pesos"><input id="feMonto" inputmode="decimal" required></span></label>
    <label>¿Cuánto te cuesta a ti? (opcional)<span class="pesos"><input id="feCosto" inputmode="decimal"></span></label>
    <div class="par"><button type="button" class="btn" data-ac="cierra">Cancelar</button><button class="btn btn-rojo">Agregar</button></div></form>`);
  $('fExtra').onsubmit = e => {
    e.preventDefault();
    const nombre = $('feNombre').value.trim(), monto = num($('feMonto').value);
    if (!nombre || !monto) { brindis('Pon qué es y cuánto cobras.', true); return; }
    V.extras.push({ nombre, monto, costo: num($('feCosto').value) });
    $('dlg').close(); cambioVenta();
  };
};
AC.extraNombre = b => { $('feNombre').value = b.dataset.v; $('feMonto').focus(); };

AC.descuento = () => {
  ventana(`<form id="fDesc" class="dl"><h2>Descuento</h2><p>La venta va en <b class="num">${pesos(cuentas(V).sub)}</b>.</p>
    <div class="opciones">${[5, 10, 15, 20].map(x => `<button type="button" data-ac="descPor" data-v="${x}">${x}%</button>`).join('')}</div>
    <label>¿Cuánto le descuentas?<span class="pesos"><input id="fdMonto" inputmode="decimal" value="${V.descuento || ''}"></span></label>
    <div class="par"><button type="button" class="btn" data-ac="cierra">Cancelar</button><button class="btn btn-rojo">Aplicar</button></div></form>`);
  $('fDesc').onsubmit = e => { e.preventDefault(); V.descuento = Math.min(num($('fdMonto').value), cuentas(V).sub); $('dlg').close(); cambioVenta(); };
};
AC.descPor = b => { $('fdMonto').value = Math.round(cuentas(V).sub * b.dataset.v / 100); };

function limpiaVenta() { V = ventaVacia(); conCuanto = 0; $('ticket').classList.remove('abierto'); $('venBusca').value = ''; guardaBorrador(); }
AC.dejaCorregir = () => { limpiaVenta(); ir('ventas'); };

let registrando = false;
AC.registra = async b => {
  if (registrando) return;
  const sinPrecio = V.items.find(i => !i.precio);
  if (sinPrecio) { brindis(`Falta el precio de ${nombreItem(sinPrecio)}.`, true); return; }
  if (!V.pago) { brindis('Falta elegir cómo pagó.', true); $('pagoTit').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (!ENTREGAS[V.entrega]) { brindis('Falta elegir cómo se entrega.', true); $('entTit').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  V.descuento = Math.min(V.descuento || 0, cuentas(V).sub);
  const tot = cuentas(V).total, paga = pagaHoy(tot), luego = red(despues().reduce((s, a) => s + a.monto, 0));
  if (V.plan === 'anticipo' && !paga) { brindis('Falta de cuánto fue el anticipo.', true); return; }
  if (V.plan === 'anticipo' && red(paga + luego) > tot) { brindis(`Lo que pagó (${pesos(paga + luego)}) es más que el total (${pesos(tot)}).`, true); return; }
  const antes = V.id && E.ventas.find(v => v.id === V.id);
  const ahora = new Date(), c = cuentas(V);
  const datos = {
    fecha: V.fecha || hoy(),
    hora: antes ? (antes.hora || '') : (V.fecha ? '' : `${p2(ahora.getHours())}:${p2(ahora.getMinutes())}`),
    items: V.items.map(i => ({ pid: i.pid, nombre: i.nombre, cat: i.cat, precio: i.precio, cant: i.cant, costo: i.costo ?? E.costos[i.pid] ?? null, pintado: !!i.pintado })),
    extras: V.extras, descuento: V.descuento, total: c.total, pago: V.pago,
    // Si el anticipo cubrió todo, es una venta pagada
    abonos: V.plan === 'anticipo' && (paga < c.total || luego) ? [{ monto: paga, pago: V.pago, fecha: abonosDe(V)[0]?.fecha || V.fecha || hoy() }, ...despues()] : null, entrega: V.entrega, lugar: (V.lugar || '').trim(), entDia: V.entDia || '', entHora: (V.entDia && V.entHora) || '',
    cliente: V.cliente.trim(), nota: V.nota.trim(),
    creada: (antes && antes.creada) || ahora.toISOString(),
  };
  // El id se decide aquí: aunque se intente dos veces, la venta no se duplica
  const ref = V.id ? db.collection('ventas').doc(V.id) : db.collection('ventas').doc();
  registrando = true; b.disabled = true; b.textContent = 'Guardando…';
  const bien = await guardar(ref.set(datos));
  registrando = false;
  if (!bien) { pintaTicket(); return; }
  const cambio = V.pago === 'efectivo' && conCuanto > paga ? red(conCuanto - paga) : 0;
  limpiaVenta();
  if (antes) { E.mes = mesDe(datos.fecha); brindis('Venta corregida'); ir('ventas'); return; }
  pinta();
  ultimaVenta = datos;
  ventana(`<div class="listo dl"><h2>${datos.abonos ? 'Pedido apartado' : 'Venta registrada'}</h2>${datos.abonos ? dineroVenta(datos) : `<div class="total"><b>${pesos(c.total)}</b></div>`}<p class="animo" id="vaHoy"></p>${cambio ? `<p>Dale <b class="num">${pesos(cambio)}</b> de cambio</p>` : ''}
    <button class="btn btn-rojo btn-grande" data-ac="recibo">Mandar recibo al cliente</button><button class="btn" data-ac="cierra">Hacer otra venta</button></div>`);
  // La venta puede tardar un instante en volver de Firestore: se cuenta si aún no está
  const deHoy = E.ventas.filter(v => v.fecha === hoy()), esta = deHoy.some(v => v.creada === datos.creada) || datos.fecha !== hoy();
  $('vaHoy').textContent = datos.fecha === hoy() ? `¡Bien hecho! Hoy ya llevas ${pesos(deHoy.reduce((s, v) => s + cuentas(v).total, esta ? 0 : c.total))}.` : '¡Bien hecho! Una más para tu mes.';
};

let ultimaVenta = null;
