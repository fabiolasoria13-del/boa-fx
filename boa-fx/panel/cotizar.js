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
// Largo y ancho aproximados en cm, estimados por foto, y si es plana (p) o lleva la forma de la cara (f)
const FICHAS = {
  '6yQnBNtvNGOwP6ulF7VL': [6, 6, 'p'], '6ghYgvJG6QfTTCjquKsw': [6, 5, 'p'], 'AMU52e5Cz9NIIAbu7ghM': [8, 6, 'p'],
  'IsyKx9JYC9LvYH4lpLIa': [6, 5.5, 'p'], 'QhMfTLERywvEpOGZMMDw': [6, 5, 'p'], 'uWbCZXXzS6KG8C5tguVZ': [11, 4, 'p'],
  'ixcEzovqzc46l0j2xobo': [11, 3.5, 'p'], 'AIcRGfa9ba5MsEuI0GDD': [7, 5.5, 'p'], 'I0sWTT1ZGJBSQBNYlkrB': [5, 4, 'p'],
  'Lwcs2gv3xMn3TC2n58L6': [7, 5, 'p'], 'xE1o6XMn781zgqeoDJqU': [7, 7, 'p'], '9B3Hkh3OCzyS50uNOyUv': [7, 5, 'f'],
  'LJcVOyhyf2ii97oCpxDQ': [6.5, 4.5, 'f'], 'IsSayiXcg2kK6qi9CVLb': [11, 5, 'p'], 'b16JljmE7CaYejaoZk3C': [8, 8, 'p'],
  '1xGZUTh11JRjWuQmcG3z': [9, 7, 'f'], '7Xf2wAXmAFNOyeiGkAqF': [9, 8, 'f'], 'EokV9fcM9K3Suqn4lxwF': [10, 6, 'p'],
  'NxKQMwPH1zAVhaBUFFwa': [11, 8, 'p'], 'lXYMZt0OLuOnklkXTDqA': [11, 8, 'p'], 'zaQKXcPZsD2DPbYs4ioA': [13, 4.5, 'p'],
  'NU6X5kwsll8lnRMIfPiD': [8, 7, 'f'], 'hxRyMP39evvF9sRaRM9p': [9, 7, 'f'], 'kpJkmTblQfQJ5s4EOLyl': [11, 7, 'p'],
  'TFFmUp4G5X17zN04W5uj': [8, 7, 'f'], 's9R70lvUxE19J3FSc9VU': [10, 8, 'p'], 'pLzP2S9QUGCBSsds3BFH': [11, 7, 'f'],
  '3hffCeLrZRmfdldkFleE': [9, 8, 'f'], 'GkEr1RbQSlQCjIhmfLBK': [16, 9, 'f'], 'XVHEKsmK4sMc2pdBTbLR': [17, 8, 'f'],
  'wZAmfAyKLos7WBCH87qU': [14, 7, 'f'], 'qk2fIsKWCvXbw7UL6fzG': [17, 8, 'f'], 'qDieWGZWQlXtjYwQPzFB': [17, 9, 'f'],
  'WFe0np4Qo8p7Kky2WCW7': [14, 10, 'f'], 'a8I48DqH1XXdoC1murXQ': [14, 11, 'f'], '9RMAh5EAJvZCsfFhX89z': [23, 17, 'f'],
  'xy4vnjdQSvB1X6jMckOJ': [22, 15, 'f'], 'VvUGqO09Ne85Sck4q0i9': [24, 17, 'f'], 'BdXXkh03OMa8lu5Odpvq': [23, 16, 'f'],
  'jnDC4ZGeHfIF9pH5RFSe': [23, 16, 'f'], 'u8AgYrtXrInslldEgJZE': [23, 17, 'f'], 'mqKNd7zZtQnUwWTsoj2O': [25, 17, 'f'],
  '8OdfDTXM33Bf0eJibVK0': [26, 18, 'f'], 'epPflrKfdQFzNzBajjnW': [36, 26, 'p']
};
// ---- Estimar por parecido, antes de que exista el molde ----
// Salen de comparar los precios de esas 44 piezas: al doble de área el precio sube 1.7 veces (2^.79) y cada nivel de detalle suma 19%.
// Escondiendo cada pieza y adivinando su precio con las más parecidas, el error típico fue 21% con una, 18% con dos y 15% con tres.
const APRENDE = { area: .79, detalle: 1.19, error: [.21, .21, .18, .15], horasArea: 1, horasDetalle: 1.45 };
const TAMS = [[-1, 'Más chica', .8], [0, 'Igual', 1], [1, 'Más grande', 1.25], [2, 'Mucho más grande', 1.5]];
const DETS = [[-1, 'Más sencilla'], [0, 'Igual'], [1, 'Más detalle'], [2, 'Mucho más detalle']];
const refsDe = c => (c.refs || []).map(id => E.productos.find(p => p.id === id)).filter(Boolean);
const fichaDe = p => FICHAS[p.id] || (([l, a]) => [l, a, (claseDe(p.id) || [0])[0] > 1 ? 'f' : 'p'])(MEDIDAS[(claseDe(p.id) || [0])[0]]);
const media = l => l.reduce((a, b) => a + b, 0) / l.length;
const veces = c => refsDe(c).length ? TAMS.find(x => x[0] === c.tam)[2] : 1;
// Palabras que quieren decir lo mismo al buscar parecidas
const FAMILIAS = [['nariz', 'trompa', 'hocico'], ['cuerno', 'demonio', 'diablo', 'diabolic', 'fauno'], ['frente', 'ceja', 'antifaz'], ['boca', 'menton', 'barbilla', 'labio', 'quijada'], ['ojo', 'parpado', 'golpe'],
  ['herida', 'corte', 'cortada', 'rasgu', 'mordida', 'sutura', 'bala', 'cicatriz', 'quemad', 'ampolla', 'infeccion', 'tripofobia'], ['cuello', 'branquia', 'escama', 'sirena', 'pez'], ['pecho', 'torso', 'espalda'], ['pomulo', 'mejilla', 'cachete'],
  ['rostro', 'cara', 'mascara', 'careta', 'payaso', 'momia', 'calavera', 'alien', 'hibrido', 'vampiro drag', 'ernesto', 'criatura', 'monstruo']];
function ordenParecidas(q) {
  q = sinAcentos(q); const pal = q.split(/[^a-z0-9]+/).filter(x => x.length > 3 || x === 'ojo'), fam = FAMILIAS.filter(f => f.some(x => q.includes(x)));
  const pts = p => { const n = sinAcentos(p.name); return pal.filter(x => n.includes(x.replace(/s$/, ''))).length * 3 + fam.filter(f => f.some(x => n.includes(x))).length * 2; };
  return E.productos.filter(p => p.cat === 'Prostéticos' && claseDe(p.id) && p.price > 0 && !p.cotiza).map(p => [p, pts(p)]).sort((a, b) => b[1] - a[1] || a[0].price - b[0].price);
}
// Respaldo por si se borran del catálogo todas las piezas de un tamaño
const BASE = [[135, 200, 250], [290, 333, 440], [450, 570, 650], [1150, 1750, 2500], [1460, 1950, 2510]];
// Números de arranque. Los de verdad los pone ella en «Ajustar mis números».
const NUMEROS = {
  hora: 120, urgente: 25, medida: 900, pintado: PINTADO,
  // Esculpir y hacer el molde, con los tiempos que dio Fabiola: herida 45 min; nariz 2 h 40; rostro de 3 a 5 días de 4 a 6 h, más hora y media de molde.
  // Grande y Pecho están calculados a partir de esos.
  horas: [[.75, 1, 1.5], [2, 2.75, 4], [5, 7, 10], [13.5, 21.5, 31.5], [18, 28, 40]],
};
// Lo que paga por cada material y lo que trae. Pesos de Smooth-On: kit de prueba 2 lb (907 g), Slacker 1 lb (454 g).
const HORAS_VIEJAS = [[1.5, 2.5, 4], [3, 5, 8], [5, 8, 12], [10, 16, 26], [14, 22, 34]];   // supuestas; si quedaron guardadas sin cambiarlas, no cuentan
const MATERIALES = { ucPrecio: 830, ucKilos: 22.5, msPrecio: 859.74, msGramos: 907, dsPrecio: 897.95, dsGramos: 907, slPrecio: 478, slGramos: 454,
  slacker: 100, otros: 0, merma: 15, plas: .7 };   // slacker: partes por cada 100 de A + 100 de B; otros: encapsulado, pigmento, desmoldante; plas: regla de Fabiola, peso de la escultura × 0.7 = silicón total, y entre 3 = A, B y Slacker
const nums = () => {
  const c = E.calc || {}, k = {};
  ['hora', 'urgente', 'medida', 'pintado'].forEach(x => { k[x] = c[x] ?? NUMEROS[x]; });
  Object.keys(MATERIALES).forEach(x => { k[x] = c['mat_' + x] ?? MATERIALES[x]; });
  k.horas = NUMEROS.horas.map((h, i) => { const g = c['horas' + i]; return g && String(g) !== String(HORAS_VIEJAS[i]) ? g : h; });
  return k;
};

// ---- De las medidas a los gramos ----
// Densidades de los fabricantes, en g por cm³. Ultracal: 38 de agua por 100 de polvo, 115 lb/ft³ ya mezclado.
const DENS = { ds: 1.07, ms: 1.18, uc: 1.842, agua: .38 };
// [largo, ancho, grosor si es plana, grosor promedio si lleva forma, qué tanto sobresale la forma], en cm
const MEDIDAS = [[5, 4, .8, .5, 2], [8, 6, 1.2, .6, 4], [16, 9, 1.2, .6, 5], [22, 16, 1.2, .6, 9], [38, 30, 1.2, .5, 8]];
const FORMAS = { plana: ['Plana por atrás', 'Herida, cortada, escamas. Molde abierto, de una parte.'], forma: ['Lleva la forma de la cara', 'Nariz, frente, rostro. Molde de dos partes.'] };
function medidasDe(c, normal) {
  let [l, a, gp, gf, z] = MEDIDAS[c.t]; const rs = refsDe(c).map(fichaDe), v = veces(c), dec = n => Math.round(n * 10) / 10;
  if (rs.length) { l = dec(media(rs.map(x => x[0])) * v); a = dec(media(rs.map(x => x[1])) * v); z = dec(z * v); gp = dec(gp * Math.sqrt(v)); }
  const m = { l, a, g: c.forma === 'forma' ? gf : gp, z }; if (normal) return m;
  // Si ya la pesó, el molde crece o se encoge junto con la pieza
  const e = Math.cbrt(silGramos(c) / silGramos(c, true)); return { l: m.l * e, a: m.a * e, g: m.g * e, z: m.z * e };
}
// Plana: media almendra, gruesa al centro y que muere en la orilla. Con forma: una piel de grosor parejo sobre una curva.
const volPieza = (c, m) => c.forma === 'forma' ? m.l * m.a * .785 * 1.3 * m.g : m.l * m.a * m.g * .52;
// Todo va por peso: manda el silicón que ya pesó; si no, la plastilina de la escultura; si no, lo típico de una pieza así
const silGramos = (c, normal) => (!normal && (c.g || c.plas * nums().plas)) || volPieza(c, medidasDe(c, true)) * DENS.ds;
// Cuánto material lleva el molde. Incluye 10% de lo que se queda en el bote.
// Su regla de la plastilina ya da lo que se mezcla: ahí no se suma desperdicio
const mermaDe = (c, k) => 1 + (c.plas && !c.g ? 0 : k.merma) / 100;
function moldeDe(c, tipo, k, pesado) {
  const m = medidasDe(c), base = (borde) => (m.l + borde * 2) * (m.a + borde * 2);
  let uc = 0, ms = 0;     // cm³
  if (tipo === 'otro') return { tipo, uc: 0, ms: 0, costo: c.moldeOtro || 0 };
  if (c.forma === 'forma') {
    if (tipo === 'moldstar') ms = base(1.2) * .8 * (m.z + 2.2) - volPieza(c, m);   // las dos partes de puro Mold Star
    else uc = base(2.5) * .8 * (m.z + 5.5);                 // negativo de 2.5 cm más positivo con base de 3 cm
  } else if (tipo === 'moldstar') ms = base(1.2) * (m.g + 1) - volPieza(c, m);
  else uc = base(2.5) * (m.g + 2) - volPieza(c, m);
  // Si ya pesó el molde, eso manda
  if (pesado && c.mg) { if (ms) ms = c.mg / DENS.ms; else uc = c.mg / DENS.uc; }
  const polvo = uc * DENS.uc / (1 + DENS.agua) * 1.1, sil = ms * DENS.ms * 1.1;
  return { tipo, uc: polvo, ms: sil, costo: red(polvo * k.ucPrecio / (k.ucKilos * 1000) + sil * k.msPrecio / k.msGramos) };
}
function recomienda(c, k) {
  if (c.ganchos) return moldeDe(c, 'moldstar', k).costo <= 1000 ? ['moldstar', 'es flexible y sale aunque la pieza tenga partes que se atoran']
    : ['ultracal', 'a este tamaño el Mold Star sale carísimo. Hazlo en más partes para que no se atore'];
  if (c.forma === 'forma') return ['ultracal', 'aguanta la presión de las dos partes y cuesta mucho menos'];
  return moldeDe(c, 'moldstar', k).costo <= 250 ? ['moldstar', 'la pieza es chica: gastas poco y desmoldas fácil'] : ['ultracal', 'a este tamaño el Mold Star ya sale caro'];
}
const NOMBRE_MOLDE = c => ({ ultracal: c.forma === 'forma' ? 'Ultracal, dos partes' : 'Ultracal abierto', moldstar: c.forma === 'forma' ? 'Mold Star, dos partes' : 'Mold Star', otro: 'Otro material' });
const tipoMolde = (c, k) => c.molde || recomienda(c, k)[0];
// Precio del gramo ya mezclado: A + B + Slacker
const gramoMezcla = k => (200 * k.dsPrecio / k.dsGramos + k.slacker * k.slPrecio / k.slGramos) / (200 + k.slacker);
const duracion = h => [Math.floor(h) && `${Math.floor(h)} h`, h % 1 && `${Math.round(h % 1 * 60)} min`].filter(Boolean).join(' ');
const peso = g => g >= 1000 ? `${red(Math.round(g / 100) / 10)} kg` : `${Math.round(g)} g`;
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

const cotVacia = () => ({ t: null, d: null, uso: '', refs: [], tam: 0, det: 0, manual: false, fijo: false, todas: false, forma: '', ganchos: false, molde: '', moldeOtro: 0, tot: 5, g: 0, plas: 0, mg: 0, n: 1, que: '', pintado: false, medida: false, urgente: false, maq: false, ant: 0, p1: 0, p2: 0, firma: '' });
const antCot = () => C.ant || anticipoNormal();
let C = cotVacia();
const maquillaje = () => E.productos.find(p => p.cat === 'Servicios' && /maquillaje/i.test(p.name) && p.price > 0);

const redondo = n => Math.ceil(red(n) / 10) * 10;
function calcula(c) {
  const k = nums(), rs = refsDe(c), v2 = veces(c) ** 2, horas = Math.round((rs.length ? media(rs.map(p => { const x = claseDe(p.id); return k.horas[x[0]][x[1]]; })) * v2 ** APRENDE.horasArea * APRENDE.horasDetalle ** c.det : k.horas[c.t][c.d]) * 4) / 4 || .25, tiempo = horas * k.hora, elMolde = moldeDe(c, tipoMolde(c, k), k, true), molde = elMolde.costo;
  const porGramo = gramoMezcla(k) * mermaDe(c, k), normal = silGramos(c, true);
  const gramos = Math.round(silGramos(c)), silicon = red(gramos * porGramo + k.otros);
  // Si lleva más silicón que una pieza normal de ese tamaño, se cobra la diferencia
  // Precio de una pieza así: el de las parecidas, ajustado por tamaño y detalle
  const parecido = rs.length ? Math.exp(media(rs.map(p => Math.log(p.price)))) * v2 ** APRENDE.area * APRENDE.detalle ** c.det : precioPieza(c.t, c.d);
  const pieza = parecido + Math.max(0, gramos - normal) * porGramo;
  const diseno = tiempo + molde, serie = c.uso === 'serie', tot = Math.max(c.tot, c.n);
  // En serie paga su parte del diseño, pero nunca menos de lo que se gasta en material para hacérsela
  const paga = serie ? Math.min(diseno, Math.max(diseno * c.n / tot, molde + silicon * c.n - pieza * c.n)) : diseno;
  const filas = [[cuantos(c.n, 'pieza', 'piezas'), pieza * c.n],
    [serie ? 'Su parte del diseño y molde' : `Esculpir y hacer el molde (${duracion(horas)})`, paga]];
  // Todavía no existe el molde: se cobra la mitad del error típico como colchón
  const margen = c.fijo ? 0 : APRENDE.error[rs.length], sinMargen = filas.reduce((x, f) => x + f[1], 0);
  if (margen) filas.push([`Imprevistos (${Math.round(margen * 50)}%)`, sinMargen * margen / 2]);
  if (c.pintado) filas.push(['Pre-pigmentado', k.pintado * c.n]);
  if (c.medida) filas.push(['Molde de la persona', k.medida]);
  if (c.urgente) filas.push([`Urgente (+${k.urgente}%)`, filas.reduce((x, f) => x + f[1], 0) * k.urgente / 100]);
  if (c.maq && maquillaje()) filas.push(['Maquillaje y aplicación', maquillaje().price]);
  const total = redondo(filas.reduce((x, f) => x + f[1], 0));
  const material = red(silicon * c.n + molde), otra = redondo(pieza + (c.pintado ? k.pintado : 0));
  const falta = red(diseno - paga), deja = red(otra - silicon - (c.pintado ? k.pintado : 0));
  const sube = c.urgente ? 1 + k.urgente / 100 : 1;
  return { margen, bajo: redondo(total - sinMargen * margen * 1.5 * sube), alto: redondo(total + sinMargen * margen / 2 * sube), elMolde, filas, total, material, horas, tiempo, molde, gramos, silicon, otra, falta, deja, tot,
    ventas: falta > 0 && deja > 0 ? Math.ceil(falta / deja) : 0,
    minimo: redondo(material + (serie ? 0 : tiempo) + (c.medida ? k.medida : 0)) };
}

function pintaCotizar() {
  if (document.activeElement?.matches('#cotPasos input:not([type=checkbox])')) { pintaPrecio(); return; }
  if (!E.listo.productos) { $('cotPasos').innerHTML = '<p class="vacio">Cargando productos…</p>'; $('cotRes').hidden = true; $('cotBarra').hidden = true; return; }
  const carta = (ac, i, on, [nom, des], p) => `<button class="carta${on ? ' on' : ''}" data-ac="${ac}" data-v="${i}" aria-pressed="${on}">${foto(p || {})}<span><b>${nom}</b><small>${des}</small></span></button>`;
  const muestra = (t, d) => { const l = parecidas(t, d).filter(p => p.image || p.images?.length); return l[l.length >> 1]; };
  const marca = (k, txt) => `<label class="marca"><input type="checkbox" data-cot="${k}" ${C[k] ? 'checked' : ''}>${txt}</label>`;
  const k = nums(), mq = maquillaje();
  const compara = (ac, l, v) => `<div class="opciones">${l.map(([n, x]) => `<button data-ac="${ac}" data-v="${n}" class="${v === n ? 'on' : ''}" aria-pressed="${v === n}">${x}</button>`).join('')}</div>`;
  $('cotPasos').innerHTML = `
    <h2><label for="cotQue">¿Qué te pidieron?</label></h2>
    <input id="cotQue" maxlength="80" placeholder="Ej. Nariz de bruja, cuernos de demonio" value="${esc(C.que)}" autocomplete="off">
    ${C.manual ? `<h2>¿De qué tamaño es?</h2>
    <div class="cartas">${TAMANOS.map((x, i) => carta('cotT', i, C.t === i, x, muestra(i, 1) || muestra(i))).join('')}</div>
    ${C.t === null ? '' : `<h2>¿Qué tan difícil es?</h2>
    <div class="cartas tres">${NIVELES.map((x, i) => carta('cotD', i, C.d === i, x, muestra(C.t, i))).join('')}</div>`}
    ${C.t === null || C.d === null ? '' : `<h2>¿Cómo es por atrás?</h2>
    <div class="cartas usos">${Object.entries(FORMAS).map(([v, [n, x]]) => `<button class="carta${C.forma === v ? ' on' : ''}" data-ac="cotForma" data-v="${v}" aria-pressed="${C.forma === v}"><span><b>${n}</b><small>${x}</small></span></button>`).join('')}</div>`}
    <button class="enlace" data-ac="cotModo">Mejor compararla con mis piezas</button>`
    : `<h2>¿A cuáles de tus piezas se parece?</h2>
    <p class="nota">Piensa en el tamaño y el trabajo que lleva. Elige hasta 3: con más piezas, la estimación sale mejor.</p>
    <div id="cotRefs"></div>
    ${!C.refs.length ? '' : `<h2>Comparada con ${C.refs.length > 1 ? 'esas' : 'esa'}, la nueva es…</h2>
    <div class="hoja lleva"><div class="campo" style="padding:0"><span>De tamaño</span>${compara('cotTam', TAMS, C.tam)}</div><div class="campo" style="padding:0"><span>De detalle</span>${compara('cotDet', DETS, C.det)}</div></div>`}`}
    ${!C.forma || C.d === null ? '' : `<h2>¿Este modelo te sirve para vender más?</h2>
    <div class="cartas usos">${[['unica', 'Es pieza única', 'Nadie más la va a comprar. El cliente paga todo tu tiempo y el molde.'], ['serie', 'La puedo vender más', 'Se queda en tu catálogo. El primer cliente paga solo una parte.']].map(([v, n, x]) => `<button class="carta${C.uso === v ? ' on' : ''}" data-ac="cotUso" data-v="${v}" aria-pressed="${C.uso === v}"><span><b>${n}</b><small>${x}</small></span></button>`).join('')}</div>
    ${C.uso === 'serie' ? `<div class="campo"><span>¿Cuántas crees vender en total?</span><div class="opciones">${[3, 5, 10, 20].map(n => `<button data-ac="cotTot" data-v="${n}" class="${C.tot === n ? 'on' : ''}" aria-pressed="${C.tot === n}">${n}</button>`).join('')}</div></div>` : ''}`}
    ${!listaCot() ? '' : `<h2>¿Qué más lleva?</h2>
    <div class="hoja lleva">
      <div class="fila"><span>¿Cuántas quiere este cliente?</span><span class="cant"><button data-ac="cotN" data-v="-1" aria-label="Una menos">−</button><b>${C.n}</b><button data-ac="cotN" data-v="1" aria-label="Una más">+</button></span></div>
      ${marca('pintado', `Pre-pigmentado (+${pesos(k.pintado)} por pieza)`)}
      ${marca('medida', `A la medida: hay que sacar molde de la persona (+${pesos(k.medida)})`)}
      ${mq ? marca('maq', `Maquillaje y aplicación (+${pesos(mq.price)})`) : ''}
      ${marca('urgente', `Es urgente (+${k.urgente}%)`)}
      <div class="campo"><span>¿Cuánto pides de anticipo?</span><div class="opciones">${opcionesAnticipo().map(p => `<button data-ac="cotAnt" data-v="${p}" class="${antCot() === p ? 'on' : ''}" aria-pressed="${antCot() === p}">${p}%</button>`).join('')}</div></div>
    </div>
    <details class="hoja lleva afina" ${C.afina ? 'open' : ''}><summary>Peso de la escultura y molde (opcional)</summary>
      <p class="nota">Para una estimación no hace falta. Úsalo cuando ya tengas la escultura, o si calculas cuánta plastilina le vas a poner.</p>
      ${C.manual ? '' : `<div class="campo" style="padding:0"><span>¿Cómo es por atrás?</span><div class="opciones">${Object.entries(FORMAS).map(([v, [n]]) => `<button data-ac="cotForma" data-v="${v}" class="${C.forma === v ? 'on' : ''}" aria-pressed="${C.forma === v}">${n}</button>`).join('')}</div></div>`}
      <div class="medidas"><label>Plastilina de la escultura (gramos)<input id="cotPlas" inputmode="decimal" value="${C.plas || ''}"></label><label>Silicón de la pieza (gramos), si ya hiciste una<input id="cotG" inputmode="decimal" value="${C.g || ''}"></label></div>
      <p class="nota" id="cotPeso"></p>
      ${marca('ganchos', 'Tiene partes donde un molde duro se atoraría')}
      <div id="cotMolde" class="moldes"></div>
      ${C.molde === 'otro' ? `<label>¿Cuánto te cuesta ese molde?<span class="pesos"><input id="cotOtro" inputmode="decimal" value="${C.moldeOtro || ''}"></span></label>` : ''}
      ${C.molde === 'otro' ? '' : `<div class="medidas"><label>Peso del molde (gramos), si ya lo hiciste<input id="cotMg" inputmode="decimal" value="${C.mg || ''}"></label></div>`}
      ${marca('fijo', 'Ya es el precio final, no una estimación')}
    </details>`}`;
  $('cotPasos').querySelector('.afina')?.addEventListener('toggle', e => { C.afina = e.target.open; });
  pintaRefs();
  pintaPrecio();
}
function pintaRefs() {
  if (!$('cotRefs')) return;
  const l = ordenParecidas(C.que), hay = l.filter(x => x[1]).length, ver = C.todas ? l.length : Math.max(10, Math.min(hay, 15));
  $('cotRefs').innerHTML = `<div class="refs">${l.filter((x, i) => i < ver || C.refs.includes(x[0].id)).map(([p]) => { const on = C.refs.includes(p.id); return `<button class="carta${on ? ' on' : ''}" data-ac="cotRef" data-v="${esc(p.id)}" aria-pressed="${on}">${foto(p)}<span><b>${esc(bonito(p.name))}</b><small class="num">${pesos(p.price)}</small></span></button>`; }).join('')}</div>
    <div class="tk-mas" style="border:0">${ver < l.length ? `<button class="enlace" data-ac="cotTodas">Ver todas (${l.length})</button>` : ''}<button class="enlace" data-ac="cotModo">No se parece a ninguna</button></div>`;
}
AC.cotTodas = () => { C.todas = true; pintaRefs(); };
AC.cotModo = () => { C = { ...C, manual: !C.manual, refs: [], tam: 0, det: 0, t: null, d: null, forma: '', molde: '', mg: 0 }; pintaCotizar(); };
AC.cotRef = b => {
  const id = b.dataset.v;
  if (C.refs.includes(id)) C.refs = C.refs.filter(x => x !== id);
  else if (C.refs.length === 3) { brindis('Ya elegiste 3. Quita una para cambiarla.', true); return; }
  else C.refs = [...C.refs, id];
  const rs = refsDe(C), cl = rs.map(p => claseDe(p.id));
  C.molde = ''; C.mg = 0;
  if (rs.length) { C.t = Math.round(media(cl.map(x => x[0]))); C.d = Math.round(media(cl.map(x => x[1]))); C.forma = rs.filter(p => fichaDe(p)[2] === 'f').length * 2 >= rs.length ? 'forma' : 'plana'; }
  else { C.t = null; C.d = null; C.forma = ''; }
  pintaCotizar();
};
AC.cotTam = b => { C.tam = +b.dataset.v; pintaCotizar(); };
AC.cotDet = b => { C.det = +b.dataset.v; pintaCotizar(); };
const listaCot = () => C.t !== null && C.d !== null && !!C.forma && !!C.uso;
const porParte = g => { const s = nums().slacker, u = g / (200 + s); return s === 100 ? `${peso(u * 100)} de A, ${peso(u * 100)} de B y ${peso(u * 100)} de Slacker` : [`${peso(u * 100)} de A`, `${peso(u * 100)} de B`, s && `${peso(u * s)} de Slacker`].filter(Boolean).join(', '); };
function pintaMolde() {
  if (!$('cotMolde')) return;
  const sil = Math.round(silGramos(C));
  $('cotPeso').textContent = C.g ? `Uso los ${peso(C.g)} de silicón que pesaste.` : C.plas ? `${C.plas} g × ${nums().plas} = ${peso(sil)} de silicón por pieza: ${porParte(silGramos(C))}.` : `Si lo dejas vacío, calculo unos ${peso(sil)} de silicón, lo típico de una pieza así.`;
  const k = nums(), rec = recomienda(C, k), tipo = tipoMolde(C, k), nom = NOMBRE_MOLDE(C);
  $('cotMolde').innerHTML = `<b>¿De qué lo haces?</b><div class="cartas tres">${['ultracal', 'moldstar', 'otro'].map(t => { const m = moldeDe(C, t, k, tipo === t); return `<button class="carta${tipo === t ? ' on' : ''}" data-ac="cotMol" data-v="${t}" aria-pressed="${tipo === t}"><span><b>${nom[t]}</b><small>${t === 'otro' ? 'Tú pones el costo' : [m.uc && peso(m.uc) + ' de Ultracal', m.ms && peso(m.ms) + ' de Mold Star'].filter(Boolean).join(' y ')}</small>${t === 'otro' ? '' : `<b class="num">${pesos(Math.round(m.costo))}</b>`}${t === rec[0] ? '<em>Te recomiendo este</em>' : ''}</span></button>`; }).join('')}</div>
    <p class="nota">Te recomiendo ${nom[rec[0]]}: ${rec[1]}.${tipo === 'moldstar' ? ' Dragon Skin se pega al Mold Star si no le pones desmoldante.' : ''}</p>`;
}
// El pedido: la primera pieza a su precio y las demás al de «a partir de la segunda». Ella puede cambiar los dos (p1 y p2).
function cotiza(c) {
  const b = calcula({ ...c, n: 1 }), mas = c.n - 1, p1 = c.p1 || b.total, p2 = c.p2 || b.otra, pint = c.pintado ? nums().pintado : 0, resto = red(mas * p2), total = red(p1 + resto);
  const deja = red(p2 - b.silicon - pint), falta = red(Math.max(0, b.falta - (p1 - b.total) - mas * Math.max(0, deja))), filas = [...b.filas];
  if (p1 !== b.total) filas.push(['Ajuste que pusiste', p1 - filas.reduce((x, f) => x + f[1], 0)]);
  if (mas) filas.push([`${cuantos(mas, 'pieza más', 'piezas más')} a ${pesos(p2)}`, resto]);
  return { ...b, filas, total, p1, otra: p2, falta, deja, tot: Math.max(c.tot, c.n), material: red(b.material + b.silicon * mas), minimo: redondo(b.minimo + b.silicon * mas),
    margen: c.p1 ? 0 : b.margen, bajo: b.bajo + resto, alto: b.alto + resto, ventas: falta > 0 && deja > 0 ? Math.ceil(falta / deja) : 0 };
}
// Si cambia la pieza, los precios que ella escribió ya no aplican
const firmaCot = () => JSON.stringify([C.refs, C.tam, C.det, C.t, C.d, C.uso, C.forma, C.ganchos, C.molde, C.moldeOtro, C.g, C.plas, C.mg, C.pintado, C.medida, C.urgente, C.maq, C.fijo]);
// Lo que cobra, gasta y le queda: en este pedido y en cada pieza que haga después con el mismo molde
function tablaCuentas(r) {
  const k = nums(), R = Math.round, molde = R(r.molde), sil = R(r.silicon - k.otros), silN = R((r.silicon - k.otros) * C.n), otros = R(k.otros), otrosN = R(k.otros * C.n);
  const gasta = molde + silN + otrosN, luego = sil + otros;
  const f = (a, sub, b, c, clase = '') => `<tr class="${clase}"><td>${a}<small>${sub}</small></td><td>${b}</td><td>${c}</td></tr>`;
  return `<table class="cuentas"><thead><tr><th></th><th>${C.n > 1 ? `Este pedido (${C.n} piezas)` : 'Primera pieza'}</th><th>Cada una después</th></tr></thead><tbody>
    ${f('Molde', 'Se hace una sola vez', pesos(molde), 'Ya lo tienes')}
    ${f('Silicón', 'Se gasta en cada pieza', pesos(silN), pesos(sil))}
    ${k.otros ? f('Otros', 'Se gastan en cada pieza', pesos(otrosN), pesos(otros)) : ''}
    ${f('Te cuesta', `Molde + silicón${k.otros ? ' + otros' : ''}`, pesos(gasta), pesos(luego), 'cuesta')}
    ${f('Cobras', 'Lo que paga el cliente', pesos(r.total), pesos(r.otra), 'cobras')}
    ${f('Ganas', 'Lo que te queda', pesos(r.total - gasta), pesos(r.otra - luego), 'ganas')}
    </tbody></table>
    <p class="nota">En lo que ganas con la primera va incluido tu tiempo: ${duracion(r.horas).replace(/ /g, '&nbsp;')} de esculpir y hacer el molde. Las siguientes ya no lo llevan.</p>`;
}
// Qué pesar para hacerla
function receta(r) {
  const k = nums(), m = r.elMolde, g = (C.plas && !C.g ? C.plas * k.plas : r.gramos) * C.n * mermaDe(C, k), parte = g / (200 + k.slacker);
  const compra = [[m.uc, k.ucKilos * 1000, 'bulto de Ultracal', 'bultos de Ultracal'], [m.ms, k.msGramos, 'kit de Mold Star', 'kits de Mold Star'], [parte * 200, k.dsGramos, 'kit de Dragon Skin', 'kits de Dragon Skin'], [parte * k.slacker, k.slGramos, 'pinta de Slacker', 'pintas de Slacker']].filter(x => x[0] > x[1]).map(x => cuantos(Math.ceil(x[0] / x[1]), x[2], x[3]));
  const f = (a, b) => `<div class="fila"><span>${a}</span><b class="num">${b}</b></div>`;
  return `<h3>Molde: ${NOMBRE_MOLDE(C)[m.tipo]}</h3>${m.uc ? f('Ultracal en polvo', peso(m.uc)) + f('Agua', peso(m.uc * DENS.agua)) : ''}${m.ms ? f('Mold Star, parte A', peso(m.ms / 2)) + f('Mold Star, parte B', peso(m.ms / 2)) : ''}
    <h3>Silicón para ${cuantos(C.n, 'pieza', 'piezas')}</h3>${f('Dragon Skin, parte A', peso(parte * 100))}${f('Dragon Skin, parte B', peso(parte * 100))}${k.slacker ? f('Slacker', peso(parte * k.slacker)) : ''}
    ${compra.length ? `<p class="nota">No te alcanza con uno: necesitas ${compra.join(', ')}.</p>` : ''}`;
}
const abiertos = new Set();      // cuáles apartados dejó abiertos
const apartado = (id, titulo, html) => `<details data-ap="${id}" ${abiertos.has(id) ? 'open' : ''}><summary>${titulo}</summary><div class="apartado">${html}</div></details>`;
$('cotRes').addEventListener('toggle', e => { const id = e.target.dataset?.ap; if (id && e.target.isConnected) abiertos[e.target.open ? 'add' : 'delete'](id); }, true);
function pintaPrecio(escribiendo) {
  if ((C.p1 || C.p2) && C.firma !== firmaCot()) { C.p1 = C.p2 = 0; brindis('Cambió la pieza: volví a calcular el precio.'); }
  if (!escribiendo) pintaMolde();
  const listo = listaCot();
  $('cotRes').hidden = false; $('cotBarra').hidden = !listo;
  if (!listo) { $('cotRes').innerHTML = `<p class="vacio">${C.t === null ? (C.manual ? 'Elige el tamaño para empezar.' : 'Elige una pieza que se parezca y te digo cuánto cotizar.') : C.d === null ? 'Ahora elige la dificultad.' : !C.forma ? 'Falta decir cómo es por atrás.' : 'Falta decir si es pieza única.'}</p>`; return; }
  const r = cotiza(C), l = parecidas(C.t, C.d), serie = C.uso === 'serie', fila = (a, b) => `<div class="fila"><span>${a}</span><span class="num">${b}</span></div>`;
  const comoOtra = cotiza({ ...C, p1: 0, p2: 0, uso: serie ? 'unica' : 'serie' }).total, ant = parteDe(r.total, antCot());
  $('cotBarra').innerHTML = `<span>${serie ? 'Primera vez' : 'Cobra'}</span><span class="num">${pesos(r.total)}</span>`;
  const caja = (id, t, v, auto) => `<label>${t}<span class="pesos"><input id="${id}" inputmode="decimal" value="${v}" placeholder="${auto}"></span></label>`, auto = calcula({ ...C, n: 1 });
  const html = `
    <div class="cobra"><div data-z="total"><span>${C.n > 1 ? `Cobra por las ${C.n} piezas` : serie ? 'La primera vez, cobra' : 'Cobra'}</span><b class="num">${pesos(r.total)}</b></div>
      <div class="precios">${caja('cotP1', 'Primera pieza', r.p1, auto.total)}${caja('cotP2', 'A partir de la segunda', r.otra, auto.otra)}</div>
      <p class="nota" data-z="auto">${C.p1 || C.p2 ? `Precios tuyos. <button class="enlace" data-ac="cotAuto">Volver a los calculados (${pesos(auto.total)} y ${pesos(auto.otra)})</button>` : 'Puedes cambiar los dos. Así le salen a tu cliente en la cotización.'}</p>
      <div class="limites" data-z="lim">${fila('Anticipo (' + antCot() + '%)', pesos(ant))}${fila('Restante', pesos(r.total - ant))}${fila('No bajes de', pesos(Math.min(r.minimo, r.total)))}</div></div>
    <section data-z="cuentas"><h2 class="tres"><span>Te cuesta</span>, <span>cobras</span> y <span>ganas</span></h2>${tablaCuentas(r)}
      ${serie && r.falta > 0 ? `<p class="aviso" style="margin:10px 0 0">${!r.ventas ? 'A ese precio no recuperas el diseño. Mejor cóbrala como única.' : r.ventas > r.tot - C.n ? `Para recuperar tu tiempo y el molde necesitas ${cuantos(r.ventas, 'venta más', 'ventas más')}, y crees vender menos. Cóbrala como pieza única.` : `Con ${cuantos(r.ventas, 'venta más', 'ventas más')} recuperas los ${pesos(Math.round(r.falta))} de tiempo y molde que no le cobraste al primer cliente.`}</p>` : ''}</section>
    <div class="acciones"><button class="btn btn-rojo btn-grande" data-ac="cotManda">Mandar cotización al cliente</button>
    <button class="btn" data-ac="cotVende">Pasar a una venta</button>
    ${serie ? '<button class="btn" data-ac="cotCatalogo">Agregar el modelo al catálogo</button>' : ''}</div>
    <div class="apartados" data-z="mas">
    ${apartado('receta', 'Cuánto material pesar', receta(r))}
    ${apartado('precio', 'De dónde sale el precio', r.filas.map(f => fila(f[0], pesos(Math.round(f[1])))).join('') + `<div class="fila tot"><span>Total, redondeado</span><b class="num">${pesos(r.total)}</b></div>` + (r.margen ? `<p class="nota">Como es una estimación, puede quedar entre ${pesos(r.bajo)} y ${pesos(r.alto)}.</p>` : '') + `<p class="nota">${serie ? 'Como pieza única' : 'Si la fueras a vender más veces'}, a este cliente le cobrarías ${pesos(comoOtra)}.</p>`)}
    ${l.length && C.manual ? apartado('parecidas', 'Piezas parecidas de tu catálogo', l.sort((a, b) => a.price - b.price).map(p => `<div class="reng">${foto(p)}<span class="reng-tx">${esc(bonito(p.name))}</span><span class="reng-num num">${pesos(p.price)}</span></div>`).join('')) : ''}</div>`;
  if (!escribiendo) { $('cotRes').innerHTML = html; return; }
  // Mientras escribe un precio solo se cambian los números: así no pierde el cursor
  const t = document.createElement('div'); t.innerHTML = html;
  t.querySelectorAll('[data-z]').forEach(z => { $('cotRes').querySelector(`[data-z=${z.dataset.z}]`).innerHTML = z.innerHTML; });
  $('cotP1').placeholder = auto.total; $('cotP2').placeholder = auto.otra;
}
$('cotRes').addEventListener('input', e => {
  const k = { cotP1: 'p1', cotP2: 'p2' }[e.target.id]; if (!k) return;
  C[k] = num(e.target.value); C.firma = firmaCot(); pintaPrecio(true);
});
AC.cotAuto = () => { C.p1 = C.p2 = 0; pintaPrecio(); };
AC.cotForma = b => { C.forma = b.dataset.v; C.molde = ''; C.mg = 0; pintaCotizar(); };
AC.cotMol = b => { if (b.dataset.v !== tipoMolde(C, nums())) C.mg = 0; C.molde = b.dataset.v; pintaCotizar(); };
AC.cotUso = b => { C.uso = b.dataset.v; pintaCotizar(); };
AC.cotAnt = b => { C.ant = +b.dataset.v; pintaCotizar(); };
AC.cotTot = b => { C.tot = +b.dataset.v; pintaCotizar(); };
AC.cotCatalogo = () => { const r = cotiza({ ...C, pintado: false }); editor({ cat: 'Prostéticos', name: C.que.trim(), price: r.otra, costo: Math.round(r.silicon), clase: claseFinal() }); };
AC.cotT = b => { C.t = +b.dataset.v; C.molde = ''; C.mg = 0; pintaCotizar(); };
AC.cotD = b => { C.d = +b.dataset.v; pintaCotizar(); };
AC.cotN = b => { C.n = Math.min(99, Math.max(1, C.n + +b.dataset.v)); pintaCotizar(); };
AC.cotVer = () => $('cotRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
AC.cotNueva = () => { C = cotVacia(); pintaCotizar(); window.scrollTo(0, 0); };
// En el celular la barra con el precio se quita cuando el resultado ya está a la vista
new IntersectionObserver(([x]) => $('cotBarra').classList.toggle('visto', x.isIntersecting), { rootMargin: '0px 0px -200px 0px' }).observe($('cotRes'));
$('cotPasos').addEventListener('change', e => { const k = e.target.dataset.cot; if (k) { C[k] = e.target.checked; pintaPrecio(); } });
$('cotPasos').addEventListener('input', e => {
  const x = e.target, n = num(x.value);
  if (x.id === 'cotQue') { C.que = x.value; C.todas = false; pintaRefs(); return; }
  if (x.id === 'cotPlas') C.plas = n; else if (x.id === 'cotG') C.g = n; else if (x.id === 'cotMg') C.mg = n; else if (x.id === 'cotOtro') C.moldeOtro = n; else return;
  pintaPrecio();
});

// Cómo queda clasificada la nueva, ya con los cambios de tamaño y detalle
const claseFinal = () => { const m = medidasDe(C), area = m.l * m.a, t = C.refs.length ? MEDIDAS.map((x, i) => [Math.abs(Math.log(area / (x[0] * x[1]))), i]).sort((a, b) => a[0] - b[0])[0][1] : C.t; return [t, Math.min(2, Math.max(0, C.d + C.det))]; };
const cotTexto = () => [C.que.trim(), C.refs.length ? 'parecida a ' + refsDe(C).map(p => bonito(p.name)).join(' y ') + (C.tam ? ', ' + TAMS.find(x => x[0] === C.tam)[1].toLowerCase() : '') + (C.det ? ', ' + DETS.find(x => x[0] === C.det)[1].toLowerCase() : '') : `${TAMANOS[C.t][0].toLowerCase()}, ${NIVELES[C.d][0].toLowerCase()}`, C.g ? `silicón: ${peso(C.g)} por pieza` : C.plas && `plastilina: ${peso(C.plas)}`, 'molde: ' + NOMBRE_MOLDE(C)[tipoMolde(C, nums())], cuantos(C.n, 'pieza', 'piezas'), C.pintado && 'pre-pigmentado', C.medida && 'a la medida', C.maq && 'con maquillaje y aplicación', C.urgente && 'urgente'].filter(Boolean).join(', ');
AC.cotVende = () => {
  const r = cotiza(C), p = E.productos.find(x => /personalizado/i.test(x.name));
  V.items.push({ pid: p ? p.id : 'personalizado', nombre: 'PROSTÉTICO PERSONALIZADO', cat: 'Servicios', precio: r.total, cant: 1, costo: r.material, pintado: false });
  V.nota = [V.nota, cotTexto()].filter(Boolean).join('. ').slice(0, 300);
  if (!V.id) { V.plan = 'anticipo'; V.por = antCot(); V.anticipo = 0; }
  C = cotVacia(); guardaBorrador(); ir('vender'); $('ticket').classList.add('abierto');
};

// ---- Sus números ----
AC.cotNumeros = () => {
  const k = nums(), caja = (id, v, et) => `<input id="${id}" inputmode="decimal" value="${v}" aria-label="${et}">`;
  ventana(`<form id="fNums" class="dl"><h2>Ajustar mis números</h2>
    <p>De aquí sale el precio sugerido. El más importante es cuánto vale tu hora.</p>
    <div class="par"><label>Tu hora de trabajo<span class="pesos">${caja('knHora', k.hora, 'Tu hora')}</span></label><label>Urgente (% extra)${caja('knUrg', k.urgente, 'Urgente')}</label></div>
    <div class="par"><label>Molde de la persona<span class="pesos">${caja('knMed', k.medida, 'Molde de la persona')}</span></label><label>Pre-pigmentar cada pieza<span class="pesos">${caja('knPin', k.pintado, 'Pre-pigmentar')}</span></label></div>
    <label>Anticipo que pides normalmente (%)${caja('knAnt', anticipoNormal(), 'Anticipo')}</label>
    <h2>Horas para esculpir y hacer el molde</h2>
    <table class="tnums"><thead><tr><th></th>${NIVELES.map(x => `<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${TAMANOS.map((x, i) => `<tr><td>${x[0]}</td>${k.horas[i].map((h, j) => `<td>${caja(`knH${i}${j}`, h, `Horas, ${x[0]}, ${NIVELES[j][0]}`)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <h2>Lo que pagas por tus materiales</h2>
    <table class="tnums"><thead><tr><th></th><th>Precio ($)</th><th>Trae</th></tr></thead><tbody>${[['Ultracal (kg)', 'ucPrecio', 'ucKilos'], ['Mold Star (g)', 'msPrecio', 'msGramos'], ['Dragon Skin (g)', 'dsPrecio', 'dsGramos'], ['Slacker (g)', 'slPrecio', 'slGramos']].map(([n, p, t]) => `<tr><td>${n}</td><td>${caja('km_' + p, k[p], 'Precio, ' + n)}</td><td>${caja('km_' + t, k[t], 'Trae, ' + n)}</td></tr>`).join('')}</tbody></table>
    <div class="par"><label>Slacker por cada 100 de A y 100 de B${caja('km_slacker', k.slacker, 'Slacker')}</label><label>Peso de la escultura multiplicado por${caja('km_plas', k.plas, 'Escultura por')}</label></div>
    <p class="nota">Tu regla: peso de la escultura × 0.7 = silicón total. Entre 3, lo de A, B y Slacker.</p>
    <div class="par"><label>Otros por pieza<span class="pesos">${caja('km_otros', k.otros, 'Encapsulado, pigmento y desmoldante')}</span></label><label>Silicón que se desperdicia (%)${caja('km_merma', k.merma, 'Desperdicio')}</label></div>
    <p class="nota">Otros: encapsulado, pigmento y desmoldante de una pieza.</p>
    <button class="btn btn-rojo btn-grande">Guardar</button><button type="button" class="btn" data-ac="cierra">Cancelar</button></form>`);
  $('fNums').onsubmit = async e => {
    e.preventDefault();
    const d = { anticipo: Math.min(99, Math.max(1, Math.round(num($('knAnt').value)) || 50)), hora: num($('knHora').value), urgente: num($('knUrg').value), medida: num($('knMed').value), pintado: num($('knPin').value) };
    Object.keys(MATERIALES).forEach(x => { d['mat_' + x] = num($('km_' + x).value); });
    if (!d.hora || ['ucKilos', 'msGramos', 'dsGramos', 'slGramos', 'plas'].some(x => !d['mat_' + x])) { brindis('Falta cuánto vale tu hora o cuánto trae algún material.', true); return; }
    // Firestore no acepta listas dentro de listas: una por tamaño (horas0, horas1…)
    TAMANOS.forEach((_, i) => { d['horas' + i] = [0, 1, 2].map(j => num($(`knH${i}${j}`).value)); });
    if (await guardar(db.collection('negocio').doc('calculadora').set(d, { merge: true }))) { $('dlg').close(); brindis('Números guardados'); }
  };
};
