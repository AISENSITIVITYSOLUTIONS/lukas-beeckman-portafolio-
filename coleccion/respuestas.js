// Cerebro del chat de /coleccion/: reglas sin servidor ni costo por mensaje.
// Solo responde con datos confirmados; lo demás dice que lo confirma Lukas.
const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9$.,\s]/g, ' ').replace(/\s+/g, ' ').trim();
const monto = (o) => Number(o.precio.replace(/\D/g, ''));
const pesos = (n) => `$${n.toLocaleString('es-MX')} MXN`;
const area = (o) => o.dimensiones.match(/\d+/g).map(Number).reduce((a, b) => a * b);
const alias = { ophelia: ['ofelia'], fisheye: ['fish eye', 'ojo de pez'], 'apoco-si': ['a poco si'], ushanka: ['ushanca', 'uchanka'], 'mary-y-chuy': ['mari y chuy', 'mary chuy'] };

export const sugerencias = ['¿Cuánto cuesta el envío?', '¿Cómo puedo pagar?', 'Busco algo de menos de $6,000', '¿Son originales?'];

function buscarObras(texto, obras) {
  let resto = ` ${texto.replace(/[$.,]/g, ' ').replace(/\s+/g, ' ')} `;
  const nombres = obras.flatMap((o) => {
    const t = normal(o.titulo);
    return [t, t.replace(/^(el|la) /, ''), ...(alias[o.id] || [])].map((n) => [n, o]);
  }).sort((a, b) => b[0].length - a[0].length);
  const halladas = new Set();
  nombres.forEach(([n, o]) => {
    if (resto.includes(` ${n} `)) {
      halladas.add(o);
      resto = resto.replaceAll(` ${n} `, ' ');
    }
  });
  return [...halladas];
}

function presupuesto(t) {
  const m = t.match(/\$?\s*(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(mil\b|k\b)?/);
  if (!m) return 0;
  const n = Number(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1);
  return n >= 500 ? n : 0;
}

const lukas = (pregunta) => ({ lukas: `Hola, Lukas. Vi tu colección y tengo una duda: ${pregunta}` });

// En orden de prioridad. Cada mensaje usa hasta dos temas.
const temas = [
  ['tatuaje', /tatua|tattoo/, () => ({
    texto: 'Sí, Lukas también tatúa. La cita y el precio se acuerdan con él según tu idea y la zona del cuerpo.',
    lukas: 'Hola, Lukas. Vi tus tatuajes y quiero agendar uno contigo.',
  })],
  ['encargo', /encargo|encargar|comision|personalizad|a la medida|pinta(s|r|n)? (un |mi |a mi )|retrato de mi/, (c) => ({
    texto: 'Aquí se venden obras ya terminadas. Si quieres un encargo, pregúntale a Lukas si lo toma y en qué condiciones.', ...lukas(c.original),
  })],
  ['dano', /danad|\brot[ao]\b|maltratad|garantia|asegurad|seguro de/, (c) => ({
    texto: 'No tengo confirmado qué cubre el envío si la obra llega dañada. Acuérdalo por escrito con Lukas antes de pagar.', ...lukas(c.original),
  })],
  ['devolucion', /devol|devuel|reembols|\bcambi(o|os|ar|arla)\b/, () => ({
    texto: 'No se aceptan devoluciones. Antes de pagar, revisa las medidas y pídele a Lukas más fotografías si quieres ver la obra de cerca.',
  })],
  ['factura', /factura|cfdi|\brfc\b/, () => ({ texto: 'Sí, Lukas puede darte factura. Pídesela al acordar la compra, antes de pagar.' })],
  ['autenticidad', /certificad/, () => ({
    texto: 'Sí, Lukas puede entregarte un certificado con la obra. Pídeselo al acordar la compra. Cada pieza es una pintura original hecha a mano por él.',
  })],
  ['firma', /firmad|\bfirma\b/, (c) => ({ texto: 'No tengo confirmado si esta obra está firmada. Lukas puede mostrártelo en una fotografía.', ...lukas(c.original) })],
  ['original', /original|reproduc|impres(ion|iones|a|as|o)\b|copia|print|hecha? a mano|autentic/, () => ({
    texto: 'Sí, son originales. Cada obra es una pintura hecha a mano por Lukas, no una reproducción.',
  })],
  ['marco', /marco|enmarca|bastidor/, () => ({ texto: 'El enmarcado no está incluido en la ficha: se acuerda con Lukas al momento de la compra.' })],
  ['descuento', /descuento|rebaja|promocion|oferta|menos precio|mas barato si|negocia/, () => ({
    texto: 'No tengo descuentos registrados. El precio vigente es el que aparece en cada obra, más el costo de envío.',
  })],
  ['pago', /pag(o|ar|as|an|ue|os)\b|tarjeta|transferencia|deposito|efectivo|mercado ?pago|paypal|meses|msi|apart/, (c) => ({
    texto: 'Lukas te manda un enlace por el total, obra más envío, para pagar con Mercado Pago o PayPal. Primero confirma contigo que la obra sigue disponible.'
      + (/transferencia|deposito|efectivo|meses|msi|apart/.test(c.t) ? ' Otras formas de pago, los meses sin intereses o un apartado tendrías que acordarlos con él.' : ''),
  })],
  ['envio', /envi(o|os|a|an|ar|as|en|arlo|arla)\b|entrega(?!n? (un |el |la )?(certificad|factura))|paqueteria|didi|codigo postal|\bcp\b|\blleg[aou]|domicilio|tarda|recog/, (c) => {
    const cp = (c.t.match(/\b\d{5}\b/) || [])[0];
    const extra = /extranjero|internacional|otro pais|estados unidos|\busa\b|europa|espana|canada/.test(c.t)
      ? ' Los envíos fuera de México tendría que confirmártelos él.'
      : /tarda|cuando llega|dias|tiempo/.test(c.t) ? ' El tiempo de entrega te lo da junto con la cotización.'
        : /recog/.test(c.t) ? ' Si prefieres recogerla en persona, acuérdalo con él.' : '';
    if (cp) {
      return {
        texto: `Anoté el código postal ${cp}. El envío no está incluido en el precio y Lukas lo cotiza.${extra}${c.obra ? '' : ' Dime qué obra te interesa y te preparo el mensaje.'}`,
        cp, compra: true,
      };
    }
    return { texto: `El precio de la obra es más costo de envío. Lukas lo cotiza con tu código postal, por DiDi Entrega o paquetería.${extra} Si me escribes tu código postal, lo pongo en el mensaje.` };
  }],
  ['disponible', /disponib|vendid|todavia (esta|la tienes)|sigue (en venta|ahi)|quedan|existencia/, () => ({
    texto: 'Cada obra es única: solo existe una. No veo las ventas al momento, así que Lukas confirma la disponibilidad antes de que pagues.',
  })],
  ['visita', /visita|taller|galeria|direccion|ubica|donde (estan|esta|se)|en persona|exposicion/, (c) => ({
    texto: 'La venta es directa con el artista y no tengo una dirección pública para visitas. Puedes pedirle a Lukas una cita o más fotografías.', ...lukas(c.original),
  })],
  ['fotos', /foto|video|detalle/, () => ({
    texto: 'Toca cualquier obra para ampliarla. También puedes ver su tamaño en una pared, y pedirle a Lukas más fotografías cuando te decidas por una.',
  })],
  ['artista', /quien es|artista|biografia|trayectoria|instagram|sobre lukas/, () => ({
    texto: 'Lukas Beeckman pinta rostros, cuerpos y escenas íntimas, al óleo sobre tela, madera, papel, cartón y vidrio. Esta colección reúne obra de 2021 a 2026. En Instagram es @rayitaz.',
  })],
];

const orden = [
  [/barat|economic|menor precio|accesible/, 'Estas son las de menor precio, más costo de envío:', (a, b) => monto(a) - monto(b)],
  [/\bcaras?\b|mayor precio/, 'Estas son las de mayor precio, más costo de envío:', (a, b) => monto(b) - monto(a)],
  [/grande|enorme|gran formato/, 'Estas son las más grandes:', (a, b) => area(b) - area(a)],
  [/pequen|chic[ao]|chiquit/, 'Estas son las más pequeñas:', (a, b) => area(a) - area(b)],
  [/recient|nuev[ao]|ultim[ao]/, 'Estas son de las más recientes:', (a, b) => b.anio - a.anio],
];
const rasgos = [[/retrato|rostro|cara\b/, 'Retrato'], [/figura|cuerpo|desnudo/, 'Figura humana'], [/vidrio|botella/, 'vidrio'], [/madera/, 'madera'], [/papel|fabriano/, 'fabriano']];

const ficha = (o) => `«${o.titulo}» cuesta ${pesos(monto(o))} más costo de envío. Es ${o.tecnica.toLowerCase()}, mide ${o.dimensiones} y es de ${o.fecha.toLowerCase()}.`;

/** Devuelve { tema, texto, obras?, cp?, lukas?, opciones? }. `memo` guarda obra, cp y último tema. */
export function responder(original, memo, obras) {
  const t = normal(original);
  const nombradas = buscarObras(t, obras);
  if (nombradas.length) memo.obra = nombradas[0];
  const { obra } = memo;
  const cerrar = (r) => {
    memo.tema = r.tema;
    memo.fallos = r.tema === 'sin_respuesta' ? (memo.fallos || 0) + 1 : 0;
    if (r.cp) memo.cp = r.cp;
    return r;
  };
  const soloNumero = /^\$?[\d,. ]+$/.test(t);

  if (soloNumero && /^\d{5}$/.test(t) && memo.tema === 'envio') {
    const r = temas.find(([id]) => id === 'envio')[2]({ t, obra, original });
    return cerrar({ tema: 'envio', ...r, obras: obra ? [obra] : [] });
  }

  if (/humano|asesor|hablar con|contactar|whatsapp|telefono|numero de|correo/.test(t) && !/envi(o|a|an)/.test(t)) {
    return cerrar({ tema: 'humano', texto: 'Claro. Puedes escribirle a Lukas por WhatsApp o por correo.', lukas: 'Hola, Lukas. Vi tu colección y me gustaría hablar contigo.' });
  }

  const hallados = temas.filter(([, regla]) => regla.test(t)).slice(0, 2);
  // «¿Son originales y traen certificado?» ya queda respondido por autenticidad.
  if (hallados.length === 2 && hallados[0][0] === 'autenticidad' && hallados[1][0] === 'original') hallados.pop();
  if (hallados.length) {
    const partes = hallados.map(([, , f]) => f({ t, obra, original }));
    const pidePrecio = nombradas.length === 1 && /precio|cuesta|cuanto|vale/.test(t);
    const r = Object.assign({}, ...partes);
    r.texto = [...(pidePrecio ? [ficha(nombradas[0])] : []), ...partes.map((p) => p.texto)].join('\n\n');
    r.tema = hallados[0][0];
    r.obras = nombradas.length ? nombradas.slice(0, 3) : (r.compra && obra ? [obra] : []);
    return cerrar(r);
  }

  if (nombradas.length) {
    return cerrar({ tema: 'obra', texto: nombradas.slice(0, 3).map(ficha).join('\n\n'), obras: nombradas.slice(0, 3) });
  }

  const tope = presupuesto(t);
  if (tope && (soloNumero || /menos|hasta|presupuesto|tengo|maximo|pesos|mxn|mil\b|\$|busco|gastar|alrededor/.test(t))) {
    const caben = obras.filter((o) => monto(o) <= tope).sort((a, b) => monto(b) - monto(a));
    if (!caben.length) {
      const min = [...obras].sort((a, b) => monto(a) - monto(b));
      return cerrar({ tema: 'presupuesto', texto: `La obra de menor precio cuesta ${pesos(monto(min[0]))} más costo de envío.`, obras: min.slice(0, 3) });
    }
    return cerrar({
      tema: 'presupuesto',
      texto: `Hay ${caben.length} ${caben.length === 1 ? 'obra' : 'obras'} de hasta ${pesos(tope)}, más costo de envío.${caben.length > 4 ? ' Estas son las más cercanas a ese monto:' : ''}`,
      obras: caben.slice(0, 4),
    });
  }

  const criterio = orden.find(([regla]) => regla.test(t));
  if (criterio) return cerrar({ tema: 'elegir', texto: criterio[1], obras: [...obras].sort(criterio[2]).slice(0, 4) });
  const rasgo = rasgos.find(([regla]) => regla.test(t));
  if (rasgo) {
    const lista = obras.filter((o) => o.etiquetas.includes(rasgo[1]) || o.tecnica.toLowerCase().includes(rasgo[1]));
    return cerrar({ tema: 'elegir', texto: `Encontré ${lista.length} obras así.${lista.length > 4 ? ' Te muestro cuatro:' : ''}`, obras: lista.slice(0, 4) });
  }

  const compra = /compr|quiero (est|es)a|la quiero|me interesa|llevar/.test(t);
  if (obra && (compra || /precio|cuesta|cuanto|vale|mide|medida|tamano|tecnica|material|\b(esa|esta|ese|este)\b/.test(t))) {
    return cerrar({ tema: compra ? 'comprar' : 'obra', texto: compra ? `Oprime «Quiero Comprar» y el mensaje para Lukas sale listo con los datos de «${obra.titulo}».` : ficha(obra), obras: [obra] });
  }
  if (compra) {
    return cerrar({ tema: 'comprar', texto: 'Elige una obra, oprime «Quiero Comprar» y escribe tu código postal. Lukas confirma la disponibilidad, cotiza el envío y te manda un enlace de pago. ¿Cuál te interesa, o qué presupuesto tienes?', opciones: ['Hasta $6,000', 'Hasta $15,000', 'Las más grandes'] });
  }
  if (/precio|cuesta|cuanto|vale|costo/.test(t)) {
    const p = obras.map(monto);
    return cerrar({ tema: 'precio', texto: `Las ${obras.length} obras van de ${pesos(Math.min(...p))} a ${pesos(Math.max(...p))}, más costo de envío. Dime el nombre de una obra o tu presupuesto.`, opciones: ['Hasta $6,000', 'Hasta $15,000', 'Las más grandes'] });
  }
  if (/medida|tamano|mide|pared|sala\b|recamara|espacio/.test(t)) {
    return cerrar({ tema: 'medidas', texto: 'Hay obras desde 20 x 10 cm hasta 150 x 100 cm. En casi todas, «Ver su tamaño en una pared» las muestra junto a un sillón. ¿Buscas algo grande o pequeño?', opciones: ['Las más grandes', 'Las más pequeñas'] });
  }
  if (/tecnica|material|oleo|pintura es/.test(t)) return cerrar({ tema: 'tecnica', texto: 'Todas son pinturas al óleo, sobre tela, madera, papel, cartón o vidrio. La ficha de cada obra dice cuál.' });
  if (/recomiend|elegir|ayuda|regalo|opciones|obras|cuadros|pinturas|catalogo/.test(t)) {
    return cerrar({ tema: 'elegir', texto: 'Te ayudo a elegir. ¿Prefieres empezar por presupuesto o por tamaño?', opciones: ['Hasta $6,000', 'Hasta $15,000', 'Las más grandes', 'Retratos'] });
  }
  if (/gracias|perfecto|\bok\b|listo|excelente/.test(t)) return cerrar({ tema: 'gracias', texto: 'Con gusto. Aquí sigo si te surge otra duda.' });
  if (/^(hola|buen|hey|que tal|saludos)/.test(t)) return cerrar({ tema: 'saludo', texto: 'Hola. ¿Qué te gustaría saber de las obras?', opciones: sugerencias });

  if (memo.fallos) return cerrar({ tema: 'sin_respuesta', texto: 'Tampoco tengo esa respuesta. Puedes mandarle tu pregunta a Lukas, ya va escrita en el mensaje.', ...lukas(original) });
  return cerrar({ tema: 'sin_respuesta', texto: 'No entendí bien esa pregunta. Puedo ayudarte con precios, medidas, envío y formas de pago. ¿Me la escribes de otra manera?', opciones: sugerencias });
}
