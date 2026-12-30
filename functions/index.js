import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { atender } from './pagos.js';

const secretos = ['MP_ACCESS_TOKEN', 'PAYPAL_CLIENT_ID', 'PAYPAL_SECRET'].map((n) => defineSecret(n));

export const pagos = onRequest({ region: 'us-central1', secrets: secretos, maxInstances: 5 }, async (req, res) => {
  const llaves = Object.fromEntries(secretos.map((s) => [s.name, s.value().trim()]));
  try {
    const r = await atender({ metodo: req.method, ruta: req.path, cuerpo: req.body, consulta: req.query }, llaves);
    if (r.ir) res.redirect(303, r.ir);
    else res.status(r.estado).json(r.datos);
  } catch (error) {
    console.error('pagos', error);
    res.status(502).json({ error: 'No se pudo iniciar el pago. Intenta de nuevo o escríbele a Lukas.' });
  }
});
