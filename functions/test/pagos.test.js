import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../pagos.js';

const llaves = { MP_ACCESS_TOKEN: 'mp', PAYPAL_CLIENT_ID: 'id', PAYPAL_SECRET: 'sec' };
const crear = (cuerpo) => atender({ metodo: 'POST', ruta: '/pagos/crear', cuerpo }, llaves);
let llamadas;
function simular(respuestas) {
  llamadas = [];
  globalThis.fetch = async (url, o) => {
    llamadas.push({ url, cuerpo: o.body?.startsWith('{') ? JSON.parse(o.body) : o.body });
    const [estado, datos] = Object.entries(respuestas).find(([k]) => url.includes(k))[1];
    return new Response(JSON.stringify(datos), { status: estado });
  };
}

test('Mercado Pago cobra el precio del catálogo más el envío', async () => {
  simular({ preferences: [201, { init_point: 'https://mp/x' }] });
  const r = await crear({ obra: 'ushanka', envio: 180, medio: 'mercadopago', precio: 1 });
  assert.equal(r.datos.url, 'https://mp/x');
  assert.deepEqual(llamadas[0].cuerpo.items.map((i) => i.unit_price), [9600, 180]);
});

test('PayPal desglosa obra y envío', async () => {
  simular({ token: [200, { access_token: 't' }], orders: [200, { links: [{ rel: 'payer-action', href: 'https://pp/x' }] }] });
  const r = await crear({ obra: 'ushanka', envio: 180, medio: 'paypal' });
  assert.equal(r.datos.url, 'https://pp/x');
  const { amount } = llamadas[1].cuerpo.purchase_units[0];
  assert.equal(amount.value, '9780.00');
  assert.equal(amount.breakdown.shipping.value, '180.00');
});

test('rechaza obra o envío inválidos sin llamar a nadie', async () => {
  simular({});
  for (const c of [{ obra: 'x' }, { obra: 'ushanka', envio: -5 }, { obra: 'ushanka', envio: 1.5 }, { obra: 'ushanka', envio: 'a' }]) {
    assert.equal((await crear({ medio: 'paypal', ...c })).estado, 400);
  }
  assert.equal(llamadas.length, 0);
});

test('la captura de PayPal informa el resultado real', async () => {
  const ir = (consulta) => atender({ metodo: 'GET', ruta: '/pagos/paypal/confirmar', consulta }, llaves).then((r) => r.ir);
  const captura = (status) => [201, { purchase_units: [{ payments: { captures: [{ status }] } }] }];
  const consulta = { token: '5O190127TN364715T', obra: 'ushanka' };
  simular({ oauth2: [200, { access_token: 't' }], capture: captura('COMPLETED') });
  assert.match(await ir(consulta), /pago=listo&obra=ushanka$/);
  simular({ oauth2: [200, { access_token: 't' }], capture: captura('PENDING') });
  assert.match(await ir(consulta), /pago=pendiente/);
  simular({ oauth2: [200, { access_token: 't' }], capture: [422, { name: 'INSTRUMENT_DECLINED' }] });
  assert.match(await ir(consulta), /pago=fallo/);
  assert.match(await ir({ token: '../x', obra: '//mal' }), /pago=fallo&obra=$/);
});
