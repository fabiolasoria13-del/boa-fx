// CATÁLOGO: los productos de la tienda. Precio, foto y nota son públicos; el costo se guarda aparte y es privado.
const CLOUD = 'hqeox93o', PRESET = 'boafx-productos';
let catCat = '', soloSinCosto = false;
$('catBusca').addEventListener('input', () => pintaCatalogo());
AC.catCat = b => { catCat = b.dataset.v; soloSinCosto = false; pintaCatalogo(); };
AC.sinCosto = () => { soloSinCosto = !soloSinCosto; catCat = ''; pintaCatalogo(); };
AC.irCostos = () => { soloSinCosto = true; catCat = ''; $('catBusca').value = ''; ir('catalogo'); };

const textoGana = (precio, costo) => costo == null ? '' : precio >= costo ? `Ganas <b class="num">${pesos(precio - costo)}</b>` : `<span class="peor">Súbele ${pesos(costo - precio)} para cubrir tu costo</span>`;

function pintaCatalogo() {
  // Si se está escribiendo un precio en la lista, no se redibuja
  if (document.activeElement?.matches('#catLista input')) return;
  const sin = E.productos.filter(p => E.costos[p.id] == null && !p.cotiza);
  $('catFaltan').hidden = !E.listo.costos || !E.listo.productos || !sin.length;
  $('catFaltan').textContent = `A ${cuantos(sin.length, 'producto', 'productos')} le${sin.length === 1 ? '' : 's'} falta el costo. Escribe cuánto te cuesta hacer o comprar cada uno y el panel calcula tu ganancia. Solo tú ves los costos.`;
  $('catCats').innerHTML = chipsCats(soloSinCosto ? null : catCat, 'catCat', `<button data-ac="sinCosto" class="${soloSinCosto ? 'on' : ''}" aria-pressed="${soloSinCosto}">Sin costo</button>`);
  const q = sinAcentos($('catBusca').value.trim());
  const l = (soloSinCosto ? sin : E.productos).filter(p => (!catCat || p.cat === catCat) && (!q || sinAcentos(p.name).includes(q))).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  $('catLista').innerHTML = !E.listo.productos ? '<p class="vacio">Cargando productos…</p>' : !l.length ? `<div class="hoja vacio"><p>${soloSinCosto && !q ? 'Todos tus productos ya tienen costo.' : 'No encontré ese producto.'}</p></div>`
    : `<div class="lista">${l.map(p => `<div class="cat-reng${p.disponible === false ? ' apagado' : ''}" data-id="${esc(p.id)}">${foto(p)}
      <span class="reng-tx">${esc(bonito(p.name))}<small>${esc(p.cat)}${p.disponible === false ? ' · No disponible' : ''}</small></span>
      ${p.cotiza ? '<span class="nota">Se cotiza</span>' : `<label>Precio<span class="pesos"><input inputmode="decimal" data-campo="price" value="${p.price || ''}"></span></label><label>Te cuesta<span class="pesos"><input inputmode="decimal" data-campo="costo" value="${E.costos[p.id] ?? ''}"></span></label><span class="cat-gana">${textoGana(p.price || 0, E.costos[p.id])}</span>`}
      <button class="btn" data-ac="editaProducto" data-id="${esc(p.id)}">Editar</button></div>`).join('')}</div>`;
}
// Precio y costo se guardan solos al salir de la casilla
const guardaCosto = (id, costo) => db.collection('negocio').doc('costos').set({ [id]: costo == null ? firebase.firestore.FieldValue.delete() : costo }, { merge: true });
$('catLista').addEventListener('change', async e => {
  const campo = e.target.dataset.campo, fila = e.target.closest('.cat-reng');
  if (!campo || !fila) return;
  const id = fila.dataset.id, p = E.productos.find(x => x.id === id), txt = e.target.value.trim();
  if (!p) return;
  if (campo === 'price') {
    const n = num(txt);
    if (!n) { e.target.value = p.price || ''; brindis('El precio no puede quedar vacío.', true); return; }
    if (await guardar(db.collection('productos').doc(id).update({ price: n }))) brindis(`${bonito(p.name)}: ahora cuesta ${pesos(n)}`);
    else e.target.value = p.price || '';
  } else {
    const c = txt === '' ? null : num(txt);
    if (await guardar(guardaCosto(id, c))) brindis('Costo guardado');
    else e.target.value = E.costos[id] ?? '';
  }
  const act = E.productos.find(x => x.id === id);
  if (act && fila.isConnected) fila.querySelector('.cat-gana').innerHTML = textoGana(act.price || 0, E.costos[id]);
});
$('catLista').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.campo) return;
  const todos = [...$('catLista').querySelectorAll(`[data-campo=${e.target.dataset.campo}]`)], sig = todos[todos.indexOf(e.target) + 1];
  if (sig) sig.focus(); else e.target.blur();
});

// ---- Alta y edición ----
let fotos = [], subiendo = false;
AC.nuevoProducto = () => editor({ cat: catCat || 'Prostéticos' });
AC.editaProducto = b => { const p = E.productos.find(x => x.id === b.dataset.id); if (p) editor(p); };
function editor(p) {
  const clase = p.id ? claseDe(p.id) : p.clase || null;
  fotos = p.images?.length ? [...p.images] : [p.image, p.image && p.imageHover].filter(Boolean);
  ventana(`<form id="fProd" class="dl"><h2>${p.id ? 'Editar producto' : 'Producto nuevo'}</h2>
    <label>Nombre<input id="fNombre" maxlength="90" required value="${esc(p.name || '')}"></label>
    <div class="campo" style="padding:0"><span>Fotos</span><div class="fotos" id="fFotos"></div><label class="btn" style="font-weight:600">Agregar foto<input type="file" id="fFoto" accept="image/*" hidden></label><span class="nota" id="fFotoEst">La primera es la principal. La segunda se ve al pasar el cursor en la tienda.</span></div>
    <label>Tipo<select id="fCat">${CATS.map(([v, t]) => `<option value="${v}" ${v === p.cat ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <div class="par" id="fClase"><label>Tamaño<select id="fTam"><option value="">Sin elegir</option>${TAMANOS.map((x, i) => `<option value="${i}" ${clase && clase[0] === i ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label><label>Dificultad<select id="fDif"><option value="">Sin elegir</option>${NIVELES.map((x, i) => `<option value="${i}" ${clase && clase[1] === i ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label><span class="nota" style="grid-column:1/-1">Le sirven a «Cotizar» para comparar. No se ven en la tienda.</span></div>
    <label class="marca"><input type="checkbox" id="fCotiza" ${p.cotiza ? 'checked' : ''}>No tiene precio fijo, se cotiza</label>
    <div class="par" id="fDinero"><label>Precio de venta<span class="pesos"><input id="fPrecio2" inputmode="decimal" value="${p.price || ''}"></span></label><label>Te cuesta a ti<span class="pesos"><input id="fCosto" inputmode="decimal" value="${p.id ? E.costos[p.id] ?? '' : p.costo ?? ''}"></span></label></div>
    <p id="fGana"></p>
    <label>Nota o advertencia (opcional, se ve en la tienda)<textarea id="fNota" rows="2">${esc(p.nota || '')}</textarea></label>
    <label class="marca"><input type="checkbox" id="fDisp" ${p.disponible === false ? '' : 'checked'}>Disponible en la tienda</label>
    <button class="btn btn-rojo btn-grande" id="fGuardar">Guardar</button>
    <div class="par"><button type="button" class="btn" data-ac="cierra">Cancelar</button>${p.id ? `<button type="button" class="btn btn-peligro" data-ac="borraProducto" data-id="${esc(p.id)}">Borrar producto</button>` : ''}</div></form>`);
  pintaFotos();
  const cuenta = () => {
    const cot = $('fCotiza').checked, c = $('fCosto').value.trim();
    $('fClase').hidden = $('fCat').value !== 'Prostéticos';
    $('fDinero').hidden = cot; $('fGana').innerHTML = cot || c === '' ? '' : textoGana(num($('fPrecio2').value), num(c)) + ' por pieza.';
  };
  cuenta();
  $('fProd').addEventListener('input', cuenta);
  $('fFoto').onchange = e => abreRecorte(e.target);
  $('fProd').onsubmit = async e => {
    e.preventDefault();
    if (subiendo) { brindis('Espera a que termine de subir la foto.', true); return; }
    const cotiza = $('fCotiza').checked, price = cotiza ? 0 : num($('fPrecio2').value), nombre = $('fNombre').value.trim().toUpperCase();
    if (!nombre || (!cotiza && !price)) { brindis('Falta el nombre o el precio.', true); return; }
    const costo = cotiza || $('fCosto').value.trim() === '' ? null : num($('fCosto').value);
    const nada = firebase.firestore.FieldValue.delete();
    const d = { name: nombre, price, cat: $('fCat').value, icon: p.icon || '📦', cotiza: cotiza || nada, nota: $('fNota').value.trim() || nada, disponible: $('fDisp').checked,
      images: fotos.length ? fotos : nada, image: fotos[0] || nada, imageHover: fotos[1] || nada };
    if (!p.id) d.createdAt = firebase.firestore.FieldValue.serverTimestamp();
    const ref = p.id ? db.collection('productos').doc(p.id) : db.collection('productos').doc();
    $('fGuardar').disabled = true; $('fGuardar').textContent = 'Guardando…';
    // Todo junto: o se guardan producto y costo, o ninguno
    const lote = db.batch();
    lote.set(ref, d, { merge: true });
    if ((E.costos[ref.id] ?? null) !== costo) lote.set(db.collection('negocio').doc('costos'), { [ref.id]: costo == null ? nada : costo }, { merge: true });
    const t = $('fTam').value, dif = $('fDif').value;
    if (d.cat === 'Prostéticos' && t !== '' && dif !== '' && (!p.id || String(clase) !== `${t},${dif}`)) lote.set(db.collection('negocio').doc('calculadora'), { clases: { [ref.id]: [+t, +dif] } }, { merge: true });
    if (await guardar(lote.commit())) { $('dlg').close(); brindis(p.id ? 'Producto guardado' : 'Producto agregado a la tienda'); }
    else if ($('fGuardar')) { $('fGuardar').disabled = false; $('fGuardar').textContent = 'Guardar'; }
  };
}
AC.borraProducto = async b => {
  const p = E.productos.find(x => x.id === b.dataset.id); if (!p) return;
  if (!await confirmar(`¿Borrar ${bonito(p.name)}?`, 'Se quita de la tienda y no se puede recuperar. Tus ventas pasadas se conservan. Si solo se agotó, mejor márcalo como no disponible.', 'Borrar producto')) return;
  if (await guardar(db.collection('productos').doc(p.id).delete())) brindis('Producto borrado');
};

// ---- Fotos ----
function pintaFotos() {
  if (!$('fFotos')) return;
  $('fFotos').innerHTML = fotos.map((u, i) => `<div>${foto({ image: u }, 'mini')}${i ? `<button type="button" data-ac="fotoPrimero" data-n="${i}">Principal</button> ` : ''}<button type="button" data-ac="fotoQuita" data-n="${i}">Quitar</button></div>`).join('');
}
AC.fotoQuita = b => { fotos.splice(b.dataset.n, 1); pintaFotos(); };
AC.fotoPrimero = b => { fotos.unshift(...fotos.splice(b.dataset.n, 1)); pintaFotos(); };
let recorte = null, urlRecorte = '';
function abreRecorte(input) {
  const f = input.files[0]; input.value = '';
  if (!f) return;
  urlRecorte = URL.createObjectURL(f);
  const img = $('cropImage');
  img.onload = () => { $('dlgFoto').showModal(); recorte = new Cropper(img, { aspectRatio: 1, viewMode: 1, dragMode: 'move', autoCropArea: .95 }); };
  img.onerror = () => { img.onerror = null; brindis('Esa foto no se pudo abrir. Prueba con JPG o PNG.', true); };
  img.src = urlRecorte;
}
AC.giraFoto = () => recorte?.rotate(90);
AC.cancelaFoto = () => $('dlgFoto').close();
$('dlgFoto').addEventListener('close', () => { recorte?.destroy(); recorte = null; URL.revokeObjectURL(urlRecorte); });
AC.subeFoto = () => {
  if (!recorte) return;
  const lienzo = recorte.getCroppedCanvas({ width: 1000, height: 1000, fillColor: '#000', imageSmoothingQuality: 'high' });
  const destino = fotos;                       // por si se abre otro producto mientras sube
  $('dlgFoto').close();
  subiendo = true; $('fFotoEst').textContent = 'Subiendo foto…';
  const dice = t => { if ($('fFotoEst') && destino === fotos) $('fFotoEst').textContent = t; };
  lienzo.toBlob(async blob => {
    try {
      const fd = new FormData(); fd.append('file', blob, 'producto.jpg'); fd.append('upload_preset', PRESET);
      const r = await (await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body: fd })).json();
      if (!r.secure_url) throw new Error(r.error?.message);
      destino.push(r.secure_url); dice('Foto lista. No olvides guardar.'); if (destino === fotos) pintaFotos();
    } catch (e) { dice('No se pudo subir la foto. Intenta otra vez.'); }
    finally { subiendo = false; }
  }, 'image/jpeg', .9);
};
