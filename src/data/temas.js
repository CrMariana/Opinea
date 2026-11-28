// Temas de ejemplo: en Opinea se opina de todo, no solo de negocios.
// [id, nombre, categoria, sub, descripcion, nota base, nº de opiniones, opiniones [estrellas, texto]]
// Ciudad de los temas que son de un lugar concreto (los demás son de todo el Perú)
// Debates VS: dos opciones; `votos` y `opiniones` de ejemplo de la comunidad (personas que no están en la demo)
export const DEBATES_VS = {
  t10: { opciones: ['Con piña', 'Sin piña'], votos: [1032, 1394], opiniones: 1187 },
  t27: { opciones: ['Ceviche', 'Lomo saltado'], votos: [1464, 884], opiniones: 1056 }
}
export const CIUDAD_TEMA = { t5: 'Lima', t6: 'Lima', t20: 'Cusco', t21: 'Piura', t23: 'Lima' }

export const TEMAS_INICIALES = [
  ['t1', 'Los lunes', 'vida', 'dias', 'El día que todos aman odiar.', 2.1, 1843, [
    [1, 'Odio los lunes. El despertador suena más fuerte ese día, estoy seguro.'],
    [2, 'El café ayuda, pero no lo suficiente.'],
    [4, 'Opinión impopular: me gustan, es empezar de cero.'],
    [1, 'Deberían ser parte del fin de semana.']]],
  ['t2', 'Los viernes', 'vida', 'dias', 'La meta de toda la semana.', 4.8, 1520, [
    [5, 'Mejor día de la semana, sin discusión.'],
    [5, 'Hasta el tráfico se siente distinto un viernes.'],
    [4, 'Lo único malo es que se pasan volando.']]],
  ['t3', 'Madrugar', 'vida', 'dias', 'Levantarse antes de que salga el sol.', 2.4, 760, [
    [2, 'Rinde el día, pero mi cuerpo no está de acuerdo.'],
    [4, 'Ver el amanecer lo compensa todo.'],
    [1, 'Cinco minutitos más… siempre.']]],
  ['t4', 'El verano', 'vida', 'clima', 'Sol, playa y helados.', 4.6, 2310, [
    [5, 'Playa, ceviche y sol. No se puede pedir más.'],
    [3, 'El calor en el bus a las 6 p. m. es otro nivel.'],
    [5, 'Mi estación favorita, todo el mundo anda de buen humor.'],
    [4, 'Perfecto, menos por los zancudos.']]],
  ['t5', 'El invierno de Lima', 'vida', 'clima', 'Cielo gris y garúa por meses.', 2.6, 980, [
    [2, 'La garúa no moja pero tampoco deja secar la ropa.'],
    [3, 'Ideal para quedarse en casa con un chocolate caliente.'],
    [2, 'Cinco meses sin ver el sol.']]],
  ['t6', 'El tráfico de Lima', 'vida', 'ciudad', 'Horas de vida en la Vía Expresa.', 1.4, 3104, [
    [1, 'Dos horas para 10 kilómetros. Sin comentarios.'],
    [1, 'Ya me sé todos los podcasts de memoria.'],
    [2, 'Los domingos casi se puede vivir.']]],
  ['t7', 'El ceviche', 'comida', 'platos', 'El plato bandera.', 4.9, 2890, [
    [5, 'Patrimonio de la humanidad, ojalá lo declaren.'],
    [5, 'Con su leche de tigre y un chilcano, felicidad absoluta.'],
    [4, 'Solo de mediodía. En la noche, nunca.']]],
  ['t8', 'El pan con chicharrón', 'comida', 'platos', 'El desayuno de domingo.', 4.7, 1340, [
    [5, 'Con camote y salsa criolla, el mejor desayuno del mundo.'],
    [4, 'Delicioso, pero después no me puedo mover.']]],
  ['t9', 'El café de las mañanas', 'comida', 'bebidas', 'El combustible del día.', 4.5, 1210, [
    [5, 'Sin café no soy persona.'],
    [4, 'Mejor si es peruano y recién pasado.']]],
  // Debate VS: en vez de estrellas, cada opinión elige una de las dos opciones ([opción, texto]); ver DEBATES_VS
  ['t10', 'Pizza con piña VS Pizza sin piña', 'ideas', 'debates', 'El debate que divide familias.', 2.9, 2210, [
    [0, 'Dulce y salado: combinación perfecta. Que no me juzguen.'],
    [1, 'La piña no va en la pizza. Fin del debate.'],
    [1, 'Respeto a quien la pide, pero la pizza clásica no se toca.'],
    [0, 'La probé por obligación y ahora es mi favorita.']]],
  ['t27', 'Ceviche VS Lomo saltado', 'ideas', 'debates', '¿Cuál es el plato bandera?', 0, 0, [
    [0, 'El ceviche es el Perú en un plato. Fresco, ácido y con su leche de tigre.'],
    [1, 'Lomo saltado con sus papas fritas y arroz. Nada lo supera.'],
    [0, 'Ceviche de mediodía frente al mar, no hay discusión.']]],
  ['t11', 'Trabajar desde casa', 'ideas', 'debates', 'Home office: ¿bendición o trampa?', 4.2, 1630, [
    [5, 'Cero tráfico y almuerzo casero. Para siempre.'],
    [3, 'Extraño a los compañeros y la pausa del café.'],
    [4, 'Productivo, si logras separar el trabajo de la casa.']]],
  ['t12', 'Ir al cine', 'entretenimiento', 'cine', 'Pantalla grande y canchita.', 4.1, 870, [
    [5, 'Nada reemplaza la pantalla gigante.'],
    [3, 'La canchita cuesta más que la entrada.']]],
  ['t13', 'Ver series de maratón', 'entretenimiento', 'series', 'Un capítulo más y me duermo.', 4.3, 1450, [
    [5, 'Mejor plan de fin de semana.'],
    [3, 'Terminas a las 3 a. m. preguntándote qué hiciste con tu vida.']]],
  ['t14', 'Los conciertos en vivo', 'entretenimiento', 'musica', 'Música, multitud y emoción.', 4.6, 990, [
    [5, 'La energía de cantar con miles de personas no tiene precio.'],
    [4, 'Lo malo es salir del estadio.']]],
  ['t15', 'Leer en papel', 'entretenimiento', 'libros', 'Libros de verdad, con olor a libro.', 4.4, 640, [
    [5, 'El olor de un libro nuevo es lo mejor.'],
    [4, 'Pesan en la mochila, pero vale la pena.']]],
  ['t16', 'La inteligencia artificial', 'tecnologia', 'digital', 'Herramientas que escriben, dibujan y responden.', 3.6, 1780, [
    [5, 'Me ahorra horas de trabajo.'],
    [2, 'Me da un poco de miedo hasta dónde puede llegar.'],
    [4, 'Útil si sabes qué pedirle.']]],
  ['t17', 'Los audios de WhatsApp', 'tecnologia', 'digital', 'Mensajes de voz de 4 minutos.', 2.3, 1920, [
    [1, 'Si dura más de un minuto, mejor llámame.'],
    [4, 'Prácticos cuando estás manejando.'],
    [2, 'Los escucho en 2x y aun así son largos.']]],
  ['t18', 'El celular antes de dormir', 'tecnologia', 'digital', 'Solo un ratito más de redes.', 2.8, 1100, [
    [2, 'Iba a ver un video y ya son las 2 a. m.'],
    [4, 'Mi momento para desconectarme del día.']]],
  ['t19', 'La pichanga con amigos', 'deportes', 'futbol', 'Fútbol de barrio los fines de semana.', 4.7, 830, [
    [5, 'Terapia semanal. Y el que pierde paga la gaseosa.'],
    [4, 'Al día siguiente no puedo caminar, pero vale la pena.']]],
  ['t20', 'Machu Picchu', 'destinos', 'peru', 'La ciudadela inca en las nubes.', 4.9, 2650, [
    [5, 'Hay que ir al menos una vez en la vida.'],
    [5, 'Las fotos no le hacen justicia.'],
    [4, 'Impresionante, pero reserva con mucha anticipación.']]],
  ['t21', 'Las playas del norte', 'destinos', 'peru', 'Sol todo el año y mar cálido.', 4.6, 1190, [
    [5, 'Agua tibia y atardeceres increíbles.'],
    [4, 'Lindas, aunque el viaje es largo.']]],

  // ---------- Tendencias del momento (se muestran en el inicio) ----------
  ['t22', 'El Black Friday 2026', 'ideas', 'debates', '¿Ofertas de verdad o precios inflados?', 2.7, 1460, [
    [2, 'Compré una licuadora "con 50 % de descuento" y la semana pasada costaba lo mismo. Revisé el historial de precios de la tienda y subieron el precio dos semanas antes para luego "bajarlo". Lo de siempre: si no comparas, te la meten. Igual encontré buenas ofertas en zapatillas, pero hay que ir con lista y con calma, no comprar por impulso porque un contador dice que quedan 3 horas.'],
    [4, 'Aproveché para comprar la laptop que necesitaba. Hay que comparar, pero sí hay descuentos reales.'],
    [1, 'Páginas caídas, carritos que se vacían solos y delivery para dentro de tres semanas.'],
    [3, 'Ni tan bueno ni tan malo. Lo mejor fue en tecnología; en ropa casi no vi diferencia.']]],
  ['t23', 'El nuevo aeropuerto Jorge Chávez', 'destinos', 'peru', 'La nueva terminal de Lima.', 3.2, 2040, [
    [4, 'Por dentro es moderno, amplio y bien señalizado. Por fin un aeropuerto a la altura de la ciudad.'],
    [2, 'Llegar es una aventura. Salí de Miraflores con dos horas y media de anticipación y casi pierdo el vuelo: el tráfico en la Costa Verde y luego en la Faucett estaba imposible, y desde el nuevo acceso todavía hay tramos sin terminar. Ya dentro todo bien, migraciones rápido y los baños limpios. Pero falta transporte público que llegue directo, un tren o al menos un bus exclusivo con horario fijo. Mientras eso no exista, el aeropuerto puede ser precioso pero el viaje hasta él sigue siendo el peor momento del viaje. Ojalá lo resuelvan antes del verano, porque con el flujo de turistas va a ser peor. Y ojo con los taxis informales en la salida: hay que pedir el taxi por app o usar los oficiales.'],
    [3, 'Bonito, pero los precios de la comida adentro son de otro planeta.']]],
  ['t24', 'Los adornos navideños en noviembre', 'vida', 'dias', 'Todavía no es diciembre y ya suena Mariah Carey.', 3.4, 870, [
    [5, 'Que pongan el árbol desde el 1 de noviembre, la Navidad hay que vivirla.'],
    [2, 'Ni hemos terminado el año y ya me quieren vender panetón.'],
    [3, 'Me da igual, mientras el panetón esté en oferta.']]],
  ['t25', 'El verano 2027 que se viene', 'vida', 'clima', 'Pronostican un verano más caluroso.', 4.3, 640, [
    [5, 'Ya tengo listo el bloqueador y las ganas de playa.'],
    [3, 'Si es como el anterior, voy a vivir pegado al ventilador. Me encanta el verano, pero el calor en el transporte público a las seis de la tarde es otra cosa: sales de trabajar y parece que te metieron a un horno. Ojalá que esta vez haya más buses con aire acondicionado y más árboles en los paraderos.']]],
  ['t26', 'Las apps de delivery', 'tecnologia', 'digital', 'Comida en la puerta en 30 minutos… o en 90.', 3.3, 1280, [
    [4, 'Salvan cualquier noche sin ganas de cocinar.'],
    [2, 'La comisión y el "costo de servicio" ya cuestan más que el plato.'],
    [3, 'Funcionan bien, pero los repartidores merecen mejores condiciones.']]]
]
