import { artworks } from '../src/data/artworks.js';
import { contacto } from './config.js';
import { responder, sugerencias } from './respuestas.js';

const $ = (s, r = document) => r.querySelector(s);
const panel = $('#chat');
const abrir = $('.chat-abrir');
const lista = $('.chat-lista');
const forma = $('.chat-forma');
const campo = $('input', forma);
const memo = {};

const nodo = (tag, clase, texto) => {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto) n.textContent = texto;
  return n;
};
// Solo el tema, nunca lo que escribe la persona. No hace nada si la página no tiene Google Analytics.
const medir = (evento, datos) => window.gtag?.('event', evento, datos);

function cerrar() {
  panel.hidden = true;
  abrir.hidden = false;
  abrir.focus();
}

function tarjeta(o) {
  const caja = nodo('div', 'chat-obra');
  const foto = nodo('img');
  foto.src = `/coleccion/obras/${o.id}-640.webp`;
  foto.alt = '';
  const datos = nodo('div');
  const ver = nodo('a', '', 'Ver obra');
  ver.href = `#${o.id}`;
  ver.addEventListener('click', () => {
    $('.filtros [data-filtro=""]').click(); // la obra puede estar oculta por un filtro
    cerrar(); // el chat taparía la obra; la conversación se conserva
  });
  const comprar = nodo('button', '', 'Quiero Comprar');
  comprar.type = 'button';
  comprar.addEventListener('click', () => {
    medir('chat_comprar', { obra: o.id });
    if (memo.cp) $('.cp input').value = memo.cp;
    $('[data-comprar]', document.getElementById(o.id)).click();
  });
  const acciones = nodo('p');
  acciones.append(ver, comprar);
  datos.append(nodo('b', '', o.titulo), nodo('span', '', `${o.precio} · ${o.dimensiones}`), acciones);
  caja.append(foto, datos);
  return caja;
}

function contactoLukas(mensaje) {
  const caja = nodo('p', 'chat-lukas');
  const wa = nodo('a', '', 'Escribir por WhatsApp');
  wa.href = `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  wa.target = '_blank';
  wa.rel = 'noopener';
  const correo = nodo('a', '', 'Escribir por correo');
  correo.href = `mailto:${contacto.correo}?subject=${encodeURIComponent('Duda sobre tus obras')}&body=${encodeURIComponent(mensaje)}`;
  [wa, correo].forEach((a) => a.addEventListener('click', () => medir('chat_lukas', { tema: memo.tema })));
  caja.append(correo, wa);
  return caja;
}

function opciones(textos) {
  const caja = nodo('div', 'chat-opciones');
  textos.forEach((x) => {
    const b = nodo('button', '', x);
    b.type = 'button';
    b.addEventListener('click', () => preguntar(x));
    caja.append(b);
  });
  return caja;
}

function decir(r) {
  const turno = nodo('div', 'chat-bot');
  r.texto.split('\n\n').forEach((p) => turno.append(nodo('p', '', p)));
  r.obras?.forEach((o) => turno.append(tarjeta(o)));
  if (r.lukas) turno.append(contactoLukas(r.lukas));
  if (r.opciones) turno.append(opciones(r.opciones));
  lista.append(turno);
  return turno;
}

function preguntar(texto) {
  $('.chat-opciones', lista)?.remove();
  const mia = nodo('p', 'chat-yo', texto);
  lista.append(mia);
  const r = responder(texto, memo, artworks);
  decir(r);
  medir('chat_pregunta', { tema: r.tema });
  lista.scrollTop = mia.offsetTop - 12;
}

abrir.hidden = false;
abrir.addEventListener('click', () => {
  panel.hidden = false;
  abrir.hidden = true;
  if (!lista.children.length) {
    decir({ texto: 'Hola, soy el asistente automático de Lukas Beeckman. Respondo al momento sobre precios, medidas, envío y pagos.', opciones: sugerencias });
    medir('chat_abrir');
  }
  campo.focus();
});
$('.chat-cerrar').addEventListener('click', cerrar);
panel.addEventListener('keydown', (e) => e.key === 'Escape' && cerrar());
forma.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;
  campo.value = '';
  preguntar(texto);
});
