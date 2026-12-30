# Landing /coleccion/

Vende las 26 obras de Lukas. Cada obra muestra su ficha técnica y el botón «Quiero Comprar», que abre WhatsApp o correo con el mensaje ya escrito.

- Precios y fichas: `src/data/artworks.js` (los mismos del portafolio; la landing se actualiza al compilar).
- WhatsApp, correo, orden de las obras y rangos de precio: `coleccion/config.js`.
- Fotos web: `python3 scripts/fotos-coleccion.py` las regenera desde `public/artworks`.
- Imagen al compartir: `public/coleccion/compartir.jpg` (1200 x 630).

## Enlaces

Con `utm_source=facebook` o `instagram`, el mensaje del comprador indica de dónde llegó.

| Lugar | Enlace |
|---|---|
| Perfil «Felipe de Alba» | `https://lukas-beeckman.nni.ai/coleccion/?utm_source=facebook&utm_medium=perfil` |
| Página AI Sensitivity Solutions | `https://lukas-beeckman.nni.ai/coleccion/?utm_source=facebook&utm_medium=pagina` |
| Una obra concreta | añadir `#motel`, `#ushanka`, etc. al final |

## Por confirmar

- [x] El (55) 4091 6667 recibe WhatsApp (confirmado por Felipe).
- [ ] Obras ya vendidas, si las hay.
- [ ] Formas de pago, envío y enmarcado.

## Pagos (Mercado Pago y PayPal)

1. El comprador escribe con su código postal. Lukas confirma que la obra sigue disponible y cotiza el envío.
2. Lukas le envía `https://lukas-beeckman.nni.ai/coleccion/?pagar=ushanka&envio=180` (id de la obra y envío en pesos).
3. El comprador ve el total y paga. El servidor (`functions/`) toma el precio de `src/data/artworks.js`.
4. Lukas compara el total recibido con el cotizado antes de enviar la obra y la marca con `vendida: true` en `artworks.js` para que no se pueda volver a cobrar.

Para activarlos: plan Blaze en Firebase y, en Cloud Shell, un secreto a la vez (nunca en el chat ni en el repositorio):

```bash
cd ~/lukas-deploy
firebase functions:secrets:set MP_ACCESS_TOKEN --project lukas-beeckman-portfolio
firebase functions:secrets:set PAYPAL_CLIENT_ID --project lukas-beeckman-portfolio
firebase functions:secrets:set PAYPAL_SECRET --project lukas-beeckman-portfolio
npm --prefix functions install
firebase deploy --only functions,hosting --project lukas-beeckman-portfolio
```

DiDi Entrega Business admite hasta 40 x 30 x 45 cm, 10 kg y $2,000 MXN de valor, así que ninguna obra entra en su límite de valor.
