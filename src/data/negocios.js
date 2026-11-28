import { TEMAS_INICIALES, DEBATES_VS } from './temas.js'

// Negocios de ejemplo (nombres ficticios) para la demo local.
// Formato compacto: [id, nombre, categoria, subcategoria, ciudad, distrito, precio 1-4, atributos, foto, descripcion, nota base, nº reseñas, verificado]
const N = [
  // Hospedaje
  ['h1', 'Hotel Mirador del Pacífico', 'hospedaje', 'hoteles', 'Lima', 'Miraflores', 3, ['wifi', 'piscina', 'desayuno', 'vista', 'estacionamiento', 'tarjeta'], '1542314831-068cd1dbfeeb', 'Hotel frente al malecón con piscina en la azotea y desayuno buffet incluido.', 4.6, 128, true],
  ['h2', 'Casa Andina Wasi', 'hospedaje', 'hostales', 'Cusco', 'San Blas', 2, ['wifi', 'desayuno', 'tarjeta'], '1590490360182-c33d57733427', 'Hostal familiar a 5 minutos de la Plaza de Armas, con mate de coca de bienvenida.', 4.4, 86, true],
  ['h3', 'Arena Blanca Resort & Spa', 'hospedaje', 'resorts', 'Máncora', 'Las Pocitas', 4, ['wifi', 'piscina', 'vista', 'spa', 'desayuno', 'aire', 'tarjeta'], '1520250497591-112f2f40a3f4', 'Resort frente al mar con spa, piscina infinita y todo incluido opcional.', 4.7, 214, true],
  ['h4', 'Selva Viva Ecolodge', 'hospedaje', 'lodges', 'Iquitos', 'Río Amazonas', 3, ['desayuno', 'mascotas'], '1566073771259-6a8506099945', 'Lodge sobre el río con excursiones guiadas y avistamiento de delfines rosados.', 4.5, 64, false],
  ['h5', 'Suites Plaza Arequipa', 'hospedaje', 'apart', 'Arequipa', 'Cercado', 2, ['wifi', 'estacionamiento', 'aire', 'tarjeta'], '1611892440504-42a792e24d32', 'Departamentos equipados con cocina, ideales para estadías largas.', 4.2, 51, false],
  ['h6', 'Mochila Hostel Barranco', 'hospedaje', 'hostels', 'Lima', 'Barranco', 1, ['wifi', 'terraza', 'mascotas'], '1445019980597-93fa8acb246c', 'Hostel con terraza y ambiente viajero, a pasos del Puente de los Suspiros.', 4.1, 97, false],
  ['h7', 'Domos del Valle Glamping', 'hospedaje', 'glamping', 'Huaraz', 'Yungay', 3, ['desayuno', 'mascotas', 'estacionamiento'], '1584132967334-10e028bd69f7', 'Domos con vista a la Cordillera Blanca y fogata nocturna.', 4.8, 42, true],
  ['h8', 'Bahía Paracas Hotel', 'hospedaje', 'hoteles', 'Paracas', 'El Chaco', 3, ['wifi', 'piscina', 'vista', 'desayuno', 'ninos'], '1571896349842-33c89424de2d', 'Hotel con muelle propio para salir a las Islas Ballestas.', 4.3, 133, true],
  ['h9', 'Hotel Colonial Trujillo', 'hospedaje', 'hoteles', 'Trujillo', 'Centro Histórico', 2, ['wifi', 'desayuno', 'tarjeta'], '1582719478250-c89cae4dc85b', 'Casona colonial restaurada a una cuadra de la Plaza de Armas.', 3.9, 58, false],
  ['h10', 'Hostal El Navegante', 'hospedaje', 'hostales', 'Chiclayo', 'Pimentel', 1, ['wifi', 'vista'], '1551882547-ff40c63fe5fa', 'Hostal sencillo frente a la playa de Pimentel.', 3.6, 23, false],

  // Restaurantes
  ['r1', 'La Cevichería del Puerto', 'restaurantes', 'cevicherias', 'Lima', 'Chorrillos', 2, ['terraza', 'vista', 'tarjeta', 'reservas'], '1535399831218-d5bd36d1a6b3', 'Ceviche de pesca del día, leche de tigre y chicharrón de calamar.', 4.7, 312, true],
  ['r2', 'Brasas Don Lucho', 'restaurantes', 'pollerias', 'Lima', 'San Miguel', 1, ['delivery', 'ninos', 'tarjeta'], '1598103442097-8b74394b95c6', 'Pollo a la brasa al carbón con papas nativas y cremas de la casa.', 4.5, 421, true],
  ['r3', 'Chifa Dragón de Oro', 'restaurantes', 'chifas', 'Lima', 'Barrio Chino', 2, ['delivery', 'tarjeta', 'reservas'], '1504674900247-0877df9cc836', 'Chifa tradicional: chaufa especial, tipakay y wantán frito.', 4.3, 198, false],
  ['r4', 'Sabor Criollo Mamá Rosa', 'restaurantes', 'criolla', 'Arequipa', 'Yanahuara', 2, ['terraza', 'ninos', 'tarjeta'], '1600891964092-4316c288032e', 'Picantería arequipeña: rocoto relleno, adobo y chupe de camarones.', 4.6, 176, true],
  ['r5', 'Fuego Andino Parrilla', 'restaurantes', 'parrillas', 'Cusco', 'Wanchaq', 3, ['reservas', 'tarjeta', 'estacionamiento'], '1544025162-d76694265947', 'Cortes a la parrilla, alpaca grillada y vinos peruanos.', 4.4, 89, false],
  ['r6', 'Pizza Nonna Lucía', 'restaurantes', 'pizzerias', 'Trujillo', 'California', 2, ['delivery', 'tarjeta', 'vegano'], '1565299624946-b28f40a0ae38', 'Pizza napolitana en horno de leña y masa madre.', 4.2, 143, false],
  ['r7', 'Umi Nikkei Bar', 'restaurantes', 'nikkei', 'Lima', 'San Isidro', 4, ['reservas', 'tarjeta', 'aire'], '1579871494447-9811cf80d66c', 'Cocina nikkei de autor: tiraditos, makis acevichados y omakase.', 4.8, 267, true],
  ['r8', 'Verde Raíz', 'restaurantes', 'vegetariano', 'Lima', 'Miraflores', 2, ['vegano', 'delivery', 'tarjeta', 'mascotas'], '1512621776951-a57141f2eefd', 'Bowls, menú vegano del día y jugos prensados en frío.', 4.5, 104, false],
  ['r9', 'Mar y Tierra Terraza', 'restaurantes', 'cevicherias', 'Piura', 'Colán', 2, ['vista', 'terraza', 'ninos'], '1559339352-11d035aa65de', 'Comida marina norteña frente al mar: seco de chabelo y cebiche de conchas.', 4.1, 67, false],
  ['r10', 'El Rincón de la Pizza', 'restaurantes', 'pizzerias', 'Cañete', 'San Vicente', 1, ['delivery', 'ninos'], '1513104890138-7c749659a591', 'Pizzas familiares y lasañas a precio justo.', 3.7, 41, false],
  ['r11', 'Comedor Sabores del Norte', 'restaurantes', 'criolla', 'Chiclayo', 'Centro', 1, ['ninos'], '1528605248644-14dd04022da1', 'Arroz con pato, cabrito y menú del día casero.', 4.4, 92, false],

  // Cafés
  ['c1', 'Grano Café de Altura', 'cafes', 'cafeterias', 'Lima', 'Barranco', 2, ['wifi', 'vegano', 'mascotas', 'tarjeta'], '1501339847302-ac426a4a7cbb', 'Café de especialidad de Villa Rica y Chanchamayo, brunch todo el día.', 4.7, 189, true],
  ['c2', 'Dulce Tentación Pastelería', 'cafes', 'pastelerias', 'Arequipa', 'Cayma', 2, ['delivery', 'tarjeta'], '1578985545062-69928b1d9587', 'Tortas, queso helado y postres arequipeños.', 4.6, 132, false],
  ['c3', 'Latte & Libros', 'cafes', 'cafeterias', 'Cusco', 'San Blas', 2, ['wifi', 'terraza'], '1495474472287-4d71bcdd2085', 'Cafetería con biblioteca y terraza con vista a los techos de San Blas.', 4.4, 77, false],

  // Bares
  ['b1', 'Barra Pisco & Co.', 'bares', 'bares', 'Lima', 'Miraflores', 3, ['reservas', 'tarjeta', 'terraza'], '1470337458703-46ad1756a187', 'Coctelería con más de 40 piscos y maridajes de autor.', 4.6, 211, true],
  ['b2', 'Neón Club', 'bares', 'discotecas', 'Lima', 'Barranco', 3, ['tarjeta', 'aire'], '1566417713940-fe7c737a9ef2', 'Discoteca con DJ invitados los fines de semana.', 3.8, 156, false],
  ['b3', 'Cervecería La Chicha', 'bares', 'cervecerias', 'Cusco', 'Centro', 2, ['terraza', 'tarjeta', 'mascotas'], '1514933651103-005eec06c04b', 'Cervezas artesanales andinas y piqueos.', 4.3, 98, false],

  // Salud
  ['s1', 'Clínica Santa Lucía', 'salud', 'clinicas', 'Lima', 'Surco', 3, ['24h', 'estacionamiento', 'accesible', 'tarjeta'], '1519494026892-80bbd2d6fd0d', 'Emergencias 24 horas, consultas y laboratorio propio.', 4.2, 245, true],
  ['s2', 'Sonrisa Dental Studio', 'salud', 'dentistas', 'Arequipa', 'Cercado', 2, ['tarjeta', 'accesible'], '1629909613654-28e377c37b09', 'Ortodoncia, implantes y limpieza dental con tecnología digital.', 4.7, 118, true],
  ['s3', 'Botica Vida Sana', 'salud', 'farmacias', 'Trujillo', 'La Esperanza', 1, ['24h', 'delivery', 'tarjeta'], '1587854692152-cbe660dbde88', 'Farmacia de barrio con delivery y atención 24 horas.', 4.0, 61, false],
  ['s4', 'Consultorio Pediátrico Ñañitos', 'salud', 'consultorios', 'Lima', 'Los Olivos', 2, ['accesible', 'ninos'], '1576091160550-2173dba999ef', 'Pediatría y control de niño sano con citas el mismo día.', 4.8, 87, false],

  // Belleza
  ['e1', 'Studio Glam Salón', 'belleza', 'salones', 'Lima', 'San Borja', 3, ['reservas', 'tarjeta'], '1560066984-138dadb4c035', 'Cortes, color y peinados para eventos.', 4.5, 134, false],
  ['e2', 'Barbería El Patrón', 'belleza', 'barberias', 'Piura', 'Centro', 1, ['reservas', 'aire'], '1503951914875-452162b0f3f1', 'Fade, barba con toalla caliente y buena música.', 4.6, 99, true],
  ['e3', 'Inka Spa & Relax', 'belleza', 'spas', 'Cusco', 'Centro', 3, ['reservas', 'tarjeta', 'spa'], '1544161515-4ab6ce6db874', 'Masajes con piedras calientes y aceites de muña.', 4.7, 112, true],

  // Deporte
  ['g1', 'Iron Fit Gym', 'deporte', 'gyms', 'Lima', 'Surquillo', 2, ['24h', 'aire', 'estacionamiento'], '1534438327276-14e5300c3a48', 'Gimnasio 24 horas con zona funcional y clases grupales.', 4.3, 201, false],
  ['g2', 'Prana Yoga Estudio', 'deporte', 'yoga', 'Arequipa', 'Yanahuara', 2, ['reservas'], '1571019613454-1cb2f99b2d8b', 'Yoga, pilates mat y meditación en grupos pequeños.', 4.8, 54, false],

  // Educación
  ['d1', 'Academia Pre Cumbre', 'educacion', 'academias', 'Lima', 'Breña', 2, ['wifi'], '1503676260728-1c00da094a0b', 'Preparación preuniversitaria con simulacros semanales.', 4.1, 76, false],
  ['d2', 'Nido Pasitos Felices', 'educacion', 'nidos', 'Trujillo', 'Víctor Larco', 2, ['ninos', 'accesible'], '1515488042361-ee00e0ddd4e4', 'Educación inicial con estimulación temprana y talleres de arte.', 4.6, 38, true],

  // Tiendas
  ['t1', 'Mercado Fresco Express', 'tiendas', 'supermercados', 'Lima', 'Jesús María', 2, ['delivery', 'tarjeta', 'estacionamiento'], '1542838132-92c53300491e', 'Frutas, verduras y abarrotes con delivery en 2 horas.', 4.0, 115, false],
  ['t2', 'Moda Urbana Store', 'tiendas', 'ropa', 'Arequipa', 'Cercado', 2, ['tarjeta'], '1441986300917-64674bd600d8', 'Ropa urbana y zapatillas de marcas peruanas.', 4.2, 47, false],

  // Turismo
  ['u1', 'Inka Trails Travel', 'turismo', 'tours', 'Cusco', 'Centro', 3, ['tarjeta', 'reservas'], '1526392060635-9d6019884377', 'Tours a Machu Picchu, Valle Sagrado y Montaña de Colores.', 4.8, 356, true],
  ['u2', 'Aventura Lunahuaná', 'turismo', 'aventura', 'Cañete', 'Lunahuaná', 2, ['reservas', 'estacionamiento'], '1531065208531-4036c0dba3ca', 'Canotaje, canopy y visita a bodegas de pisco.', 4.5, 129, false],

  // Mascotas
  ['m1', 'Veterinaria Patitas', 'mascotas', 'veterinarias', 'Lima', 'La Molina', 2, ['24h', 'tarjeta', 'estacionamiento'], '1628009368231-7bb7cfcb0def', 'Atención veterinaria 24 h, cirugías y vacunas.', 4.7, 164, true],
  ['m2', 'Guau Spa Grooming', 'mascotas', 'petshops', 'Arequipa', 'Cayma', 2, ['reservas', 'delivery'], '1548199973-03cce0bbc87b', 'Baño, corte y movilidad para tu engreído.', 4.4, 71, false],

  // Servicios
  ['v1', 'Taller Mecánico Rápido', 'servicios', 'talleres', 'Lima', 'Ate', 2, ['tarjeta', 'estacionamiento'], '1486262715619-67b85e0b08d3', 'Mantenimiento preventivo, frenos y escaneo computarizado.', 4.1, 83, false],
  ['v2', 'Lavandería Burbujas', 'servicios', 'lavanderias', 'Cusco', 'Wanchaq', 1, ['delivery'], '1517677208171-0bc6725a3e60', 'Lavado por kilo y al seco con recojo a domicilio.', 4.3, 52, false],

  // Transporte
  ['x1', 'Ruta Sur Express', 'transporte', 'buses', 'Lima', 'La Victoria', 2, ['wifi', 'aire', 'tarjeta'], '1544620347-c4fd4a3d5957', 'Buses cama a Arequipa, Cusco y Puno con servicio a bordo.', 3.9, 287, false],
  ['x2', 'Andes Rent a Car', 'transporte', 'autos', 'Arequipa', 'Aeropuerto', 3, ['tarjeta', 'reservas'], '1449965408869-eaa3f722e40d', 'Alquiler de autos y camionetas 4x4 con seguro incluido.', 4.4, 66, false]
]

const NOMBRES = ['Lucía Medina', 'Carlos Ramos', 'Andrea Paredes', 'Jorge Vargas', 'Valeria Quispe', 'Diego Castillo', 'María José Torres', 'Renzo Lara', 'Fiorella Salas', 'Luis Gutiérrez', 'Camila Huamán', 'José Luna', 'Daniela Flores', 'Miguel Ángel Díaz', 'Rosa Espinoza', 'Kevin Yupanqui', 'Ana Paula Delgado', 'Bruno Navarro', 'María Cruz', 'Javier Paz']
const COMENTARIOS = ['Totalmente de acuerdo.', 'Pienso exactamente igual.', 'Jajaja, tal cual.', 'No estoy tan de acuerdo, pero respeto.', 'Buen punto.', 'Me pasó lo mismo.', 'Gracias por la recomendación.', 'Uff, qué difícil opinar distinto.']
const COLORES = ['#6114f0', '#2563eb', '#db2777', '#ea580c', '#7c3aed', '#0891b2', '#ca8a04', '#dc2626']

const TEXTOS = {
  5: ['Excelente experiencia, superó lo que esperaba. Totalmente recomendado.', 'La atención fue de primera y todo impecable. Volveré sin duda.', 'De lo mejor que he probado en la ciudad. Vale cada sol.', 'Personal muy amable y atento a cada detalle. ¡10 de 10!'],
  4: ['Muy buena experiencia en general, solo mejoraría un poco los tiempos.', 'Buena calidad y buen trato. Un poco lleno en horas punta.', 'Me gustó bastante, precio justo para lo que ofrecen.', 'Recomendado. Algunos detalles por mejorar, pero cumple.'],
  3: ['Cumple, aunque esperaba un poco más por el precio.', 'Normal. La atención fue lenta pero el resultado estuvo bien.', 'Ni bueno ni malo, una experiencia promedio.'],
  2: ['No fue lo que esperaba, la atención dejó mucho que desear.', 'Tuvimos varios inconvenientes, ojalá mejoren.'],
  1: ['Mala experiencia, no lo recomendaría.']
}
const EXTRA = {
  hospedaje: ['La habitación estaba limpia y la cama muy cómoda.', 'El desayuno buffet tenía muchas opciones.', 'Excelente ubicación para salir a pasear.', 'La piscina es lo mejor del lugar.'],
  restaurantes: ['Las porciones son generosas.', 'El ceviche estaba fresquísimo.', 'Hubo que esperar un poco por mesa, pero valió la pena.', 'Los postres también están muy buenos.'],
  cafes: ['El café es de verdad de especialidad.', 'Buen lugar para trabajar con laptop.', 'Las tortas son caseras y deliciosas.'],
  bares: ['Los cócteles con pisco son lo máximo.', 'Buena música y buen ambiente.', 'Algo caro, pero la calidad lo justifica.'],
  salud: ['Me atendieron rápido.', 'Los doctores explican todo con paciencia.', 'Las instalaciones están muy limpias.'],
  belleza: ['Quedé feliz con el resultado.', 'Puntuales con la cita.', 'Muy higiénicos con sus herramientas.'],
  deporte: ['Las máquinas están en buen estado.', 'Los entrenadores te corrigen la técnica.', 'Se llena a la hora de salida del trabajo.'],
  educacion: ['Los profesores están muy comprometidos.', 'Mi hijo va feliz cada día.', 'Buena comunicación con los padres.'],
  tiendas: ['Encuentras de todo.', 'Buenos precios y ofertas.', 'El delivery llegó a tiempo.'],
  turismo: ['El guía conocía muchísimo de historia.', 'Todo puntual y bien organizado.', 'Una experiencia inolvidable.'],
  mascotas: ['Trataron a mi perrito con mucho cariño.', 'Me explicaron todo el tratamiento.', 'Lo dejaron precioso.'],
  servicios: ['Cumplieron con el plazo acordado.', 'Precio justo y trabajo bien hecho.', 'Me avisaron de todo antes de hacerlo.'],
  transporte: ['Los asientos son muy cómodos.', 'Salió puntual.', 'El servicio a bordo fue bueno.']
}

// Generador pseudoaleatorio con semilla: los datos de ejemplo son siempre iguales
function rng(semilla) {
  let s = 0
  for (const ch of semilla) s = (s * 31 + ch.charCodeAt(0)) >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function estrellasCerca(base, r) {
  const v = base + (r() - 0.5) * 1.6
  return Math.max(1, Math.min(5, Math.round(v)))
}

// Comentarios y "guardados en lista" de ejemplo para cada opinión
function extrasOpinion(r, fechaBase) {
  const n = Math.floor(r() * 5)
  const comentarios = Array.from({ length: n }, (_, k) => ({
    id: Math.floor(r() * 1e9).toString(36) + k,
    autor: NOMBRES[Math.floor(r() * NOMBRES.length)],
    texto: COMENTARIOS[Math.floor(r() * COMENTARIOS.length)],
    fecha: new Date(new Date(fechaBase).getTime() + (k + 1) * 36e5 * (1 + r() * 20)).toISOString()
  }))
  return { comentarios, guardados: r() < 0.5 ? Math.floor(r() * 4) : 0 }
}
const fechaAzar = (r, hoy, i) => new Date(hoy - Math.floor(r() * 90 + i * 2) * 864e5 - Math.floor(r() * 864e5)).toISOString()

export function negociosIniciales(aspectosDe) {
  const hoy = Date.now()
  const lugares = N.map(([id, nombre, categoria, sub, ciudad, distrito, precio, atributos, fotoId, descripcion, base, total, verificado]) => {
    const r = rng(id)
    const aspectos = aspectosDe(categoria)
    const resenas = Array.from({ length: 5 }, (_, i) => {
      const estrellas = estrellasCerca(base, r)
      const t = TEXTOS[estrellas]
      const extra = EXTRA[categoria]
      const fecha = fechaAzar(r, hoy, i)
      return {
        id: `${id}-r${i}`,
        autor: NOMBRES[Math.floor(r() * NOMBRES.length)],
        color: COLORES[Math.floor(r() * COLORES.length)],
        estrellas,
        texto: `${t[Math.floor(r() * t.length)]} ${extra[Math.floor(r() * extra.length)]}`,
        aspectos: Object.fromEntries(aspectos.map(a => [a, Math.max(1, Math.min(5, estrellas + Math.round((r() - 0.5) * 2)))])),
        fecha, likes: Math.floor(r() * 30), propia: false,
        ...extrasOpinion(r, fecha)
      }
    })
    const dist = [0, 0, 0, 0, 0]
    for (let i = 0; i < total; i++) dist[estrellasCerca(base, r) - 1]++
    return { id, tipo: 'lugar', nombre, categoria, sub, ciudad, distrito, precio, atributos, foto: fotoId, descripcion, verificado, historico: dist, resenas, seguidores: Math.floor(total * (0.4 + r())) }
  })

  const temas = TEMAS_INICIALES.map(([id, nombre, categoria, sub, descripcion, base, total, ops]) => {
    const r = rng(id)
    const vs = DEBATES_VS[id]
    const resenas = ops.map(([valor, texto], i) => {
      const fecha = fechaAzar(r, hoy, i)
      return {
        id: `${id}-r${i}`, autor: NOMBRES[Math.floor(r() * NOMBRES.length)], color: COLORES[Math.floor(r() * COLORES.length)],
        // En un debate VS el valor es la opción elegida (0 o 1) y no hay estrellas
        estrellas: vs ? null : valor, ...(vs ? { opcion: valor } : {}), texto, aspectos: null, fecha, likes: Math.floor(r() * 60), propia: false, ...extrasOpinion(r, fecha)
      }
    })
    const dist = [0, 0, 0, 0, 0]
    for (let i = 0; i < total; i++) dist[estrellasCerca(base, r) - 1]++
    return { id, tipo: 'tema', nombre, categoria, sub, ciudad: '', distrito: '', precio: 0, atributos: [], foto: '', descripcion, verificado: false, historico: dist, resenas, seguidores: Math.floor(total * (0.2 + r() * 0.5)), ...(vs ? { opciones: [...vs.opciones], votosBase: [...vs.votos], opinionesBase: vs.opiniones } : {}) }
  })
  return [...temas, ...lugares]
}
