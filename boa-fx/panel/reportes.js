// VENTAS (lo registrado día por día), GANANCIAS (cuentas y comparativas) y GASTOS.
const TIPOS = ['Envíos', 'Publicidad', 'Renta y servicios', 'Herramienta', 'Otro'];

// Suma lo vendido, lo que costó y lo gastado entre dos fechas
function resumen(ini, fin) {
  const vs = E.ventas.filter(v => v.fecha >= ini && v.fecha <= fin);
  const r = { n: vs.length, vendido: 0, resta: 0, costo: 0, piezas: 0, gastos: 0, faltan: new Set(), ventas: vs };
  vs.forEach(v => { const c = cuentas(v); r.vendido += c.total; r.resta += c.resta; r.costo += c.costo; r.piezas += c.piezas; c.faltan.forEach(x => r.faltan.add(x)); });
  E.gastos.forEach(g => { if (g.fecha >= ini && g.fecha <= fin) r.gastos += g.monto; });
  r.vendido = red(r.vendido); r.resta = red(r.resta); r.costo = red(r.costo); r.gastos = red(r.gastos);
  r.gana = red(r.vendido - r.costo - r.gastos);
  return r;
}
const delMes = m => resumen(m + '-01', m + '-31');
const porCiento = (a, b) => b > 0 ? Math.round((a - b) / b * 100) : null;

// ---- VENTAS ----
let entVe = '', entMes = '';     // forma de entrega que se está viendo, y de qué mes
AC.entVe = b => { entVe = entVe === b.dataset.v ? '' : b.dataset.v; pintaVentas(); };
function conteoEntregas(r) {
  const n = k => r.ventas.filter(v => (ENTREGAS[v.entrega] ? v.entrega : 'sin') === k).length, sin = n('sin'), total = r.n - sin;
  return `<div class="hoja entregas"><div class="fila"><h2>Paquetes de ${mesNombre(E.mes)}</h2><b class="num">${total}</b></div>
    <div class="ent">${Object.entries(ENTREGAS).map(([k, x]) => `<button data-ac="entVe" data-v="${k}" class="${entVe === k ? 'on' : ''}" aria-pressed="${entVe === k}"><b class="num">${n(k)}</b><span>${x[0]}</span></button>`).join('')}</div>
    <p class="nota">${entVe ? '<button class="enlace" data-ac="entVe" data-v="' + entVe + '">Ver todas las ventas</button>' : 'Toca una forma de entrega para ver solo esas ventas.'}${sin && entVe !== 'sin' ? ` <button class="enlace" data-ac="entVe" data-v="sin">${cuantos(sin, 'venta sin anotar', 'ventas sin anotar')}</button>` : ''}</p></div>`;
}
AC.ponEntrega = async b => {
  if (await guardar(db.collection('ventas').doc(b.dataset.id).set({ entrega: b.dataset.v }, { merge: true }))) { $('dlg').close(); brindis('Entrega anotada'); }
};
// ---- Anticipos y lo que falta por cobrar ----
// Total, cada pago y lo que resta, siempre en ese orden
function dineroVenta(v) {
  const c = cuentas(v), ab = abonosDe(v);
  return `<div class="dinero"><div class="fila"><span>Total</span><b class="num">${pesos(c.total)}</b></div>
    ${ab.map((a, n) => `<div class="fila"><span>${nombreAbono(n, c.resta, ab.length)}<small>${esc(diaNombre(a.fecha))}, ${esc(PAGOS[a.pago] || a.pago)}</small></span><b class="num">${pesos(a.monto)}</b></div>`).join('')}
    <div class="fila ${c.resta ? 'debe' : 'pagado'}"><span>${c.resta ? 'Restante' : 'Pagado completo'}</span><b class="num">${pesos(c.resta || c.pagado)}</b></div></div>`;
}
function tarjetaCobrar() {
  const l = porCobrar(); if (!l.length) return '';
  return `<div class="hoja cobrar"><div class="fila"><h2>Por cobrar</h2><b class="num">${pesos(l.reduce((s, v) => s + cuentas(v).resta, 0))}</b></div>
    ${l.map(v => { const c = cuentas(v); return `<div class="reng"><button class="reng-tx" data-ac="verVenta" data-id="${esc(v.id)}">${esc(v.cliente || textoVenta(v))}<small>${esc([v.cliente && textoVenta(v), diaNombre(v.fecha), `pagó ${pesos(c.pagado)} de ${pesos(c.total)}`].filter(Boolean).join(' · '))}</small></button><button class="btn btn-rojo num" data-ac="cobra" data-id="${esc(v.id)}">Cobrar ${pesos(c.resta)}</button></div>`; }).join('')}</div>`;
}
let cobPago = '';
AC.cobPago = b => { cobPago = b.dataset.v; $('dlg').querySelectorAll('[data-ac=cobPago]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
AC.cobra = b => {
  const v = E.ventas.find(x => x.id === b.dataset.id); if (!v) return;
  const resta = cuentas(v).resta; cobPago = '';
  ventana(`<form id="fCobra" class="dl"><h2>Cobrar lo que falta</h2><p>${esc([v.cliente, textoVenta(v)].filter(Boolean).join(': '))}</p>${dineroVenta(v)}
    <label>¿Cuánto te pagó ahora?<span class="pesos"><input id="fcMonto" inputmode="decimal" value="${resta}" required></span></label>
    <div class="campo"><span>¿Cómo pagó?</span><div class="opciones">${Object.entries(PAGOS).map(([k, x]) => `<button type="button" data-ac="cobPago" data-v="${k}" aria-pressed="false">${x}</button>`).join('')}</div></div>
    <label>¿Qué día fue?<input type="date" id="fcFecha" value="${hoy()}" min="${v.fecha}" max="${hoy()}" required></label>
    <button class="btn btn-rojo btn-grande">Guardar pago</button><button type="button" class="btn" data-ac="cierra">Cancelar</button></form>`);
  let guardando = false;
  $('fCobra').onsubmit = async e => {
    e.preventDefault(); if (guardando) return;
    const monto = num($('fcMonto').value);
    if (!monto) { brindis('Pon cuánto te pagó.', true); return; }
    if (monto > resta) { brindis(`Solo falta ${pesos(resta)}.`, true); return; }
    if (!cobPago) { brindis('Falta elegir cómo pagó.', true); return; }
    guardando = true;
    const abonos = [...abonosDe(v), { monto, pago: cobPago, fecha: $('fcFecha').value }];
    const bien = await guardar(db.collection('ventas').doc(v.id).set({ abonos }, { merge: true }));
    guardando = false; if (!bien) return;
    ultimaVenta = { ...v, abonos };
    ventana(`<div class="listo dl"><h2>${cuentas(ultimaVenta).resta ? 'Pago guardado' : '¡Pagado completo!'}</h2>${dineroVenta(ultimaVenta)}
      <button class="btn btn-rojo btn-grande" data-ac="recibo">Mandar recibo al cliente</button><button class="btn" data-ac="cierra">Listo</button></div>`);
  };
};
function pintaVentas() {
  const c = $('vtsCuerpo'), r = delMes(E.mes);
  if (!E.listo.ventas) { c.innerHTML = '<p class="vacio">Cargando ventas…</p>'; return; }
  if (!r.n) { c.innerHTML = tarjetaCobrar() + `<div class="hoja vacio"><p>No hay ventas en ${mesNombre(E.mes)}.</p></div>`; return; }
  if (entMes !== E.mes) { entMes = E.mes; entVe = ''; }
  if (entVe === 'sin' && !r.ventas.some(v => !ENTREGAS[v.entrega])) entVe = '';
  const dias = {}, ve = r.ventas.filter(v => !entVe || (ENTREGAS[v.entrega] ? v.entrega : 'sin') === entVe);
  ve.forEach(v => (dias[v.fecha] = dias[v.fecha] || []).push(v));
  c.innerHTML = tarjetaCobrar() + `<div class="fila" style="margin-bottom:16px;flex-wrap:wrap"><p>Vendiste <b class="num">${pesos(r.vendido)}</b> en ${cuantos(r.n, 'venta', 'ventas')}</p><button class="btn" data-ac="excel">Descargar para Excel</button></div>` + conteoEntregas(r) + (ve.length ? '' : '<p class="vacio">Este mes no hay ventas con esa entrega.</p>') +
    Object.keys(dias).sort().reverse().map(f => `<div class="dia"><div class="dia-cab"><span>${diaNombre(f)}</span><span class="num">${pesos(dias[f].reduce((s, v) => s + cuentas(v).total, 0))}</span></div>
      <div class="lista">${dias[f].sort((a, b) => (b.creada || '').localeCompare(a.creada || '')).map(v => `<button class="reng" data-ac="verVenta" data-id="${esc(v.id)}"><span class="reng-tx">${esc(textoVenta(v))}<small>${esc([v.cliente, v.hora, PAGOS[v.pago], entregaDe(v)].filter(Boolean).join(' · '))}${cuentas(v).resta ? `<em class="falta">Falta ${pesos(cuentas(v).resta)}</em>` : ''}</small></span><span class="reng-num num">${pesos(cuentas(v).total)}</span></button>`).join('')}</div></div>`).join('');
}
AC.verVenta = b => {
  const v = E.ventas.find(x => x.id === b.dataset.id); if (!v) return;
  const c = cuentas(v);
  ventana(`<h2>Venta de${v.fecha === hoy() ? '' : 'l'} ${esc(diaNombre(v.fecha).toLowerCase())}${v.hora ? ', ' + esc(v.hora) : ''}</h2>
    <table><tbody>${(v.items || []).map(i => `<tr><td>${i.cant} × ${esc(nombreItem(i))}</td><td>${pesos(i.precio * i.cant)}</td></tr>`).join('')}${(v.extras || []).map(x => `<tr><td>${esc(x.nombre)}</td><td>${pesos(x.monto)}</td></tr>`).join('')}${v.descuento ? `<tr><td>Descuento</td><td>−${pesos(v.descuento)}</td></tr>` : ''}</tbody></table>
    ${abonosDe(v).length ? dineroVenta(v) : `<div class="total"><span>Total</span><b>${pesos(c.total)}</b></div>`}
    ${c.resta ? `<button class="btn btn-rojo btn-grande" data-ac="cobra" data-id="${esc(v.id)}">Cobrar lo que falta</button>` : ''}
    <p>${c.faltan.length ? 'Falta poner el costo de algún producto para saber cuánto ganaste.' : c.resta ? `Cuando te pague completo, ganas <b class="num">${pesos(c.gana)}</b>.` : `Ganaste <b class="num">${pesos(c.gana)}</b> en esta venta.`}</p>
    <p class="nota">${esc([!abonosDe(v).length && 'Pagó con ' + (PAGOS[v.pago] || v.pago).toLowerCase(), entregaDe(v) && 'Entrega: ' + [entregaDe(v), v.lugar, cuandoEntrega(v)].filter(Boolean).join(', '), v.cliente && 'Cliente: ' + v.cliente, v.nota].filter(Boolean).join('. '))}</p>
    ${entregaDe(v) ? '' : `<p>¿Cómo se entregó?</p><div class="opciones">${Object.entries(ENTREGAS).map(([k, x]) => `<button data-ac="ponEntrega" data-id="${esc(v.id)}" data-v="${k}">${x[0]}</button>`).join('')}</div>`}
    <button class="btn" data-ac="recibo" data-id="${esc(v.id)}">Mandar recibo al cliente</button>
    ${entregaDe(v) ? `<button class="btn" data-ac="diaEntrega" data-id="${esc(v.id)}">${v.entDia ? 'Cambiar día o lugar de entrega' : 'Poner día de entrega'}</button>` : ''}
    <div class="par"><button class="btn" data-ac="corrige" data-id="${esc(v.id)}">Corregir</button><button class="btn btn-peligro" data-ac="borraVenta" data-id="${esc(v.id)}">Borrar</button></div>
    <button class="btn" data-ac="cierra">Cerrar</button>`);
};
AC.diaEntrega = b => {
  const v = E.ventas.find(x => x.id === b.dataset.id); if (!v) return;
  const e = ENTREGAS[v.entrega];
  ventana(`<form id="fEnt" class="dl"><h2>${e[0]}</h2><p>${esc([v.cliente, textoVenta(v)].filter(Boolean).join(': '))}</p>
    <label>${preguntaDia(v.entrega)}<input type="date" id="feDia" value="${v.entDia || ''}" required></label>
    <label>Hora (opcional)<input type="time" id="feHora" value="${v.entHora || ''}"></label>
    <label>${e[1]} (opcional)<input id="feLugar" maxlength="100" placeholder="${e[2]}" value="${esc(v.lugar || '')}"></label>
    <button class="btn btn-rojo btn-grande">Guardar y ver recibo</button><button type="button" class="btn" data-ac="cierra">Cancelar</button></form>`);
  let guardando = false;
  $('fEnt').onsubmit = async ev => {
    ev.preventDefault(); if (guardando) return; guardando = true;
    const d = { entDia: $('feDia').value, entHora: $('feHora').value, lugar: $('feLugar').value.trim() };
    const bien = await guardar(db.collection('ventas').doc(v.id).set(d, { merge: true }));
    guardando = false; if (!bien) return;
    mandaRecibo({ ...v, ...d });
  };
};
AC.corrige = async b => {
  const v = E.ventas.find(x => x.id === b.dataset.id); if (!v) return;
  if ((V.items.length || V.extras.length) && V.id !== v.id && !await confirmar('Tienes una venta sin registrar', 'Si corriges esta otra, se pierde la que estabas haciendo.', 'Corregir esta')) return;
  $('dlg').close();
  V = { ...ventaVacia(), ...JSON.parse(JSON.stringify(v)) }; conCuanto = 0;
  if (abonosDe(v).length) { V.plan = 'anticipo'; V.anticipo = v.abonos[0].monto; }
  guardaBorrador(); ir('vender'); $('ticket').classList.add('abierto');
};
AC.borraVenta = async b => {
  const v = E.ventas.find(x => x.id === b.dataset.id); if (!v) return;
  if (!await confirmar('¿Borrar esta venta?', `Se borra la venta de ${pesos(cuentas(v).total)} y ya no se puede recuperar.`, 'Borrar venta')) return;
  if (V.id === v.id) limpiaVenta();
  if (await guardar(db.collection('ventas').doc(v.id).delete())) brindis('Venta borrada');
};
AC.excel = () => {
  // El apóstrofo evita que Excel lea un texto como fórmula
  const celda = x => typeof x === 'number' ? x : `"${String(x ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const filas = [['Fecha', 'Hora', 'Productos', 'Cliente', 'Pago', 'Entrega', 'Lugar o guía', 'Día de entrega', 'Hora de entrega', 'Total', 'Pagado', 'Restante', 'Costo', 'Ganancia', 'Nota'],
    ...delMes(E.mes).ventas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map(v => { const c = cuentas(v); return [v.fecha, v.hora, textoVenta(v), v.cliente, PAGOS[v.pago] || v.pago, entregaDe(v), v.lugar || '', v.entDia || '', v.entHora || '', c.total, c.pagado, c.resta, c.faltan.length ? '' : c.costo, c.faltan.length ? '' : c.gana, v.nota]; })];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + filas.map(f => f.map(celda).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = `ventas-boafx-${E.mes}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// ---- GANANCIAS ----
function pintaGanancias() {
  const c = $('ganCuerpo');
  if (!E.listo.ventas || !E.listo.gastos || !E.listo.costos) { c.innerHTML = '<p class="vacio">Cargando…</p>'; return; }
  const m = E.mes, enCurso = m === mesDe(hoy()), r = delMes(m), ant = mesMas(m, -1);
  // El mes que va a la mitad se compara con los mismos días del anterior, no con el mes completo
  const dia = enCurso ? hoy().slice(8) : '31';
  const a = resumen(ant + '-01', `${ant}-${dia}`);
  const contra = enCurso ? `los mismos días de ${mesNombre(ant)}` : mesNombre(ant);
  const cambio = porCiento(r.vendido, a.vendido);
  const frase = ant < PRIMER_MES ? '' : cambio === null ? `No hay ventas en ${contra} para comparar.`
    : enCurso && cambio < 0 ? `Estás a <b class="num">${pesos(Math.round(a.vendido - r.vendido))}</b> de alcanzar ${contra} (${pesos(a.vendido)}). Vas al ${100 + cambio}%.`
    : cambio === 0 ? `Vendiste lo mismo que en ${contra} (${pesos(a.vendido)}).`
    : `<span class="${cambio > 0 ? 'mejor' : 'peor'}">${cambio > 0 ? '▲' : '▼'} ${Math.abs(cambio)}% ${cambio > 0 ? 'más' : 'menos'}</span> que en ${contra} (${pesos(a.vendido)}).`;
  const deCada = r.vendido > 0 ? Math.round(r.gana / r.vendido * 100) : null;

  c.innerHTML = `
    ${r.faltan.size ? `<p class="aviso">Falta el costo de ${cuantos(r.faltan.size, 'producto que vendiste', 'productos que vendiste')}, así que tu ganancia real es menor que la que ves aquí. <button data-ac="irCostos">Poner costos</button></p>` : ''}
    <div class="dos">
      <div class="hoja cuenta">
        <div class="fila"><span>Vendiste</span><b class="num">${pesos(r.vendido)}</b></div>
        ${r.resta ? `<div class="fila"><span>De eso, te falta cobrar</span><button class="enlace num" data-ac="ir" data-sec="ventas">${pesos(r.resta)}</button></div>` : ''}
        <div class="fila"><span>Te costaron los productos</span><span class="num">−${pesos(r.costo)}</span></div>
        <div class="fila"><span>Gastos del mes</span><span class="num">−${pesos(r.gastos)}</span></div>
        <div class="fila queda"><span>${r.gana < 0 ? 'Por recuperar' : 'Ganaste'}</span><b class="num">${pesos(Math.abs(r.gana))}</b></div>
        ${r.gana < 0 ? `<div class="avance" style="--c:var(--ganado)"><i style="width:${recuperado(r).por}%"></i></div><p class="nota" style="margin-top:10px">${enCurso ? 'Llevas recuperado' : 'Recuperaste'} el ${recuperado(r).por}% de lo que invertiste en productos y gastos.${enCurso ? ' Cada venta te acerca a tu ganancia.' : ''}</p>` : deCada === null ? '' : `<p class="nota">De cada $100 que vendiste, te quedaron ${pesos(deCada)} (${deCada}%).</p>`}
      </div>
      <div class="hoja datos">
        ${frase ? `<p>${frase}</p>` : ''}
        <div class="par"><div class="dato"><b class="num">${r.n}</b><span>${r.n === 1 ? 'venta' : 'ventas'}</span></div><div class="dato"><b class="num">${r.piezas}</b><span>${r.piezas === 1 ? 'pieza vendida' : 'piezas vendidas'}</span></div></div>
        <div class="par"><div class="dato"><b class="num">${r.n ? pesos(Math.round(r.vendido / r.n)) : '$0'}</b><span>promedio por venta</span></div><div class="dato"><b>${mejorDia(r)}</b><span>tu mejor día</span></div></div>
      </div>
    </div>
    ${mesPorMes(m)}
    ${r.n ? `<div class="dos sep"><div class="hoja"><h2>Lo que más vendiste</h2>${masVendidos(r)}</div><div class="hoja"><h2>De qué fueron tus ventas</h2>${partes(r, 'cat')}<h2 class="sep">Cómo te pagaron</h2>${partes(r, 'pago')}</div></div>` : ''}`;
}
function mejorDia(r) {
  const d = {};
  r.ventas.forEach(v => { d[v.fecha] = (d[v.fecha] || 0) + cuentas(v).total; });
  const f = Object.keys(d).sort((a, b) => d[b] - d[a])[0];
  if (!f) return 'Sin ventas';
  const x = new Date(f + 'T12:00:00');
  return `${DIAS[x.getDay()].slice(0, 3)} ${x.getDate()}`;
}

function mesPorMes(sel) {
  const ult = mesDe(hoy());
  const con = [...E.ventas, ...E.gastos].map(x => mesDe(x.fecha)).sort()[0] || ult;
  // Doce meses que terminen en el actual, o en el elegido si es más viejo
  const fin = sel < mesMas(ult, -11) ? sel : ult;
  const ms = Array.from({ length: 12 }, (_, i) => mesMas(fin, i - 11)).filter(m => m >= con || m === sel);
  const d = ms.map(m => ({ m, ...delMes(m) }));
  if (!d.some(x => x.vendido || x.gastos)) return '';
  const alto = Math.max(1, ...d.map(x => Math.max(x.vendido, x.gana))), bajo = Math.min(0, ...d.map(x => x.gana)), rango = alto - bajo, cero = -bajo / rango * 100;
  const barra = v => { const h = Math.abs(v) / rango * 100; return v < 0 ? `class="neg" style="top:${100 - cero}%;height:${h}%"` : `style="bottom:${cero}%;height:${h}%"`; };
  const s = d.find(x => x.m === sel) || d[d.length - 1];
  return `<div class="hoja sep"><h2>Mes por mes</h2>
    <div class="leyenda"><span style="--c:var(--vendido)">Vendido</span><span style="--c:var(--ganado)">Ganancia</span></div>
    <p class="lee" id="ganLee">${lee(s)}</p>
    <div class="graf" style="--cero:${cero}%">${d.map((x, i) => `<button data-ac="eligeMes" data-v="${x.m}" class="${x.m === sel ? 'on' : ''}${i < d.length - 6 ? ' viejo' : ''}" aria-label="${esc(lee(x).replace(/<[^>]+>/g, ''))}"><div class="barras"><i ${barra(x.vendido)}></i><i ${barra(x.gana)}></i></div><span>${mesNombre(x.m).slice(0, 3)}</span></button>`).join('')}</div>
    <div class="tabla sep"><table><thead><tr><th>Mes</th><th>Vendido</th><th>Cambio</th><th>Ganancia</th><th>Te quedó</th></tr></thead><tbody>${d.slice().reverse().map(x => {
      const p = porCiento(x.vendido, delMes(mesMas(x.m, -1)).vendido);
      return `<tr class="${x.m === sel ? 'on' : ''}"><td>${bonito(mesNombre(x.m))} ${x.m.slice(0, 4)}</td><td>${pesos(x.vendido)}</td><td>${x.m === ult ? 'va en curso' : p === null ? '' : p === 0 ? 'igual' : `<span class="${p >= 0 ? 'mejor' : 'peor'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`}</td><td>${pesos(x.gana)}</td><td>${x.gana < 0 ? 'por recuperar' : x.vendido ? Math.round(x.gana / x.vendido * 100) + '%' : ''}</td></tr>`;
    }).join('')}</tbody></table></div></div>`;
}
const lee = x => `${bonito(mesNombre(x.m))} ${x.m.slice(0, 4)}: vendiste <b class="num">${pesos(x.vendido)}</b> y ${x.gana < 0 ? 'quedaron por recuperar' : 'ganaste'} <b class="num">${pesos(Math.abs(x.gana))}</b>`;
AC.eligeMes = b => { E.mes = b.dataset.v; pinta(); };
['pointerover', 'focusin'].forEach(ev => $('ganCuerpo').addEventListener(ev, e => { const b = e.target.closest('.graf button'); if (b) $('ganLee').innerHTML = lee({ m: b.dataset.v, ...delMes(b.dataset.v) }); }));
$('ganCuerpo').addEventListener('pointerout', e => { if (e.target.closest('.graf') && !e.relatedTarget?.closest?.('.graf') && $('ganLee')) $('ganLee').innerHTML = lee({ m: E.mes, ...delMes(E.mes) }); });

function masVendidos(r) {
  const t = {};
  r.ventas.forEach(v => (v.items || []).forEach(i => { const x = t[i.pid] = t[i.pid] || { pid: i.pid, nombre: i.nombre, n: 0, $: 0 }; x.n += i.cant; x.$ += i.precio * i.cant; }));
  const l = Object.values(t).sort((a, b) => b.n - a.n || b.$ - a.$).slice(0, 6);
  return l.length ? l.map(x => `<div class="reng" style="padding:12px 0">${foto(E.productos.find(p => p.id === x.pid) || {})}<span class="reng-tx">${esc(bonito(x.nombre))}<small>${cuantos(x.n, 'pieza', 'piezas')}</small></span><span class="reng-num num">${pesos(x.$)}</span></div>`).join('') : '<p class="nota">Este mes solo registraste extras.</p>';
}
function partes(r, por) {
  const t = {};
  const suma = (k, n) => { t[k] = (t[k] || 0) + n; };
  r.ventas.forEach(v => {
    if (por === 'pago') {
      const ab = abonosDe(v), c = cuentas(v);
      if (ab.length) ab.forEach(a => suma(PAGOS[a.pago] || 'Otro', a.monto)); else suma(PAGOS[v.pago] || 'Otro', c.total);
      if (c.resta) suma('Por cobrar', c.resta);
      return;
    }
    (v.items || []).forEach(i => suma(i.cat || 'Otro', i.precio * i.cant));
    (v.extras || []).forEach(x => suma('Extras', x.monto));
  });
  const tot = Object.values(t).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const p = n / tot * 100; return `<div class="parte"><div class="fila"><span>${esc(k)}</span><span class="num">${pesos(n)} (${p > 0 && p < 1 ? '<1' : Math.round(p)}%)</span></div><div class="riel"><i style="width:${p}%"></i></div></div>`; }).join('');
}

// ---- GASTOS ----
let gasTipo = 'Otro';
const pintaTipos = () => { $('gasTipos').innerHTML = TIPOS.map(t => `<button type="button" data-ac="gasTipo" data-v="${t}" class="${t === gasTipo ? 'on' : ''}" aria-pressed="${t === gasTipo}">${t}</button>`).join(''); };
AC.gasTipo = b => { gasTipo = b.dataset.v; pintaTipos(); };
function pintaGastos() {
  if (!$('gasFecha').value) $('gasFecha').value = hoy();
  $('gasFecha').max = hoy(); $('gasFecha').min = PRIMER_MES + '-01';
  pintaTipos();
  const l = E.gastos.filter(g => mesDe(g.fecha) === E.mes).sort((a, b) => b.fecha.localeCompare(a.fecha));
  $('gasLista').innerHTML = !E.listo.gastos ? '<p class="vacio">Cargando gastos…</p>' : !l.length ? `<div class="hoja vacio"><p>No hay gastos en ${mesNombre(E.mes)}.</p></div>`
    : `<div class="dia-cab"><span>Gastaste en ${mesNombre(E.mes)}</span><span class="num">${pesos(l.reduce((s, g) => s + g.monto, 0))}</span></div><div class="lista">${l.map(g => `<div class="reng"><span class="reng-tx">${esc(g.concepto)}<small>${esc(diaNombre(g.fecha))} · ${esc(g.tipo)}</small></span><span class="reng-num num">${pesos(g.monto)}</span><button class="quita" style="margin:0" data-ac="borraGasto" data-id="${esc(g.id)}" aria-label="Borrar ${esc(g.concepto)}">✕</button></div>`).join('')}</div>`;
}
$('formGasto').addEventListener('submit', async e => {
  e.preventDefault();
  const g = { concepto: $('gasConcepto').value.trim(), monto: num($('gasMonto').value), fecha: $('gasFecha').value, tipo: gasTipo, creado: new Date().toISOString() };
  if (!g.concepto || !g.monto || !g.fecha) { brindis('Pon en qué gastaste y cuánto.', true); return; }
  const btn = e.submitter; if (btn) btn.disabled = true;
  const bien = await guardar(db.collection('gastos').doc().set(g));
  if (btn) btn.disabled = false;
  if (!bien) return;
  $('gasConcepto').value = ''; $('gasMonto').value = ''; E.mes = mesDe(g.fecha); brindis('Gasto guardado'); pinta();
});
AC.borraGasto = async b => {
  const g = E.gastos.find(x => x.id === b.dataset.id); if (!g) return;
  if (await confirmar('¿Borrar este gasto?', `${g.concepto}: ${pesos(g.monto)}`, 'Borrar gasto') && await guardar(db.collection('gastos').doc(g.id).delete())) brindis('Gasto borrado');
};
