// Datos de contacto de la landing /coleccion/. Los precios y fichas viven en src/data/artworks.js.
export const contacto = {
  whatsapp: '525540916667', // solo dígitos, con 52
  correo: 'lukas2004bb@gmail.com',
  instagram: 'https://www.instagram.com/rayitaz',
};

// Orden de la sala. `true` = obra a todo el ancho.
export const sala = [
  ['ushanka', true],
  ['ophelia'], ['la-cantina'], ['fisheye'], ['nenukos'],
  ['motel', true],
  ['camcorder'], ['blush'], ['estirada'], ['estudio-1'],
  ['el-beso', true],
  ['bonne-nuit'], ['la-batalla'], ['apoco-si'], ['estudio-2'],
  ['histeria-colectiva', true],
  ['rire'], ['rire-2'], ['victoria'], ['mary-y-chuy'],
  ['douceur', true],
  ['carmina'], ['estudio-3'],
  ['confesion', true],
  ['sollozo'], ['autorretrato'],
];

// Rangos del filtro por precio, en MXN.
export const rangos = [
  { id: 'primera', titulo: 'Primera obra', hasta: 6000 },
  { id: 'presencia', titulo: 'Una presencia en casa', hasta: 14400 },
  { id: 'central', titulo: 'La pieza central', hasta: Infinity },
];
