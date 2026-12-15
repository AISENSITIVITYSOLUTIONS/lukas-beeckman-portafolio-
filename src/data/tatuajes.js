// Nombre, fecha y precio los define Lukas en /tatuajes/ (página de captura).
// Mientras estén vacíos, la sección muestra solo el número y la zona.
// fecha: 'Julio 2026' · precio: '$3,000 MXN'
const foto = (file) => `/tatuajes/fotos/${file}.jpg`;

const pieza = (id, zona, fotos = [id]) => ({
  id,
  zona,
  nombre: '',
  fecha: '',
  precio: '',
  fotos: fotos.map(foto),
});

export const tatuajes = [
  pieza('01', 'costado'),
  pieza('02', 'espalda', ['02', '02-b']),
  pieza('03', 'antebrazo'),
  pieza('04', 'costado'),
  pieza('05', 'espalda'),
  pieza('06', 'espalda'),
  pieza('07', 'espalda', ['07', '07-b']),
  pieza('08', 'brazo'),
  pieza('09', 'pierna'),
  pieza('10', 'mano'),
  pieza('11', 'brazo'),
  pieza('12', 'brazo'),
  pieza('13', 'brazo'),
  pieza('14', 'hombro'),
  pieza('15', 'abdomen'),
  pieza('16', 'espalda'),
  pieza('17', 'costado'),
  pieza('18', 'antebrazo'),
];
