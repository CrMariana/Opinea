// Comunidades de ejemplo: una pregunta abierta para conversar (sin estrellas). Los comentarios pueden
// etiquetar páginas de Opinea con @ y junto a la etiqueta se ve la nota de esa página.
// [id, pregunta, descripción, categoría, sub, ciudad, horas desde que se abrió, opiniones de ejemplo de la comunidad,
//   comentarios [autor, texto, menciones [[id, nombre]], me gusta, horas atrás]]
const C = [
  ['k1', '¿Qué restobares en Lima recomiendan?', 'Quiero salir este fin de semana. ¿Qué restobares tienen buena comida, ambiente y música?', 'bares', '', 'Lima', 2, 25, [
    ['Daniela Flores', 'Súper recomendado @Barra Pisco & Co., buen ambiente, tragos ricos y excelente atención.', [['b1', 'Barra Pisco & Co.']], 52, 1.5],
    ['Camila Huamán', 'Me gustó mucho @Umi Nikkei Bar, perfecta combinación de música y piqueos.', [['r7', 'Umi Nikkei Bar']], 27, 1.2],
    ['Bruno Navarro', 'Si buscan un lugar con buen ambiente y cocteles top, les recomiendo @Neón Club.', [['b2', 'Neón Club']], 18, 0.6]]],
  ['k2', '¿Qué opinas de las ofertas del Black Friday este año?', '¿Encontraron descuentos de verdad o todo estaba inflado?', 'tiendas', '', '', 5, 193, [
    ['Lucía Ramos', 'Revisen el historial de precios antes de comprar. Mucho «descuento» era el precio normal.', [], 34, 4],
    ['Diego Paredes', 'En tecnología sí hubo buenas ofertas. Lo comentan también en @El Black Friday 2026.', [['t22', 'El Black Friday 2026']], 21, 3]]],
  ['k3', '¿Qué debería mejorar el nuevo aeropuerto Jorge Chávez?', 'Ya lo usamos varias veces: ¿qué le falta para ser el aeropuerto que Lima merece?', 'transporte', '', 'Lima', 24, 180, [
    ['Andrea Salazar', 'Transporte público directo. Llegar es lo más difícil, como dicen en @El nuevo aeropuerto Jorge Chávez.', [['t23', 'El nuevo aeropuerto Jorge Chávez']], 40, 20],
    ['Jorge Medina', 'Más opciones de comida a precios razonables, por favor.', [], 15, 12]]],
  ['k4', '¿Qué app de delivery funciona mejor?', 'Entre rapidez, precio y atención: ¿con cuál se quedan?', 'tiendas', '', '', 30, 141, [
    ['Valeria Quispe', 'Depende de la zona, pero la comisión ya es casi lo mismo en todas. Lo debatimos en @Las apps de delivery.', [['t26', 'Las apps de delivery']], 22, 26],
    ['Renzo Castillo', 'La que tenga seguimiento en tiempo real. Odio no saber dónde está mi pedido.', [], 9, 10]]],
  ['k5', '¿Dónde comer el mejor ceviche en Lima?', 'Viene familia de provincia y quiero llevarlos a un lugar que no falle.', 'restaurantes', '', 'Lima', 48, 96, [
    ['María José Torres', 'Llévalos a @La Cevichería del Puerto, la leche de tigre es otro nivel.', [['r1', 'La Cevichería del Puerto']], 31, 40]]]
]

export function comunidadesIniciales() {
  const ahora = Date.now()
  const hace = h => new Date(ahora - h * 36e5).toISOString()
  return C.map(([id, nombre, descripcion, categoria, sub, ciudad, horas, base, coms]) => ({
    id, tipo: 'comunidad', comunidad: true, nombre, descripcion, categoria, sub, ciudad, distrito: '',
    precio: 0, atributos: [], foto: '', verificado: false, historico: [0, 0, 0, 0, 0], seguidores: 0, coords: null,
    creada: hace(horas), opinionesBase: base,
    resenas: coms.map(([autor, texto, menciones, likes, h], i) => ({
      id: `${id}-r${i}`, autor, color: '#6114f0', estrellas: null, texto, aspectos: null,
      menciones: menciones.map(([mid, nombre]) => ({ id: mid, nombre })),
      fecha: hace(h), likes, propia: false, comentarios: [], guardados: 0
    }))
  }))
}
