// País → departamentos → distritos, para el selector de ubicación.
// `ciudad` es la ciudad (capital) que usamos para filtrar lugares y tendencias.
// Distritos cargados: Lima Metropolitana y Callao. Los demás departamentos muestran «Todo el departamento»
// hasta que se agreguen sus distritos.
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
  { nombre: 'Amazonas', ciudad: 'Chachapoyas', distritos: [] },
  { nombre: 'Áncash', ciudad: 'Huaraz', distritos: [] },
  { nombre: 'Apurímac', ciudad: 'Abancay', distritos: [] },
  { nombre: 'Arequipa', ciudad: 'Arequipa', distritos: [] },
  { nombre: 'Ayacucho', ciudad: 'Ayacucho', distritos: [] },
  { nombre: 'Cajamarca', ciudad: 'Cajamarca', distritos: [] },
  { nombre: 'Callao', ciudad: 'Lima', distritos: CALLAO_DISTRITOS },
  { nombre: 'Cusco', ciudad: 'Cusco', distritos: [] },
  { nombre: 'Huancavelica', ciudad: 'Huancavelica', distritos: [] },
  { nombre: 'Huánuco', ciudad: 'Huánuco', distritos: [] },
  { nombre: 'Ica', ciudad: 'Ica', distritos: [] },
  { nombre: 'Junín', ciudad: 'Huancayo', distritos: [] },
  { nombre: 'La Libertad', ciudad: 'Trujillo', distritos: [] },
  { nombre: 'Lambayeque', ciudad: 'Chiclayo', distritos: [] },
  { nombre: 'Lima', ciudad: 'Lima', distritos: LIMA_DISTRITOS },
  { nombre: 'Loreto', ciudad: 'Iquitos', distritos: [] },
  { nombre: 'Madre de Dios', ciudad: 'Puerto Maldonado', distritos: [] },
  { nombre: 'Moquegua', ciudad: 'Moquegua', distritos: [] },
  { nombre: 'Pasco', ciudad: 'Cerro de Pasco', distritos: [] },
  { nombre: 'Piura', ciudad: 'Piura', distritos: [] },
  { nombre: 'Puno', ciudad: 'Puno', distritos: [] },
  { nombre: 'San Martín', ciudad: 'Tarapoto', distritos: [] },
  { nombre: 'Tacna', ciudad: 'Tacna', distritos: [] },
  { nombre: 'Tumbes', ciudad: 'Tumbes', distritos: [] },
  { nombre: 'Ucayali', ciudad: 'Pucallpa', distritos: [] }
]

export const PAISES = [{ id: 'pe', nombre: 'Perú', departamentos: DEPARTAMENTOS }]
