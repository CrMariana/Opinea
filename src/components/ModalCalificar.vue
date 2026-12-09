<script setup>
// Calificar en una sola pantalla: lugar o tema, categoría, ciudad, estrellas, opinión (opcional), foto y publicar.
// Si el lugar no existe, se escribe y se crea por defecto (la categoría y la ciudad se deducen de lo que escribes).
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import TarjetaPublicada from './TarjetaPublicada.vue'
import CompartirPerfil from './CompartirPerfil.vue'
import { simularReacciones } from '../lib/notificaciones.js'
import ListaMenciones from './ListaMenciones.vue'
import RecortarFoto from './RecortarFoto.vue'
import CrearComunidad from './CrearComunidad.vue'
import { usarMenciones } from '../lib/menciones.js'
import { estado, negocioPorId, agregarResena, crearNegocio, avisar, ciudadActual, modalCalificar, cerrarCalificar, actualizarResena, resumen, MAX_OPINION, esVS, opcionesDeNombre } from '../store.js'
import { categoriaPorId, CATEGORIAS, CIUDADES, tipoDe, iconoDe } from '../data/categorias.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'
import { normalizar, analizar } from '../lib/buscar.js'

const router = useRouter()
const alTeclear = e => { if (e.key === 'Escape') cerrarCalificar() }
const campoQ = ref(null)
// Lo escrito: al salir del campo queda como texto con lapicito; al tocarlo se vuelve a editar
const editandoQ = ref(true)
function alSalirQ() { if (consulta.value.length >= 2) editandoQ.value = false }
function editarQ() { editandoQ.value = true; nextTick(() => campoQ.value?.focus()) }
onMounted(() => {
  window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden'
  // «Crear debate» desde el buscador: abre directo el formulario de debate con lo escrito
  if (!negocio.value && modalCalificar.debate && consulta.value.length >= 2) invitarComunidad(true)
  // Desde el campo del inicio: lo escrito llega ya creado
  else if (!negocio.value && modalCalificar.crear && consulta.value.length >= 2) crear()
  // Con categoría elegida de antemano: el formulario completo de una vez; solo falta escribir el nombre
  else if (!negocio.value && preCat) crearBorrador()
  if (borrador.value) nextTick(() => campoNombre.value?.focus())
  // El teclado aparece de frente, sin tener que tocar el campo otra vez
  if (!negocio.value) nextTick(() => campoQ.value?.focus())
})
onUnmounted(() => {
  window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = ''
  // Si se creó algo en este popup y se cerró sin publicar, no queda guardado
  if (recienCreado.value && !seGuardo) quitarCreado(recienCreado.value)
})

// Lugar o tema
const negocio = ref(modalCalificar.id ? negocioPorId(modalCalificar.id) || null : null)
const q = ref(modalCalificar.nuevo)
const consulta = computed(() => q.value.trim())
// Categoría elegida desde el inicio (p. ej. «Restaurante»): ya viene puesta, solo falta el nombre
const preCat = modalCalificar.cat ? categoriaPorId[modalCalificar.cat] || null : null
const preSub = preCat ? preCat.subcategorias.find(x => x.id === modalCalificar.sub) || null : null
const preNombre = preSub?.nombre || preCat?.nombre || ''
const encontrados = computed(() => {
  const t = normalizar(consulta.value)
  if (t.length < 2) return []
  return estado.negocios.filter(n => (!preCat || n.categoria === preCat.id) && normalizar(`${n.nombre} ${n.ciudad}`).includes(t))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 5)
})
const existeIgual = computed(() => encontrados.value.some(n => normalizar(n.nombre) === normalizar(consulta.value)))
const meta = n => n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ') || (n.tipo === 'lugar' ? 'Sin ubicación' : 'Tema')
const tipo = n => tipoDe(n)

function elegir(n) {
  if (borrador.value && recienCreado.value) { quitarCreado(recienCreado.value); recienCreado.value = null; borrador.value = false }
  negocio.value = n; q.value = ''
}
function quitarCreado(id) {
  const i = estado.negocios.findIndex(n => n.id === id && !n.resenas.length)
  if (i >= 0) estado.negocios.splice(i, 1)
}
// Borrador: lugar nuevo con la categoría ya puesta y el nombre por escribir
const borrador = ref(false)
const campoNombre = ref(null)
let seGuardo = false
function crearBorrador() {
  const cat = preCat || categoriaPorId.vida
  negocio.value = crearNegocio({
    nombre: '', categoria: cat.id, sub: preSub?.id || cat.subcategorias[0].id,
    ciudad: estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : '',
    distrito: estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.distrito || '' : ''
  })
  // Sin categoría de antemano: «Buscar categoría» hasta que elija una
  negocio.value.categoriaElegida = !!preCat
  recienCreado.value = negocio.value.id
  borrador.value = true
}
// Mientras escribe el nombre, si ya existe algo igual se lo sugerimos (para no duplicar)
const yaExisten = computed(() => {
  if (!borrador.value) return []
  const t = normalizar((negocio.value?.nombre || '').trim())
  if (t.length < 2) return []
  return estado.negocios.filter(n => n.id !== negocio.value.id && normalizar(n.nombre).includes(t))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 3)
})
// Algo que ya existe con ese nombre Y en la misma categoría: se usa esa página (no se duplica).
// El mismo nombre en otra categoría sí se puede crear (p. ej. «Zetup» mascota y «Zetup» academia)
const yaCreado = (nombre, categoria, sub) => estado.negocios.find(n => n.id !== recienCreado.value && n.nombre && normalizar(n.nombre) === normalizar(nombre.trim())
  && (!categoria || (n.categoria === categoria && (!sub || n.sub === sub))))
function crear() {
  const a = analizar(consulta.value)
  const cat = preCat || a.categoria || categoriaPorId.vida
  const sub = preCat ? (preSub?.id || cat.subcategorias[0].id) : (a.sub?.id || cat.subcategorias[0].id)
  // Solo si la categoría ya se conoce (vino elegida) y coincide, se abre la página existente
  const igual = preCat && yaCreado(consulta.value, cat.id, sub)
  if (igual) { negocio.value = igual; q.value = ''; return }
  negocio.value = crearNegocio({
    nombre: consulta.value, categoria: cat.id, sub,
    // Solo se completa sola si dio permiso de ubicación (o si el nombre trae la ciudad); si no, «Buscar ubicación»
    ciudad: a.ciudad || (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : ''),
    distrito: !a.ciudad && estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.distrito || '' : ''
  })
  // Lo nuevo empieza con «Buscar categoría» (sin sugerencia), salvo que ya venga elegida desde el inicio
  negocio.value.categoriaElegida = preCat ? true : false
  recienCreado.value = negocio.value.id
  q.value = ''
}
// Nombre recién creado: se puede corregir con el lapicito
const editandoNombre = ref(false)
const campoEditNombre = ref(null)
function editarNombre() { editandoNombre.value = true; nextTick(() => campoEditNombre.value?.focus()) }
function listoNombre() { const n = (negocio.value?.nombre || '').trim(); if (n.length >= 2) { negocio.value.nombre = n; editandoNombre.value = false } }
function cambiarLugar() {
  negocio.value = null
  nextTick(() => campoQ.value?.focus())
}
const esLugar = computed(() => negocio.value?.tipo === 'lugar')
const catSel = computed(() => categoriaPorId[negocio.value?.categoria] || categoriaPorId.vida)
// Solo se pueden cambiar categoría y ciudad de los lugares que creaste tú
// Categoría, ubicación y «sin local» solo se eligen al crear algo nuevo en este popup.
// Al volver a opinar (o en lugares que ya existen) no se pueden cambiar: esos campos no se muestran.
const recienCreado = ref(null)
const puedeEditar = computed(() => !!negocio.value && negocio.value.id === recienCreado.value)
// Personas (figura pública, autor, influencer…) no tienen ubicación ni local
// Categorías sin ubicación (personas, números de celular)
const esPersona = computed(() => !!categoriaPorId[negocio.value?.categoria]?.sinUbicacion && negocio.value?.categoriaElegida !== false)
// Ubicación u «Online»: siempre al crear algo nuevo, sea un lugar o un tema (un debate, un libro…). Es opcional
const pideUbicacion = computed(() => !!negocio.value)
// Listas desplegables propias (5 opciones visibles, el resto se desplaza)
const abierto = ref(null)
// Ícono de la página: siempre el de su categoría o tipo (no se elige a mano)
const filtro = ref('')
// Opciones concretas (Cevicherías, Talleres mecánicos, Postas…): se busca por su nombre, su categoría y palabras clave
const OPCIONES = CATEGORIAS.flatMap(c => c.subcategorias.map(s => ({
  key: c.id + '/' + s.id, catId: c.id, subId: s.id, nombre: s.nombre, grupo: c.nombre, icono: s.icono || c.icono,
  buscar: normalizar([s.nombre, c.nombre, ...(s.palabras || [])].join(' '))
})))
const OTROS = OPCIONES.find(o => o.catId === 'otros')
const categoriasFiltradas = computed(() => {
  const t = normalizar(filtro.value.trim())
  if (!t) return OPCIONES
  // Primero las opciones cuyo nombre empieza con lo escrito (p. ej. «Educación» al buscar «educacion»)
  const rango = o => normalizar(o.nombre).startsWith(t) ? 0 : normalizar(o.nombre).includes(t) ? 1 : 2
  return OPCIONES.filter(o => o.buscar.includes(t)).sort((a, b) => rango(a) - rango(b))
})
const subSel = computed(() => catSel.value.subcategorias.find(s => s.id === negocio.value?.sub))
// Ubicación: ciudad o distrito (p. ej. «Miraflores, Lima»)
const UBICACIONES = [
  ...CIUDADES.map(c => ({ key: c, ciudad: c, distrito: '', texto: c })),
  ...DEPARTAMENTOS.filter(d => d.ciudad).flatMap(d => d.distritos.filter(di => di !== d.ciudad).map(di => ({ key: d.nombre + '/' + di, ciudad: d.ciudad, distrito: di, texto: `${di}, ${d.ciudad}` })))
]
const ciudadesFiltradas = computed(() => {
  const t = normalizar(filtro.value.trim())
  // Sin escribir y con una ciudad elegida (p. ej. Lima): primero esa ciudad y todos sus distritos, luego las demás ciudades
  const c = negocio.value?.ciudad
  if (!t && c) return [...UBICACIONES.filter(u => u.ciudad === c && !u.distrito), ...UBICACIONES.filter(u => u.ciudad === c && u.distrito), ...UBICACIONES.filter(u => u.ciudad !== c && !u.distrito)]
  if (!t) return UBICACIONES.filter(u => !u.distrito)
  return UBICACIONES.filter(u => normalizar(u.texto).includes(t))
    .sort((a, b) => normalizar(b.texto).startsWith(t) - normalizar(a.texto).startsWith(t)).slice(0, 60)
})
const ubicacionTxt = computed(() => [negocio.value?.distrito, negocio.value?.ciudad].filter(Boolean).join(', '))
const campoFiltro = ref(null)
function abrir(cual) {
  filtro.value = ''
  abierto.value = abierto.value === cual ? null : cual
  // El campo pasa a ser el buscador y queda listo para escribir
  if (abierto.value) nextTick(() => campoFiltro.value?.focus())
}
// Al elegir categoría, el botón de ícono (a la izquierda) toma el ícono sugerido para ese tipo; se puede cambiar con el lápiz
function elegirCategoria(op) { cambiarCategoria(op.catId); negocio.value.sub = op.subId; abierto.value = null }
// Al elegir una ciudad entera, la lista sigue abierta mostrando sus distritos; al elegir un distrito, se cierra
function elegirCiudad(u) {
  negocio.value.ciudad = u.ciudad; negocio.value.distrito = u.distrito
  // Departamento/ciudad completa o distrito: queda elegido y se cierra la lista
  filtro.value = ''
  abierto.value = null
}
// Solo online: sin ubicación (el campo desaparece y se borra lo elegido)
function toggleOnline() {
  negocio.value.online = !negocio.value.online
  if (negocio.value.online) { negocio.value.ciudad = ''; negocio.value.distrito = '' }
  abierto.value = null
}
function cambiarCategoria(id) {
  const c = categoriaPorId[id]
  negocio.value.categoria = c.id
  negocio.value.categoriaElegida = true
  negocio.value.tipo = c.tipo
  negocio.value.sub = c.subcategorias[0].id
}

// Estrellas
const estrellas = ref(0)
const hover = ref(0)
const etiquetas = computed(() => esLugar.value
  ? ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!']
  : ['', 'Lo odio', 'No me gusta', 'Normal', 'Me gusta', '¡Me encanta!'])

// Debate VS («Chejo VS Abraham»): en vez de estrellas se elige una de las dos opciones.
// Al crearlo en «Debate» se escriben las dos opciones; si el nombre trae «VS», se llenan solas.
// «Crear encuesta»: solo aparece en la categoría Debate y es opcional
const encuesta = ref(false)
const opA = ref('')
const opB = ref('')
// Debate y consulta se fusionaron: las encuestas se crean solo desde «Consulta pública» (ya no al opinar)
const esDebate = computed(() => false)
watch(() => negocio.value?.id, () => { const o = negocio.value?.opciones; opA.value = o?.[0] || ''; opB.value = o?.[1] || '' }, { immediate: true })
watch(() => negocio.value?.nombre, nom => {
  if (!puedeEditar.value) return
  const p = opcionesDeNombre(nom)
  if (p) { opA.value = p[0]; opB.value = p[1]; encuesta.value = true }
})
function alternarEncuesta() {
  encuesta.value = !encuesta.value
  if (encuesta.value) nextTick(() => document.querySelector('.vs-campos input')?.focus())
}
const esDebateVS = computed(() => puedeEditar.value ? esDebate.value && encuesta.value && opA.value.trim().length > 0 && opB.value.trim().length > 0 : esVS(negocio.value))
const opcionesVS = computed(() => puedeEditar.value ? [opA.value.trim(), opB.value.trim()] : negocio.value?.opciones || [])


// Comunidades: en una comunidad se comenta (texto obligatorio, sin estrellas).
// Desde aquí también se invita a abrir una comunidad para conversar del tema.
const esComunidad = computed(() => !!negocio.value?.comunidad)
const modo = ref('opinar') // opinar | comunidad
const preComunidad = ref({})
function invitarComunidad(debate = false, escrito = '') {
  const n = negocio.value
  const nombre = (escrito || n?.nombre || consulta.value || '').trim()
  preComunidad.value = {
    // Sin sugerencias: solo pasa lo que la persona escribió (página nueva); en una página que ya existe, la pregunta va vacía
    pregunta: n && !puedeEditar.value ? '' : nombre,
    categoria: n && n.categoriaElegida !== false ? n.categoria : '',
    ciudad: n?.ciudad || '', distrito: n?.distrito || '',
    debate: debate === true
  }
  modo.value = 'comunidad'
}
function comunidadCreada(c) {
  avisar('¡Listo! Tu consulta pública está publicada')
  cerrarCalificar()
  router.push(`/negocio/${c.id}`)
}

// Opinión y foto
const texto = ref('')
// Hasta 3 fotos por opinión
// Editar una opinión propia: los campos empiezan con lo que ya había escrito
const editando = modalCalificar.editar ? negocio.value?.resenas.find(r => r.id === modalCalificar.editar && r.propia) || null : null
if (editando) {
  estrellas.value = typeof editando.estrellas === 'number' ? editando.estrellas : 0
  texto.value = editando.texto || ''
}
const MAX_FOTOS = 3
const fotos = ref(editando ? [...(editando.fotos?.length ? editando.fotos : editando.foto ? [editando.foto] : [])] : [])
const enPerfil = ref(editando ? editando.enPerfil !== false : estado.mostrarEnPerfilPorDefecto)
const restantes = computed(() => MAX_OPINION - texto.value.length)
const puedePublicar = computed(() => !!negocio.value && esComunidad.value ? texto.value.trim().length >= 2 : !!negocio.value && (esDebateVS.value ? texto.value.trim().length >= 2 : estrellas.value > 0) && (negocio.value.categoriaElegida !== false || !puedeEditar.value) && (negocio.value.nombre || '').trim().length >= 2)

// Menciones con @ (como en Facebook): desde 3 caracteres sugiere páginas de Opinea
const campoTxt = ref(null)
const menc = usarMenciones(texto, campoTxt, { max: MAX_OPINION })

// Se pueden elegir varias a la vez (máx. 3); cada una pasa por «Recortar» antes de agregarse
const colaFotos = ref([]) // URLs de las fotos por recortar
const totalCola = ref(0)
// Fotos válidas: imágenes de hasta 10 MB (al elegirlas o al arrastrarlas)
const MAX_MB = 10
function validas(lista) {
  const ok = lista.filter(a => /^image\//.test(a.type) && a.size <= MAX_MB * 1024 * 1024)
  if (ok.length < lista.length) avisar(lista.some(a => !/^image\//.test(a.type)) ? 'Solo se pueden subir imágenes (JPG, PNG, WebP…)' : `Cada foto puede pesar hasta ${MAX_MB} MB`)
  return ok
}
// Arrastrar y soltar fotos sobre «Agregar foto» (además del clic)
const arrastrandoFoto = ref(false)
function soltarFotos(e) {
  arrastrandoFoto.value = false
  cargarFoto({ target: { files: [...(e.dataTransfer?.files || [])], value: '' } })
}
function cargarFoto(e) {
  const todas = validas([...(e.target.files || [])])
  const archivos = todas.slice(0, MAX_FOTOS - fotos.value.length)
  if (todas.length > archivos.length) avisar(`Puedes subir hasta ${MAX_FOTOS} fotos`)
  colaFotos.value = archivos.map(a => URL.createObjectURL(a))
  totalCola.value = colaFotos.value.length
  e.target.value = ''
}
const pasoRecorte = computed(() => totalCola.value > 1 ? `${totalCola.value - colaFotos.value.length + 1} de ${totalCola.value}` : '')
function siguienteFoto() { URL.revokeObjectURL(colaFotos.value.shift()) }
function fotoRecortada(dataUrl) {
  if (fotos.value.length < MAX_FOTOS) fotos.value.push(dataUrl)
  siguienteFoto()
}
function quitarFoto(i) { fotos.value.splice(i, 1) }

// Al publicar mostramos el popup para compartir; al cerrarlo, vamos al lugar
const publicado = ref(null)
function publicar() {
  if (!puedePublicar.value) return
  if (borrador.value) negocio.value.nombre = negocio.value.nombre.trim()
  // Escribió el nombre de algo que ya existe: la opinión va a esa página, sin crear un duplicado
  const igual = borrador.value && yaCreado(negocio.value.nombre, negocio.value.categoria, negocio.value.sub)
  if (igual) { quitarCreado(recienCreado.value); recienCreado.value = null; borrador.value = false; negocio.value = igual }
  // Debate nuevo: se guardan sus dos opciones (o se quitan si no es VS)
  if (puedeEditar.value) { if (esDebateVS.value) negocio.value.opciones = [...opcionesVS.value]; else delete negocio.value.opciones }
  seGuardo = true
  // Tomamos lo que realmente hay en el campo (en iOS el autocorrector o el dictado pueden no haberlo guardado aún)
  if (campoTxt.value) texto.value = campoTxt.value.value
  if (editando) {
    actualizarResena(editando.id, { estrellas: esComunidad.value ? null : estrellas.value, texto: texto.value.trim().slice(0, MAX_OPINION), fotos: [...fotos.value], enPerfil: enPerfil.value, menciones: menc.vigentes() })
    avisar(esComunidad.value ? 'Respuesta actualizada' : 'Opinión actualizada')
    cerrarCalificar()
    return
  }
  const r = agregarResena(negocio.value.id, {
    estrellas: esComunidad.value || esDebateVS.value ? null : estrellas.value, opcion: null,
    texto: texto.value.trim().slice(0, MAX_OPINION),
    aspectos: null, foto: fotos.value[0] || '', fotos: [...fotos.value], enPerfil: enPerfil.value,
    menciones: menc.vigentes()
  })
  // Comentario en una comunidad: se publica y se vuelve a la conversación (sin tarjeta para compartir)
  if (r && esComunidad.value) { avisar('Respuesta publicada'); const id = negocio.value.id; cerrarCalificar(); router.push(`/negocio/${id}`); return }
  if (r) { avisar('¡Gracias! Tu opinión ayuda a otros'); publicado.value = { r, n: negocio.value }; simularReacciones(negocio.value.id, r) }
}
// Primera opinión: después de la tarjeta se invita a compartir el perfil (el único momento en que sale ese popup)
const invitarPerfil = ref(false)
function terminar() {
  const primera = estado.usuario?.usuario && estado.negocios.reduce((t, n) => t + n.resenas.filter(r => r.propia).length, 0) === 1
  if (primera && !invitarPerfil.value) { invitarPerfil.value = true; return }
  invitarPerfil.value = false
  const id = publicado.value.n.id
  publicado.value = null
  cerrarCalificar()
  router.push(`/negocio/${id}`)
}
</script>

<template>
  <div class="velo" @click.self="cerrarCalificar">
    <!-- Cambio suave entre «Opinar» y «Debate» -->
    <Transition name="modo-cambio" mode="out-in">
    <CrearComunidad v-if="modo === 'comunidad' && !publicado" v-bind="preComunidad" @volver="modo = 'opinar'" @tipo="(d, t) => invitarComunidad(d, t)" @creada="comunidadCreada" />
    <div v-else-if="!publicado" class="hoja cal" role="dialog" aria-modal="true" aria-labelledby="calTitulo">
      <div class="cal__cab">
        <!-- Diseño de David: «Crear Calificación» al crear (o elegir dónde opinar); en una página ya abierta, «Tu opinión» -->
        <h2 id="calTitulo"><template v-if="editando"><span>Editar</span> {{ esComunidad ? 'respuesta' : 'opinión' }}</template><template v-else-if="esComunidad">Tu respuesta</template><template v-else-if="negocio && !puedeEditar">Tu opinión</template><template v-else><span>Crear</span> Calificación</template></h2>
        <!-- Pestañas solo con íconos: Opina (preseleccionada) y Consulta pública (con encuesta opcional) -->
        <div v-if="!esComunidad && !(negocio && !puedeEditar)" class="modo" role="tablist" aria-label="Qué quieres hacer">
          <button type="button" role="tab" aria-selected="true" aria-label="Calificación" title="Calificación" class="modo__b on"><Icono nombre="estrella" :tam="21" /></button>
          <button type="button" role="tab" aria-selected="false" aria-label="Consulta pública" title="Consulta pública" class="modo__b" @click="invitarComunidad(false)"><Icono nombre="megafono" :tam="21" /></button>
        </div>
        <!-- «Tu opinión» / «Tu respuesta»: sin pestañas, con su botón para cerrar (QA BUG-11) -->
        <button v-else type="button" class="cal__x" aria-label="Cerrar" @click="cerrarCalificar"><Icono nombre="cerrar" :tam="18" /></button>
      </div>


      <!-- Lugar o tema: se busca, o se escribe para crearlo -->
      <div class="campo">
        <template v-if="!negocio">
          <span v-if="preCat" class="precat"><Icono :nombre="preCat.icono" :tam="15" /> {{ preNombre }}</span>
          <!-- Lo escrito queda a la vista con un lapicito para editarlo; sugerencias solo si hay coincidencias -->
          <div v-if="editandoQ || consulta.length < 2" class="cal__campoq">
            <input ref="campoQ" v-model="q" class="input" :placeholder="preCat ? `Nombre del lugar o tema (${preNombre.toLowerCase()})` : 'Tu opinión ayuda a otros'" aria-label="Lugar o tema" @focus="editandoQ = true" @blur="alSalirQ" @keydown.enter="encontrados[0] ? elegir(encontrados[0]) : consulta.length >= 2 && crear()" />
          </div>
          <button v-else type="button" class="cal__textoq" aria-label="Editar lo escrito" @click="editarQ"><span>{{ q }}</span><Icono nombre="lapiz" :tam="16" /></button>
          <div v-if="consulta.length >= 2 && (editandoQ ? encontrados.length || !existeIgual : encontrados.length)" class="cal__res">
            <button v-if="!existeIgual && (editandoQ || !encontrados.length)" class="crear" @mousedown.prevent @click="crear">
              <Icono nombre="mas" :tam="18" /> <span>Crear “{{ consulta }}”</span> <Icono nombre="flecha" :tam="18" class="crear__flecha" />
            </button>
            <button v-for="n in encontrados" :key="n.id" class="item" @mousedown.prevent @click="elegir(n)">
              <span class="item__t">
                <strong>{{ n.nombre }}</strong>
                <small>{{ n.comunidad ? 'Consulta' : tipo(n) }} · {{ meta(n) }}</small>
              </span>
              <span class="item__n">{{ resumen(n).total.toLocaleString('es-PE') }} <Icono nombre="der" :tam="14" /></span>
            </button>
          </div>
        </template>
        <!-- Borrador: el nombre se escribe aquí; si ya existe, se sugiere -->
        <template v-else-if="borrador">
          <input ref="campoNombre" v-model="negocio.nombre" class="input" :placeholder="negocio.categoriaElegida === false ? '¿Sobre qué opinas? Escribe el nombre' : `Nombre (${(subSel?.nombre || catSel.nombre).toLowerCase()})`" aria-label="Nombre del lugar o tema" maxlength="80" />
          <div v-if="yaExisten.length" class="cal__res">
            <p class="ya">¿Es alguno de estos?</p>
            <button v-for="n in yaExisten" :key="n.id" class="item" @mousedown.prevent @click="elegir(n)">
              <span class="item__t"><strong>{{ n.nombre }}</strong><small>{{ tipo(n) }} · {{ meta(n) }}</small></span>
              <span class="item__n">{{ resumen(n).total.toLocaleString('es-PE') }} <Icono nombre="der" :tam="14" /></span>
            </button>
          </div>
        </template>
        <div v-else class="elegido">
          <input v-if="puedeEditar && editandoNombre" ref="campoEditNombre" v-model="negocio.nombre" class="elegido__input" maxlength="80" aria-label="Nombre del lugar o tema" @blur="listoNombre" @keydown.enter.prevent="listoNombre" />
          <button v-else-if="puedeEditar" type="button" class="elegido__edit" aria-label="Editar el nombre" @click="editarNombre"><span class="elegido__n">{{ negocio.nombre }}</span><Icono nombre="lapiz" :tam="16" /></button>
          <span v-else class="elegido__n">{{ negocio.nombre }}</span>
          <!-- Ya creado: categoría y ubicación se muestran, pero no se pueden cambiar -->
          <span v-if="!puedeEditar" class="elegido__meta">
            <span><Icono :nombre="iconoDe(negocio)" :tam="14" /> {{ tipoDe(negocio) }}</span>
            <span v-if="!negocio.online && (negocio.ciudad || negocio.distrito)"><Icono nombre="ubicacion" :tam="14" /> {{ [negocio.distrito, negocio.ciudad].filter(Boolean).join(', ') }}</span>
            <span v-else-if="negocio.online"><Icono nombre="globo" :tam="14" /> Online</span>
          </span>
        </div>
      </div>

      <!-- Categoría y ciudad (aparecen al elegir el lugar) -->
      <!-- Fila: categoría (izquierda) y ubicación online (derecha). Con online activo, la categoría se bloquea -->
      <div v-if="negocio && puedeEditar" class="fila-cat" :class="{ par: pideUbicacion && !negocio.online }">
        <div class="sel fila-cat__cat">
          <!-- Un solo campo: al abrirlo, el mismo botón se convierte en el buscador -->
          <div v-if="abierto === 'cat'" class="sel__btn sel__btn--busca">
            <Icono nombre="buscar" :tam="16" />
            <input ref="campoFiltro" v-model="filtro" :placeholder="negocio.categoriaElegida === false ? 'Buscar categoría' : (subSel?.nombre || catSel.nombre)" aria-label="Buscar categoría" @keydown.esc.stop="abierto = null" />
            <button type="button" class="sel__cerrar" aria-label="Cerrar lista" @click="abierto = null"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6" /></svg></button>
          </div>
          <button v-else class="sel__btn" :disabled="!puedeEditar" @click="abrir('cat')">
            <Icono nombre="cuadricula" :tam="17" class="sel__ic" /> <span :class="{ vacio: negocio.categoriaElegida === false }">{{ negocio.categoriaElegida === false ? 'Categoría' : (subSel?.nombre || catSel.nombre) }}</span>
            <svg v-if="puedeEditar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <ul v-if="abierto === 'cat'" class="sel__lista">
            <li v-for="op in categoriasFiltradas" :key="op.key"><button @mousedown.prevent :class="{ on: negocio.categoriaElegida !== false && op.catId === negocio.categoria && op.subId === negocio.sub }" @click="elegirCategoria(op)"><Icono :nombre="op.icono" :tam="16" /> {{ op.nombre }}</button></li>
              <li v-if="!categoriasFiltradas.length" class="sel__vacio">No encontramos esa categoría</li>
              <!-- ¿No está su categoría? Puede elegir «Otros» -->
              <li v-if="!categoriasFiltradas.some(op => op.catId === 'otros')" class="sel__otros"><button @mousedown.prevent :class="{ on: negocio.categoria === 'otros' && negocio.categoriaElegida !== false }" @click="elegirCategoria(OTROS)"><Icono nombre="otros" :tam="16" /> Otros <small>· no encuentro mi categoría</small></button></li>
          </ul>
        </div>
      </div>
      <!-- Ubicación: al crear algo nuevo con local físico. Si solo atiende online, no se pide -->
      <div v-if="negocio && puedeEditar && pideUbicacion && !negocio.online" class="campo ubic-par">
        <div class="sel">
          <div v-if="abierto === 'ciudad'" class="sel__btn sel__btn--busca">
            <Icono nombre="buscar" :tam="16" />
            <input ref="campoFiltro" v-model="filtro" :placeholder="ubicacionTxt || 'Buscar ciudad o distrito'" aria-label="Buscar ubicación" @keydown.esc.stop="abierto = null" />
            <button type="button" class="sel__cerrar" aria-label="Cerrar lista" @click="abierto = null"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6" /></svg></button>
          </div>
          <button v-else class="sel__btn" :class="{ 'sel__btn--vacio': !negocio.ciudad }" :disabled="!puedeEditar" @click="abrir('ciudad')">
            <Icono nombre="ubicacion" :tam="17" class="sel__ic" /> <span :class="{ vacio: !negocio.ciudad }">{{ ubicacionTxt || 'Ubicación' }}</span>
            <svg v-if="puedeEditar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <ul v-if="abierto === 'ciudad'" class="sel__lista">
            <li v-for="u in ciudadesFiltradas" :key="u.key"><button @mousedown.prevent :class="{ on: u.ciudad === negocio.ciudad && u.distrito === (negocio.distrito || '') }" @click="elegirCiudad(u)">{{ u.texto }}</button></li>
            <li v-if="!ciudadesFiltradas.length" class="sel__vacio">Sin resultados</li>
          </ul>
        </div>
      </div>
      <!-- Casilla simple (no obligatoria), debajo de Ciudad: solo al crear algo nuevo -->
      <label v-if="negocio && puedeEditar && pideUbicacion" class="sin-local">
        <input type="checkbox" class="sr" :checked="!!negocio.online" @change="toggleOnline" />
        <span class="sin-local__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span>
        <span>Ubicación Online</span>
      </label>

      <!-- Solo en Debate: «Crear encuesta» (opcional). Con el nombre «Chejo VS Abraham» se activa y se llena sola -->
      <button v-if="negocio && puedeEditar && esDebate" type="button" class="encuesta-btn" :class="{ on: encuesta }" :aria-pressed="encuesta" @click="alternarEncuesta">
        <Icono nombre="encuesta" :tam="18" />
        <span><b>Crear encuesta</b><small>Dos opciones para que la gente vote</small></span>
        <span class="encuesta-btn__sw" aria-hidden="true"></span>
      </button>
      <div v-if="negocio && puedeEditar && esDebate && encuesta" class="campo">
        <span class="etiq">Opciones de la encuesta</span>
        <div class="vs-campos">
          <input v-model="opA" class="input" placeholder="Opción 1" maxlength="40" aria-label="Opción 1" />
          <span class="vs-campos__vs">VS</span>
          <input v-model="opB" class="input" placeholder="Opción 2" maxlength="40" aria-label="Opción 2" />
        </div>
      </div>

      <!-- Debate: opinar es simple (solo texto y foto, sin votar). El voto se da aparte, en la página del debate -->
      <!-- Calificación: bloque central, protagonista -->
      <div v-if="negocio && !esComunidad && !esDebateVS" class="campo estrellas-bloque">
        <div class="estrellas-xl" @mouseleave="hover = 0">
          <button v-for="i in 5" :key="i" :aria-label="`${i} estrellas`" :class="{ on: i <= (hover || estrellas) }" @mouseenter="hover = i" @click="estrellas = i">
            <svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
          </button>
        </div>
      </div>

      <!-- Opinión (opcional) y foto -->
      <div v-if="negocio" class="campo campo--txt">
        <span v-if="esComunidad" class="etiq">Respuesta</span>
        <span v-else-if="esDebateVS" class="etiq">Opinión</span>
        <span v-else class="etiq">Tu Opinión <small>(opcional)</small></span>
        <div class="txt-wrap">
        <textarea ref="campoTxt" :value="texto" class="input" :maxlength="MAX_OPINION" rows="4" :placeholder="esComunidad ? 'Escribe tu respuesta. Usa @ para etiquetar un lugar y se verá su calificación.' : 'Tu opinión ayuda a otros a tomar mejores decisiones. Usa @ para etiquetar.'"
          @input="menc.alEscribir" @click="menc.detectar" @keyup.left="menc.detectar" @keyup.right="menc.detectar" @keydown="menc.tecla" @blur="menc.cerrar"></textarea>
        <ListaMenciones v-if="menc.mencion.value" arriba :items="menc.sugerencias.value" :activo="menc.idx.value" @activar="i => (menc.idx.value = i)" @elegir="menc.mencionar" />
        </div>
        <!-- Debajo del campo: foto (opcional) a la izquierda y contador a la derecha -->
        <div class="extras">
          <!-- Miniaturas de las fotos elegidas (cada una con su ✕) -->
          <div v-for="(f, i) in fotos" :key="i" class="foto-prev">
            <img :src="f" :alt="`Foto ${i + 1}`" />
            <button type="button" class="foto-prev__x" :aria-label="`Quitar foto ${i + 1}`" @click="quitarFoto(i)"><Icono nombre="cerrar" :tam="11" :grosor="3" /></button>
          </div>
          <label v-if="fotos.length < MAX_FOTOS" class="foto-btn" :class="{ 'foto-btn--mini': fotos.length, 'foto-btn--sobre': arrastrandoFoto }"
            @dragenter.prevent="arrastrandoFoto = true" @dragover.prevent="arrastrandoFoto = true" @dragleave.prevent="arrastrandoFoto = false" @drop.prevent="soltarFotos" :aria-label="fotos.length ? 'Agregar otra foto' : 'Agregar foto'">
            <input type="file" accept="image/*" multiple class="sr" @change="cargarFoto" />
            <Icono nombre="camara" :tam="16" /> <template v-if="!fotos.length">Agregar foto <span class="opc">(opcional)</span></template><template v-else>{{ fotos.length }}/{{ MAX_FOTOS }}</template>
          </label>
          <small class="cont" :class="{ poco: restantes < 100 }">{{ restantes < 100 ? `Te quedan ${restantes} caracteres` : `${texto.length}/${MAX_OPINION}` }}</small>
        </div>
      </div>

      <!-- Lugar nuevo sin categoría: el botón se habilita al elegirla -->
      <p v-if="negocio && !esComunidad && negocio.categoriaElegida === false && !puedePublicar" class="cal__falta">Elige una categoría para publicar.</p>
      <button v-if="negocio" class="cal__publicar" :class="{ listo: puedePublicar }" :disabled="!puedePublicar" @click="publicar"><template v-if="editando">Guardar cambios</template><template v-else-if="esComunidad">Responder</template><template v-else><span>Publicar</span> Calificación</template></button>
    </div>
    </Transition>
    <!-- Elegir ícono (Lucide) de la página nueva -->
    <!-- Recortar cada foto elegida antes de agregarla -->
    <RecortarFoto v-if="colaFotos.length" :key="colaFotos[0]" :src="colaFotos[0]" :paso="pasoRecorte" @listo="fotoRecortada" @cancelar="siguienteFoto" />
    <!-- Tras publicar: popup para compartir la opinión -->
    <CompartirPerfil v-if="publicado && invitarPerfil" :usuario="estado.usuario.usuario" @cerrar="terminar" />
    <TarjetaPublicada v-else-if="publicado" :opinion="publicado.r" :negocio="publicado.n" @cerrar="terminar" />
  </div>
</template>

<style scoped>
.cal { position: relative; max-width: 460px; max-height: min(90dvh, 680px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cal__cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.cal__falta { margin: -4px 0 0; font-size: 13px; font-weight: 600; color: #b26a00; text-align: center; }
.cal__cab h2 { font-size: 21px; font-weight: 800; letter-spacing: -.02em; }
.cal__cab h2 span { font-size: .78em; font-weight: 500; color: #77777e; }
/* Diseño de David: nombre en morado suave, campos más altos, estrellas en un recuadro gris y «Publicar» gris → morado */
.cal { border-radius: 21px; grid-template-columns: 1fr 1fr; }
.cal > * { grid-column: 1 / -1; min-width: 0; }
/* Categoría y Ubicación lado a lado (como en el diseño) */
.cal > .fila-cat.par, .cal > .ubic-par { grid-column: auto; }
.sel__ic { flex: none; color: #77777e; }
/* Con los dos campos a media anchura, la lista ocupa el ancho de ambos */
.fila-cat.par .sel__lista { right: auto; width: calc(200% + 14px); }
.ubic-par .sel__lista { left: auto; right: 0; width: calc(200% + 14px); }
.sel__btn .vacio { color: #77777e; font-weight: 500; }
.sel__btn span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.cal__campoq .input, .campo > input.input { height: 52px; border: 1px solid #e5d8fb; border-radius: 13px; background: #f3edff; color: #4b16a6; caret-color: #4b16a6; font-size: 16px; font-weight: 700; }
.cal__campoq .input::placeholder, .campo > input.input::placeholder { color: #8d6fd0; font-weight: 700; }
.cal__textoq { min-height: 52px !important; border-color: #e5d8fb !important; border-radius: 13px !important; background: #f3edff !important; color: #4b16a6 !important; font-weight: 700 !important; }
.cal__textoq svg { color: #8b5bd6 !important; }
.sel__btn { height: 52px !important; border-color: #dedee3 !important; font-weight: 500 !important; }
.estrellas-bloque { background: #f7f6fa !important; border-color: #f0eef4 !important; }
.sin-local input:checked + .sin-local__caja { background: #a77ae9 !important; border-color: #a77ae9 !important; }
.cal__publicar { width: 100%; height: 58px; border: 0; border-radius: 12px; background: #dedee3; color: #fff; font: inherit; font-size: 16px; font-weight: 700; cursor: not-allowed; }
.cal__publicar span { font-weight: 500; opacity: .9; }
.cal__publicar.listo { background: #6115f0; cursor: pointer; }
.cal__publicar.listo:hover { background: #510fd0; }
.cal__x { flex: none; width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.cal__x:hover { background: var(--linea); }
.campo { display: grid; gap: 6px; }
/* Categoría que ya viene elegida desde el inicio */
.ya { margin: 2px 4px 4px; font-size: 12.5px; font-weight: 700; color: var(--suave); }
.precat { justify-self: start; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 13.5px; font-weight: 700; }
/* Campo de opinión: las sugerencias de @ salen justo encima */
.txt-wrap { position: relative; }
.txt-wrap textarea { width: 100%; }
.etiq { font-size: 14px; font-weight: 700; color: var(--tinta); }
.etiq small { font-weight: 500; color: var(--suave); }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dos--solo { grid-template-columns: 1fr; }
.fila-cat { display: flex; gap: 8px; }
.fila-cat__cat { flex: 1; }
.sel__otros { border-top: 1px solid var(--linea-suave); margin-top: 4px; padding-top: 4px; }
.sel__otros small { color: var(--suave); font-weight: 500; }
.sin-local { display: inline-flex; align-items: center; gap: 9px; justify-self: start; margin-top: -6px; padding: 2px 0; font-size: 14px; font-weight: 500; color: var(--texto); cursor: pointer; user-select: none; }
/* Casilla propia: cuadradito redondeado; marcada, morada con check blanco */
.sin-local__caja { flex: none; width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.sin-local:hover .sin-local__caja { border-color: var(--primario); }
.sin-local input:checked + .sin-local__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.sin-local input:focus-visible + .sin-local__caja { box-shadow: 0 0 0 3px var(--primario-100, #ece4ff); }
.fila-cat__cat { min-width: 0; }
.fila-cat .sel__btn { height: 100%; min-height: 46px; }
.online-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 46px; padding: 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); font-weight: 600; font-size: 14px; white-space: nowrap; cursor: pointer; }
.online-btn.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.online-btn:disabled { opacity: .6; cursor: default; }
.sel--off { opacity: .55; pointer-events: none; }
.online-corto { display: none; }
@media (max-width: 420px) { .online-largo { display: none; } .online-corto { display: inline; } }
.campo--ancho { grid-column: 1 / -1; }
.online-btn.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.encuesta-btn { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); text-align: left; cursor: pointer; }
.encuesta-btn > svg { flex: none; color: var(--primario); }
.encuesta-btn > span:not(.encuesta-btn__sw) { flex: 1; min-width: 0; display: grid; gap: 1px; }
.encuesta-btn b { font-size: 15px; font-weight: 700; }
.encuesta-btn small { font-size: 12.5px; color: var(--suave); }
.encuesta-btn.on { border-color: var(--primario-200); background: var(--primario-50); }
/* Interruptor */
.encuesta-btn__sw { flex: none; position: relative; width: 40px; height: 24px; border-radius: 99px; background: #d9d5e4; transition: background .15s; }
.encuesta-btn__sw::after { content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.2); transition: transform .15s; }
.encuesta-btn.on .encuesta-btn__sw { background: var(--primario); }
.encuesta-btn.on .encuesta-btn__sw::after { transform: translateX(16px); }
/* Pestañas: solo íconos, la elegida en morado (diseño de David) */
.modo { display: flex; gap: 8px; }
.modo__b { width: 46px; height: 40px; display: inline-grid; place-items: center; padding: 0; border: 0; border-radius: 12px; background: none; color: #777780; cursor: pointer; }
.modo__b:hover, .modo__b.on { color: #8b5bd6; }
.modo-cambio-enter-active, .modo-cambio-leave-active { transition: opacity .14s ease, transform .14s ease; }
.modo-cambio-enter-from, .modo-cambio-leave-to { opacity: 0; transform: translateY(6px); }
.invita { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px dashed var(--primario-200); border-radius: 12px; background: #fff; color: var(--tinta); text-align: left; cursor: pointer; }
.invita:hover { background: var(--primario-50); }
.invita__ic { flex: none; width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.invita__t { flex: 1; min-width: 0; display: grid; gap: 1px; }
.invita__t b { font-size: 14.5px; }
.invita__t small { font-size: 12.5px; color: var(--suave); }
.invita > svg { flex: none; color: var(--suave); }
.invita-link { justify-self: center; display: inline-flex; align-items: center; gap: 6px; margin-top: -4px; padding: 6px 8px; border: 0; background: none; color: var(--suave); font-size: 13.5px; cursor: pointer; text-align: center; flex-wrap: wrap; justify-content: center; }
.invita-link b { color: var(--primario-700); }
.invita-link svg { color: var(--primario); flex: none; }
.vs-campos { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; }
.vs-campos .input { min-width: 0; width: 100%; }
.vs-campos__vs { font-size: 13px; font-weight: 800; color: var(--primario-700); }
.vs-elegir { grid-template-columns: 1fr 1fr; gap: 10px; }
.vs-op { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 14px; border: 1px solid var(--linea); border-radius: 14px; background: #fff; color: var(--tinta); font-size: 16px; font-weight: 700; text-align: left; cursor: pointer; }
.vs-op.fijo { cursor: default; }
.vs-op:disabled { opacity: .45; }
.vs-ya { margin: -4px 0 0; font-size: 13px; color: var(--suave); }
.vs-op__n { min-width: 0; overflow-wrap: anywhere; }
.vs-op__radio { flex: none; width: 22px; height: 22px; border-radius: 50%; border: 2px solid #d6d2e2; }
.vs-op.on { border-color: var(--primario); background: var(--primario-50); }
.vs-op.on .vs-op__radio { border: 6px solid var(--primario); }
.estrellas-bloque { justify-items: center; text-align: center; padding: 14px 12px; border-radius: 16px; background: var(--fondo); border: 1px solid var(--linea-suave); }
.estrellas-bloque .estrellas-xl { justify-content: center; }
/* Selector propio: 5 opciones visibles (44 px cada una) y el resto se desplaza */
.sel { position: relative; }
.sel__btn { width: 100%; display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); font-weight: 600; font-size: 15px; cursor: pointer; text-align: left; }
.sel__btn span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sel__btn svg { flex: none; color: var(--suave); }
.sel__btn:disabled { background: var(--fondo); cursor: default; }
.sel__btn:disabled svg { display: none; }
/* Abierto: el mismo campo es el buscador (no se repite otro dentro de la lista) */
.sel__btn--busca { cursor: text; border-color: var(--primario); box-shadow: none; }
.sel__btn--busca input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font: inherit; font-size: 16px; font-weight: 600; color: var(--tinta); }
.sel__btn--busca input:focus, .sel__btn--busca input:focus-visible { outline: 0 !important; box-shadow: none !important; border: 0 !important; background: transparent !important; }
.sel__btn--busca input::placeholder { color: var(--suave); font-weight: 500; }
.sel__cerrar { flex: none; width: 30px; height: 30px; margin-right: -6px; border: 0; border-radius: 8px; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.sel__lista { position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 5; margin: 0; padding: 6px; list-style: none; max-height: 220px; overflow-y: auto; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.sel__lista button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 7px 12px; border: 0; border-radius: 8px; background: none; color: var(--tinta); font-size: 15px; text-align: left; cursor: pointer; }
.sel__lista button:hover { background: var(--primario-50); }
.sel__filtro { position: sticky; top: 0; background: #fff; padding-bottom: 6px; list-style: none; }
.sel__filtro input { width: 100%; height: 40px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 10px; font: inherit; font-size: 14.5px; color: var(--tinta); }
.sel__grupo { display: block; color: var(--suave); font-size: 12px; font-weight: 500; line-height: 1.2; }
.sel__vacio { padding: 10px 12px; color: var(--suave); font-size: 14px; list-style: none; }
.sel__lista button.on { background: var(--primario-50); color: var(--primario-700); font-weight: 700; }
/* Resultados: altura fija con desplazamiento, para que se vean arriba del teclado en celular */
.cal__textoq { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 46px; padding: 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; font: inherit; font-size: 15px; font-weight: 500; color: var(--tinta); text-align: left; cursor: pointer; }
.cal__textoq span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cal__textoq svg { flex: none; color: var(--suave); }
.cal__res { display: grid; gap: 8px; max-height: 190px; overflow-y: auto; padding: 2px; }
.crear { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 0 16px; border-radius: 12px; border: 0; background: var(--primario-50); color: var(--primario-700); font-weight: 700; font-size: 15px; cursor: pointer; text-align: left; }
.crear:hover { background: var(--primario-100); }
.crear__flecha { flex: none; }
.crear span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; text-align: left; cursor: pointer; }
.item:hover { border-color: var(--primario-200); }
.item__t { flex: 1; min-width: 0; display: grid; gap: 1px; }
.item__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item__t small { font-size: 12.5px; color: var(--suave); }
.item__n { flex: none; display: inline-flex; align-items: center; gap: 3px; font-size: 12.5px; font-weight: 600; color: var(--primario); }
.elegido { display: grid; gap: 4px; padding: 12px 14px; border-radius: 12px; background: var(--primario-50); }
.opc { font-weight: 400; font-size: 12.5px; color: var(--suave); }
.elegido__meta { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; font-weight: 500; color: var(--suave); }
.elegido__meta > span { display: inline-flex; align-items: center; gap: 5px; }
.elegido__edit { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 0; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; }
.elegido__edit svg { flex: none; color: var(--primario-700); }
.elegido__input { width: 100%; min-width: 0; padding: 0; border: 0; outline: 0; background: none; font: inherit; font-weight: 700; color: var(--primario-700); }
.elegido__n { font-weight: 700; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cambiar { border: 0; background: none; color: var(--primario); font-weight: 700; font-size: 14px; cursor: pointer; padding: 4px; flex: none; }
.estrellas-xl { display: flex; gap: 4px; }
.estrellas-xl button { width: 50px; height: 50px; border: 0; background: none; padding: 2px; cursor: pointer; transition: transform .15s ease; }
.estrellas-xl button:hover { transform: scale(1.1); }
.estrellas-xl svg { width: 100%; height: 100%; fill: #e4e4ee; transition: fill .15s ease; }
.estrellas-xl .on svg { fill: var(--estrella); }
.etq-nota { font-size: 15px; font-weight: 600; color: var(--tinta); min-height: 22px; }
.cont { justify-self: end; color: var(--suave); font-size: 12.5px; }
.extras { display: flex; align-items: center; gap: 10px; min-height: 36px; }
.extras .cont { margin-left: auto; }
/* Foto: píldora suave, sin borde punteado */
.foto-btn { display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--texto); font-weight: 600; font-size: 13.5px; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
/* Gris neutro (no deshabilitado); al tocarlo se pinta morado */
.foto-btn svg { color: var(--suave); transition: color .15s; }
.foto-btn:hover { border-color: #cfcadd; color: var(--tinta); }
.foto-btn:active, .foto-btn:focus-within { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.foto-btn:active svg, .foto-btn:focus-within svg { color: var(--primario); }
.foto-prev { position: relative; flex: none; width: 44px; height: 44px; }
.foto-btn--mini { padding: 0 11px; }
/* Arrastrando una foto encima: destino resaltado */
.foto-btn--sobre { border-style: dashed; border-color: var(--primario); background: var(--primario-50); color: var(--primario-700); }
.extras { flex-wrap: wrap; row-gap: 8px; }
.foto-prev img { width: 100%; height: 100%; object-fit: cover; border-radius: 10px; display: block; }
.foto-prev__x { position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; border: 2px solid #fff; border-radius: 50%; background: var(--tinta); color: #fff; display: grid; place-items: center; padding: 0; cursor: pointer; }
.cont.poco { color: var(--error); }
.fila { display: flex; align-items: center; gap: 12px; }
.nota-pub { color: var(--suave); font-size: 13px; line-height: 1.4; }
.foto { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 92px; height: 44px; border: 1.5px dashed var(--linea); border-radius: 10px; cursor: pointer; color: var(--suave); font-weight: 600; font-size: 14px; overflow: hidden; }
.foto img { width: 100%; height: 100%; object-fit: cover; }
.sr { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
/* Celular: popup centrado, arriba para que el teclado no lo tape */
@media (max-width: 640px) {
  .velo { place-items: center; padding: 12px; grid-template-columns: minmax(0, 1fr); }
  .cal { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 680px); padding: 18px; gap: 12px; }
  .dos { grid-template-columns: 1fr 1fr; gap: 10px; }
  .dos .campo { min-width: 0; }
  .sel__btn { font-size: 14px; padding: 0 10px; }
  .sel__btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cal::before { content: none; display: none; }
  .velo-enter-from .cal, .velo-leave-to .cal { transform: scale(.95); opacity: 0; }
  .estrellas-xl button { width: 46px; height: 46px; }
}
</style>
