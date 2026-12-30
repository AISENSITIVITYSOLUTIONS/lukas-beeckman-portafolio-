import { readFileSync } from 'node:fs';
import { artworks } from '../src/data/artworks.js';
import { contacto, rangos, sala } from './config.js';

const SITIO = 'https://lukas-beeckman.nni.ai';
const medidas = JSON.parse(readFileSync(new URL('./medidas.json', import.meta.url), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const monto = (obra) => Number(obra.precio.replace(/[^\d]/g, ''));
const pesos = (n) => `$${n.toLocaleString('es-MX')}`;
const rangoDe = (obra) => rangos.find((r) => monto(obra) <= r.hasta);
const wa = (texto) => `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto)}`;

export const mensajeCompra = (o) =>
  `Hola, Lukas. Quiero comprar «${o.titulo}» (${o.tecnica.replace("Óleo", "óleo")}, ${o.dimensiones}, ${o.precio}). ¿Sigue disponible?`;

// La ficha no indica qué lado es el alto: se asigna el lado mayor según la fotografía.
function escala(obra) {
  if (obra.tecnica.includes('vidrio')) return '';
  const [a, b] = obra.dimensiones.match(/\d+/g).map(Number);
  const [w, h] = medidas[obra.id];
  const [mayor, menor] = [Math.max(a, b), Math.min(a, b)];
  return w > h ? `${mayor}x${menor}` : `${menor}x${mayor}`;
}

function renderObra(obra, grande) {
  const [w, h] = medidas[obra.id];
  const base = `/coleccion/obras/${obra.id}`;
  const vista = escala(obra);
  return `
      <article class="obra${grande ? ' obra-grande' : ''}" id="${obra.id}" data-rango="${rangoDe(obra).id}" data-titulo="${esc(obra.titulo)}" data-precio="${esc(obra.precio)}" data-dim="${obra.dimensiones}" data-escala="${vista}" data-mensaje="${esc(mensajeCompra(obra))}">
        <button class="lienzo" type="button" data-ver aria-label="Ampliar ${esc(obra.titulo)}">
          <img src="${base}-640.webp" srcset="${base}-640.webp ${Math.min(640, w)}w, ${base}.webp ${w}w" sizes="${grande ? '(max-width: 860px) 92vw, 56vw' : '(max-width: 860px) 92vw, 26vw'}" width="${w}" height="${h}" alt="${esc(`${obra.titulo}, ${obra.tecnica.toLowerCase()} de Lukas Beeckman`)}" loading="lazy" decoding="async" />
        </button>
        <div class="ficha">
          <h3>${esc(obra.titulo)}</h3>
          <p class="nota">${esc(obra.descripcion)}</p>
          <dl>
            <div><dt>Técnica</dt><dd>${esc(obra.tecnica)}</dd></div>
            <div><dt>Medidas</dt><dd>${obra.dimensiones}</dd></div>
            <div><dt>Fecha</dt><dd>${esc(obra.fecha)}</dd></div>
            <div><dt>Serie</dt><dd>${esc(obra.serie)}</dd></div>
          </dl>
          <div class="compra">
            <p class="precio">${pesos(monto(obra))} <span>MXN</span></p>
            <a class="boton" data-comprar href="${wa(mensajeCompra(obra))}" target="_blank" rel="noopener">Quiero Comprar</a>
          </div>${vista ? `
          <button class="enlace" type="button" data-pared hidden>Ver su tamaño en una pared</button>` : ''}
        </div>
      </article>`;
}

function renderFiltros() {
  const grupos = rangos.map((r) => {
    const obras = artworks.filter((o) => rangoDe(o) === r);
    const precios = obras.map(monto);
    const [min, max] = [Math.min(...precios), Math.max(...precios)];
    return `<button type="button" data-filtro="${r.id}" aria-pressed="false"><strong>${r.titulo}</strong><span>${pesos(min)} a ${pesos(max)} · ${obras.length} obras</span></button>`;
  });
  return `<button type="button" data-filtro="" aria-pressed="true"><strong>Toda la colección</strong><span>${artworks.length} obras</span></button>${grupos.join('')}`;
}

function datosEstructurados() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Colección de Lukas Beeckman',
    url: `${SITIO}/coleccion/`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: sala.map(([id], i) => {
        const o = artworks.find((x) => x.id === id);
        return {
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': ['VisualArtwork', 'Product'],
            name: o.titulo,
            image: `${SITIO}/coleccion/obras/${id}.webp`,
            url: `${SITIO}/coleccion/#${id}`,
            description: o.descripcion,
            artMedium: o.tecnica,
            creator: { '@type': 'Person', name: 'Lukas Beeckman' },
            offers: { '@type': 'Offer', price: monto(o), priceCurrency: 'MXN' },
          },
        };
      }),
    },
  }).replace(/</g, '\\u003c');
}

export function renderColeccion(html) {
  const ids = sala.map(([id]) => id);
  const faltan = artworks.filter((o) => !ids.includes(o.id)).map((o) => o.id);
  const sobran = ids.filter((id) => !artworks.some((o) => o.id === id));
  if (faltan.length || sobran.length || new Set(ids).size !== ids.length) {
    throw new Error(`coleccion/config.js no coincide con artworks.js. Faltan: ${faltan}. Sobran: ${sobran}.`);
  }
  const precios = artworks.map(monto);
  const valores = {
    OBRAS: sala.map(([id, grande]) => renderObra(artworks.find((o) => o.id === id), grande)).join(''),
    FILTROS: renderFiltros(),
    JSONLD: datosEstructurados(),
    TOTAL: artworks.length,
    MIN: pesos(Math.min(...precios)),
    MAX: pesos(Math.max(...precios)),
    WA_TATUAJE: wa('Hola, Lukas. Vi tus tatuajes y quiero agendar uno contigo.'),
    WA_GENERAL: wa('Hola, Lukas. Vi tu colección y me gustaría que me ayudes a elegir una obra.'),
    WHATSAPP: contacto.whatsapp,
    CORREO: contacto.correo,
    INSTAGRAM: contacto.instagram,
    ANIO: new Date().getFullYear(),
  };
  return html.replace(/\{\{(\w+)\}\}/g, (_, clave) => valores[clave]);
}
