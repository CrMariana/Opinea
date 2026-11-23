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
      { id: 'platos', nombre: 'Platos', palabras: ['platos', 'plato'] },
      { id: 'bebidas', nombre: 'Bebidas', palabras: ['bebidas', 'bebida'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'entretenimiento', tipo: 'tema', nombre: 'Cine, series y música', icono: 'pelicula', color: '#6114f0',
    lema: 'Lo que ves, escuchas y lees',
    palabras: ['cine', 'pelicula', 'peliculas', 'series', 'serie', 'musica', 'conciertos', 'concierto', 'libros', 'libro', 'entretenimiento'],
    subcategorias: [
      { id: 'cine', nombre: 'Cine', palabras: ['cine', 'pelicula', 'peliculas'] },
      { id: 'series', nombre: 'Series', palabras: ['series', 'serie'] },
      { id: 'musica', nombre: 'Música', palabras: ['musica', 'conciertos', 'concierto'] },
      { id: 'libros', nombre: 'Libros', palabras: ['libros', 'libro', 'leer'] }
    ],
    aspectos: [], fotos: []
  },
  {
    id: 'tecnologia', tipo: 'tema', nombre: 'Tecnología', icono: 'chip', color: '#6114f0',
    lema: 'Apps, redes e inteligencia artificial',
    palabras: ['tecnologia', 'apps', 'app', 'redes sociales', 'internet', 'ia', 'inteligencia artificial'],
    subcategorias: [{ id: 'digital', nombre: 'Vida digital', palabras: ['apps', 'redes'] }],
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
    subcategorias: [{ id: 'debates', nombre: 'Debates', palabras: ['debate', 'debates'] }],
    aspectos: [], fotos: []
  },
  {
    id: 'destinos', tipo: 'tema', nombre: 'Destinos', icono: 'montana', color: '#6114f0',
    lema: 'Lugares para conocer',
    palabras: ['destino', 'destinos', 'lugares para visitar', 'conocer'],
    subcategorias: [{ id: 'peru', nombre: 'Perú', palabras: ['peru'] }],
    aspectos: [], fotos: []
  },

  // ---------- LUGARES Y NEGOCIOS ----------
  {
    id: 'hospedaje', tipo: 'lugar', nombre: 'Hospedaje', icono: 'cama', color: '#6114f0',
    lema: 'Hoteles, hostales, resorts y más',
    palabras: ['hotel', 'hoteles', 'hostal', 'hostales', 'hospedaje', 'hospedajes', 'alojamiento', 'resort', 'resorts', 'apart hotel', 'aparthotel', 'lodge', 'ecolodge', 'posada', 'albergue', 'hostel', 'bnb', 'b&b', 'casa de huespedes', 'glamping', 'bungalow', 'cabana', 'cabanas', 'dormir', 'habitacion', 'cuarto', 'suite', 'motel', 'boutique'],
    subcategorias: [
      { id: 'hoteles', nombre: 'Hoteles', palabras: ['hotel', 'hoteles', 'boutique', 'suite'] },
      { id: 'hostales', nombre: 'Hostales', palabras: ['hostal', 'hostales', 'posada', 'casa de huespedes'] },
      { id: 'resorts', nombre: 'Resorts', palabras: ['resort', 'resorts', 'todo incluido'] },
      { id: 'apart', nombre: 'Apart hotel', palabras: ['apart hotel', 'aparthotel', 'departamento'] },
      { id: 'lodges', nombre: 'Lodges y ecolodges', palabras: ['lodge', 'ecolodge', 'selva'] },
      { id: 'hostels', nombre: 'Hostels y albergues', palabras: ['hostel', 'albergue', 'mochilero'] },
      { id: 'glamping', nombre: 'Glamping y cabañas', palabras: ['glamping', 'bungalow', 'cabana', 'cabanas'] }
    ],
    aspectos: ['Limpieza', 'Atención', 'Comodidad', 'Ubicación', 'Precio-calidad'],
    fotos: ['1566073771259-6a8506099945', '1542314831-068cd1dbfeeb', '1551882547-ff40c63fe5fa', '1520250497591-112f2f40a3f4', '1582719478250-c89cae4dc85b', '1590490360182-c33d57733427', '1571896349842-33c89424de2d', '1611892440504-42a792e24d32', '1584132967334-10e028bd69f7', '1445019980597-93fa8acb246c']
  },
  {
    id: 'restaurantes', tipo: 'lugar', nombre: 'Restaurantes', icono: 'cubiertos', color: '#6114f0',
    lema: 'Cevicherías, pollerías, chifas y más',
    palabras: ['restaurante', 'restaurantes', 'comer', 'almuerzo', 'cena', 'menu', 'cevicheria', 'ceviche', 'polleria', 'pollo', 'pollo a la brasa', 'chifa', 'pizzeria', 'pizza', 'parrilla', 'parrillas', 'anticucho', 'anticuchos', 'sushi', 'nikkei', 'criollo', 'comida criolla', 'marino', 'mariscos', 'hamburguesa', 'vegetariano', 'vegano', 'buffet', 'carne', 'lomo saltado'],
    subcategorias: [
      { id: 'cevicherias', nombre: 'Cevicherías', palabras: ['cevicheria', 'ceviche', 'marino', 'mariscos'] },
      { id: 'pollerias', nombre: 'Pollerías', palabras: ['polleria', 'pollo', 'pollo a la brasa'] },
      { id: 'chifas', nombre: 'Chifas', palabras: ['chifa', 'chaufa', 'wantan'] },
      { id: 'criolla', nombre: 'Comida criolla', palabras: ['criollo', 'comida criolla', 'lomo saltado', 'menu'] },
      { id: 'parrillas', nombre: 'Parrillas', palabras: ['parrilla', 'parrillas', 'carne', 'anticucho', 'anticuchos'] },
      { id: 'pizzerias', nombre: 'Pizzerías', palabras: ['pizzeria', 'pizza'] },
      { id: 'nikkei', nombre: 'Nikkei y sushi', palabras: ['sushi', 'nikkei', 'maki'] },
      { id: 'vegetariano', nombre: 'Vegetariano', palabras: ['vegetariano', 'vegano', 'saludable'] },
      { id: 'restaurantes-varios', nombre: 'Restaurantes', palabras: ['restaurante', 'restaurant', 'comida'] },
      { id: 'picanterias', nombre: 'Picanterías', palabras: ['picanteria', 'picante', 'chupe'] },
      { id: 'anticucherias', nombre: 'Anticucherías', palabras: ['anticucheria', 'anticucho', 'pancita'] },
      { id: 'hamburgueserias', nombre: 'Hamburgueserías', palabras: ['hamburgueseria', 'hamburguesa', 'burger'] },
      { id: 'comida-rapida', nombre: 'Comida rápida', palabras: ['comida rapida', 'fast food', 'salchipapa'] },
      { id: 'sangucherias', nombre: 'Sangucherías', palabras: ['sangucheria', 'sanguche', 'sandwich'] },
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
      { id: 'cafeterias', nombre: 'Cafeterías', palabras: ['cafe', 'cafeteria', 'brunch', 'desayuno'] },
      { id: 'pastelerias', nombre: 'Pastelerías', palabras: ['pasteleria', 'postre', 'torta'] },
      { id: 'panaderias', nombre: 'Panaderías', palabras: ['panaderia', 'pan'] },
      { id: 'heladerias', nombre: 'Heladerías', palabras: ['heladeria', 'helado'] }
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
      { id: 'discotecas', nombre: 'Discotecas', palabras: ['discoteca', 'fiesta'] },
      { id: 'cervecerias', nombre: 'Cervecerías', palabras: ['cerveceria', 'cerveza', 'artesanal'] },
      { id: 'penas', nombre: 'Peñas', palabras: ['pena', 'penas', 'musica criolla'] },
      { id: 'karaokes', nombre: 'Karaokes', palabras: ['karaoke'] }
    ],
    aspectos: ['Ambiente', 'Atención', 'Música', 'Precio-calidad'],
    fotos: ['1514933651103-005eec06c04b', '1470337458703-46ad1756a187', '1566417713940-fe7c737a9ef2']
  },
  {
    id: 'salud', tipo: 'lugar', nombre: 'Salud', icono: 'salud', color: '#6114f0',
    lema: 'Clínicas, dentistas y farmacias',
    palabras: ['salud', 'clinica', 'clinicas', 'hospital', 'medico', 'doctor', 'consultorio', 'dentista', 'odontologo', 'odontologia', 'farmacia', 'botica', 'laboratorio', 'analisis', 'oftalmologo', 'psicologo', 'emergencia', 'pediatra'],
    subcategorias: [
      { id: 'clinicas', nombre: 'Clínicas', palabras: ['clinica', 'clinicas', 'hospital', 'emergencia'] },
      { id: 'dentistas', nombre: 'Dentistas', palabras: ['dentista', 'odontologo', 'odontologia'] },
      { id: 'farmacias', nombre: 'Farmacias', palabras: ['farmacia', 'botica'] },
      { id: 'laboratorios', nombre: 'Laboratorios', palabras: ['laboratorio', 'analisis'] },
      { id: 'consultorios', nombre: 'Consultorios', palabras: ['consultorio', 'medico', 'doctor', 'psicologo', 'pediatra', 'oftalmologo'] },
      { id: 'hospitales', nombre: 'Hospitales', palabras: ['hospital', 'essalud', 'minsa'] },
      { id: 'postas', nombre: 'Postas médicas', palabras: ['posta', 'posta medica'] },
      { id: 'centros-salud', nombre: 'Centros de salud', palabras: ['centro de salud', 'policlinico'] },
      { id: 'opticas', nombre: 'Ópticas', palabras: ['optica', 'lentes'] },
      { id: 'psicologos', nombre: 'Psicólogos', palabras: ['psicologo', 'psicologia', 'terapia'] },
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
      { id: 'salones', nombre: 'Salones', palabras: ['salon', 'peluqueria', 'corte', 'maquillaje'] },
      { id: 'barberias', nombre: 'Barberías', palabras: ['barberia', 'barbero'] },
      { id: 'spas', nombre: 'Spas y masajes', palabras: ['spa', 'masaje', 'masajes'] },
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
      { id: 'gyms', nombre: 'Gimnasios', palabras: ['gimnasio', 'gym', 'crossfit', 'funcional'] },
      { id: 'yoga', nombre: 'Yoga y pilates', palabras: ['yoga', 'pilates'] },
      { id: 'canchas', nombre: 'Canchas', palabras: ['cancha', 'futbol', 'grass'] }
    ],
    aspectos: ['Equipos', 'Atención', 'Limpieza', 'Precio-calidad'],
    fotos: ['1534438327276-14e5300c3a48', '1571019613454-1cb2f99b2d8b']
  },
  {
    id: 'educacion', tipo: 'lugar', nombre: 'Educación', icono: 'libro', color: '#6114f0',
    lema: 'Colegios, academias e institutos',
    palabras: ['educacion', 'colegio', 'colegios', 'academia', 'universidad', 'instituto', 'nido', 'cuna', 'preuniversitaria', 'idiomas', 'ingles', 'curso', 'cursos', 'escuela'],
    subcategorias: [
      { id: 'colegios', nombre: 'Colegios', palabras: ['colegio', 'colegios', 'escuela'] },
      { id: 'nidos', nombre: 'Nidos y cunas', palabras: ['nido', 'cuna', 'inicial'] },
      { id: 'academias', nombre: 'Academias', palabras: ['academia', 'preuniversitaria', 'cursos', 'curso'] },
      { id: 'idiomas', nombre: 'Idiomas', palabras: ['idiomas', 'ingles'] },
      { id: 'universidades', nombre: 'Universidades', palabras: ['universidad', 'unam', 'facultad'] },
      { id: 'institutos', nombre: 'Institutos', palabras: ['instituto', 'tecnico', 'senati'] },
      { id: 'escuelas-manejo', nombre: 'Escuelas de manejo', palabras: ['escuela de manejo', 'brevete'] }
    ],
    aspectos: ['Enseñanza', 'Atención', 'Instalaciones', 'Precio-calidad'],
    fotos: ['1503676260728-1c00da094a0b', '1515488042361-ee00e0ddd4e4']
  },
  {
    id: 'tiendas', tipo: 'lugar', nombre: 'Tiendas', icono: 'bolsa', color: '#6114f0',
    lema: 'Supermercados, ropa y tecnología',
    palabras: ['tienda', 'tiendas', 'supermercado', 'mercado', 'bodega', 'minimarket', 'ropa', 'zapateria', 'zapatillas', 'celulares', 'ferreteria', 'libreria', 'centro comercial', 'mall', 'compras'],
    subcategorias: [
      { id: 'supermercados', nombre: 'Supermercados', palabras: ['supermercado', 'mercado', 'bodega', 'minimarket'] },
      { id: 'ropa', nombre: 'Ropa y calzado', palabras: ['ropa', 'zapateria', 'zapatillas', 'moda'] },
      { id: 'tecnologia', nombre: 'Tecnología', palabras: ['tecnologia', 'celulares', 'computadoras'] },
      { id: 'ferreterias', nombre: 'Ferreterías', palabras: ['ferreteria'] },
      { id: 'mercados', nombre: 'Mercados', palabras: ['mercado', 'mercadillo'] },
      { id: 'bodegas', nombre: 'Bodegas y minimarkets', palabras: ['bodega', 'minimarket', 'tienda de abarrotes'] },
      { id: 'librerias', nombre: 'Librerías', palabras: ['libreria', 'utiles'] },
      { id: 'mueblerias', nombre: 'Mueblerías', palabras: ['muebleria', 'muebles'] },
      { id: 'celulares', nombre: 'Celulares y accesorios', palabras: ['celular', 'celulares', 'accesorios'] }
    ],
    aspectos: ['Variedad', 'Atención', 'Precios', 'Orden'],
    fotos: ['1441986300917-64674bd600d8', '1542838132-92c53300491e']
  },
  {
    id: 'turismo', tipo: 'lugar', nombre: 'Turismo', icono: 'montana', color: '#6114f0',
    lema: 'Tours, agencias y experiencias',
    palabras: ['turismo', 'tour', 'tours', 'agencia de viajes', 'agencia', 'excursion', 'guia', 'aventura', 'canotaje', 'trekking', 'machu picchu', 'city tour', 'viaje', 'viajes', 'paseo'],
    subcategorias: [
      { id: 'tours', nombre: 'Tours', palabras: ['tour', 'tours', 'excursion', 'city tour', 'paseo'] },
      { id: 'agencias', nombre: 'Agencias de viaje', palabras: ['agencia de viajes', 'agencia', 'viajes'] },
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
      { id: 'veterinarias', nombre: 'Veterinarias', palabras: ['veterinaria', 'veterinario'] },
      { id: 'petshops', nombre: 'Pet shops y grooming', palabras: ['pet shop', 'petshop', 'grooming', 'bano de perros'] }
    ],
    aspectos: ['Atención', 'Trato a la mascota', 'Limpieza', 'Precio-calidad'],
    fotos: ['1548199973-03cce0bbc87b', '1628009368231-7bb7cfcb0def']
  },
  {
    id: 'servicios', tipo: 'lugar', nombre: 'Servicios', icono: 'llave', color: '#6114f0',
    lema: 'Talleres, lavanderías y más',
    palabras: ['servicio', 'servicios', 'taller', 'mecanico', 'mecanica', 'lavanderia', 'gasfitero', 'electricista', 'cerrajero', 'abogado', 'notaria', 'inmobiliaria', 'mudanza', 'imprenta', 'lavado de autos'],
    subcategorias: [
      { id: 'talleres', nombre: 'Talleres', palabras: ['taller', 'mecanico', 'mecanica', 'lavado de autos'] },
      { id: 'lavanderias', nombre: 'Lavanderías', palabras: ['lavanderia'] },
      { id: 'hogar', nombre: 'Hogar', palabras: ['gasfitero', 'electricista', 'cerrajero', 'mudanza'] },
      { id: 'talleres-mecanicos', nombre: 'Talleres mecánicos', palabras: ['taller mecanico', 'mecanico', 'mecanica'] },
      { id: 'talleres-soldadura', nombre: 'Talleres de soldadura', palabras: ['soldadura', 'soldador', 'taller de soldadura'] },
      { id: 'lavado-autos', nombre: 'Lavado de autos', palabras: ['lavado de autos', 'car wash', 'lavacar'] },
      { id: 'llanterias', nombre: 'Llanterías', palabras: ['llanteria', 'llantas', 'vulcanizadora'] },
      { id: 'carpinterias', nombre: 'Carpinterías', palabras: ['carpinteria', 'carpintero'] },
      { id: 'cerrajerias', nombre: 'Cerrajerías', palabras: ['cerrajeria', 'cerrajero'] },
      { id: 'gasfiteria', nombre: 'Gasfitería', palabras: ['gasfitero', 'gasfiteria'] },
      { id: 'electricistas', nombre: 'Electricistas', palabras: ['electricista', 'electricidad'] },
      { id: 'imprentas', nombre: 'Imprentas', palabras: ['imprenta', 'impresiones'] },
      { id: 'abogados', nombre: 'Abogados', palabras: ['abogado', 'estudio juridico'] },
      { id: 'notarias', nombre: 'Notarías', palabras: ['notaria', 'notario'] },
      { id: 'inmobiliarias', nombre: 'Inmobiliarias', palabras: ['inmobiliaria', 'alquiler', 'venta de casas'] },
      { id: 'costura', nombre: 'Costura y sastrería', palabras: ['costura', 'sastreria', 'sastre'] }
    ],
    aspectos: ['Calidad', 'Puntualidad', 'Atención', 'Precio-calidad'],
    fotos: ['1486262715619-67b85e0b08d3', '1517677208171-0bc6725a3e60']
  },
  {
    id: 'transporte', tipo: 'lugar', nombre: 'Transporte', icono: 'bus', color: '#6114f0',
    lema: 'Buses, taxis y alquiler de autos',
    palabras: ['transporte', 'bus', 'buses', 'agencia de buses', 'terminal', 'taxi', 'rent a car', 'alquiler de autos', 'colectivo', 'pasaje', 'pasajes', 'van'],
    subcategorias: [
      { id: 'buses', nombre: 'Buses interprovinciales', palabras: ['bus', 'buses', 'agencia de buses', 'terminal', 'pasaje'] },
      { id: 'autos', nombre: 'Alquiler de autos', palabras: ['rent a car', 'alquiler de autos'] },
      { id: 'taxis', nombre: 'Taxis', palabras: ['taxi', 'colectivo'] },
      { id: 'mototaxis', nombre: 'Mototaxis', palabras: ['mototaxi'] },
      { id: 'grifos', nombre: 'Grifos', palabras: ['grifo', 'gasolinera', 'combustible'] },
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
      { id: 'municipalidades', nombre: 'Municipalidades', palabras: ['municipalidad', 'municipio'] },
      { id: 'comisarias', nombre: 'Comisarías', palabras: ['comisaria', 'policia'] },
      { id: 'bancos', nombre: 'Bancos', palabras: ['banco', 'agencia bancaria', 'cajero'] },
      { id: 'entidades', nombre: 'Entidades públicas', palabras: ['sunat', 'reniec', 'sutran', 'gobierno regional'] }
    ],
    aspectos: ['Atención', 'Rapidez', 'Orden', 'Trato'],
    fotos: []
  },
  {
    id: 'personas', tipo: 'tema', nombre: 'Personas', icono: 'usuario', color: '#6114f0',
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
  }
]

// Características que se pueden filtrar
export const ATRIBUTOS = {
  wifi: 'Wifi', piscina: 'Piscina', desayuno: 'Desayuno incluido', estacionamiento: 'Estacionamiento',
  mascotas: 'Pet friendly', vista: 'Vista al mar', delivery: 'Delivery', reservas: 'Reservas',
  accesible: 'Accesible', aire: 'Aire acondicionado', '24h': 'Abierto 24 h', terraza: 'Terraza',
  tarjeta: 'Acepta tarjeta', vegano: 'Opciones veganas', ninos: 'Zona para niños', spa: 'Spa'
}

export const CIUDADES = ['Lima', 'Cusco', 'Arequipa', 'Trujillo', 'Piura', 'Máncora', 'Paracas', 'Iquitos', 'Chiclayo', 'Cañete', 'Puno', 'Huaraz']

export const categoriaPorId = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]))
export const subcategoria = (catId, subId) => categoriaPorId[catId]?.subcategorias.find(s => s.id === subId)

export const TEMAS = CATEGORIAS.filter(c => c.tipo === 'tema')
export const LUGARES = CATEGORIAS.filter(c => c.tipo === 'lugar')
