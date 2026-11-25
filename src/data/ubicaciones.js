// País → departamentos → distritos, para el selector de ubicación.
// `ciudad` es la ciudad (capital) que usamos para filtrar lugares y tendencias.
// Lima y Callao: todos sus distritos. Los demás departamentos: capitales de provincia y distritos
// principales (Ilo, Juliaca, Chimbote…). Siempre está también «Todo el departamento».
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

export const DEPARTAMENTOS = [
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

export const PAISES = [{ id: 'pe', nombre: 'Perú', departamentos: DEPARTAMENTOS }]
