// País → departamentos → distritos, para el selector de ubicación.
// `ciudad` es la ciudad que usamos para filtrar lugares ('' si no tenemos una para ese departamento).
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
  { nombre: 'Amazonas', ciudad: '', distritos: [] },
  { nombre: 'Áncash', ciudad: 'Huaraz', distritos: [] },
  { nombre: 'Apurímac', ciudad: '', distritos: [] },
  { nombre: 'Arequipa', ciudad: 'Arequipa', distritos: [] },
  { nombre: 'Ayacucho', ciudad: '', distritos: [] },
  { nombre: 'Cajamarca', ciudad: '', distritos: [] },
  { nombre: 'Callao', ciudad: 'Lima', distritos: CALLAO_DISTRITOS },
  { nombre: 'Cusco', ciudad: 'Cusco', distritos: [] },
  { nombre: 'Huancavelica', ciudad: '', distritos: [] },
  { nombre: 'Huánuco', ciudad: '', distritos: [] },
  { nombre: 'Ica', ciudad: '', distritos: [] },
  { nombre: 'Junín', ciudad: '', distritos: [] },
  { nombre: 'La Libertad', ciudad: 'Trujillo', distritos: [] },
  { nombre: 'Lambayeque', ciudad: 'Chiclayo', distritos: [] },
  { nombre: 'Lima', ciudad: 'Lima', distritos: LIMA_DISTRITOS },
  { nombre: 'Loreto', ciudad: 'Iquitos', distritos: [] },
  { nombre: 'Madre de Dios', ciudad: '', distritos: [] },
  { nombre: 'Moquegua', ciudad: '', distritos: [] },
  { nombre: 'Pasco', ciudad: '', distritos: [] },
  { nombre: 'Piura', ciudad: 'Piura', distritos: [] },
  { nombre: 'Puno', ciudad: 'Puno', distritos: [] },
  { nombre: 'San Martín', ciudad: '', distritos: [] },
  { nombre: 'Tacna', ciudad: '', distritos: [] },
  { nombre: 'Tumbes', ciudad: '', distritos: [] },
  { nombre: 'Ucayali', ciudad: '', distritos: [] }
]

export const PAISES = [{ id: 'pe', nombre: 'Perú', departamentos: DEPARTAMENTOS }]
