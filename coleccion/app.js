import { contacto } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const obras = $$('.obra');
const visor = $('#visor');
const canal = $('#canal');

// Origen de la visita: se añade al mensaje para saber de dónde llega cada comprador.
const fuentes = { facebook: 'Facebook', instagram: 'Instagram' };
const fuente = fuentes[new URLSearchParams(location.search).get('utm_source')];
const cp = $('.cp input');
const cpListo = () => /^\d{5}$/.test(cp.value);
const mensaje = (obra) => obra.dataset.mensaje
  + (cpListo() ? ` ¿Cuánto cuesta el envío al código postal ${cp.value}, por DiDi Entrega o paquetería?` : '')
  + (fuente ? ` Vi la obra en ${fuente}.` : '');

function prepararEnlaces(obra) {
  $('.cp-nota').textContent = cpListo()
    ? `El mensaje pide a Lukas el costo de envío al ${cp.value}.`
    : 'Escríbelo y Lukas te responde con el costo de envío, que se suma al precio de la obra.';
  $('[data-wa]').href = `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(mensaje(obra))}`;
  $('[data-correo]').href = `mailto:${contacto.correo}?subject=${encodeURIComponent(`Quiero comprar «${obra.dataset.titulo}»`)}&body=${encodeURIComponent(mensaje(obra))}`;
}

function abrirCompra(obra) {
  const foto = $('.lienzo img', obra);
  if (visor.open) visor.close();
  $('img', canal).src = foto.src;
  $('#t-canal').textContent = obra.dataset.titulo;
  $('.canal-datos').textContent = `${obra.dataset.dim} · ${obra.dataset.precio}`;
  cp.oninput = () => {
    cp.value = cp.value.replace(/\D/g, '');
    prepararEnlaces(obra);
  };
  prepararEnlaces(obra);
  canal.showModal();
}

function abrirVisor(obra, enPared) {
  const foto = $('.lienzo img', obra);
  const grande = foto.src.replace('-640.webp', '.webp');
  $('.visor-foto').hidden = enPared;
  $('.pared').hidden = !enPared;
  const destino = $(enPared ? '.colgada' : '.visor-foto img');
  destino.src = grande;
  destino.alt = foto.alt;
  if (enPared) {
    const [ancho, alto] = obra.dataset.escala.split('x');
    destino.style.setProperty('--ancho', ancho);
    destino.style.setProperty('--alto', alto);
  }
  $('.visor-pie b').textContent = obra.dataset.titulo;
  $('.visor-pie span').textContent = `${obra.dataset.dim} · ${obra.dataset.precio}`;
  $('[data-comprar-visor]').onclick = (e) => {
    e.preventDefault();
    abrirCompra(obra);
  };
  visor.showModal();
}

obras.forEach((obra) => {
  $('[data-comprar]', obra).addEventListener('click', (e) => {
    e.preventDefault();
    abrirCompra(obra);
  });
  $('[data-ver]', obra).addEventListener('click', () => abrirVisor(obra, false));
  const pared = $('[data-pared]', obra);
  if (pared) {
    pared.hidden = false;
    pared.addEventListener('click', () => abrirVisor(obra, true));
  }
});

// Enlace de cobro que Lukas envía al confirmar: ?pagar=ushanka&envio=180
const pagar = $('#pagar');
const pedido = new URLSearchParams(location.search);
const porPagar = obras.find((o) => o.id === pedido.get('pagar'));
const envio = Number(pedido.get('envio') || 0);
if (porPagar && Number.isInteger(envio) && envio >= 0) {
  const precio = Number(porPagar.dataset.precio.replace(/\D/g, ''));
  const pesos = (n) => `$${n.toLocaleString('es-MX')} MXN`;
  $('img', pagar).src = $('.lienzo img', porPagar).src;
  $('#t-pagar').textContent = porPagar.dataset.titulo;
  [pesos(precio), pedido.has('envio') ? pesos(envio) : 'Por acordar', pesos(precio + envio)]
    .forEach((texto, i) => { $$('.total dd', pagar)[i].textContent = texto; });
  const botones = $$('[data-medio]', pagar);
  botones.forEach((boton) => boton.addEventListener('click', async () => {
    const aviso = $('.pago-aviso', pagar);
    botones.forEach((b) => { b.disabled = true; });
    aviso.textContent = 'Abriendo el pago seguro…';
    try {
      const r = await fetch('/pagos/crear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ obra: porPagar.id, envio, medio: boton.dataset.medio }),
      });
      const datos = await r.json();
      if (!r.ok) throw new Error(datos.error);
      location.assign(datos.url);
    } catch {
      aviso.textContent = 'No se pudo abrir el pago. Intenta de nuevo o escríbele a Lukas por WhatsApp.';
      botones.forEach((b) => { b.disabled = false; });
    }
  }));
  pagar.showModal();
}

[visor, canal, pagar].forEach((d) => d.addEventListener('click', (e) => e.target === d && d.close()));

const filtros = $('.filtros');
filtros.hidden = false;
filtros.addEventListener('click', (e) => {
  const boton = e.target.closest('button');
  if (!boton) return;
  $$('button', filtros).forEach((b) => b.setAttribute('aria-pressed', b === boton));
  const rango = boton.dataset.filtro;
  obras.forEach((o) => { o.hidden = Boolean(rango) && o.dataset.rango !== rango; });
  $('[data-aviso]').textContent = `${obras.filter((o) => !o.hidden).length} obras`;
});

// Un enlace directo (#motel) debe llegar a su obra aunque las fotos carguen después.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

// La luz de sala se enciende cuando la obra entra en pantalla.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const luz = new IntersectionObserver((entradas) => entradas.forEach((x) => {
    if (x.isIntersecting) {
      x.target.classList.remove('apagada');
      luz.unobserve(x.target);
    }
  }), { rootMargin: '0px 0px -18% 0px' });
  obras.forEach((o) => {
    if (o.getBoundingClientRect().top > innerHeight) {
      o.classList.add('apagada');
      luz.observe(o);
    }
  });
}
