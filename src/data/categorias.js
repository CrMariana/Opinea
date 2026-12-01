// Taxonomía de Opinea: cada rubro agrupa subcategorías y palabras con las que la gente lo busca.
// Buscar "hotel" activa el rubro Hospedaje y muestra hoteles, hostales, resorts, lodges, etc.

const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`
export const foto = U

export const CATEGORIAS = [
  // ---------- TEMAS: se puede opinar de cualquier cosa ----------
  {
    id: 'vida', tipo: 'tema', nombre: 'Vida diaria', icono: 'sol', color: '#6114f0',
    lema: 'Los lunes, el verano, el tráfico…',
    palabras: ['vida diaria', 'rutina', 'dia a dia', 'cotidiano', 'cotidianidad'],
    subcategorias: [
      { id: 'dias', nombre: 'Días y rutinas', palabras: ['dias', 'rutinas', 'semana'] },
      { id: 'clima', nombre: 'Estaciones y clima', palabras: ['estaciones', 'clima', 'estacion'] },
      { id: 'ciudad', nombre: 'La ciudad', palabras: ['ciudad', 'calle'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'comida', tipo: 'tema', nombre: 'Comidas y bebidas', icono: 'plato', color: '#6114f0',
    lema: 'Platos, bebidas y antojos',
    palabras: ['platos', 'plato', 'bebidas', 'bebida', 'sabores', 'antojos'],
    subcategorias: [
      { id: 'platos', nombre: 'Plato', palabras: ['platos', 'plato'] },
      { id: 'bebidas', nombre: 'Bebida', palabras: ['bebidas', 'bebida'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'entretenimiento', tipo: 'tema', nombre: 'Cine, series y música', icono: 'pelicula', color: '#6114f0',
    lema: 'Lo que ves, escuchas y lees',
    palabras: ['cine', 'pelicula', 'peliculas', 'series', 'serie', 'musica', 'conciertos', 'concierto', 'libros', 'libro', 'entretenimiento'],
    subcategorias: [
      { id: 'cine', nombre: 'Cine', palabras: ['cine', 'pelicula', 'peliculas'] },
      { id: 'series', nombre: 'Serie', palabras: ['series', 'serie'] },
      { id: 'musica', nombre: 'Música', palabras: ['musica', 'conciertos', 'concierto'] },
      { id: 'libros', nombre: 'Libro', icono: 'libro', palabras: ['libros', 'libro', 'leer'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'tecnologia', tipo: 'tema', nombre: 'Tecnología', icono: 'chip', color: '#6114f0',
    lema: 'Apps, redes e inteligencia artificial',
    palabras: ['tecnologia', 'apps', 'app', 'redes sociales', 'internet', 'ia', 'inteligencia artificial'],
    subcategorias: [
      { id: 'digital', nombre: 'Vida digital', palabras: ['redes', 'internet'] },
      { id: 'apps', nombre: 'App', palabras: ['app', 'apps', 'aplicacion', 'aplicaciones', 'aplicativo'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'deportes', tipo: 'tema', nombre: 'Deportes', icono: 'balon', color: '#6114f0',
    lema: 'Partidos, pichangas y más',
    palabras: ['deportes', 'partido', 'partidos', 'pichanga', 'seleccion'],
    subcategorias: [{ id: 'futbol', nombre: 'Fútbol', palabras: ['futbol', 'pichanga'] }],
    aspectos: [], fotos: []
  },
  {
    id: 'ideas', tipo: 'tema', nombre: 'Ideas y debates', icono: 'chat', color: '#6114f0',
    lema: 'Lo que divide opiniones',
    palabras: ['debate', 'debates', 'ideas', 'polemica', 'polemicas'],
    subcategorias: [{ id: 'debates', nombre: 'Debate', palabras: ['debate', 'debates'] }],
    aspectos: [], fotos: []
  },
  {
    id: 'destinos', tipo: 'tema', nombre: 'Destinos', icono: 'montana', color: '#6114f0',
    lema: 'Lugares para conocer',
    palabras: ['destino', 'destinos', 'lugares para visitar', 'conocer'],
    subcategorias: [{ id: 'peru', nombre: 'Destinos en Perú', palabras: ['peru'] }],
    aspectos: [], fotos: []
  },

  // ---------- LUGARES Y NEGOCIOS ----------
  {
    id: 'hospedaje', tipo: 'lugar', nombre: 'Hospedaje', icono: 'cama', color: '#6114f0',
    lema: 'Hoteles, hostales, resorts y más',
    palabras: ['hotel', 'hoteles', 'hostal', 'hostales', 'hospedaje', 'hospedajes', 'alojamiento', 'resort', 'resorts', 'apart hotel', 'aparthotel', 'lodge', 'ecolodge', 'posada', 'albergue', 'hostel', 'bnb', 'b&b', 'casa de huespedes', 'glamping', 'bungalow', 'cabana', 'cabanas', 'dormir', 'habitacion', 'cuarto', 'suite', 'motel', 'boutique'],
    subcategorias: [
      { id: 'hoteles', nombre: 'Hotel', palabras: ['hotel', 'hoteles', 'boutique', 'suite'] },
      { id: 'hostales', nombre: 'Hostal', palabras: ['hostal', 'hostales', 'posada', 'casa de huespedes'] },
      { id: 'resorts', nombre: 'Resort', palabras: ['resort', 'resorts', 'todo incluido'] },
      { id: 'apart', nombre: 'Apart hotel', palabras: ['apart hotel', 'aparthotel', 'departamento'] },
      { id: 'lodges', nombre: 'Lodge y ecolodge', palabras: ['lodge', 'ecolodge', 'selva'] },
      { id: 'hostels', nombre: 'Hostel y albergue', palabras: ['hostel', 'albergue', 'mochilero'] },
      { id: 'glamping', nombre: 'Glamping y cabaña', palabras: ['glamping', 'bungalow', 'cabana', 'cabanas'] }
    ],
    aspectos: ['Limpieza', 'Atención', 'Comodidad', 'Ubicación', 'Precio-calidad'],
    fotos: ['1566073771259-6a8506099945', '1542314831-068cd1dbfeeb', '1551882547-ff40c63fe5fa', '1520250497591-112f2f40a3f4', '1582719478250-c89cae4dc85b', '1590490360182-c33d57733427', '1571896349842-33c89424de2d', '1611892440504-42a792e24d32', '1584132967334-10e028bd69f7', '1445019980597-93fa8acb246c']
  },
  {
    id: 'restaurantes', tipo: 'lugar', nombre: 'Restaurantes', icono: 'cubiertos', color: '#6114f0',
    lema: 'Cevicherías, pollerías, chifas y más',
    palabras: ['restaurante', 'restaurantes', 'comer', 'almuerzo', 'cena', 'menu', 'cevicheria', 'ceviche', 'polleria', 'pollo', 'pollo a la brasa', 'chifa', 'pizzeria', 'pizza', 'parrilla', 'parrillas', 'anticucho', 'anticuchos', 'sushi', 'nikkei', 'criollo', 'comida criolla', 'marino', 'mariscos', 'hamburguesa', 'vegetariano', 'vegano', 'buffet', 'carne', 'lomo saltado'],
    subcategorias: [
      { id: 'cevicherias', nombre: 'Cevichería', palabras: ['cevicheria', 'ceviche', 'marino', 'mariscos'] },
      { id: 'pollerias', nombre: 'Pollería', palabras: ['polleria', 'pollo', 'pollo a la brasa'] },
      { id: 'chifas', nombre: 'Chifa', palabras: ['chifa', 'chaufa', 'wantan'] },
      { id: 'criolla', nombre: 'Comida criolla', palabras: ['criollo', 'comida criolla', 'lomo saltado', 'menu'] },
      { id: 'parrillas', nombre: 'Parrilla', palabras: ['parrilla', 'parrillas', 'carne', 'anticucho', 'anticuchos'] },
      { id: 'pizzerias', nombre: 'Pizzería', palabras: ['pizzeria', 'pizza'] },
      { id: 'nikkei', nombre: 'Nikkei y sushi', palabras: ['sushi', 'nikkei', 'maki'] },
      { id: 'vegetariano', nombre: 'Vegetariano', palabras: ['vegetariano', 'vegano', 'saludable'] },
      { id: 'restaurantes-varios', nombre: 'Restaurante', palabras: ['restaurante', 'restaurant', 'comida'] },
      { id: 'picanterias', nombre: 'Picantería', palabras: ['picanteria', 'picante', 'chupe'] },
      { id: 'anticucherias', nombre: 'Anticuchería', palabras: ['anticucheria', 'anticucho', 'pancita'] },
      { id: 'hamburgueserias', nombre: 'Hamburguesería', palabras: ['hamburgueseria', 'hamburguesa', 'burger'] },
      { id: 'comida-rapida', nombre: 'Comida rápida', palabras: ['comida rapida', 'fast food', 'salchipapa'] },
      { id: 'sangucherias', nombre: 'Sanguchería', palabras: ['sangucheria', 'sanguche', 'sandwich'] },
      { id: 'menu', nombre: 'Menú del día', palabras: ['menu', 'menu del dia', 'almuerzo'] }
    ],
    aspectos: ['Sabor', 'Atención', 'Ambiente', 'Limpieza', 'Precio-calidad'],
    fotos: ['1517248135467-4c7edcad34c4', '1555396273-367ea4eb4db5', '1414235077428-338989a2e8c0', '1504674900247-0877df9cc836', '1559339352-11d035aa65de', '1528605248644-14dd04022da1']
  },
  {
    id: 'cafes', tipo: 'lugar', nombre: 'Cafés y postres', icono: 'cafe', color: '#6114f0',
    lema: 'Cafeterías, pastelerías y heladerías',
    palabras: ['cafeteria', 'cafeterias', 'postre', 'postres', 'pasteleria', 'panaderia', 'pan', 'heladeria', 'helado', 'desayuno', 'brunch', 'torta', 'cafe de especialidad'],
    subcategorias: [
      { id: 'cafeterias', nombre: 'Cafetería', palabras: ['cafe', 'cafeteria', 'brunch', 'desayuno'] },
      { id: 'pastelerias', nombre: 'Pastelería', palabras: ['pasteleria', 'postre', 'torta'] },
      { id: 'panaderias', nombre: 'Panadería', palabras: ['panaderia', 'pan'] },
      { id: 'heladerias', nombre: 'Heladería', palabras: ['heladeria', 'helado'] }
    ],
    aspectos: ['Sabor', 'Atención', 'Ambiente', 'Precio-calidad'],
    fotos: ['1501339847302-ac426a4a7cbb', '1509042239860-f550ce710b93', '1578985545062-69928b1d9587', '1495474472287-4d71bcdd2085']
  },
  {
    id: 'bares', tipo: 'lugar', nombre: 'Bares y noche', icono: 'copa', color: '#6114f0',
    lema: 'Bares, discotecas y peñas',
    palabras: ['bar', 'bares', 'discoteca', 'discotecas', 'pub', 'karaoke', 'cerveceria', 'cerveza', 'cocteleria', 'coctel', 'pisco sour', 'pena', 'penas', 'vida nocturna', 'fiesta', 'tragos'],
    subcategorias: [
      { id: 'bares', tipo: 'lugar', nombre: 'Bares', palabras: ['bar', 'pub', 'cocteleria', 'coctel', 'tragos'] },
      { id: 'discotecas', nombre: 'Discoteca', palabras: ['discoteca', 'fiesta'] },
      { id: 'cervecerias', nombre: 'Cervecería', palabras: ['cerveceria', 'cerveza', 'artesanal'] },
      { id: 'penas', nombre: 'Peña', palabras: ['pena', 'penas', 'musica criolla'] },
      { id: 'karaokes', nombre: 'Karaoke', palabras: ['karaoke'] }
    ],
    aspectos: ['Ambiente', 'Atención', 'Música', 'Precio-calidad'],
    fotos: ['1514933651103-005eec06c04b', '1470337458703-46ad1756a187', '1566417713940-fe7c737a9ef2']
  },
  {
    id: 'salud', tipo: 'lugar', nombre: 'Salud', icono: 'salud', color: '#6114f0',
    lema: 'Clínicas, dentistas y farmacias',
    palabras: ['salud', 'clinica', 'clinicas', 'hospital', 'medico', 'doctor', 'consultorio', 'dentista', 'odontologo', 'odontologia', 'farmacia', 'botica', 'laboratorio', 'analisis', 'oftalmologo', 'psicologo', 'emergencia', 'pediatra'],
    subcategorias: [
      { id: 'clinicas', nombre: 'Clínica', palabras: ['clinica', 'clinicas', 'hospital', 'emergencia'] },
      { id: 'dentistas', nombre: 'Dentista', palabras: ['dentista', 'odontologo', 'odontologia'] },
      { id: 'farmacias', nombre: 'Farmacia', palabras: ['farmacia', 'botica'] },
      { id: 'laboratorios', nombre: 'Laboratorio', palabras: ['laboratorio', 'analisis'] },
      { id: 'consultorios', nombre: 'Consultorio', palabras: ['consultorio', 'medico', 'doctor', 'psicologo', 'pediatra', 'oftalmologo'] },
      { id: 'hospitales', nombre: 'Hospital', palabras: ['hospital', 'essalud', 'minsa'] },
      { id: 'postas', nombre: 'Posta médica', palabras: ['posta', 'posta medica'] },
      { id: 'centros-salud', nombre: 'Centro de salud', palabras: ['centro de salud', 'policlinico'] },
      { id: 'opticas', nombre: 'Óptica', palabras: ['optica', 'lentes'] },
      { id: 'psicologos', nombre: 'Psicólogo', palabras: ['psicologo', 'psicologia', 'terapia'] },
      { id: 'fisioterapia', nombre: 'Fisioterapia', palabras: ['fisioterapia', 'rehabilitacion', 'terapia fisica'] }
    ],
    aspectos: ['Atención', 'Tiempo de espera', 'Limpieza', 'Precio-calidad'],
    fotos: ['1519494026892-80bbd2d6fd0d', '1629909613654-28e377c37b09', '1587854692152-cbe660dbde88', '1576091160550-2173dba999ef']
  },
  {
    id: 'belleza', tipo: 'lugar', nombre: 'Belleza y spa', icono: 'tijera', color: '#6114f0',
    lema: 'Salones, barberías y spas',
    palabras: ['belleza', 'salon', 'salon de belleza', 'peluqueria', 'barberia', 'barbero', 'spa', 'unas', 'manicure', 'pedicure', 'masaje', 'masajes', 'estetica', 'maquillaje', 'corte'],
    subcategorias: [
      { id: 'salones', nombre: 'Salón', palabras: ['salon', 'peluqueria', 'corte', 'maquillaje'] },
      { id: 'barberias', nombre: 'Barbería', palabras: ['barberia', 'barbero'] },
      { id: 'spas', nombre: 'Spa y masajes', palabras: ['spa', 'masaje', 'masajes'] },
      { id: 'unas', nombre: 'Uñas', palabras: ['unas', 'manicure', 'pedicure'] }
    ],
    aspectos: ['Resultado', 'Atención', 'Limpieza', 'Precio-calidad'],
    fotos: ['1560066984-138dadb4c035', '1503951914875-452162b0f3f1', '1544161515-4ab6ce6db874', '1580618672591-eb180b1a973f']
  },
  {
    id: 'deporte', tipo: 'lugar', nombre: 'Gimnasios', icono: 'pesa', color: '#6114f0',
    lema: 'Gyms, yoga y deportes',
    palabras: ['gimnasio', 'gimnasios', 'gym', 'crossfit', 'yoga', 'pilates', 'natacion', 'cancha', 'canchas', 'entrenamiento', 'box', 'funcional'],
    subcategorias: [
      { id: 'gyms', nombre: 'Gimnasio', palabras: ['gimnasio', 'gym', 'crossfit', 'funcional'] },
      { id: 'yoga', nombre: 'Yoga y pilates', palabras: ['yoga', 'pilates'] },
      { id: 'canchas', nombre: 'Cancha', palabras: ['cancha', 'futbol', 'grass'] }
    ],
    aspectos: ['Equipos', 'Atención', 'Limpieza', 'Precio-calidad'],
    fotos: ['1534438327276-14e5300c3a48', '1571019613454-1cb2f99b2d8b']
  },
  {
    id: 'educacion', tipo: 'lugar', nombre: 'Educación', icono: 'libro', color: '#6114f0',
    lema: 'Colegios, academias e institutos',
    palabras: ['educacion', 'colegio', 'colegios', 'academia', 'universidad', 'instituto', 'nido', 'cuna', 'preuniversitaria', 'idiomas', 'ingles', 'curso', 'cursos', 'escuela'],
    subcategorias: [
      { id: 'colegios', nombre: 'Colegio', palabras: ['colegio', 'colegios', 'escuela'] },
      { id: 'nidos', nombre: 'Nido y cuna', palabras: ['nido', 'cuna', 'inicial'] },
      { id: 'academias', nombre: 'Academia', palabras: ['academia', 'preuniversitaria', 'cursos', 'curso'] },
      { id: 'idiomas', nombre: 'Idioma', palabras: ['idiomas', 'ingles'] },
      { id: 'universidades', nombre: 'Universidad', palabras: ['universidad', 'unam', 'facultad'] },
      { id: 'institutos', nombre: 'Instituto', palabras: ['instituto', 'tecnico', 'senati'] },
      { id: 'escuelas-manejo', nombre: 'Escuela de manejo', palabras: ['escuela de manejo', 'brevete'] },
      { id: 'educacion-general', nombre: 'Educación', palabras: ['educacion', 'educativo', 'enseñanza', 'escuela', 'curso'] }
    ],
    aspectos: ['Enseñanza', 'Atención', 'Instalaciones', 'Precio-calidad'],
    fotos: ['1503676260728-1c00da094a0b', '1515488042361-ee00e0ddd4e4']
  },
  {
    id: 'tiendas', tipo: 'lugar', nombre: 'Tiendas', icono: 'bolsa', color: '#6114f0',
    lema: 'Supermercados, ropa y tecnología',
    palabras: ['tienda', 'tiendas', 'supermercado', 'mercado', 'bodega', 'minimarket', 'ropa', 'zapateria', 'zapatillas', 'celulares', 'ferreteria', 'libreria', 'centro comercial', 'mall', 'compras'],
    subcategorias: [
      { id: 'supermercados', nombre: 'Supermercado', palabras: ['supermercado', 'mercado', 'bodega', 'minimarket'] },
      { id: 'ropa', nombre: 'Ropa y calzado', palabras: ['ropa', 'zapateria', 'zapatillas', 'moda'] },
      { id: 'tecnologia', nombre: 'Tecnología', palabras: ['tecnologia', 'celulares', 'computadoras'] },
      { id: 'ferreterias', nombre: 'Ferretería', palabras: ['ferreteria'] },
      { id: 'mercados', nombre: 'Mercado', palabras: ['mercado', 'mercadillo'] },
      { id: 'bodegas', nombre: 'Bodega y minimarket', palabras: ['bodega', 'minimarket', 'tienda de abarrotes'] },
      { id: 'librerias', nombre: 'Librería', palabras: ['libreria', 'utiles'] },
      { id: 'mueblerias', nombre: 'Mueblería', palabras: ['muebleria', 'muebles'] },
      { id: 'celulares', nombre: 'Celular y accesorios', palabras: ['celular', 'celulares', 'accesorios'] }
    ],
    aspectos: ['Variedad', 'Atención', 'Precios', 'Orden'],
    fotos: ['1441986300917-64674bd600d8', '1542838132-92c53300491e']
  },
  {
    id: 'turismo', tipo: 'lugar', nombre: 'Turismo', icono: 'montana', color: '#6114f0',
    lema: 'Tours, agencias y experiencias',
    palabras: ['turismo', 'tour', 'tours', 'agencia de viajes', 'agencia', 'excursion', 'guia', 'aventura', 'canotaje', 'trekking', 'machu picchu', 'city tour', 'viaje', 'viajes', 'paseo'],
    subcategorias: [
      { id: 'tours', nombre: 'Tour', palabras: ['tour', 'tours', 'excursion', 'city tour', 'paseo'] },
      { id: 'agencias', nombre: 'Agencia de viaje', palabras: ['agencia de viajes', 'agencia', 'viajes'] },
      { id: 'aventura', nombre: 'Aventura', palabras: ['aventura', 'canotaje', 'trekking', 'parapente'] }
    ],
    aspectos: ['Experiencia', 'Guía', 'Puntualidad', 'Precio-calidad'],
    fotos: ['1526392060635-9d6019884377', '1531065208531-4036c0dba3ca', '1587595431973-160d0d94add1']
  },
  {
    id: 'mascotas', tipo: 'lugar', nombre: 'Mascotas', icono: 'huella', color: '#6114f0',
    lema: 'Veterinarias y pet shops',
    palabras: ['mascotas', 'mascota', 'veterinaria', 'veterinario', 'pet shop', 'petshop', 'grooming', 'bano de perros', 'perro', 'gato'],
    subcategorias: [
      { id: 'veterinarias', nombre: 'Veterinaria', palabras: ['veterinaria', 'veterinario'] },
      { id: 'petshops', nombre: 'Pet shop y grooming', palabras: ['pet shop', 'petshop', 'grooming', 'bano de perros'] }
    ],
    aspectos: ['Atención', 'Trato a la mascota', 'Limpieza', 'Precio-calidad'],
    fotos: ['1548199973-03cce0bbc87b', '1628009368231-7bb7cfcb0def']
  },
  {
    id: 'servicios', tipo: 'lugar', nombre: 'Servicios', icono: 'llave', color: '#6114f0',
    lema: 'Talleres, lavanderías y más',
    palabras: ['servicio', 'servicios', 'taller', 'mecanico', 'mecanica', 'lavanderia', 'gasfitero', 'electricista', 'cerrajero', 'abogado', 'notaria', 'inmobiliaria', 'mudanza', 'imprenta', 'lavado de autos'],
    subcategorias: [
      { id: 'talleres', nombre: 'Taller', palabras: ['taller', 'mecanico', 'mecanica', 'lavado de autos'] },
      { id: 'lavanderias', nombre: 'Lavandería', palabras: ['lavanderia'] },
      { id: 'hogar', nombre: 'Hogar', palabras: ['gasfitero', 'electricista', 'cerrajero', 'mudanza'] },
      { id: 'talleres-mecanicos', nombre: 'Taller mecánico', palabras: ['taller mecanico', 'mecanico', 'mecanica'] },
      { id: 'talleres-soldadura', nombre: 'Taller de soldadura', palabras: ['soldadura', 'soldador', 'taller de soldadura'] },
      { id: 'lavado-autos', nombre: 'Lavado de autos', palabras: ['lavado de autos', 'car wash', 'lavacar'] },
      { id: 'llanterias', nombre: 'Llantería', palabras: ['llanteria', 'llantas', 'vulcanizadora'] },
      { id: 'carpinterias', nombre: 'Carpintería', palabras: ['carpinteria', 'carpintero'] },
      { id: 'cerrajerias', nombre: 'Cerrajería', palabras: ['cerrajeria', 'cerrajero'] },
      { id: 'gasfiteria', nombre: 'Gasfitería', palabras: ['gasfitero', 'gasfiteria'] },
      { id: 'electricistas', nombre: 'Electricista', palabras: ['electricista', 'electricidad'] },
      { id: 'imprentas', nombre: 'Imprenta', palabras: ['imprenta', 'impresiones'] },
      { id: 'abogados', nombre: 'Abogado', palabras: ['abogado', 'estudio juridico'] },
      { id: 'notarias', nombre: 'Notaría', palabras: ['notaria', 'notario'] },
      { id: 'inmobiliarias', nombre: 'Inmobiliaria', palabras: ['inmobiliaria', 'alquiler', 'venta de casas'] },
      { id: 'costura', nombre: 'Costura y sastrería', palabras: ['costura', 'sastreria', 'sastre'] },
      { id: 'servicio-profesional', nombre: 'Servicio profesional', palabras: ['servicio profesional', 'profesional', 'consultoria', 'asesoria', 'contador', 'ingeniero', 'arquitecto', 'freelance'] }
    ],
    aspectos: ['Calidad', 'Puntualidad', 'Atención', 'Precio-calidad'],
    fotos: ['1486262715619-67b85e0b08d3', '1517677208171-0bc6725a3e60']
  },
  {
    id: 'transporte', tipo: 'lugar', nombre: 'Transporte', icono: 'bus', color: '#6114f0',
    lema: 'Buses, taxis y alquiler de autos',
    palabras: ['transporte', 'bus', 'buses', 'agencia de buses', 'terminal', 'taxi', 'rent a car', 'alquiler de autos', 'colectivo', 'pasaje', 'pasajes', 'van'],
    subcategorias: [
      { id: 'buses', nombre: 'Bus interprovincial', palabras: ['bus', 'buses', 'agencia de buses', 'terminal', 'pasaje'] },
      { id: 'autos', nombre: 'Alquiler de autos', palabras: ['rent a car', 'alquiler de autos'] },
      { id: 'taxis', nombre: 'Taxi', palabras: ['taxi', 'colectivo'] },
      { id: 'mototaxis', nombre: 'Mototaxi', palabras: ['mototaxi'] },
      { id: 'grifos', nombre: 'Grifo', palabras: ['grifo', 'gasolinera', 'combustible'] },
      { id: 'carga', nombre: 'Transporte de carga', palabras: ['carga', 'mudanza', 'courier'] }
    ],
    aspectos: ['Puntualidad', 'Comodidad', 'Seguridad', 'Precio-calidad'],
    fotos: ['1544620347-c4fd4a3d5957', '1449965408869-eaa3f722e40d']
  },
  {
    id: 'instituciones', tipo: 'lugar', nombre: 'Instituciones', icono: 'tienda', color: '#6114f0',
    lema: 'Municipalidades, comisarías y bancos',
    palabras: ['municipalidad', 'comisaria', 'banco', 'agencia bancaria', 'sunat', 'reniec', 'gobierno'],
    subcategorias: [
      { id: 'municipalidades', nombre: 'Municipalidad', palabras: ['municipalidad', 'municipio'] },
      { id: 'comisarias', nombre: 'Comisaría', palabras: ['comisaria', 'policia'] },
      { id: 'bancos', nombre: 'Banco', palabras: ['banco', 'agencia bancaria', 'cajero'] },
      { id: 'entidades', nombre: 'Entidad pública', palabras: ['sunat', 'reniec', 'sutran', 'gobierno regional'] }
    ],
    aspectos: ['Atención', 'Rapidez', 'Orden', 'Trato'],
    fotos: []
  },
  {
    id: 'personas', tipo: 'tema', sinUbicacion: true, nombre: 'Personas', icono: 'usuario', color: '#6114f0',
    lema: 'Figuras públicas, autores, influencers y más',
    palabras: ['persona', 'personaje', 'famoso', 'famosa', 'celebridad'],
    subcategorias: [
      { id: 'figura-publica', nombre: 'Figura pública', palabras: ['figura publica', 'famoso', 'celebridad', 'artista', 'actor', 'actriz', 'cantante'] },
      { id: 'autor', nombre: 'Autor', palabras: ['autor', 'autora', 'escritor', 'escritora'] },
      { id: 'influencer', nombre: 'Influencer', palabras: ['influencer', 'youtuber', 'tiktoker', 'creador de contenido', 'streamer'] },
      { id: 'politico', nombre: 'Político', palabras: ['politico', 'politica', 'congresista', 'alcalde', 'ministro', 'candidato'] },
      { id: 'empresario', nombre: 'Empresario', palabras: ['empresario', 'empresaria', 'emprendedor', 'ceo'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'numeros', tipo: 'tema', sinUbicacion: true, nombre: 'Número de celular', icono: 'telefono', color: '#6114f0',
    lema: 'Opina sobre un número: estafas, spam o confiable',
    palabras: ['numero', 'celular', 'telefono', 'whatsapp', 'llamada', 'estafa', 'spam', 'extorsion'],
    subcategorias: [
      { id: 'numero-celular', nombre: 'Número de celular', palabras: ['numero de celular', 'numero', 'celular', 'telefono', 'whatsapp', 'llamada', 'estafa', 'spam', 'extorsion'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'buscando', tipo: 'tema', nombre: 'Estoy buscando', icono: 'buscar', color: '#6114f0',
    lema: 'Pide recomendaciones a la comunidad',
    palabras: ['estoy buscando', 'busco', 'buscando', 'recomienden', 'recomendacion', 'necesito'],
    subcategorias: [
      { id: 'estoy-buscando', nombre: 'Estoy buscando', palabras: ['estoy buscando', 'busco', 'buscando', 'recomienden', 'recomendacion', 'necesito', 'donde encuentro'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'consulta-online', tipo: 'tema', sinUbicacion: true, nombre: 'Consulta online', icono: 'chat', color: '#6114f0',
    lema: 'Médicos, abogados, psicólogos y asesores por internet',
    palabras: ['consulta online', 'consulta virtual', 'online', 'virtual', 'videollamada', 'telemedicina', 'asesoria online'],
    subcategorias: [
      { id: 'consulta-online', nombre: 'Consulta online', palabras: ['consulta online', 'consulta virtual', 'online', 'virtual', 'videollamada', 'telemedicina', 'medico online', 'abogado online', 'psicologo online', 'asesoria online'] }
    ],
    aspectos: [], fotos: []
  },
  // ---------- EMERGENCIAS: avisos urgentes de la comunidad (con ubicación) ----------
  {
    id: 'emergencias', tipo: 'lugar', nombre: 'Emergencias', icono: 'alerta', color: '#6114f0',
    lema: 'Avisos urgentes de tu zona',
    palabras: ['emergencia', 'emergencias', 'urgente', 'alerta', 'perdido', 'perdida', 'extraviado', 'extraviada', 'desaparecido', 'desaparecida'],
    subcategorias: [
      { id: 'mascota-perdida', nombre: 'Mascota perdida', icono: 'huella', palabras: ['perrito perdido', 'perro perdido', 'gato perdido', 'gatito perdido', 'mascota perdida', 'mascota extraviada', 'perdido', 'perdida', 'extraviado'] },
      { id: 'persona-desaparecida', nombre: 'Persona desaparecida', icono: 'usuario', palabras: ['desaparecido', 'desaparecida', 'persona desaparecida', 'se busca', 'buscamos a'] },
      { id: 'accidente', nombre: 'Accidente', icono: 'auto', palabras: ['accidente', 'choque', 'atropello', 'volcadura'] },
      { id: 'incendio', nombre: 'Incendio', icono: 'llama', palabras: ['incendio', 'fuego', 'humo', 'quema'] },
      { id: 'robo', nombre: 'Robo e inseguridad', icono: 'candado', palabras: ['robo', 'asalto', 'robaron', 'inseguridad', 'delincuencia', 'raqueteo'] },
      { id: 'desastre', nombre: 'Desastre natural', icono: 'nube', palabras: ['huaico', 'sismo', 'temblor', 'terremoto', 'inundacion', 'lluvias', 'desborde', 'deslizamiento'] },
      { id: 'donacion', nombre: 'Donación de sangre y salud', icono: 'gota', palabras: ['donacion de sangre', 'donantes', 'sangre', 'urgencia medica', 'necesita sangre'] },
      { id: 'corte', nombre: 'Corte de agua o luz', icono: 'rayo', palabras: ['corte de agua', 'corte de luz', 'apagon', 'sin agua', 'sin luz'] }
    ],
    aspectos: [], fotos: []
  },
  // ---------- OTROS: cuando no encuentra su categoría ----------
  {
    id: 'otros', tipo: 'lugar', nombre: 'Otros', icono: 'otros', color: '#6114f0',
    lema: 'Lo que no está en ninguna categoría',
    palabras: ['otros', 'otro', 'otra', 'varios', 'ninguna'],
    subcategorias: [{ id: 'otros', nombre: 'Otros', palabras: ['otros', 'otro'] }],
    aspectos: [], fotos: []
  }
]

// Características que se pueden filtrar
export const ATRIBUTOS = {
  wifi: 'Wifi', piscina: 'Piscina', desayuno: 'Desayuno incluido', estacionamiento: 'Estacionamiento',
  mascotas: 'Pet friendly', vista: 'Vista al mar', delivery: 'Delivery', reservas: 'Reservas',
  accesible: 'Accesible', aire: 'Aire acondicionado', '24h': 'Abierto 24 h', terraza: 'Terraza',
  tarjeta: 'Acepta tarjeta', vegano: 'Opciones veganas', ninos: 'Zona para niños', spa: 'Spa'
}

export const CIUDADES = ['Lima', 'Cusco', 'Arequipa', 'Trujillo', 'Piura', 'Máncora', 'Paracas', 'Iquitos', 'Chiclayo', 'Cañete', 'Puno', 'Huaraz', 'Abancay', 'Ayacucho', 'Cajamarca', 'Cerro de Pasco', 'Chachapoyas', 'Huancavelica', 'Huancayo', 'Huánuco', 'Ica', 'Moquegua', 'Pucallpa', 'Puerto Maldonado', 'Tacna', 'Tarapoto', 'Tumbes']

// Diccionario tipo → ícono (p. ej. «Libro» → libro, «Serie» → tv). Si falta, se usa el de la categoría. No se elige a mano.
const ICONO_SUB = {
  dias: 'calendario', clima: 'sol', ciudad: 'edificio', platos: 'plato', bebidas: 'vaso',
  cine: 'pelicula', series: 'tv', musica: 'musica', libros: 'libro', digital: 'celular', futbol: 'balon', debates: 'chat', peru: 'montana',
  hoteles: 'edificio', hostales: 'cama', resorts: 'palmera', apart: 'edificio', lodges: 'arbol', hostels: 'mochila', glamping: 'carpa',
  cevicherias: 'pescado', pollerias: 'pollo', chifas: 'plato', criolla: 'plato', parrillas: 'llama', pizzerias: 'pizza', nikkei: 'pescado',
  vegetariano: 'hoja', 'restaurantes-varios': 'cubiertos', picanterias: 'llama', anticucherias: 'llama', hamburgueserias: 'hamburguesa',
  'comida-rapida': 'hamburguesa', sangucherias: 'pan', menu: 'plato',
  cafeterias: 'cafe', pastelerias: 'torta', panaderias: 'pan', heladerias: 'helado',
  bares: 'copa', discotecas: 'musica', cervecerias: 'cerveza', penas: 'musica', karaokes: 'microfono',
  clinicas: 'hospital', dentistas: 'diente', farmacias: 'pastilla', laboratorios: 'matraz', consultorios: 'estetoscopio', hospitales: 'hospital',
  postas: 'salud', 'centros-salud': 'salud', opticas: 'lentes', psicologos: 'chat', fisioterapia: 'salud',
  salones: 'tijera', barberias: 'tijera', spas: 'hoja', unas: 'tijera',
  gyms: 'pesa', yoga: 'hoja', canchas: 'balon',
  colegios: 'escuela', nidos: 'escuela', academias: 'libro', idiomas: 'globo', universidades: 'birrete', institutos: 'birrete',
  'escuelas-manejo': 'auto', 'educacion-general': 'libro',
  supermercados: 'carrito', ropa: 'camiseta', tecnologia: 'chip', ferreterias: 'martillo', mercados: 'carrito', bodegas: 'bolsa',
  librerias: 'libro', mueblerias: 'sofa', celulares: 'celular',
  tours: 'brujula', agencias: 'maleta', aventura: 'montana', veterinarias: 'huella', petshops: 'huella',
  talleres: 'llave', lavanderias: 'lavadora', hogar: 'inicio', 'talleres-mecanicos': 'llave', 'talleres-soldadura': 'rayo', 'lavado-autos': 'auto',
  llanterias: 'llanta', carpinterias: 'martillo', cerrajerias: 'llave', gasfiteria: 'gota', electricistas: 'rayo', imprentas: 'documento',
  abogados: 'balanza', notarias: 'documento', inmobiliarias: 'inicio', costura: 'tijera', 'servicio-profesional': 'maletin',
  buses: 'bus', autos: 'auto', taxis: 'auto', mototaxis: 'auto', grifos: 'grifo', carga: 'camion',
  municipalidades: 'edificio', comisarias: 'escudo', bancos: 'banco', entidades: 'edificio',
  'figura-publica': 'estrella', autor: 'libro', influencer: 'camara', politico: 'microfono', empresario: 'maletin',
  'numero-celular': 'telefono', 'estoy-buscando': 'buscar', 'consulta-online': 'chat'
}
for (const c of CATEGORIAS) for (const s of c.subcategorias) s.icono ||= ICONO_SUB[s.id] || c.icono

export const categoriaPorId = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]))
export const subcategoria = (catId, subId) => categoriaPorId[catId]?.subcategorias.find(s => s.id === subId)
// Lo que se muestra de una página: su tipo concreto (p. ej. «Libro») y su ícono (el de la subcategoría si tiene uno propio)
export const tipoDe = n => n ? subcategoria(n.categoria, n.sub)?.nombre || categoriaPorId[n.categoria]?.nombre || '' : ''
// Ícono de una página: siempre el de su tipo/categoría
export const iconoDe = n => n ? subcategoria(n.categoria, n.sub)?.icono || categoriaPorId[n.categoria]?.icono || 'estrella' : 'estrella'

export const TEMAS = CATEGORIAS.filter(c => c.tipo === 'tema')
export const LUGARES = CATEGORIAS.filter(c => c.tipo === 'lugar')
