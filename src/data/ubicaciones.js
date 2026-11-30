import { UBIGEO } from './ubigeo.js'

// País → departamentos → provincias → distritos, para el selector de ubicación.
// `ciudad` es la ciudad (capital) que usamos para filtrar lugares y tendencias.
// `principales`: lista corta (Lima y Callao completos; en los demás, capitales y distritos más conocidos).
export const LIMA_DISTRITOS = [
  'Ancón', 'Ate', 'Barranco', 'Breña', 'Carabayllo', 'Chaclacayo', 'Chorrillos', 'Cieneguilla', 'Comas',
  'El Agustino', 'Independencia', 'Jesús María', 'La Molina', 'La Victoria', 'Lince', 'Los Olivos',
  'Lurigancho-Chosica', 'Lurín', 'Magdalena del Mar', 'Miraflores', 'Pachacámac', 'Pucusana', 'Pueblo Libre',
  'Puente Piedra', 'Punta Hermosa', 'Punta Negra', 'Rímac', 'San Bartolo', 'San Borja', 'San Isidro',
  'San Juan de Lurigancho', 'San Juan de Miraflores', 'San Luis', 'San Martín de Porres', 'San Miguel',
  'Santa Anita', 'Santa María del Mar', 'Santa Rosa', 'Santiago de Surco', 'Surquillo', 'Villa El Salvador',
  'Villa María del Triunfo'
]
export const CALLAO_DISTRITOS = ['Bellavista', 'Callao', 'Carmen de la Legua Reynoso', 'La Perla', 'La Punta', 'Ventanilla', 'Mi Perú']

const BASE = [
  { nombre: 'Amazonas', ciudad: 'Chachapoyas', distritos: ['Chachapoyas', 'Bagua', 'Bagua Grande', 'Jumbilla', 'Lamud', 'Mendoza', 'Nieva', 'Pedro Ruiz Gallo'] },
  { nombre: 'Áncash', ciudad: 'Huaraz', distritos: ['Huaraz', 'Independencia', 'Chimbote', 'Nuevo Chimbote', 'Casma', 'Huarmey', 'Caraz', 'Yungay', 'Carhuaz', 'Recuay', 'Pomabamba', 'Huari', 'Chacas', 'Corongo', 'Cabana', 'Sihuas', 'Aija', 'Chiquián', 'Ocros', 'Piscobamba', 'Llamellín', 'San Luis', 'Chavín de Huántar'] },
  { nombre: 'Apurímac', ciudad: 'Abancay', distritos: ['Abancay', 'Andahuaylas', 'Talavera', 'San Jerónimo', 'Chalhuanca', 'Antabamba', 'Tambobamba', 'Chuquibambilla', 'Chincheros'] },
  { nombre: 'Arequipa', ciudad: 'Arequipa', distritos: ['Arequipa', 'Cayma', 'Cerro Colorado', 'Yanahuara', 'José Luis Bustamante y Rivero', 'Paucarpata', 'Mariano Melgar', 'Miraflores', 'Sachaca', 'Socabaya', 'Jacobo Hunter', 'Alto Selva Alegre', 'Mollendo', 'Mejía', 'Camaná', 'Chivay', 'Caravelí', 'Chala', 'Aplao', 'Chuquibamba', 'Cotahuasi', 'Majes', 'El Pedregal'] },
  { nombre: 'Ayacucho', ciudad: 'Ayacucho', distritos: ['Ayacucho', 'Carmen Alto', 'San Juan Bautista', 'Jesús Nazareno', 'Huanta', 'San Miguel', 'Puquio', 'Cangallo', 'Coracora', 'Vilcas Huamán', 'Querobamba', 'Pausa', 'Huancapi', 'Sivia'] },
  { nombre: 'Cajamarca', ciudad: 'Cajamarca', distritos: ['Cajamarca', 'Baños del Inca', 'Jaén', 'Chota', 'Cutervo', 'Celendín', 'Bambamarca', 'Cajabamba', 'San Ignacio', 'San Marcos', 'Contumazá', 'Santa Cruz', 'San Miguel', 'San Pablo'] },
  { nombre: 'Callao', ciudad: 'Lima', distritos: CALLAO_DISTRITOS },
  { nombre: 'Cusco', ciudad: 'Cusco', distritos: ['Cusco', 'Wanchaq', 'San Sebastián', 'San Jerónimo', 'Santiago', 'Urubamba', 'Ollantaytambo', 'Machu Picchu', 'Pisac', 'Calca', 'Quillabamba', 'Sicuani', 'Espinar', 'Anta', 'Paucartambo', 'Urcos', 'Acomayo', 'Yanaoca', 'Santo Tomás', 'Paruro'] },
  { nombre: 'Huancavelica', ciudad: 'Huancavelica', distritos: ['Huancavelica', 'Ascensión', 'Lircay', 'Pampas', 'Acobamba', 'Castrovirreyna', 'Churcampa', 'Huaytará'] },
  { nombre: 'Huánuco', ciudad: 'Huánuco', distritos: ['Huánuco', 'Amarilis', 'Pillco Marca', 'Tingo María', 'Ambo', 'La Unión', 'Llata', 'Panao', 'Puerto Inca', 'Aucayacu', 'Huacaybamba'] },
  { nombre: 'Ica', ciudad: 'Ica', distritos: ['Ica', 'La Tinguiña', 'Parcona', 'Subtanjalla', 'Los Aquijes', 'Huacachina', 'Chincha Alta', 'Sunampe', 'Pueblo Nuevo', 'Pisco', 'Paracas', 'San Andrés', 'Nasca', 'Vista Alegre', 'Palpa'] },
  { nombre: 'Junín', ciudad: 'Huancayo', distritos: ['Huancayo', 'El Tambo', 'Chilca', 'Pilcomayo', 'Concepción', 'Jauja', 'Tarma', 'La Oroya', 'Satipo', 'Pichanaqui', 'Chanchamayo', 'La Merced', 'San Ramón', 'Junín', 'Chupaca'] },
  { nombre: 'La Libertad', ciudad: 'Trujillo', distritos: ['Trujillo', 'Víctor Larco Herrera', 'La Esperanza', 'El Porvenir', 'Florencia de Mora', 'Huanchaco', 'Moche', 'Laredo', 'Salaverry', 'Chepén', 'Pacasmayo', 'San Pedro de Lloc', 'Guadalupe', 'Chocope', 'Casa Grande', 'Ascope', 'Otuzco', 'Huamachuco', 'Santiago de Chuco', 'Julcán', 'Tayabamba', 'Virú'] },
  { nombre: 'Lambayeque', ciudad: 'Chiclayo', distritos: ['Chiclayo', 'José Leonardo Ortiz', 'La Victoria', 'Pimentel', 'Santa Rosa', 'Monsefú', 'Reque', 'Lambayeque', 'Mórrope', 'Motupe', 'Olmos', 'Túcume', 'Ferreñafe', 'Pomalca', 'Tumán', 'Pátapo'] },
  { nombre: 'Lima', ciudad: 'Lima', distritos: LIMA_DISTRITOS },
  { nombre: 'Loreto', ciudad: 'Iquitos', distritos: ['Iquitos', 'Punchana', 'Belén', 'San Juan Bautista', 'Yurimaguas', 'Nauta', 'Requena', 'Contamana', 'Caballococha', 'San Lorenzo'] },
  { nombre: 'Madre de Dios', ciudad: 'Puerto Maldonado', distritos: ['Puerto Maldonado', 'Tambopata', 'Las Piedras', 'Laberinto', 'Iñapari', 'Iberia', 'Huepetuhe', 'Salvación'] },
  { nombre: 'Moquegua', ciudad: 'Moquegua', distritos: ['Moquegua', 'Samegua', 'Ilo', 'El Algarrobal', 'Pacocha', 'Torata', 'Omate', 'Puquina', 'Ubinas', 'Carumas'] },
  { nombre: 'Pasco', ciudad: 'Cerro de Pasco', distritos: ['Cerro de Pasco', 'Chaupimarca', 'Yanacancha', 'Simón Bolívar', 'Oxapampa', 'Villa Rica', 'Pozuzo', 'Puerto Bermúdez', 'Yanahuanca'] },
  { nombre: 'Piura', ciudad: 'Piura', distritos: ['Piura', 'Castilla', 'Veintiséis de Octubre', 'Catacaos', 'Sullana', 'Bellavista', 'Paita', 'Colán', 'Talara', 'Pariñas', 'Máncora', 'Los Órganos', 'Sechura', 'Chulucanas', 'Ayabaca', 'Huancabamba', 'Tambogrande'] },
  { nombre: 'Puno', ciudad: 'Puno', distritos: ['Puno', 'Juliaca', 'Ilave', 'Juli', 'Azángaro', 'Ayaviri', 'Lampa', 'Huancané', 'Yunguyo', 'Desaguadero', 'Macusani', 'Putina', 'Sandia', 'Moho', 'Chucuito'] },
  { nombre: 'San Martín', ciudad: 'Tarapoto', distritos: ['Tarapoto', 'Morales', 'La Banda de Shilcayo', 'Moyobamba', 'Rioja', 'Nueva Cajamarca', 'Juanjuí', 'Tocache', 'Bellavista', 'Lamas', 'Saposoa', 'San José de Sisa', 'Picota', 'Uchiza'] },
  { nombre: 'Tacna', ciudad: 'Tacna', distritos: ['Tacna', 'Alto de la Alianza', 'Ciudad Nueva', 'Gregorio Albarracín', 'Pocollay', 'Calana', 'Pachía', 'Boca del Río', 'Ite', 'Locumba', 'Candarave', 'Tarata'] },
  { nombre: 'Tumbes', ciudad: 'Tumbes', distritos: ['Tumbes', 'Corrales', 'La Cruz', 'Zorritos', 'Canoas de Punta Sal', 'Zarumilla', 'Aguas Verdes', 'Papayal'] },
  { nombre: 'Ucayali', ciudad: 'Pucallpa', distritos: ['Pucallpa', 'Callería', 'Yarinacocha', 'Manantay', 'Campo Verde', 'Aguaytía', 'Atalaya', 'Purús'] }
]

// Departamento → provincias → distritos (ubigeo completo del INEI). `principales` es la lista corta de antes
// (capitales y distritos más conocidos), usada donde una lista larga no es práctica.
export const DEPARTAMENTOS = BASE.map(d => {
  const provincias = Object.entries(UBIGEO[d.nombre] || {}).map(([nombre, distritos]) => ({ nombre, distritos }))
  const todos = [...new Set(provincias.flatMap(p => p.distritos))]
  return { ...d, principales: d.distritos, provincias, distritos: todos.length ? todos : d.distritos }
})

const sinTildes = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
// Nombres de uso común que no son el nombre oficial del distrito (p. ej. «Surco» → Santiago de Surco)
const ALIAS = {
  'surco': 'santiago de surco', 'chosica': 'lurigancho', 'lurigancho-chosica': 'lurigancho', 'san vicente': 'san vicente de canete',
  'tingo maria': 'rupa-rupa', 'quillabamba': 'santa ana', 'puerto maldonado': 'tambopata', 'pucallpa': 'calleria',
  'cerro de pasco': 'chaupimarca', 'huacachina': 'ica', 'la merced': 'chanchamayo', 'aguaytia': 'padre abad'
}
// Provincia de un distrito dentro de un departamento (p. ej. Moquegua + «Ilo» → «Ilo»)
export function provinciaDe(depto, distrito) {
  const d = typeof depto === 'string' ? DEPARTAMENTOS.find(x => x.nombre === depto) : depto
  const t = ALIAS[sinTildes(distrito)] || sinTildes(distrito)
  if (!d || !t) return ''
  return d.provincias.find(p => p.distritos.some(di => sinTildes(di) === t))?.nombre || d.provincias.find(p => sinTildes(p.nombre) === t)?.nombre || ''
}

// Etiqueta de la ubicación elegida, sin ambigüedad (QA-02):
// - distrito con el mismo nombre que su provincia: «Distrito de Ilo, Moquegua» (la provincia es «Ilo, Moquegua»)
// - distrito en otra provincia: «Pativilca, Barranca · Lima»
// - distrito en la provincia que se llama como el departamento: «Miraflores, Lima»
export function etiquetaUbicacion({ departamento, provincia = '', distrito = '' }) {
  if (!distrito && !provincia) return departamento
  if (!distrito) return provincia === departamento ? `Provincia de ${provincia}` : `${provincia}, ${departamento}`
  if (distrito === provincia) return `Distrito de ${distrito}, ${departamento}`
  if (!provincia || provincia === departamento) return `${distrito}, ${departamento}`
  return `${distrito}, ${provincia} · ${departamento}`
}

export const PAISES = [{ id: 'pe', nombre: 'Perú', departamentos: DEPARTAMENTOS }]
