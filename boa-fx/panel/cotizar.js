// COTIZAR: cuánto cobrar por un prostético personalizado.
// Precio = pieza (lo que cobran las parecidas del catálogo) + diseño (esculpirla y hacer el molde) + extras.
// Pieza única: ese cliente paga todo el diseño. Para vender más: paga su parte y el resto se recupera con las siguientes.
const TAMANOS = [
  ['Chica', 'Hasta 6 cm. Una herida, un ojo'],
  ['Mediana', 'De 7 a 12 cm. Nariz, mentón, cuernos'],
  ['Grande', 'De 13 a 20 cm. Frente, antifaz'],
  ['Rostro completo', 'Toda la cara'],
  ['Pecho o más', 'Torso, espalda'],
];
const NIVELES = [
  ['Sencilla', 'Forma lisa o con poco relieve'],
  ['Con detalle', 'Arrugas, textura o bordes marcados'],
  ['Muy detallada', 'Mucha textura, piezas finas o un personaje'],
];
// Tamaño y dificultad de cada prostético, vistos en sus fotos: { id: [tamaño, dificultad] }.
// Lo que se cambie en Catálogo > Editar se guarda en negocio/calculadora y manda sobre esto.
// La herida de látex no entra: es de otro material y movería los precios de silicón.
const CLASES = {
  '6yQnBNtvNGOwP6ulF7VL': [0, 0], // luna 3d
  '6ghYgvJG6QfTTCjquKsw': [0, 0], // herida chica (y)
  'AMU52e5Cz9NIIAbu7ghM': [0, 0], // herida mediana
  'IsyKx9JYC9LvYH4lpLIa': [0, 1], // esfinge
  'QhMfTLERywvEpOGZMMDw': [0, 1], // golpe párpado
  'uWbCZXXzS6KG8C5tguVZ': [0, 1], // greca 1
  'ixcEzovqzc46l0j2xobo': [0, 1], // sutura inflamada
  'AIcRGfa9ba5MsEuI0GDD': [0, 1], // mordida zombie
  'I0sWTT1ZGJBSQBNYlkrB': [0, 2], // ojo
  'Lwcs2gv3xMn3TC2n58L6': [0, 2], // tripofobia
  'xE1o6XMn781zgqeoDJqU': [0, 2], // estrella diabólica
  '9B3Hkh3OCzyS50uNOyUv': [1, 0], // nariz elfo rinoplastia
  'LJcVOyhyf2ii97oCpxDQ': [1, 0], // nariz rota
  'IsSayiXcg2kK6qi9CVLb': [1, 0], // herida de bala
  'b16JljmE7CaYejaoZk3C': [1, 0], // estrella de mar
  '1xGZUTh11JRjWuQmcG3z': [1, 1], // cuernos dobles (2 pz)
  '7Xf2wAXmAFNOyeiGkAqF': [1, 1], // nariz bifurcada alien
  'EokV9fcM9K3Suqn4lxwF': [1, 1], // escamas sirena
  'NxKQMwPH1zAVhaBUFFwa': [1, 1], // ampollas infección
  'lXYMZt0OLuOnklkXTDqA': [1, 1], // rasguño / arañazo
  'zaQKXcPZsD2DPbYs4ioA': [1, 1], // cortada cuello
  'NU6X5kwsll8lnRMIfPiD': [1, 1], // nariz terrifier bruja
  'hxRyMP39evvF9sRaRM9p': [1, 1], // menton / barbilla payaso
  'kpJkmTblQfQJ5s4EOLyl': [1, 2], // boca zombie
  'TFFmUp4G5X17zN04W5uj': [1, 2], // nariz quien
  's9R70lvUxE19J3FSc9VU': [1, 2], // branquias (2 pz)
  'pLzP2S9QUGCBSsds3BFH': [1, 2], // cuernos (2 pz)
  '3hffCeLrZRmfdldkFleE': [1, 2], // nariz cerdo
  'GkEr1RbQSlQCjIhmfLBK': [2, 0], // frente vampiro estilo buffy
  'XVHEKsmK4sMc2pdBTbLR': [2, 0], // frente vampiro
  'wZAmfAyKLos7WBCH87qU': [2, 0], // pómulos operados
  'qk2fIsKWCvXbw7UL6fzG': [2, 1], // frente grinch
  'qDieWGZWQlXtjYwQPzFB': [2, 1], // antifaz zombie
  'WFe0np4Qo8p7Kky2WCW7': [2, 2], // nariz grinch
  'a8I48DqH1XXdoC1murXQ': [2, 2], // nariz avatar
  '9RMAh5EAJvZCsfFhX89z': [3, 0], // calavera
  'xy4vnjdQSvB1X6jMckOJ': [3, 0], // piel/ rostro
  'VvUGqO09Ne85Sck4q0i9': [3, 1], // payaso
  'BdXXkh03OMa8lu5Odpvq': [3, 1], // vampiro drag
  'jnDC4ZGeHfIF9pH5RFSe': [3, 1], // momia / rostro completo
  'u8AgYrtXrInslldEgJZE': [3, 1], // ernesto de la cruz
  'mqKNd7zZtQnUwWTsoj2O': [3, 2], // alien
  '8OdfDTXM33Bf0eJibVK0': [3, 2], // híbrido humano
  'epPflrKfdQFzNzBajjnW': [4, 1], // pecho vampirezco
};
// Respaldo por si se borran del catálogo todas las piezas de un tamaño
const BASE = [[135, 200, 250], [290, 333, 440], [450, 570, 650], [1150, 1750, 2500], [1460, 1950, 2510]];
// Números de arranque. Los de verdad los pone ella en «Ajustar mis números».
const NUMEROS = {
  hora: 120, urgente: 25, medida: 900, pintado: PINTADO,
  horas: [[1.5, 2.5, 4], [3, 5, 8], [5, 8, 12], [10, 16, 26], [14, 22, 34]],   // esculpir y hacer molde
  molde: [130, 390, 770, 900, 1500],      // material del molde
  gramos: [15, 45, 90, 250, 450],         // silicón de cada pieza, ya encapsulada
  // FX Pro ($1,041.62) + Slacker ($554.05) de su cotizador del curso; los gramos del paquete son aproximados
  silPrecio: 1596, silGramos: 1350, merma: 15,
};
const nums = () => {
  const c = E.calc || {}, fila = (k, i) => c[k + i] ?? NUMEROS[k][i];
  return { hora: c.hora ?? NUMEROS.hora, urgente: c.urgente ?? NUMEROS.urgente, medida: c.medida ?? NUMEROS.medida, pintado: c.pintado ?? NUMEROS.pintado,
    silPrecio: c.silPrecio ?? NUMEROS.silPrecio, silGramos: c.silGramos || NUMEROS.silGramos, merma: c.merma ?? NUMEROS.merma,
    horas: NUMEROS.horas.map((_, i) => fila('horas', i)), molde: NUMEROS.molde.map((_, i) => fila('molde', i)), gramos: NUMEROS.gramos.map((_, i) => fila('gramos', i)) };
};
const claseDe = id => (E.calc.clases || {})[id] || CLASES[id] || null;

const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const parecidas = (t, d) => E.productos.filter(p => { const c = claseDe(p.id); return c && c[0] === t && (d === undefined || c[1] === d) && p.price > 0 && !p.cotiza; });
// Precio típico de una pieza. Si no hay ninguna igual, se saca de otra dificultad del mismo tamaño.
function precioPieza(t, d) {
  const l = parecidas(t, d);
  if (l.length) return mediana(l.map(p => p.price));
  for (const o of [1, 0, 2]) {
    const x = parecidas(t, o);
    if (x.length) return mediana(x.map(p => p.price)) * BASE[t][d] / BASE[t][o];
  }
  return BASE[t][d];
}

const cotVacia = () => ({ t: null, d: null, uso: '', tot: 5, g: 0, n: 1, que: '', pintado: false, medida: false, urgente: false, maq: false, ant: 0 });
const antCot = () => C.ant || anticipoNormal();
let C = cotVacia();
const maquillaje = () => E.productos.find(p => p.cat === 'Servicios' && /maquillaje/i.test(p.name) && p.price > 0);

const redondo = n => Math.ceil(red(n) / 10) * 10;
function cotiza(c) {
  const k = nums(), horas = k.horas[c.t][c.d], tiempo = horas * k.hora, molde = k.molde[c.t];
  const porGramo = k.silPrecio / k.silGramos * (1 + k.merma / 100);
  const gramos = c.g || k.gramos[c.t], silicon = red(gramos * porGramo);
  // Si lleva más silicón que una pieza normal de ese tamaño, se cobra la diferencia
  const pieza = precioPieza(c.t, c.d) + Math.max(0, gramos - k.gramos[c.t]) * porGramo;
  const diseno = tiempo + molde, serie = c.uso === 'serie', tot = Math.max(c.tot, c.n);
  // En serie paga su parte del diseño, pero nunca menos de lo que se gasta en material para hacérsela
  const paga = serie ? Math.min(diseno, Math.max(diseno * c.n / tot, molde + silicon * c.n - pieza * c.n)) : diseno;
  const filas = [[cuantos(c.n, 'pieza', 'piezas'), pieza * c.n],
    [serie ? 'Su parte del diseño y molde' : `Esculpir y hacer el molde (${horas} h)`, paga]];
  if (c.pintado) filas.push(['Pintado', k.pintado * c.n]);
  if (c.medida) filas.push(['Molde de la persona', k.medida]);
  if (c.urgente) filas.push([`Urgente (+${k.urgente}%)`, filas.reduce((x, f) => x + f[1], 0) * k.urgente / 100]);
  if (c.maq && maquillaje()) filas.push(['Maquillaje y aplicación', maquillaje().price]);
  const total = redondo(filas.reduce((x, f) => x + f[1], 0));
  const material = red(silicon * c.n + molde), otra = redondo(pieza + (c.pintado ? k.pintado : 0));
  const falta = red(diseno - paga), deja = red(otra - silicon - (c.pintado ? k.pintado : 0));
  return { filas, total, material, horas, tiempo, molde, gramos, silicon, otra, falta, deja, tot,
    ventas: falta > 0 && deja > 0 ? Math.ceil(falta / deja) : 0,
    minimo: redondo(material + (serie ? 0 : tiempo) + (c.medida ? k.medida : 0)) };
}

function pintaCotizar() {
  if (['cotQue', 'cotG'].includes(document.activeElement?.id)) { pintaPrecio(); return; }
  if (!E.listo.productos) { $('cotPasos').innerHTML = '<p class="vacio">Cargando productos…</p>'; $('cotRes').hidden = true; $('cotBarra').hidden = true; return; }
  const carta = (ac, i, on, [nom, des], p) => `<button class="carta${on ? ' on' : ''}" data-ac="${ac}" data-v="${i}" aria-pressed="${on}">${foto(p || {})}<span><b>${nom}</b><small>${des}</small></span></button>`;
  const muestra = (t, d) => { const l = parecidas(t, d).filter(p => p.image || p.images?.length); return l[l.length >> 1]; };
  const marca = (k, txt) => `<label class="marca"><input type="checkbox" data-cot="${k}" ${C[k] ? 'checked' : ''}>${txt}</label>`;
  const k = nums(), mq = maquillaje();
  $('cotPasos').innerHTML = `
    <h2>¿De qué tamaño es?</h2>
    <div class="cartas">${TAMANOS.map((x, i) => carta('cotT', i, C.t === i, x, muestra(i, 1) || muestra(i))).join('')}</div>
    ${C.t === null ? '' : `<h2>¿Qué tan difícil es?</h2>
    <div class="cartas tres">${NIVELES.map((x, i) => carta('cotD', i, C.d === i, x, muestra(C.t, i))).join('')}</div>`}
    ${C.t === null || C.d === null ? '' : `<h2>¿Este modelo te sirve para vender más?</h2>
    <div class="cartas usos">${[['unica', 'Es pieza única', 'Nadie más la va a comprar. El cliente paga todo tu tiempo y el molde.'], ['serie', 'La puedo vender más', 'Se queda en tu catálogo. El primer cliente paga solo una parte.']].map(([v, n, x]) => `<button class="carta${C.uso === v ? ' on' : ''}" data-ac="cotUso" data-v="${v}" aria-pressed="${C.uso === v}"><span><b>${n}</b><small>${x}</small></span></button>`).join('')}</div>
    ${C.uso === 'serie' ? `<div class="campo"><span>¿Cuántas crees vender en total?</span><div class="opciones">${[3, 5, 10, 20].map(n => `<button data-ac="cotTot" data-v="${n}" class="${C.tot === n ? 'on' : ''}" aria-pressed="${C.tot === n}">${n}</button>`).join('')}</div></div>` : ''}`}
    ${!listaCot() ? '' : `<h2>¿Qué más lleva?</h2>
    <div class="hoja lleva">
      <div class="fila"><span>¿Cuántas quiere este cliente?</span><span class="cant"><button data-ac="cotN" data-v="-1" aria-label="Una menos">−</button><b>${C.n}</b><button data-ac="cotN" data-v="1" aria-label="Una más">+</button></span></div>
      ${marca('pintado', `Pintado (+${pesos(k.pintado)} por pieza)`)}
      ${marca('medida', `A la medida: hay que sacar molde de la persona (+${pesos(k.medida)})`)}
      ${mq ? marca('maq', `Maquillaje y aplicación (+${pesos(mq.price)})`) : ''}
      ${marca('urgente', `Es urgente (+${k.urgente}%)`)}
      <label>Gramos de silicón por pieza<input id="cotG" inputmode="decimal" placeholder="${k.gramos[C.t]} aproximados" value="${C.g || ''}"></label>
      <div class="campo"><span>¿Cuánto pides de anticipo?</span><div class="opciones">${opcionesAnticipo().map(p => `<button data-ac="cotAnt" data-v="${p}" class="${antCot() === p ? 'on' : ''}" aria-pressed="${antCot() === p}">${p}%</button>`).join('')}</div></div>
      <label>¿Qué te pidieron? (opcional)<input id="cotQue" maxlength="80" placeholder="Ej. Cuernos de demonio" value="${esc(C.que)}"></label>
    </div>`}`;
  pintaPrecio();
}
const listaCot = () => C.t !== null && C.d !== null && !!C.uso;
function pintaPrecio() {
  const listo = listaCot();
  $('cotRes').hidden = false; $('cotBarra').hidden = !listo;
  if (!listo) { $('cotRes').innerHTML = `<p class="vacio">${C.t === null ? 'Elige el tamaño para empezar.' : C.d === null ? 'Ahora elige la dificultad.' : 'Falta decir si es pieza única.'}</p>`; return; }
  const r = cotiza(C), l = parecidas(C.t, C.d), serie = C.uso === 'serie', fila = (a, b) => `<div class="fila"><span>${a}</span><span class="num">${b}</span></div>`;
  const abierto = $('cotRes').querySelector('details')?.open, comoOtra = cotiza({ ...C, uso: serie ? 'unica' : 'serie' }).total;
  $('cotBarra').innerHTML = `<span>${serie ? 'Primera vez' : 'Cobra'}</span><span class="num">${pesos(r.total)}</span>`;
  $('cotRes').innerHTML = `
    <div class="cobra"><span>${serie ? 'La primera vez, cobra' : 'Cobra'}</span><b class="num">${pesos(r.total)}</b>
      <p>No bajes de <b class="num">${pesos(Math.min(r.minimo, r.total))}</b>: ${serie ? 'es lo que gastas en hacerla, sin contar tu tiempo' : 'es tu material más tus horas'}.</p></div>
    <div class="dinero">${fila(`Anticipo para apartar (${antCot()}%)`, `<b>${pesos(parteDe(r.total, antCot()))}</b>`)}${fila('Restante al entregar', `<b>${pesos(r.total - parteDe(r.total, antCot()))}</b>`)}</div>
    <div class="desglose">${r.filas.map(f => fila(f[0], pesos(Math.round(f[1])))).join('')}</div>
    <div class="despues"><h2>${serie ? 'Las siguientes' : 'Si te piden otra igual'}</h2>
      ${fila('Véndela en', `<b>${pesos(r.otra)}</b>`)}${fila(`Te cuesta en silicón (${r.gramos} g)`, pesos(Math.round(r.silicon)))}${fila('Te quedan', pesos(Math.round(r.otra - r.silicon)))}
      ${serie && r.falta > 0 ? `<p>${r.ventas ? `Al primer cliente le perdonas ${pesos(Math.round(r.falta))} de tu tiempo y molde. Los recuperas con ${cuantos(r.ventas, 'venta más', 'ventas más')}.` : 'A ese precio no recuperas el diseño. Mejor cóbrala como única.'}</p>` : ''}
      ${serie && r.ventas > r.tot - C.n ? '<p class="peor">Son más de las que crees vender: no te conviene. Cóbrala como pieza única.</p>' : ''}</div>
    <p class="nota">${serie ? 'Si fuera pieza única' : 'Si la fueras a vender más veces'}, a este cliente le cobrarías ${pesos(comoOtra)}.</p>
    <button class="btn btn-rojo btn-grande" data-ac="cotVende">Pasar a una venta</button>
    <button class="btn" data-ac="cotManda">Mandar cotización al cliente</button>
    ${serie ? '<button class="btn" data-ac="cotCatalogo">Agregar el modelo al catálogo</button>' : ''}
    ${l.length ? `<details ${abierto ? 'open' : ''}><summary>Piezas parecidas de tu catálogo</summary>${l.sort((a, b) => a.price - b.price).map(p => `<div class="reng">${foto(p)}<span class="reng-tx">${esc(bonito(p.name))}</span><span class="reng-num num">${pesos(p.price)}</span></div>`).join('')}</details>` : ''}`;
}
AC.cotUso = b => { C.uso = b.dataset.v; pintaCotizar(); };
AC.cotAnt = b => { C.ant = +b.dataset.v; pintaCotizar(); };
AC.cotTot = b => { C.tot = +b.dataset.v; pintaCotizar(); };
AC.cotCatalogo = () => { const r = cotiza({ ...C, pintado: false }); editor({ cat: 'Prostéticos', name: C.que.trim(), price: r.otra, costo: Math.round(r.silicon), clase: [C.t, C.d] }); };
AC.cotT = b => { C.t = +b.dataset.v; C.g = 0; pintaCotizar(); };
AC.cotD = b => { C.d = +b.dataset.v; pintaCotizar(); };
AC.cotN = b => { C.n = Math.min(99, Math.max(1, C.n + +b.dataset.v)); pintaCotizar(); };
AC.cotVer = () => $('cotRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
AC.cotNueva = () => { C = cotVacia(); pintaCotizar(); window.scrollTo(0, 0); };
// En el celular la barra con el precio se quita cuando el resultado ya está a la vista
new IntersectionObserver(([x]) => $('cotBarra').classList.toggle('visto', x.isIntersecting), { rootMargin: '0px 0px -200px 0px' }).observe($('cotRes'));
$('cotPasos').addEventListener('change', e => { const k = e.target.dataset.cot; if (k) { C[k] = e.target.checked; pintaPrecio(); } });
$('cotPasos').addEventListener('input', e => { if (e.target.id === 'cotQue') C.que = e.target.value; if (e.target.id === 'cotG') { C.g = num(e.target.value); pintaPrecio(); } });

const cotTexto = () => [C.que.trim(), `${TAMANOS[C.t][0].toLowerCase()}, ${NIVELES[C.d][0].toLowerCase()}`, cuantos(C.n, 'pieza', 'piezas'), C.pintado && 'pintado', C.medida && 'a la medida', C.maq && 'con maquillaje y aplicación', C.urgente && 'urgente'].filter(Boolean).join(', ');
AC.cotVende = () => {
  const r = cotiza(C), p = E.productos.find(x => /personalizado/i.test(x.name));
  V.items.push({ pid: p ? p.id : 'personalizado', nombre: 'PROSTÉTICO PERSONALIZADO', cat: 'Servicios', precio: r.total, cant: 1, costo: r.material, pintado: false });
  V.nota = [V.nota, cotTexto()].filter(Boolean).join('. ').slice(0, 200);
  if (!V.id) { V.plan = 'anticipo'; V.por = antCot(); V.anticipo = 0; }
  C = cotVacia(); guardaBorrador(); ir('vender'); $('ticket').classList.add('abierto');
};

// ---- Sus números ----
AC.cotNumeros = () => {
  const k = nums(), caja = (id, v, et) => `<input id="${id}" inputmode="decimal" value="${v}" aria-label="${et}">`;
  ventana(`<form id="fNums" class="dl"><h2>Ajustar mis números</h2>
    <p>De aquí sale el precio sugerido. El más importante es cuánto vale tu hora.</p>
    <div class="par"><label>Tu hora de trabajo<span class="pesos">${caja('knHora', k.hora, 'Tu hora')}</span></label><label>Urgente (% extra)${caja('knUrg', k.urgente, 'Urgente')}</label></div>
    <div class="par"><label>Molde de la persona<span class="pesos">${caja('knMed', k.medida, 'Molde de la persona')}</span></label><label>Pintar cada pieza<span class="pesos">${caja('knPin', k.pintado, 'Pintar')}</span></label></div>
    <label>Anticipo que pides normalmente (%)${caja('knAnt', anticipoNormal(), 'Anticipo')}</label>
    <h2>Horas para esculpir y hacer el molde</h2>
    <table class="tnums"><thead><tr><th></th>${NIVELES.map(x => `<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${TAMANOS.map((x, i) => `<tr><td>${x[0]}</td>${k.horas[i].map((h, j) => `<td>${caja(`knH${i}${j}`, h, `Horas, ${x[0]}, ${NIVELES[j][0]}`)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <h2>Tu silicón</h2>
    <div class="par"><label>Lo que pagas<span class="pesos">${caja('knSp', k.silPrecio, 'Lo que pagas por el silicón')}</span></label><label>Gramos que trae${caja('knSg', k.silGramos, 'Gramos que trae')}</label></div>
    <label>Lo que se desperdicia (%)${caja('knMe', k.merma, 'Desperdicio')}</label>
    <h2>Material por tamaño</h2>
    <table class="tnums"><thead><tr><th></th><th>Molde ($)</th><th>Silicón por pieza (g)</th></tr></thead><tbody>${TAMANOS.map((x, i) => `<tr><td>${x[0]}</td><td>${caja(`knM${i}`, k.molde[i], `Molde, ${x[0]}`)}</td><td>${caja(`knS${i}`, k.gramos[i], `Gramos, ${x[0]}`)}</td></tr>`).join('')}</tbody></table>
    <button class="btn btn-rojo btn-grande">Guardar</button><button type="button" class="btn" data-ac="cierra">Cancelar</button></form>`);
  $('fNums').onsubmit = async e => {
    e.preventDefault();
    const d = { anticipo: Math.min(99, Math.max(1, Math.round(num($('knAnt').value)) || 50)), hora: num($('knHora').value), urgente: num($('knUrg').value), medida: num($('knMed').value), pintado: num($('knPin').value), silPrecio: num($('knSp').value), silGramos: num($('knSg').value), merma: num($('knMe').value) };
    if (!d.hora || !d.silGramos) { brindis('Falta cuánto vale tu hora o cuántos gramos trae tu silicón.', true); return; }
    // Firestore no acepta listas dentro de listas: una por tamaño (horas0, horas1…)
    TAMANOS.forEach((_, i) => { d['horas' + i] = [0, 1, 2].map(j => num($(`knH${i}${j}`).value)); d['molde' + i] = num($('knM' + i).value); d['gramos' + i] = num($('knS' + i).value); });
    if (await guardar(db.collection('negocio').doc('calculadora').set(d, { merge: true }))) { $('dlg').close(); brindis('Números guardados'); }
  };
};
