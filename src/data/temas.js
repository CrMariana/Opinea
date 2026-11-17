// Temas de ejemplo: en Opinea se opina de todo, no solo de negocios.
// [id, nombre, categoria, sub, descripcion, nota base, nº de opiniones, opiniones [estrellas, texto]]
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
  ['t10', 'La pizza con piña', 'ideas', 'debates', 'El debate que divide familias.', 2.9, 2210, [
    [5, 'Dulce y salado: combinación perfecta. Que no me juzguen.'],
    [1, 'La piña no va en la pizza. Fin del debate.'],
    [3, 'Ni fu ni fa, pero respeto a quien la pide.']]],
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
    [4, 'Lindas, aunque el viaje es largo.']]]
]
