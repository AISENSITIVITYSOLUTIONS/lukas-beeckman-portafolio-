import { contacto } from '../config.js';
import { artworks } from '../../src/data/artworks.js';

const datos = new URLSearchParams(location.search);
const obra = artworks.find((o) => o.id === datos.get('obra'));
const nombre = obra ? `«${obra.titulo}»` : 'la obra';
const textos = {
  listo: ['Gracias por tu compra', `Escríbele a Lukas para darle la dirección de entrega de ${nombre}.`, `Hola, Lukas. Ya pagué ${nombre}. Te comparto mi dirección de entrega:`],
  pendiente: ['Tu pago está en proceso', 'Avísale a Lukas para que aparte la obra mientras se acredita.', `Hola, Lukas. Mi pago de ${nombre} está en proceso.`],
  fallo: ['El pago no se completó', 'Intenta con otro medio de pago o escríbele a Lukas para resolverlo.', `Hola, Lukas. No pude completar el pago de ${nombre}. ¿Me ayudas?`],
};
const texto = textos[datos.get('pago')];
if (texto) {
  document.querySelector('h1').textContent = texto[0];
  document.querySelector('.gracias p').textContent = texto[1];
  document.querySelector('.gracias .boton').href = `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto[2])}`;
}
