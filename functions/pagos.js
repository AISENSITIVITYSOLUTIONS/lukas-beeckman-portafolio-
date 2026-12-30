// Cobro de una obra más su envío. El precio de la obra siempre sale del catálogo, nunca del navegador.
// `catalogo.js` es una copia de src/data/artworks.js que se genera antes de publicar (ver firebase.json).
import { artworks } from './catalogo.js';

const SITIO = 'https://lukas-beeckman.nni.ai';
const PAYPAL = 'https://api-m.paypal.com';
const MAX_ENVIO = 20000;

async function pedir(url, opciones) {
  const r = await fetch(url, { ...opciones, signal: AbortSignal.timeout(15000) });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${new URL(url).pathname} respondió ${r.status}: ${datos.message || datos.name || ''}`);
  return datos;
}

function leerCompra({ obra: id, envio }) {
  const obra = artworks.find((o) => o.id === id);
  const costo = Number(envio ?? 0);
  if (!obra || obra.vendida || !Number.isInteger(costo) || costo < 0 || costo > MAX_ENVIO) return null;
  return { obra, precio: Number(obra.precio.replace(/[^\d]/g, '')), envio: costo };
}

async function mercadoPago({ obra, precio, envio }, token) {
  const linea = (title, unit_price) => ({ title, quantity: 1, currency_id: 'MXN', unit_price });
  const items = [linea(`«${obra.titulo}», pintura original de Lukas Beeckman`, precio)];
  if (envio) items.push(linea('Envío', envio));
  const volver = (pago) => `${SITIO}/coleccion/gracias/?pago=${pago}&obra=${obra.id}`;
  const preferencia = await pedir('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items,
      external_reference: obra.id,
      statement_descriptor: 'LUKAS BEECKMAN',
      back_urls: { success: volver('listo'), pending: volver('pendiente'), failure: volver('fallo') },
      auto_return: 'approved',
    }),
  });
  return preferencia.init_point;
}

async function tokenPaypal({ PAYPAL_CLIENT_ID: id, PAYPAL_SECRET: secreto }) {
  const r = await pedir(`${PAYPAL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secreto}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  return r.access_token;
}

async function paypal({ obra, precio, envio }, llaves) {
  const mxn = (n) => ({ currency_code: 'MXN', value: n.toFixed(2) });
  const orden = await pedir(`${PAYPAL}/v2/checkout/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await tokenPaypal(llaves)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: obra.id,
        description: `«${obra.titulo}», pintura original de Lukas Beeckman`,
        amount: { ...mxn(precio + envio), breakdown: { item_total: mxn(precio), shipping: mxn(envio) } },
        items: [{ name: obra.titulo, quantity: '1', unit_amount: mxn(precio) }],
      }],
      payment_source: { paypal: { experience_context: {
        brand_name: 'Lukas Beeckman',
        locale: 'es-MX',
        user_action: 'PAY_NOW',
        return_url: `${SITIO}/pagos/paypal/confirmar?obra=${obra.id}`,
        cancel_url: `${SITIO}/coleccion/?pagar=${obra.id}&envio=${envio}`,
      } } },
    }),
  });
  return orden.links.find((l) => l.rel === 'payer-action' || l.rel === 'approve').href;
}

async function confirmarPaypal({ token, obra }, llaves) {
  const id = artworks.some((o) => o.id === obra) ? obra : '';
  let pago = 'fallo';
  if (/^[A-Z0-9]{10,30}$/.test(token || '')) {
    try {
      const r = await pedir(`${PAYPAL}/v2/checkout/orders/${token}/capture`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${await tokenPaypal(llaves)}`,
          'Content-Type': 'application/json',
          'PayPal-Request-Id': `captura-${token}`, // recargar la página no cobra dos veces
        },
      });
      const captura = r.purchase_units?.[0]?.payments?.captures?.[0]?.status;
      if (captura === 'COMPLETED') pago = 'listo';
      else if (captura === 'PENDING') pago = 'pendiente';
    } catch (error) {
      console.error('captura PayPal', error);
    }
  }
  return { ir: `${SITIO}/coleccion/gracias/?pago=${pago}&obra=${id}` };
}

export async function atender({ metodo, ruta, cuerpo, consulta }, llaves) {
  if (metodo === 'GET' && ruta === '/pagos/paypal/confirmar') return confirmarPaypal(consulta, llaves);
  if (metodo !== 'POST' || ruta !== '/pagos/crear') return { estado: 404, datos: { error: 'Ruta desconocida.' } };
  const compra = leerCompra(cuerpo || {});
  if (!compra) return { estado: 400, datos: { error: 'Esa obra o ese costo de envío no son válidos.' } };
  if (cuerpo.medio === 'mercadopago') return { estado: 200, datos: { url: await mercadoPago(compra, llaves.MP_ACCESS_TOKEN) } };
  if (cuerpo.medio === 'paypal') return { estado: 200, datos: { url: await paypal(compra, llaves) } };
  return { estado: 400, datos: { error: 'Elige Mercado Pago o PayPal.' } };
}
