// INICIO: lo primero que se ve. Se registra la venta desde aquí mismo y cambia según cómo va el día.
function pintaInicio() {
  const h = new Date().getHours(), deHoy = E.ventas.filter(v => v.fecha === hoy());
  $('iniSaludo').textContent = `${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}. ${bonito(DIAS[new Date().getDay()])} ${new Date().getDate()} de ${MESES[new Date().getMonth()]}`;
  $('iniTitulo').textContent = deHoy.length ? '¿Qué más vendiste hoy?' : '¿Qué vendiste hoy?';
  pintaAtajos();

  // Solo sale lo que hace falta atender
  const c = cuentas(V), n = c.piezas + V.extras.length, ayer = isoDe(new Date(Date.now() - 864e5)), pend = [];
  if (n) pend.push(`<button class="pend fuerte" data-ac="sigueVenta"><span><b>${V.id ? 'Estás corrigiendo una venta' : 'Tienes una venta sin registrar'}</b><small>${esc(textoVenta(V))}</small></span><span class="num">${pesos(c.total)}</span></button>`);
  const deben = E.listo.ventas ? porCobrar() : [];
  if (deben.length) pend.push(`<button class="pend" data-ac="ir" data-sec="ventas"><span><b>Te falta cobrar ${cuantos(deben.length, 'pedido', 'pedidos')}</b><small>Toca para ver quién y cobrar lo que resta</small></span><span class="num">${pesos(deben.reduce((s, v) => s + cuentas(v).resta, 0))}</span></button>`);
  if (E.listo.ventas && E.ventas.length && !n && !E.ventas.some(v => v.fecha === ayer)) pend.push('<button class="pend" data-ac="ventaAyer"><span><b>Ayer no quedó ninguna venta anotada</b><small>Si vendiste algo, regístralo con la fecha de ayer</small></span></button>');
  const faltan = E.listo.costos && E.listo.ventas ? delMes(mesDe(hoy())).faltan.size : 0;
  if (faltan) pend.push(`<button class="pend" data-ac="irCostos"><span><b>Falta el costo de ${cuantos(faltan, 'producto que vendiste', 'productos que vendiste')} este mes</b><small>Ponlo para ver tu ganancia real</small></span></button>`);
  $('iniPend').innerHTML = pend.join('');

  $('iniHoy').innerHTML = !E.listo.ventas ? '<p class="vacio">Cargando ventas…</p>' : `<div class="fila"><h2>Hoy</h2><b class="grande num">${pesos(deHoy.reduce((s, v) => s + cuentas(v).total, 0))}</b></div>
    ${deHoy.length ? deHoy.sort((x, y) => (y.creada || '').localeCompare(x.creada || '')).slice(0, 5).map(v => `<button class="reng" data-ac="verVenta" data-id="${esc(v.id)}"><span class="reng-tx">${esc(textoVenta(v))}<small>${esc([v.hora, PAGOS[v.pago]].filter(Boolean).join(' · '))}${cuentas(v).resta ? `<em class="falta">Falta ${pesos(cuentas(v).resta)}</em>` : ''}</small></span><span class="reng-num num">${pesos(cuentas(v).total)}</span></button>`).join('') + (deHoy.length > 5 ? '<button class="enlace" data-ac="ir" data-sec="ventas">Ver todas</button>' : '') : '<p class="nota">Aquí van a salir las ventas del día.</p>'}`;
  pintaPieza(); pintaMeta(faltan); pintaSemana();
}

// Cada día sale una pieza distinta del catálogo, de las grandes
function pintaPieza() {
  const l = E.productos.filter(p => (claseDe(p.id) || [0])[0] === 3 && (p.image || p.images?.length)).sort((a, b) => a.id.localeCompare(b.id));
  if (!l.length || $('iniPieza').dataset.dia === hoy() + l.length) return;
  const p = l[Math.floor(Date.now() / 864e5) % l.length];
  $('iniPieza').dataset.dia = hoy() + l.length;
  $('iniPieza').innerHTML = foto(p, 'x').replace('w_400', 'w_1000').replace('loading="lazy"', '') + `<span class="pieza-nom">${esc(bonito(p.name))}</span>`;
}

// ---- Meta y ánimo: siempre con números reales ----
// Si no ha puesto meta, la meta es alcanzar el mes anterior
function metaMes() {
  const m = mesDe(hoy()), ant = delMes(mesMas(m, -1)).vendido;
  return E.calc.meta ? { n: E.calc.meta, suya: true } : { n: ant, suya: false };
}
// Lo que se gastó es una inversión que se va recuperando con las ventas
const recuperado = r => { const inv = red(r.costo + r.gastos); return { inv, por: inv ? Math.min(100, Math.floor(r.vendido / inv * 100)) : 100, falta: Math.round(Math.max(0, inv - r.vendido)) }; };
function animo(r, meta) {
  const d = new Date(), quedan = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
  if (!r.n) return 'La primera venta del mes es la que arranca todo. Vamos por ella.';
  if (meta.n && r.vendido >= meta.n) return meta.suya ? `¡Meta cumplida! Ya vas ${pesos(Math.round(r.vendido - meta.n))} arriba.` : `¡Ya superaste a ${mesNombre(mesMas(mesDe(hoy()), -1))}! Es buen momento para ponerte una meta más grande.`;
  const f = Math.round(meta.n - r.vendido);
  if (!meta.n) return `Ya llevas ${cuantos(r.n, 'venta', 'ventas')} este mes. Ponte una meta y mira cómo avanzas.`;
  if (quedan === 1) return `Último día del mes. Te faltan ${pesos(f)}, y lo que vendas hoy todavía cuenta.`;
  // Solo se dice cuánto falta al día si es alcanzable: no más que su mejor día del mes
  const dias = {};
  r.ventas.forEach(v => { dias[v.fecha] = (dias[v.fecha] || 0) + cuentas(v).total; });
  if (f / quedan > Math.max(...Object.values(dias))) return `Ya llevas ${cuantos(r.n, 'venta', 'ventas')} y cada una suma. Vamos por la siguiente.`;
  return `${r.vendido / meta.n >= .75 ? '¡Ya casi! Te faltan' : 'Vas sumando. Te faltan'} ${pesos(f)}: son ${pesos(Math.ceil(f / quedan))} al día.`;
}
function pintaMeta(faltan) {
  if (!E.listo.ventas || !E.listo.gastos || !E.listo.costos) { $('iniMes').innerHTML = '<p class="vacio">Cargando…</p>'; return; }
  const m = mesDe(hoy()), r = delMes(m), t = metaMes(), k = recuperado(r);
  $('iniMes').innerHTML = `<div class="fila"><h2>Lo que llevas en ${mesNombre(m)}</h2><button class="enlace" data-ac="ponMeta">${t.suya ? 'Cambiar meta' : 'Ponerme una meta'}</button></div>
    <div class="cifra">${pesos(Math.round(r.vendido))}</div>
    ${t.n ? `<div><div class="avance"><i style="width:${Math.min(100, r.vendido / t.n * 100)}%"></i></div><div class="fila" style="margin-top:8px"><span class="nota">${Math.floor(r.vendido / t.n * 100)}%</span><span class="nota">${t.suya ? 'Tu meta' : 'Lo que vendiste en ' + mesNombre(mesMas(m, -1))}: ${pesos(Math.round(t.n))}</span></div></div>` : ''}
    <p class="animo">${animo(r, t)}</p>
    ${r.gana < 0 ? `<div class="recupera"><div class="fila"><span>Tu inversión del mes</span><b class="num">${pesos(Math.round(k.inv))}</b></div><div class="avance" style="--c:var(--ganado)"><i style="width:${k.por}%"></i></div><p>Ya recuperaste el ${k.por}%. Después de ${pesos(k.falta)} más, empieza tu ganancia.</p></div>`
    : `<div class="trio"><div class="dato"><b class="num">${pesos(Math.round(r.gana))}</b><span>${faltan ? 'ganancia, faltan costos' : 'ganancia'}</span></div><div class="dato"><b class="num">${r.n}</b><span>${r.n === 1 ? 'venta' : 'ventas'}</span></div><div class="dato"><b class="num">${r.n ? pesos(Math.round(r.vendido / r.n)) : '$0'}</b><span>por venta</span></div></div>`}
    <button class="btn" data-ac="ir" data-sec="ganancias">Ver cómo va el negocio</button>`;
}
function pintaSemana() {
  if (!E.listo.ventas) { $('iniSemana').innerHTML = ''; return; }
  const ds = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setHours(12); x.setDate(x.getDate() - 6 + i); const f = isoDe(x); return { f, d: DIAS[x.getDay()].slice(0, 3), $: E.ventas.filter(v => v.fecha === f).reduce((s, v) => s + cuentas(v).total, 0) }; });
  const alto = Math.max(1, ...ds.map(x => x.$)), corto = n => n >= 1000 ? '$' + (n / 1000).toFixed(n >= 9950 ? 0 : 1).replace('.0', '') + 'k' : pesos(Math.round(n));
  $('iniSemana').innerHTML = `<div class="fila"><h2>Últimos 7 días</h2><b class="grande num">${pesos(Math.round(ds.reduce((s, x) => s + x.$, 0)))}</b></div>
    <div class="semana">${ds.map(x => `<div class="${x.f === hoy() ? 'hoyes' : ''}" title="${esc(diaNombre(x.f))}: ${pesos(x.$)}">${x.$ ? corto(x.$) : ''}<i class="${x.$ ? '' : 'cero'}" style="height:${x.$ / alto * 62}%"></i>${x.f === hoy() ? 'hoy' : x.d}</div>`).join('')}</div>`;
}
AC.ponMeta = () => {
  const ant = Math.round(delMes(mesMas(mesDe(hoy()), -1)).vendido);
  ventana(`<form id="fMeta" class="dl"><h2>Tu meta de ventas al mes</h2>${ant ? `<p>El mes pasado vendiste <b class="num">${pesos(ant)}</b>.</p>` : ''}
    <label>¿Cuánto quieres vender?<span class="pesos"><input id="fmMonto" inputmode="decimal" required value="${E.calc.meta || ''}"></span></label>
    <div class="par"><button type="button" class="btn" data-ac="cierra">Cancelar</button><button class="btn btn-rojo">Guardar meta</button></div></form>`);
  $('fmMonto').focus();
  $('fMeta').onsubmit = async e => { e.preventDefault(); const n = num($('fmMonto').value); if (!n) { brindis('Escribe cuánto quieres vender.', true); return; } if (await guardar(db.collection('negocio').doc('calculadora').set({ meta: n }, { merge: true }))) { $('dlg').close(); brindis('Meta guardada. ¡Vamos por ella!'); } };
};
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
