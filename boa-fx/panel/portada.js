// INICIO: lo primero que se ve. Se registra la venta desde aquí mismo y cambia según cómo va el día.
function pintaInicio() {
  const h = new Date().getHours(), deHoy = E.ventas.filter(v => v.fecha === hoy());
  $('iniSaludo').textContent = `${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}. ${bonito(DIAS[new Date().getDay()])} ${new Date().getDate()} de ${MESES[new Date().getMonth()]}`;
  $('iniTitulo').textContent = deHoy.length ? '¿Qué más vendiste hoy?' : '¿Qué vendiste hoy?';
  pintaAtajos();

  // Solo sale lo que hace falta atender
  const c = cuentas(V), n = c.piezas + V.extras.length, ayer = isoDe(new Date(Date.now() - 864e5)), pend = [];
  if (n) pend.push(`<button class="pend fuerte" data-ac="sigueVenta"><span><b>${V.id ? 'Estás corrigiendo una venta' : 'Tienes una venta sin registrar'}</b><small>${esc(textoVenta(V))}</small></span><span class="num">${pesos(c.total)}</span></button>`);
  if (E.listo.ventas && E.ventas.length && !n && !E.ventas.some(v => v.fecha === ayer)) pend.push('<button class="pend" data-ac="ventaAyer"><span><b>Ayer no quedó ninguna venta anotada</b><small>Si vendiste algo, regístralo con la fecha de ayer</small></span></button>');
  const faltan = E.listo.costos && E.listo.ventas ? delMes(mesDe(hoy())).faltan.size : 0;
  if (faltan) pend.push(`<button class="pend" data-ac="irCostos"><span><b>Falta el costo de ${cuantos(faltan, 'producto que vendiste', 'productos que vendiste')} este mes</b><small>Ponlo para ver tu ganancia real</small></span></button>`);
  $('iniPend').innerHTML = pend.join('');

  const m = mesDe(hoy()), r = delMes(m), a = resumen(mesMas(m, -1) + '-01', `${mesMas(m, -1)}-${hoy().slice(8)}`), p = porCiento(r.vendido, a.vendido);
  $('iniHoy').innerHTML = !E.listo.ventas ? '<p class="vacio">Cargando ventas…</p>' : `<div class="fila"><h2>Hoy</h2><b class="grande num">${pesos(deHoy.reduce((s, v) => s + cuentas(v).total, 0))}</b></div>
    ${deHoy.length ? deHoy.sort((x, y) => (y.creada || '').localeCompare(x.creada || '')).slice(0, 5).map(v => `<button class="reng" data-ac="verVenta" data-id="${esc(v.id)}"><span class="reng-tx">${esc(textoVenta(v))}<small>${esc([v.hora, PAGOS[v.pago]].filter(Boolean).join(' · '))}</small></span><span class="reng-num num">${pesos(cuentas(v).total)}</span></button>`).join('') + (deHoy.length > 5 ? '<button class="enlace" data-ac="ir" data-sec="ventas">Ver todas</button>' : '') : '<p class="nota">Aquí van a salir las ventas del día.</p>'}`;
  $('iniMes').innerHTML = !E.listo.ventas || !E.listo.gastos || !E.listo.costos ? '' : `<div class="fila"><h2>${bonito(mesNombre(m))}</h2><b class="grande num">${pesos(r.vendido)}</b></div>
    <p>${r.gana < 0 ? 'Vas perdiendo' : 'Llevas ganados'} <b class="num">${pesos(Math.round(Math.abs(r.gana)))}</b>${faltan ? ', sin contar los costos que faltan' : ''}.</p>
    ${p === null ? '' : `<p>${p === 0 ? 'Vas igual' : `<span class="${p > 0 ? 'mejor' : 'peor'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`} contra los mismos días de ${mesNombre(mesMas(m, -1))}.</p>`}
    <button class="btn" data-ac="ir" data-sec="ganancias">Ver ganancias</button>`;
}
// Sin escribir nada salen los más vendidos; al escribir, lo que coincide
function pintaAtajos() {
  const q = sinAcentos($('iniBusca').value.trim()), veces = {};
  E.ventas.forEach(v => (v.items || []).forEach(i => { veces[i.pid] = (veces[i.pid] || 0) + i.cant; }));
  const l = E.productos.filter(p => q ? sinAcentos(p.name).includes(q) : veces[p.id]).sort((a, b) => (veces[b.id] || 0) - (veces[a.id] || 0) || a.name.localeCompare(b.name, 'es')).slice(0, 6);
  $('iniAtajos').innerHTML = l.map(p => `<button data-ac="iniAgrega" data-id="${esc(p.id)}">${foto(p)}<span>${esc(bonito(p.name))}<b class="num">${p.cotiza || !p.price ? 'Pones el precio' : pesos(p.price)}</b></span></button>`).join('')
    || (q && E.listo.productos ? '<p>No está en tu catálogo. Puedes agregarlo como extra en «Ver todo el catálogo».</p>' : '');
}
$('iniBusca').addEventListener('input', pintaAtajos);
AC.iniAgrega = b => { $('iniBusca').value = ''; ir('vender'); $('ticket').classList.add('abierto'); AC.agrega(b); };
AC.sigueVenta = () => { ir('vender'); $('ticket').classList.add('abierto'); };
AC.ventaAyer = () => { V.fecha = isoDe(new Date(Date.now() - 864e5)); guardaBorrador(); ir('vender'); brindis('Esta venta se guardará con fecha de ayer'); };

// ---- Menú: enseña cómo va todo ----
function pintaMenu() {
  const n = cuentas(V).piezas + V.extras.length, h = E.ventas.filter(v => v.fecha === hoy()).length;
  const pon = (sec, t, dice) => { const m = document.querySelector(`#menu [data-sec=${sec}] i`); m.textContent = t || ''; m.hidden = !t; m.title = dice; };
  pon('vender', n, 'En la venta actual'); pon('ventas', h, 'Ventas de hoy');
}
