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
