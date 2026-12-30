// Prueba el chat de /coleccion/: node scripts/probar-chat.mjs
import assert from 'node:assert/strict';
import { artworks } from '../src/data/artworks.js';
import { responder } from '../coleccion/respuestas.js';

const casos = [
  ['Hola', 'saludo'],
  ['¿Cuánto cuesta Ophelia?', 'obra', /\$6,000 MXN más costo de envío/],
  ['precio de ofelia', 'obra', /Ophelia/],
  ['cuanto vale el beso', 'obra', /14,400/],
  ['Rire 2', 'obra', /Rire 2/],
  ['¿Cuánto cuesta el envío?', 'envio', /código postal/],
  ['cuanto cuesta motel con envio al 06700', 'envio', /24,000[\s\S]*06700/],
  ['hacen envios a estados unidos?', 'envio', /fuera de México/],
  ['¿lo envían por correo?', 'envio'],
  ['en cuánto tiempo me llega', 'envio', /tiempo de entrega/],
  ['me da miedo que llegue rota', 'dano', /por escrito/],
  ['¿Entrega certificado?', 'autenticidad', /por él\.$/],
  ['¿está firmada?', 'firma'],
  ['¿aceptan cambios?', 'devolucion'],
  ['qué impresionante trabajo', 'sin_respuesta'],
  ['¿me haces un descuento?', 'descuento'],
  ['¿Cómo puedo pagar?', 'pago', /Mercado Pago o PayPal/],
  ['aceptan meses sin intereses', 'pago', /acordarlos/],
  ['¿Son originales?', 'original'],
  ['traen certificado de autenticidad?', 'autenticidad', /^Sí/],
  ['Busco algo de menos de $6,000', 'presupuesto', /hasta \$6,000/],
  ['tengo 10 mil pesos', 'presupuesto', /hasta \$10,000/],
  ['Hasta $15,000', 'presupuesto', /hasta \$15,000/],
  ['tengo 1000 pesos', 'presupuesto', /\$2,400/],
  ['¿cuál es la más barata?', 'elegir'],
  ['Las más grandes', 'elegir'],
  ['Retratos', 'elegir'],
  ['¿sigue disponible Ushanka?', 'disponible'],
  ['viene con marco?', 'marco'],
  ['¿puedo devolverla?', 'devolucion', /No se aceptan devoluciones/],
  ['dan factura', 'factura', /^Sí/],
  ['cuanto por un tatuaje', 'tatuaje'],
  ['quiero hablar con una persona', 'humano'],
  ['¿Cuánto cuestan?', 'precio', /\$2,400 MXN a \$33,600 MXN/],
  ['¿cómo compro?', 'comprar'],
  ['asdf qwer', 'sin_respuesta'],
];
const errores = [];
for (const [texto, tema, patron] of casos) {
  const r = responder(texto, {}, artworks);
  if (r.tema !== tema || (patron && !patron.test(r.texto))) errores.push(`${texto} → ${r.tema}: ${r.texto}`);
}
assert.deepEqual(errores, []);

// Conversaciones: recuerda la obra, el código postal y el fallo anterior.
const memo = {};
responder('Me gusta La Cantina', memo, artworks);
assert.match(responder('¿cuánto mide?', memo, artworks).texto, /40 x 50 cm/);
responder('y el envío?', memo, artworks);
const cp = responder('06700', memo, artworks);
assert.equal(cp.cp, '06700');
assert.equal(cp.obras[0].id, 'la-cantina');
responder('zzz', memo, artworks);
assert.match(responder('¿es apta para zurdos?', memo, artworks).lukas, /zurdos/);
console.log(`${casos.length} preguntas y 1 conversación correctas`);
