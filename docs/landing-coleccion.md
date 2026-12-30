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

## Chat de dudas

El botón «¿Dudas? Pregunta aquí» abre un asistente automático que responde sobre precios, medidas, envío, pagos, originales y tatuajes, y sugiere obras por presupuesto o tamaño.

- Funciona con reglas escritas en `coleccion/respuestas.js`. No es IA generativa: no necesita servidor, plan Blaze ni claves, y no cuesta por mensaje.
- Los precios y fichas salen de `src/data/artworks.js`.
- Lo que no está confirmado (daños en el envío, firma, encargos, visitas) lo dice y ofrece escribir a Lukas por correo o WhatsApp.
- No guarda las conversaciones. Si la página tiene Google Analytics, envía `chat_abrir`, `chat_pregunta` (con el tema, nunca el texto), `chat_comprar` y `chat_lukas`.
- Confirmado por Felipe el 2026-12-30: Lukas puede dar factura y certificado; no acepta devoluciones.
- Al confirmar un dato nuevo, cambiar el texto en `temas` y correr `node scripts/probar-chat.mjs`.

## Por confirmar

- [x] El (55) 4091 6667 recibe WhatsApp (confirmado por Felipe).
- [ ] Obras ya vendidas, si las hay.
- [ ] Enmarcado.
- [ ] Cuentas de Mercado Pago y PayPal que reciben el dinero.

## Cobro por enlace

1. Lukas confirma que la obra sigue disponible y cotiza el envío con el código postal.
2. Suma obra y envío. Ejemplo: Ushanka $9,600 + envío $180 = $9,780.
3. Manda por WhatsApp uno de estos enlaces:
   - Mercado Pago: un link de pago por el total, creado en la app.
   - PayPal: `https://paypal.me/USUARIO/9780MXN`, con su usuario y el total.
4. Envía la obra cuando vea el pago acreditado en su cuenta, no solo con una captura de pantalla.

DiDi Entrega Business admite hasta 40 x 30 x 45 cm, 10 kg y $2,000 MXN de valor: ninguna obra entra en ese límite de valor.

## Medición

Google Analytics 4, propiedad «Lukas Beeckman» (`G-G761CCJJPB`), en el portafolio y en `/coleccion/`. El código está en `src/medicion.js` y solo corre en lukas-beeckman.nni.ai.

- `quiero_comprar`: botón «Quiero Comprar», con el nombre de la obra.
- `contacto_whatsapp`, `contacto_correo`, `contacto_telefono`: salida hacia Lukas, con la obra o `general`.
- El código postal no se envía a Google. Por eso la medición automática de clics salientes está apagada en la propiedad.
