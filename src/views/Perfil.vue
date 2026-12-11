<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import TextoMenciones from '../components/TextoMenciones.vue'
import Estrellas from '../components/Estrellas.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import Interruptor from '../components/Interruptor.vue'
import SelectorFecha from '../components/SelectorFecha.vue'
import RecortarFoto from '../components/RecortarFoto.vue'
import CompartirOpinion from '../components/CompartirOpinion.vue'
import Carrusel from '../components/Carrusel.vue'
import VisorFotos from '../components/VisorFotos.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import TarjetaPerfil from '../components/TarjetaPerfil.vue'
import AgregarLista from '../components/AgregarLista.vue'
import EditarLista from '../components/EditarLista.vue'
import CompartirPerfil from '../components/CompartirPerfil.vue'
import { categoriaPorId, tipoDe, iconoDe } from '../data/categorias.js'
import { estado, sinRepetir, USUARIO_RE, USUARIO_MAX, aUsuario, usuarioLibre, sugerirUsuario, buscarOpinion, misResenas, negocioPorId, alternarEnPerfil, alternarComentarios, alternarGuardado, avisar, esVS, antiguedad, MAX_BIO, eliminarResena, abrirEditarResena } from '../store.js'
import { conPunto, textoReal } from '../lib/texto.js'

// Menú (⋯) y «Ver más» de cada publicación
const menuId = ref(null)
// Escape cierra el menú de una publicación (QA BUG-15)
const escMenu = e => { if (e.key === 'Escape') menuId.value = null }
onMounted(() => window.addEventListener('keydown', escMenu))
onUnmounted(() => window.removeEventListener('keydown', escMenu))
const expandidos = ref({})
// Textos que no entran en 3 líneas (se mide en pantalla): solo esos muestran «Ver más»
const desborda = ref({})
function medirTextos() {
  const m = {}
  document.querySelectorAll('.pub__texto.corto[data-op]').forEach(el => { m[el.dataset.op] = el.scrollHeight > el.clientHeight + 1 })
  desborda.value = { ...desborda.value, ...m }
}
const alRedimensionar = () => medirTextos()
onMounted(() => { window.addEventListener('resize', alRedimensionar); nextTick(medirTextos) })
onUnmounted(() => window.removeEventListener('resize', alRedimensionar))
function accion(fn, o) { fn(o); menuId.value = null }
const router = useRouter()
// Tocar una publicación lleva directo a esa opinión en su lugar (el menú de tres puntos no navega)
function irA(e, n, o) { if (e.target.closest('.pub__menu-wrap, .pub__mas, a, button')) return; router.push(`/negocio/${n.id}#op-${o.id}`) }

// Descripción corta y sin enlaces (no es promocional)
const SIN_ENLACES = /(https?:\/\/|www\.|\S+\.(com|pe|org|net|io|app|co|me|info|biz)\b)/gi
const limpiarBio = t => t.replace(SIN_ENLACES, '').slice(0, MAX_BIO)

const pestana = ref('opiniones')
// Sin perfil creado, o con ?config=1 desde la tarjeta de perfil: abrimos directo la configuración
const ruta = useRoute()
const configurando = ref(!estado.usuario || ruta.query.config === '1' || ruta.query.verificar === '1')
// Al configurar: oferta de verificación del perfil por 1 año; al tocarla se abre el flyer en un popup
// «Verificar mi perfil» del pie de página (?verificar=1): abre Configurar
watch(() => ruta.query.verificar, async v => {
  if (v !== '1' || !estado.usuario) return
  configurando.value = true
  await nextTick()
  router.replace({ path: '/perfil', query: { config: '1' } })
}, { immediate: true })
// WhatsApp de «¿Te gustaría verificar la página de tu negocio?» (solo números, con código de país, p. ej. '51987654321'). Vacío = el texto no lleva a ningún lado
const WA_VERIFICAR = ''
const enlaceVerificar = computed(() => WA_VERIFICAR ? `https://wa.me/${WA_VERIFICAR}?text=${encodeURIComponent(`Hola, quiero verificar la página de mi negocio en Opinea. Mi nombre: ${[estado.usuario?.nombre, estado.usuario?.apellido].filter(Boolean).join(' ')}`)}` : '')
const nombre = ref(estado.usuario?.nombre || '')
const apellido = ref(estado.usuario?.apellido || '')
// @usuario: único, 3–20 caracteres (minúsculas, números, punto y guion bajo). Mientras no lo toques, se sugiere solo con tu nombre
const usuario = ref(estado.usuario?.usuario || '')
const usuarioTocado = ref(!!estado.usuario?.usuario)
watch([nombre, apellido], () => { if (!usuarioTocado.value && nombre.value.trim()) usuario.value = sugerirUsuario(nombre.value, apellido.value) })
function alEscribirUsuario(e) { usuarioTocado.value = true; usuario.value = aUsuario(e.target.value.replace(/^@+/, '')); e.target.value = usuario.value }
const errorUsuario = computed(() => {
  const u = usuario.value
  if (!u) return ''
  if (!USUARIO_RE.test(u)) return 'Mínimo 3 caracteres'
  if (!usuarioLibre(u)) return `@${u} ya está en uso. Prueba con otro`
  return ''
})
const nacimiento = ref(estado.usuario?.nacimiento || '')
const bio = ref(estado.usuario?.bio || '')
const foto = ref(estado.usuario?.foto || '')
// Las respuestas a consultas no se muestran en el perfil (ni cuentan como opiniones)
// Solo opiniones: sin respuestas a consultas ni opiniones en debates
const mias = computed(() => misResenas().filter(x => !x.negocio.comunidad && !esVS(x.negocio)))
// El conteo de arriba no suma las ocultas (QA BUG-14)
const visiblesMias = computed(() => mias.value.filter(x => x.resena.enPerfil !== false).length)
function borrarMia(o) { if (!confirm('¿Eliminar esta opinión? No se puede deshacer.')) return; eliminarResena(o.id); avisar('Opinión eliminada') }
// Avales recibidos (como los «me gusta») en mis opiniones visibles: las tres cifras cuentan lo mismo que ve el resto en mi perfil público
const avales = computed(() => mias.value.filter(x => x.resena.enPerfil !== false).reduce((t, x) => t + (x.resena.likes || 0), 0))
const publicas = computed(() => mias.value.filter(x => x.resena.enPerfil !== false))
const privadas = computed(() => mias.value.filter(x => x.resena.enPerfil === false))
// Filtro por categoría (maqueta de David): «Todo» + las categorías de mis opiniones visibles, de la que más tiene a la que menos
const catActiva = ref(null)
// Se agrupa por la categoría principal («Restaurantes», «Hospedaje»…), no por la subcategoría, para que no salga un botón por cada tipo
const grupoDe = n => categoriaPorId[n?.categoria]?.nombre || tipoDe(n)
const categorias = computed(() => {
  const m = new Map()
  for (const x of mias.value) if (x.resena.enPerfil !== false) { const t = grupoDe(x.negocio); if (t) m.set(t, (m.get(t) || 0) + 1) }
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
})
// Si la categoría elegida se queda sin opiniones (p. ej. al ocultar la última), se vuelve a «Todo»
watch(categorias, c => { if (catActiva.value && !c.some(([t]) => t === catActiva.value)) catActiva.value = null })
function verCategoria(t) { catActiva.value = catActiva.value === t ? null : t; listaActiva.value = null }
function verTodo() { catActiva.value = null; listaActiva.value = null }
// «Ocultos»: las opiniones ocultas del perfil se ven aparte
const verOcultos = ref(false)
// «Compartidos»: opiniones de otras personas que compartí en mi perfil (públicas: las ve quien entre a mi perfil)
const verCompartidos = ref(false)
const compartiendoPerfil = ref(false)
const menuPerfil = ref(false)
// Copia el enlace del perfil directamente (el popup con redes queda solo para la primera opinión)
async function copiarPerfil() {
  menuPerfil.value = false
  try { await navigator.clipboard.writeText(`${location.origin}/@${estado.usuario.usuario}`); avisar('Enlace de tu perfil copiado') } catch { avisar('No se pudo copiar el enlace') }
}
// «Guardados»: opiniones que guardé con el marcador. Privado: solo lo veo yo (p. ej. recomendaciones para un viaje)
const verGuardados = ref(false)
const guardadas = computed(() => [...estado.guardados].reverse().map(buscarOpinion).filter(Boolean))
const compartidas = computed(() => [...estado.compartidos].reverse().map(buscarOpinion).filter(Boolean))
// Mis listas: pills debajo de las pestañas; al tocar una se ven sus opiniones
const listaActiva = ref(null)
const listaVista = computed(() => estado.misListas.find(l => l.id === listaActiva.value))
// Las listas son de opiniones: los debates no se agregan (si quedaron de antes, no se muestran)
const deLista = computed(() => (listaVista.value?.ops || []).map(buscarOpinion).filter(Boolean).filter(x => !esVS(x.n)))
const agregarA = ref(null) // id de la opinión que se agrega a una lista
const editandoLista = ref(false)
function listaEliminada() { editandoLista.value = false; listaActiva.value = null }
// Mantener presionada una lista abre «Editar lista» (cambiar el nombre o eliminarla)
let tPresion = null, fueLargo = false
function presionar(l) { fueLargo = false; clearTimeout(tPresion); tPresion = setTimeout(() => { fueLargo = true; listaActiva.value = l.id; editandoLista.value = true; navigator.vibrate?.(15) }, 500) }
function soltar() { clearTimeout(tPresion) }
function tocarLista(l) { if (fueLargo) { fueLargo = false; return } verLista(l.id) }
function verLista(id) { catActiva.value = null; listaActiva.value = listaActiva.value === id ? null : id; if (listaActiva.value) { verOcultos.value = false; verCompartidos.value = false; verGuardados.value = false } }
function verTab(t) { listaActiva.value = null; catActiva.value = null; verOcultos.value = t === 'ocultos'; verCompartidos.value = t === 'compartidos'; verGuardados.value = t === 'guardados' }
// Con una lista elegida se ven sus opiniones con el mismo formato de tarjeta (imagen al costado)
// Guardados y Compartidos usan el mismo formato de tarjeta que Mis opiniones
const aTarjeta = arr => arr.map(x => ({ resena: x.r, negocio: x.n }))
const lista = computed(() => verGuardados.value ? aTarjeta(guardadas.value) : verCompartidos.value ? aTarjeta(compartidas.value)
  : listaVista.value ? aTarjeta(deLista.value) : verOcultos.value ? privadas.value
  : catActiva.value ? publicas.value.filter(x => grupoDe(x.negocio) === catActiva.value) : publicas.value)
watch(lista, () => nextTick(medirTextos))
// Clave de la vista actual: al cambiar de pestaña o de lista las tarjetas entran con animación
const vista = computed(() => verGuardados.value ? 'g' : verCompartidos.value ? 'c' : verOcultos.value ? 'o' : 'l' + (listaActiva.value || '') + (catActiva.value ? 'c' + catActiva.value : ''))
const seguidos = computed(() => estado.siguiendo.map(negocioPorId).filter(Boolean))
// Resumen del perfil: cuántas opiniones y el promedio de estrellas que da
// Solo las opiniones con estrellas (las de debates VS eligen una opción)
const conNota = computed(() => mias.value.filter(x => x.resena.enPerfil !== false && typeof x.resena.estrellas === 'number' && x.resena.estrellas > 0))
const promedio = computed(() => conNota.value.length ? (conNota.value.reduce((s, x) => s + x.resena.estrellas, 0) / conNota.value.length).toFixed(1) : '–')
// «Opinador activo»: un promedio de 5 opiniones o más por semana, contando desde su primera opinión
const META_SEMANAL = 5
const SEMANA = 7 * 24 * 60 * 60 * 1000
const porSemana = computed(() => {
  const fechas = mias.value.map(x => +new Date(x.resena.fecha)).filter(Boolean)
  if (!fechas.length) return 0
  const semanas = Math.max(1, (Date.now() - Math.min(...fechas)) / SEMANA)
  return fechas.length / semanas
})
const esActivo = computed(() => porSemana.value >= META_SEMANAL)
// Miniatura: la foto de la opinión; si no tiene, el ícono de la categoría
const fotoDe = o => o.fotos?.[0] || o.foto || ''
// Lugares y también temas con ubicación (o «Online»)
const lugarDe = n => n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ')
// Ubicación de la publicación: la del lugar; si es un tema (sin lugar), desde dónde se publicó
const dondeDe = (o, n) => lugarDe(n) || sinRepetir(o.ubicacion)
// Tocar la foto de una publicación la abre en grande (no lleva a la página)
const viendoFotos = ref(null)
function abrirFotos(e, o) {
  if (!fotoDe(o)) return
  e.stopPropagation()
  viendoFotos.value = o.fotos?.length ? o.fotos : [fotoDe(o)]
}
const compartiendo = ref(null)
// Compartir: en el celular abre las apps del teléfono; en la computadora copia el enlace
async function compartirOpinion(n, o) {
  const url = `${location.origin}/negocio/${n.id}#op-${o.id}`
  copiarOpinion(n, o)
}
async function copiarOpinion(n, o) {
  try { await navigator.clipboard.writeText(`${location.origin}/negocio/${n.id}#op-${o.id}`); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}
const inicial = computed(() => (estado.usuario?.nombre || '?')[0].toUpperCase())

// Foto de perfil: primero se recorta (marco redondo) y luego se reduce a 256 px para que pese poco
const porRecortar = ref('')
function cambiarFoto(e) {
  const archivo = e.target.files?.[0]
  e.target.value = ''
  if (!archivo) return
  porRecortar.value = URL.createObjectURL(archivo)
}
function cerrarRecorte() { URL.revokeObjectURL(porRecortar.value); porRecortar.value = '' }
function fotoRecortada(dataUrl) {
  cerrarRecorte()
  const img = new Image()
  img.onload = () => {
    const lado = 256, l = Math.min(img.width, img.height)
    const c = document.createElement('canvas'); c.width = lado; c.height = lado
    c.getContext('2d').drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, lado, lado)
    foto.value = c.toDataURL('image/jpeg', 0.85)
  }
  img.src = dataUrl
}

function guardar() {
  if (!nombre.value.trim()) return avisar('Escribe tu nombre')
  if (!usuario.value) usuario.value = sugerirUsuario(nombre.value, apellido.value)
  if (errorUsuario.value) return avisar(errorUsuario.value)
  // Enlaces en la descripción: se quitan también del campo y se avisa (QA BUG-12)
  const bioLimpia = limpiarBio(bio.value.trim())
  const habiaEnlace = bioLimpia !== bio.value.trim().slice(0, MAX_BIO)
  bio.value = bioLimpia
  estado.usuario = {
    ...(estado.usuario || {}),
    nombre: nombre.value.trim(), apellido: apellido.value.trim(), usuario: usuario.value, nacimiento: nacimiento.value,
    bio: bioLimpia, foto: foto.value,
    desde: estado.usuario?.desde || new Date().toISOString()
  }
  configurando.value = false
  avisar(habiaEnlace ? 'Perfil guardado. Los enlaces no se permiten en la descripción' : 'Perfil guardado')
}
function cambiarVisibilidad(r) {
  alternarEnPerfil(r)
  avisar(r.enPerfil === false ? 'Oculta de tu perfil' : 'Visible en tu perfil')
}
const fecha = iso => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
// Nombres escritos todo en mayúsculas se muestran como «Mariana Cristóbal» (más legible)
const bonito = t => {
  const v = (t || '').trim()
  if (!v || v !== v.toUpperCase() || v === v.toLowerCase()) return v
  return v.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
}
</script>

<template>
  <div class="contenedor perfil">
    <section class="cab" :class="{ 'cab--form': configurando }">
      <span v-if="!configurando" class="av" :class="{ 'av--letra': !estado.usuario?.foto }"><img v-if="estado.usuario?.foto" :src="estado.usuario.foto" alt="Foto de perfil" /><template v-else>{{ inicial }}</template></span>
      <div v-if="estado.usuario && !configurando" class="quien">
        <h1 :title="[bonito(estado.usuario.nombre), bonito(estado.usuario.apellido)].filter(Boolean).join(' ')">{{ [bonito(estado.usuario.nombre), bonito(estado.usuario.apellido)].filter(Boolean).join(' ') }}</h1>
        <p v-if="estado.usuario.usuario" class="arroba">@{{ estado.usuario.usuario }}<template v-if="estado.usuario.desde"><span class="arroba__punto" aria-hidden="true">·</span><span class="arroba__desde">{{ antiguedad(estado.usuario.desde) }}</span></template></p>
        <p v-if="estado.usuario.bio" class="bio">{{ estado.usuario.bio }}</p>
        <div class="cifras">
          <div class="cifra"><span class="cifra__v"><Icono nombre="chat" :tam="22" /> {{ visiblesMias }}</span><small>Opiniones</small></div>
          <div class="cifra"><span class="cifra__v"><Icono nombre="estrella" :tam="22" :relleno="true" class="cifra__est" /> {{ promedio }}</span><small>Promedio</small></div>
          <div class="cifra"><span class="cifra__v"><Icono nombre="verificado" :tam="22" /> {{ avales }}</span><small>Avales</small></div>
        </div>
      </div>
      <form v-else class="nombre" @submit.prevent="guardar">
        <h1>Configurar perfil</h1>
        <label class="foto-cambiar">
          <span class="foto-cambiar__av"><img v-if="foto" :src="foto" alt="" /><template v-else>{{ (nombre || '?')[0].toUpperCase() }}</template></span>
          <span class="foto-cambiar__txt">
            <span class="foto-cambiar__accion"><Icono nombre="camara" :tam="18" /> {{ foto ? 'Cambiar foto' : 'Subir foto' }}</span>
            <small>Una foto tuya genera mayor confianza al momento de compartir tu opinión.</small>
          </span>
          <input type="file" accept="image/*" class="sr" @change="cambiarFoto" />
        </label>
        <RecortarFoto v-if="porRecortar" :src="porRecortar" circular @listo="fotoRecortada" @cancelar="cerrarRecorte" />
        <div class="dos">
          <label class="etq">Nombre
            <input v-model="nombre" class="input" maxlength="30" placeholder="Tu nombre" />
          </label>
          <label class="etq">Apellido
            <input v-model="apellido" class="input" maxlength="30" placeholder="Tu apellido" />
          </label>
        </div>
        <label class="etq">Usuario
          <span class="arroba-campo" :class="{ mal: errorUsuario }">
            <span aria-hidden="true">@</span>
            <input :value="usuario" class="input" placeholder="tuusuario" autocapitalize="none" autocomplete="username" spellcheck="false" :maxlength="USUARIO_MAX" @input="alEscribirUsuario" />
          </span>
        </label>
        <small class="ayuda ayuda--izq" :class="{ 'ayuda--mal': errorUsuario }">{{ errorUsuario || (usuario ? `Tu perfil: opinea.app/@${usuario}` : 'Solo minúsculas, números, punto y guion bajo') }}</small>
        <div class="etq">Fecha de nacimiento
          <SelectorFecha v-model="nacimiento" :max="new Date().toISOString().slice(0, 10)" placeholder="Elige tu fecha" aria="Fecha de nacimiento" />
        </div>
        <label class="etq">Descripción breve
          <textarea v-model="bio" class="input" :maxlength="MAX_BIO" rows="2" placeholder="Describe quién eres en pocas palabras"></textarea>
        </label>
        <small class="ayuda">{{ bio.length }}/{{ MAX_BIO }} · sin enlaces</small>
        <div class="fila">
          <button v-if="estado.usuario" class="btn btn-claro" type="button" @click="configurando = false">Cancelar</button>
          <button class="btn btn-primario">Guardar</button>
        </div>
      </form>
      <!-- Acciones del perfil en un solo menú ⋮: configurar y copiar el enlace (sin abrir el popup de redes) -->
      <div v-if="!configurando" class="menu-perfil" @focusout="e => !e.currentTarget.contains(e.relatedTarget) && (menuPerfil = false)">
        <button class="config" aria-label="Más opciones" title="Más opciones" :aria-expanded="menuPerfil" @click="menuPerfil = !menuPerfil"><Icono nombre="puntosV" :tam="20" :grosor="3" /></button>
        <div v-if="menuPerfil" class="menu-perfil__lista" role="menu">
          <button role="menuitem" @click="menuPerfil = false; configurando = true"><Icono nombre="tuerca" :tam="17" /> Configurar perfil</button>
          <button v-if="estado.usuario" role="menuitem" @click="copiarPerfil"><Icono nombre="enlace" :tam="17" /> Copiar enlace del perfil</button>
        </div>
      </div>
    </section>

    <!-- Verificar la página de tu negocio (solo en Configurar perfil): un texto que lleva a WhatsApp, sin flyer -->
    <div v-if="estado.usuario && configurando" class="verif">
      <a class="verif__btn" :href="enlaceVerificar || undefined" :target="enlaceVerificar ? '_blank' : undefined" rel="noopener">
        <Icono nombre="verificado" :tam="22" />
        <span>¿Te gustaría verificar la página de tu negocio?</span>
        <Icono nombre="der" :tam="18" />
      </a>
    </div>
    <!-- «Opinador activo» oculto por pedido de David (dic. 2026); se reactiva quitando el «false &&» -->
    <!-- Solo cuando se lo ganó (5 opiniones por semana en promedio); si no, no aparece nada -->
    <div v-if="false && estado.usuario && !configurando && esActivo" class="nivel">
      <span class="nivel__ic"><Icono nombre="medalla" :tam="26" /></span>
      <div><strong>Opinador activo</strong><p>Tus opiniones ayudan a más personas.</p></div>
    </div>

    <div v-if="!configurando" class="tabs" role="tablist">
      <button type="button" role="tab" class="tab" :class="{ on: !verOcultos && !verCompartidos && !verGuardados }" :aria-selected="!verOcultos && !verCompartidos && !verGuardados" @click="verTab('mias')" aria-label="Mis opiniones" title="Mis opiniones"><Icono nombre="estrella" :tam="26" :grosor="2" /></button>
      <button type="button" role="tab" class="tab" :class="{ on: verOcultos }" :aria-selected="verOcultos" @click="verTab('ocultos')" aria-label="Ocultos" title="Ocultos"><Icono nombre="ojoOff" :tam="26" :grosor="2" /></button>
      <button type="button" role="tab" class="tab" :class="{ on: verCompartidos }" :aria-selected="verCompartidos" @click="verTab('compartidos')" aria-label="Compartidos" title="Compartidos"><Icono nombre="diagonal" :tam="26" :grosor="2" /></button>
      <button type="button" role="tab" class="tab" :class="{ on: verGuardados }" :aria-selected="verGuardados" @click="verTab('guardados')" aria-label="Guardados" title="Guardados"><Icono nombre="marcador" :tam="26" :grosor="2" /></button>
    </div>

    <!-- Al configurar solo se ve el formulario: las opiniones se ocultan -->
    <template v-if="!configurando">
    <!-- Filtro de Mis opiniones en una cápsula: «Todo», mis categorías y, al final, mis listas. Mantener presionada una lista para editarla -->
    <div v-if="(categorias.length > 1 || estado.misListas.length) && !verOcultos && !verCompartidos && !verGuardados" class="listas" aria-label="Filtrar mis opiniones">
      <button type="button" class="pill" :class="{ on: !listaActiva && !catActiva }" :aria-pressed="!listaActiva && !catActiva" @click="verTodo">Todo</button>
      <template v-if="categorias.length > 1"><button v-for="[t, c] in categorias" :key="'c-' + t" type="button" class="pill" :class="{ on: catActiva === t }" :aria-pressed="catActiva === t" @click="verCategoria(t)">{{ t }} <span>{{ c }}</span></button></template>
      <button v-for="l in estado.misListas" :key="l.id" type="button" class="pill" :class="{ on: listaActiva === l.id }" :aria-pressed="listaActiva === l.id" @click="tocarLista(l)" @pointerdown="presionar(l)" @pointerup="soltar" @pointerleave="soltar" @pointercancel="soltar" @contextmenu.prevent>{{ l.nombre }} <span>{{ l.ops.length }}</span></button>
    </div>
    <!-- Una lista elegida -->
    <p v-if="listaVista && !deLista.length" class="vacio-suave" role="status">Esta lista aún no tiene opiniones</p>
    <!-- Guardados (privado) -->
    <p v-else-if="verGuardados && !guardadas.length" class="vacio-suave" role="status">No tienes guardados</p>
    <!-- Compartidos (público) -->
    <p v-else-if="verCompartidos && !compartidas.length" class="vacio-suave" role="status">No tienes compartidos</p>
    <div v-else-if="pestana === 'opiniones'">
      <p v-if="verGuardados" class="guard__nota"><Icono nombre="candado" :tam="14" /> Solo tú puedes ver tus guardados.</p>
      <p v-else-if="verCompartidos" class="guard__nota"><Icono nombre="globo" :tam="14" /> Cualquiera que entre a tu perfil puede ver lo que compartiste.</p>
      <!-- Tarjetas del diseño de David (dic. 2026): mismo componente que el perfil de otras personas -->
      <TransitionGroup v-if="lista.length" :key="vista" tag="div" name="tarjeta" class="pubs" appear>
        <TarjetaPerfil v-for="({ resena: o, negocio: n }, i) in lista" :key="o.id" :o="o" :n="n" :i="i" :style="{ '--d': Math.min(i, 6) * 50 + 'ms' }"
          :oculta="o.enPerfil === false" titulo-compartir="Copiar enlace" @compartir="compartirOpinion(n, o)" @fotos="f => viendoFotos = f">
          <template v-if="!esVS(n) || verGuardados" #menu>
            <button @click="copiarOpinion(n, o)"><Icono nombre="enlace" :tam="16" /> Compartir enlace</button>
            <button v-if="!esVS(n)" @click="agregarA = o.id"><Icono nombre="mas" :tam="16" /> Agregar a lista</button>
            <button v-if="verGuardados" @click="alternarGuardado(o); avisar('Quitada de guardados')"><Icono nombre="marcador" :tam="16" /> Quitar de guardados</button>
            <button v-if="o.propia" @click="alternarEnPerfil(o)"><Icono :nombre="o.enPerfil === false ? 'ojo' : 'ojoOff'" :tam="16" /> {{ o.enPerfil === false ? 'Mostrar en mi perfil' : 'Ocultar de mi perfil' }}</button>
            <button v-if="o.propia" @click="alternarComentarios(o)"><Icono nombre="chat" :tam="16" /> {{ o.comentariosCerrados ? 'Abrir comentarios' : 'Cerrar comentarios' }}</button>
            <!-- Editar / Eliminar no van: David decidió que las opiniones no se editan ni se borran (dic. 2026) -->
          </template>
        </TarjetaPerfil>
      </TransitionGroup>
      <p v-else-if="verOcultos" class="vacio-suave" role="status">No hay opiniones ocultas</p>
      <div v-else-if="mias.length" class="vacio">
        <Icono nombre="ojoOff" :tam="32" />
        <p class="vacio__txt">Todas tus opiniones están ocultas. Míralas en «Ocultos».</p>
      </div>
      <div v-else class="vacio">
        <Icono nombre="estrella" :tam="36" />
        <p><b>0 opiniones</b></p>
        <p class="vacio__txt">Todavía no has opinado de nada.</p>
        <RouterLink to="/calificar" class="btn btn-primario">Dar mi primera opinión</RouterLink>
      </div>
    </div>

    <div v-else-if="pestana === 'guardados'">
      <div v-if="seguidos.length" class="grid"><TarjetaNegocio v-for="n in seguidos" :key="n.id" :negocio="n" /></div>
      <div v-else class="vacio">
        <Icono nombre="corazon" :tam="36" />
        <p>Activa la campana en cualquier tema o lugar para seguirlo.</p>
        <RouterLink to="/buscar" class="btn btn-primario">Explorar</RouterLink>
      </div>
    </div>

    <div v-else class="priv">
      <Interruptor v-model="estado.mostrarEnPerfilPorDefecto" etiqueta="Mostrar mis nuevas opiniones en mi perfil"
        ayuda="Puedes cambiarlo en cada opinión al publicarla o después con el ícono del ojo." />
      <p class="nota"><Icono nombre="escudo" :tam="16" /> Las opiniones ocultas siguen apareciendo en su página, pero no se listan en tu perfil público.</p>
    </div>
    </template>

    <CompartirPerfil v-if="compartiendoPerfil" :usuario="estado.usuario.usuario" @cerrar="compartiendoPerfil = false" />
    <CompartirOpinion v-if="compartiendo" :opinion="compartiendo.o" :negocio="compartiendo.n" @cerrar="compartiendo = null" />
    <VisorFotos v-if="viendoFotos" :fotos="viendoFotos" @cerrar="viendoFotos = null" />
    <Transition name="velo"><EditarLista v-if="editandoLista && listaVista" :lista-id="listaActiva" @cerrar="editandoLista = false" @eliminada="listaEliminada" /></Transition>
  <Transition name="velo"><AgregarLista v-if="agregarA" :opinion-id="agregarA" @cerrar="agregarA = null" /></Transition>
</div>
</template>

<style scoped>
.guard { display: grid; gap: 12px; }
.guard__nota { display: flex; align-items: center; gap: 6px; color: var(--suave); font-size: 13px; margin: 0 0 14px; }
.verif { margin-bottom: 18px; }
.verif__btn { width: 100%; display: flex; align-items: center; gap: 12px; padding: 16px 18px; border: 1px solid var(--primario-200); border-radius: 18px; background: var(--primario-50); color: var(--primario-700); font-size: 15.5px; font-weight: 700; text-align: left; cursor: pointer; }
.verif__btn span { flex: 1; }
.perfil { padding-top: 26px; padding-bottom: 40px; max-width: 900px; }
.cab { display: flex; align-items: center; gap: 20px; margin-bottom: 26px; position: relative; padding: 4px 0; }
.cab--form { background: #fff; border-radius: 20px; border: 1px solid var(--linea-suave); box-shadow: var(--sombra-md); padding: 22px 24px; }
.av { width: 96px; height: 96px; overflow: hidden; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); }
.stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.stats span { padding: 6px 12px; border-radius: 99px; background: var(--fondo); color: var(--suave); font-size: 13.5px; }
.stats b { color: var(--tinta); font-weight: 800; margin-right: 2px; }
.quien { flex: 1; min-width: 0; padding-right: 48px; }
/* Nombre: solo se corta entre palabras (nunca a mitad de una) */
.cab h1 { font-size: 22px; font-weight: 700; min-width: 0; overflow-wrap: break-word; word-break: normal; hyphens: manual; line-height: 1.2; }
/* Nombre largo o compuesto: como máximo 2 líneas */
.cab h1 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bio { overflow-wrap: anywhere; }
.av { min-width: 0; }
@media (max-width: 420px) { .cab { gap: 16px; } .av { width: 84px; height: 84px; font-size: 30px; } .cab h1 { font-size: 22px; } .cab--form { padding: 18px; } }
.cab p { color: var(--suave); }
.bio { color: var(--texto) !important; margin: 10px 0 4px; }
.config { position: absolute; top: 0; right: -8px; width: 40px; height: 40px; border: 0; border-radius: 50%; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.config:hover { color: var(--tinta); }
.menu-perfil { position: absolute; top: 0; right: 0; z-index: 15; }
.menu-perfil .config { position: static; }
.menu-perfil__lista { position: absolute; right: 0; top: calc(100% + 6px); min-width: 230px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.menu-perfil__lista button { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14.5px; color: var(--tinta); text-align: left; cursor: pointer; }
.menu-perfil__lista button:hover { background: var(--primario-50); }
.menu-perfil__lista svg { color: var(--suave); }
/* Cifras: opiniones y promedio */
.cifras { display: flex; align-items: center; gap: 32px; margin-top: 12px; }
.cifra { display: grid; justify-items: center; gap: 2px; }
.cifra__v { display: inline-flex; align-items: center; gap: 6px; font-size: 21px; font-weight: 700; color: var(--tinta); line-height: 1; }
.cifra__v svg { color: var(--primario); }
.cifra small { font-size: 13px; color: var(--suave); }
.cifra__sep { width: 1px; align-self: stretch; background: var(--linea); }
/* Celular: tres cifras (opiniones, promedio y avales) sin salirse de la pantalla */
@media (max-width: 480px) { .cifras { gap: 22px; } .cifra__v { font-size: 19px; gap: 5px; } .cifra__v svg { width: 19px; height: 19px; } .cifra small { font-size: 12px; } }
/* Nivel del usuario */
.nivel { display: flex; align-items: center; gap: 14px; padding: 14px 18px; margin-bottom: 18px; border-radius: 18px; background: var(--primario-50); }
.nivel__ic { color: var(--primario); display: grid; flex: none; }
.nivel strong { font-size: 15.5px; color: var(--tinta); }
.nivel p { font-size: 13.5px; color: var(--suave); }
/* Pestañas subrayadas */
.listas { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: -6px 0 16px; padding-bottom: 2px; }
.pill { -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; flex: none; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border: 0; border-radius: 99px; background: #fff; font: inherit; font-size: 14px; font-weight: 500; color: var(--texto); cursor: pointer; white-space: nowrap; }
.pill span { font-size: 12.5px; color: var(--suave); }
.pill.on { background: #ececf1; color: var(--tinta); font-weight: 600; }
.pill.on span { color: var(--suave); }
.tabs { display: grid; grid-template-columns: repeat(4, 1fr); overflow-x: auto; scrollbar-width: none; margin-bottom: 18px; } /* sin línea debajo: solo la pestaña elegida lleva su subrayado */
.tab { position: relative; height: 46px; border: 0; background: none; font: inherit; font-size: 14.5px; padding: 0 6px; white-space: nowrap; font-weight: 500; color: var(--suave); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.solo-corto { display: none; }
/* Celular: 4 pestañas en una fila; sin contadores para que entren */
@media (max-width: 520px) { .tab { height: 44px; } }
.tab.on { color: var(--tinta); font-weight: 600; }
.tab.on::after { content: ''; position: absolute; left: 22%; right: 22%; bottom: -1px; height: 2px; border-radius: 2px; background: #c9c3d9; }
.tab__n { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 99px; background: var(--linea-suave); font-size: 12px; display: inline-grid; place-items: center; }
.cab--form { display: block; }
.nombre { flex: 1; display: grid; gap: 16px; padding-right: 44px; }
.cab--form .nombre { padding-right: 0; }
.av img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.dos { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.etq { display: grid; gap: 6px; font-size: 13.5px; color: var(--suave); font-weight: 600; }
.foto-cambiar { display: flex; align-items: center; gap: 14px; cursor: pointer; color: var(--primario-700); font-weight: 700; }
.foto-cambiar__av { width: 84px; height: 84px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-weight: 800; font-size: 30px; flex: none; }
.foto-cambiar__txt { display: grid; gap: 4px; min-width: 0; }
.foto-cambiar__accion { display: inline-flex; align-items: center; gap: 6px; }
.foto-cambiar__txt small { color: var(--suave); font-weight: 500; font-size: 13px; line-height: 1.4; }
.foto-cambiar__av img { width: 100%; height: 100%; object-fit: cover; }
.sr { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.nombre textarea { resize: none; }
.ayuda { color: var(--suave); font-size: 12.5px; justify-self: end; }
.ayuda--izq { justify-self: start; margin-top: -6px; overflow-wrap: anywhere; }
.ayuda--mal { color: #c62828; }
/* Campo @usuario: la arroba fija dentro del campo */
.arroba-campo { position: relative; display: block; }
.arroba-campo > span { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--suave); font-weight: 600; pointer-events: none; }
.arroba-campo .input { padding-left: 32px; }
.arroba-campo.mal .input { border-color: #e57373; }
.arroba { color: var(--suave); font-size: 14.5px; margin-top: -2px; line-height: 1.2; overflow-wrap: anywhere; }
.fila { display: flex; gap: 8px; margin-top: 4px; justify-content: flex-end; }
.fila .input { flex: 1; }
.lista { display: grid; gap: 10px; }
.op { padding: 16px; display: grid; gap: 8px; transition: opacity .2s ease; }
.op.oculta { opacity: .65; }
.op__cab { display: flex; justify-content: space-between; gap: 10px; }
.op__cab strong { color: var(--tinta); }
.op__pie { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.op small { color: var(--suave); }
/* Botón del ojo discreto: solo gris, sin recuadro */
.ojo { width: 34px; height: 34px; border: 0; border-radius: 10px; background: none; color: var(--tenue); display: grid; place-items: center; cursor: pointer; }
.ojo.on { color: var(--suave); }
.op__cosa { display: flex; align-items: center; gap: 10px; min-width: 0; }
.op__cat { width: 36px; height: 36px; flex: none; border-radius: 10px; background: var(--fondo); display: grid; place-items: center; }
.op__cosa small { display: block; color: var(--suave); font-size: 12.5px; }
.op__nota { display: inline-flex; align-items: center; gap: 4px; flex: none; color: var(--estrella); font-weight: 800; font-size: 16px; }
.op__nota svg { color: var(--estrella); }
/* Título de sección con el mismo estilo tenue de «Tendencias» */
.sec-titulo { display: flex; align-items: center; gap: 7px; margin: 0; font-size: 16px; font-weight: 600; color: var(--suave); }
.sec-titulo svg { color: var(--suave); }
.sec-titulo__n { font-weight: 500; }
/* Pestañas «Mis opiniones» y «Ocultos» */
.sec-tab { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 12px; margin: 0; border: 0; border-radius: 99px; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--suave); cursor: pointer; }
.sec-tab:first-child { padding-left: 2px; }
.sec-tab svg { color: currentColor; }
.sec-tab.on { color: var(--tinta); }
.sec-tab.ocultos:hover { color: var(--tinta); }
.sec-tab.ocultos.on { color: var(--primario-700); }
.tab-texto { flex: none; white-space: nowrap; border: 0; background: none; padding: 6px 2px; color: var(--suave); font-weight: 600; text-decoration: underline; text-underline-offset: 5px; text-decoration-color: var(--linea); cursor: pointer; }
.tab-texto.activo { color: var(--tinta); text-decoration-color: var(--tinta); }
.conteo { color: var(--suave); font-size: 14px; margin: 0 0 0 auto; align-self: center; white-space: nowrap; }
/* Pestañas adaptables: en celular el contador baja a su propia línea */
@media (max-width: 640px) { .conteo { width: 100%; margin: 0; white-space: normal; } }
.conteo b { color: var(--tinta); }
.vacio__txt { color: var(--suave); }
.ojo:hover { filter: brightness(.96); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.vacio { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; text-align: center; color: var(--suave); background: #fff; border-radius: 12px; border: 1px solid var(--linea); }
.priv { display: grid; gap: 12px; }


/* Publicaciones compactas del perfil */
.pubs { display: grid; gap: 12px; }
.pub { display: flex; gap: 14px; padding: 16px; background: #fff; border: 1px solid var(--linea); border-radius: 18px; box-shadow: var(--sombra-sm); cursor: pointer; }
@media (hover: hover) { .pub:hover { border-color: var(--primario-100, #e4dcff); } }

.pub.oculta { opacity: .65; }
/* El cuadro de la imagen (tamaño de siempre) termina antes de la fila de íconos */
.pub__mini { width: 88px; height: 118px; align-self: flex-start; flex: none; border-radius: 14px; overflow: hidden; display: grid; place-items: center; }
.pub__mini img { width: 100%; height: 100%; object-fit: cover; }
.pub__mini > :not(svg) { width: 100%; height: 100%; }
/* Miniatura vertical 3:4 (con foto o con ícono): todas las tarjetas tienen la misma estructura */
@media (max-width: 420px) { .pub__mini { width: 72px; height: 96px; } .pub { gap: 12px; padding: 14px; } .pub .pub__cuerpo { min-height: 96px; } }
.pub__mini--foto { cursor: zoom-in; }
/* Sin foto: ícono pequeño en gris sobre fondo gris, neutro para no llamar la atención */
.pub__mini:not(.pub__mini--foto) { background: #f4f4f7; color: #a5a5b4; }
.pub__donde { display: flex; align-items: center; gap: 4px; margin-top: -2px; color: var(--suave); font-size: 13px; min-width: 0; }
.pub__donde svg { flex: none; }
.pub__donde span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pub__nota { flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 99px; background: var(--primario-50); font-weight: 800; font-size: 14.5px; color: var(--tinta); }
.pub__nota svg { color: var(--primario); }
.pub__voto { max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; font-size: 13px; font-weight: 700; color: var(--primario-700); }
.pub__acc { display: flex; align-items: center; gap: 18px; margin-top: 6px; color: var(--suave); }
.pub__dato { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
.pub__btn { border: 0; background: none; color: var(--suave); padding: 4px; border-radius: 8px; display: grid; cursor: pointer; }
.pub__btn:hover { background: var(--linea-suave); color: var(--tinta); }
.pub__cuerpo { flex: 1; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 4px; }
/* Alto según el contenido: con poco texto la tarjeta se compacta casi al ras de la imagen; hasta 3 líneas y «Ver más» */
.pub__cuerpo { min-height: 118px; grid-template-rows: auto auto auto auto auto 1fr; }
.pub__acc { align-self: end; }
.pub__cab { display: flex; align-items: flex-start; gap: 8px; }
.pub__nombre { flex: 1; min-width: 0; font-weight: 700; font-size: 16.5px; color: var(--tinta); overflow-wrap: anywhere; line-height: 1.3; } /* el título completo (las preguntas largas no se cortan) */
.pub__meta { color: var(--suave); font-size: 13px; margin-top: -6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pub__lugar { display: inline-flex; align-items: center; gap: 3px; color: var(--texto); }
.pub__lugar svg { color: var(--suave); }
.pub__fecha { color: var(--suave); font-size: 12.5px; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pub__meta b { color: var(--primario-700); font-weight: 700; }
.pub__estrellas { display: flex; gap: 1px; flex: none; font-size: 15px; line-height: 1; color: #d9d9e3; }
/* Puntaje: estrellas y debajo el número, alineados a la derecha */
.pub__puntaje { flex: none; align-self: flex-start; }
.pub__num { font-size: 18px; font-weight: 800; line-height: 1; color: var(--tinta); }
.pub__estrellas .on { color: var(--estrella); }
.pub__texto { color: var(--texto); font-size: 15px; line-height: 1.45; margin-top: 2px; overflow-wrap: anywhere; }
.pub__texto.corto { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.pub__mas { justify-self: start; display: inline-flex; align-items: center; gap: 3px; border: 0; background: none; padding: 0; color: var(--suave); font-weight: 500; font-size: 13px; cursor: pointer; }
/* Abierta con «Ver más»: el cuadro de la imagen mantiene su tamaño (no se estira) */
.pub__oculta { color: var(--suave); font-weight: 600; }
.pub__menu-wrap { position: relative; flex: none; margin: 0 -6px 0 auto; }
.pub__puntos { border: 0; background: none; color: var(--suave); padding: 4px; border-radius: 8px; cursor: pointer; display: grid; }
.pub__puntos:hover { color: var(--tinta); }
.pub__menu { position: absolute; right: 0; bottom: calc(100% + 4px); z-index: 20; min-width: 220px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.pub__menu button { display: flex; align-items: center; gap: 10px; text-align: left; border: 0; background: none; padding: 10px 12px; border-radius: 8px; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.pub__menu svg { color: var(--suave); flex: none; }
.pub__menu button:hover { background: var(--primario-50); }

/* Tarjeta de opinión del perfil, versión 2 (más jerarquía, menos plana) */
.pub { gap: 14px; padding: 12px; border: 0; border-radius: 20px; box-shadow: 0 1px 2px rgba(20, 10, 60, .04), 0 8px 24px -14px rgba(20, 10, 60, .18); }
@media (hover: hover) { .pub:hover { box-shadow: 0 1px 2px rgba(20, 10, 60, .05), 0 12px 28px -14px rgba(97, 20, 240, .28); } }
.pub__mini { width: 96px; height: auto; min-height: 128px; align-self: stretch; border-radius: 14px; }
.pub__mini:not(.pub__mini--foto) { background: linear-gradient(145deg, #f6f2ff, #ece4ff); color: #9b7be6; }
.pub__cuerpo { min-height: 128px; grid-template-rows: auto auto auto auto 1fr; gap: 6px; padding: 4px 2px 0 0; }
.pub__meta { order: 0; margin: 0; display: flex; align-items: center; gap: 6px; font-size: 11.5px; letter-spacing: .04em; text-transform: uppercase; }
.pub__meta b { font-weight: 700; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; }
.pub__punto { flex: none; width: 3px; height: 3px; border-radius: 50%; background: #c4c4cf; }
.pub__lugar { color: var(--suave); text-transform: none; letter-spacing: 0; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; }
.pub__cab { align-items: center; }
.pub__nombre { font-size: 17px; line-height: 1.25; }
.pub__nota { padding: 3px 9px; font-size: 14px; }
.pub__texto { margin: 0; font-size: 14.5px; color: #3d3d4d; }
.pub__acc { gap: 14px; margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--linea-suave); }
.pub__acc .pub__fecha { margin: 0 auto 0 0; font-size: 12.5px; color: var(--tenue, #9a9aa8); }
.pub__dato { font-size: 13.5px; gap: 5px; }
.pub__menu-wrap { margin: 0 -6px 0 0; }
@media (max-width: 420px) { .pub__mini { width: 80px; min-height: 112px; height: auto; } .pub { padding: 11px; gap: 12px; } .pub .pub__cuerpo { min-height: 112px; } .pub__acc { gap: 12px; } }

/* «@usuario · Desde 07 Dic. 2026» */
.arroba { display: flex; align-items: center; flex-wrap: wrap; gap: 0 8px; }
.arroba__punto { width: 3px; height: 3px; border-radius: 50%; background: #c4c4cf; }
.arroba__desde { font-size: 13px; color: var(--tenue, #9a9aa8); }
.pub__menu .pub__menu-borrar, .pub__menu .pub__menu-borrar svg { color: #d14343; }

/* ===== Perfil según la maqueta de David (dic. 2026): tipografía Inter, avatar oscuro, pestañas sin subrayado,
   listas en una cápsula gris, tarjetas pastel y animaciones suaves ===== */
.perfil { max-width: 720px; font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; color: #111116; }
.perfil :is(button, input, textarea) { font-family: inherit; }
.cab { align-items: flex-start; gap: 27px; }
.av { width: 132px; height: 132px; margin-top: 17px; }
.av--letra { background: linear-gradient(135deg, #62636a 0%, #292a30 100%); color: #f0f0f2; font-family: 'Times New Roman', Times, serif; font-style: italic; font-weight: 700; font-size: 62px; line-height: 1; padding-top: 4px; }
.cab h1 { font-size: 28px; font-weight: 800; letter-spacing: -1px; line-height: 1.2; }
.arroba { font-size: 16px; color: #9999a1; margin-top: 2px; gap: 0 8px; }
.arroba__punto { width: auto; height: auto; background: none; color: #9999a1; font-size: 16px; }
.arroba__desde { font-size: 16px; color: #9999a1; }
.bio { font-size: 19px; line-height: 1.4; margin: 16px 0 16px !important; color: #111116 !important; }
.cifras { gap: 36px; margin-top: 0; }
.cifra { min-width: 62px; }
.cifra__v { font-size: 22px; font-weight: 750; gap: 6px; color: #111; line-height: 1.2; }
.cifra__v svg { width: 16px; height: 16px; }
.cifra small { font-size: 14px; color: #777780; }
.tabs { margin: 48px 0 0; }
.tab { height: 48px; color: #777780; transition: color .25s ease, transform .3s cubic-bezier(.2, .8, .2, 1); }
.tab:active { transform: scale(.82); }
.tab.on { color: var(--primario, #6510e8); }
.tab.on::after { display: none; }
/* Listas: cápsula gris centrada; la elegida en blanco y en negrita */
.listas { width: fit-content; max-width: 100%; margin: 28px auto 36px; padding: 7px 14px; gap: 14px; background: #f7f7f9; border-radius: 40px; box-sizing: border-box; }
.pill { height: auto; padding: 10px 12px; background: transparent; color: #66666f; font-size: 16px; font-weight: 500; border-radius: 28px; gap: 0; transition: color .25s ease, background .28s ease, box-shadow .28s ease, transform .28s cubic-bezier(.2, .8, .2, 1); }
.pill:active { transform: scale(.96); }
.pill.on { background: rgba(255, 255, 255, .78); color: #17171b; font-weight: 800; box-shadow: 0 2px 9px rgba(35, 25, 55, .055); }
.pill span, .pill.on span { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px; margin-left: 8px; border-radius: 50%; background: #e5e5e9; color: #66666f; font-size: 12px; font-weight: 600; }
.pill:focus-visible { outline: 2px solid var(--primario, #6510e8); outline-offset: 3px; }
.tabs + .pubs, .tabs + div > .pubs { margin-top: 32px; }
.pubs { display: flex; flex-direction: column; gap: 32px; margin-top: 32px; }
.listas + .pubs, .listas ~ div > .pubs { margin-top: 0; }
/* Entrada de las tarjetas (al abrir el perfil, cambiar de pestaña o de lista) y salida al ocultarlas */
.tarjeta-enter-active, .tarjeta-appear-active { animation: tarjeta-entra .62s cubic-bezier(.2, .8, .2, 1) both; animation-delay: var(--d, 0ms); }
.tarjeta-leave-active { transition: opacity .3s ease, transform .3s ease; }
.tarjeta-leave-to { opacity: 0; transform: translateY(12px) scale(.985); }
@keyframes tarjeta-entra { from { opacity: 0; transform: translateY(22px) scale(.98); filter: blur(3px); } to { opacity: 1; transform: none; filter: blur(0); } }
/* Pestañas sin contenido: un texto suave que aparece con un pequeño rebote */
.vacio-suave { display: grid; place-items: center; min-height: 150px; margin: 4px 0 18px; text-align: center; color: #85858e; font-size: 14px; animation: vacio-entra .55s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes vacio-entra { 0% { opacity: 0; transform: translateY(14px) scale(.97); } 70% { opacity: 1; transform: translateY(-2px) scale(1.005); } 100% { opacity: 1; transform: none; } }
.guard__nota { margin: 24px 0 0; }
@media (max-width: 600px) {
  .cab { gap: 20px; }
  .av { width: 112px; height: 112px; margin-top: 10px; }
  .av--letra { font-size: 54px; }
  .cab h1 { font-size: 25px; }
  .bio { font-size: 17px; margin: 12px 0 14px !important; }
  .cifras { gap: 26px; }
  .tabs { margin-top: 36px; }
  .pubs { gap: 24px; }
  .listas { margin: 22px auto 28px; padding: 6px 10px; gap: 6px; }
  .pill { font-size: 14px; padding: 9px 10px; }
  .pill span, .pill.on span { width: 18px; height: 18px; margin-left: 5px; font-size: 11px; }
}
@media (max-width: 420px) {
  .cab { gap: 16px; }
  .av { width: 92px; height: 92px; margin-top: 8px; }
  .av--letra { font-size: 46px; }
  .cab h1 { font-size: 22px; letter-spacing: -.6px; }
  .arroba, .arroba__punto, .arroba__desde { font-size: 14px; }
  .bio { font-size: 15.5px; }
  .cifras { gap: 18px; }
  .cifra { min-width: 0; }
  .cifra__v { font-size: 19px; }
  .cifra small { font-size: 12.5px; }
  .tabs { margin-top: 28px; }
  .pubs { gap: 20px; }
  .listas { padding: 5px 7px; gap: 0; margin: 20px auto 24px; }
  .pill { font-size: 13px; padding: 8px 7px; }
  .pill span, .pill.on span { width: 16px; height: 16px; margin-left: 4px; font-size: 10px; }
}
/* El botón ⋮ solo ocupa la línea del nombre: el resto del texto usa todo el ancho */
.quien { padding-right: 0; }
.cab h1 { padding-right: 36px; }
.arroba { flex-wrap: nowrap; white-space: nowrap; }
.arroba__desde { overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 380px) {
  .arroba, .arroba__punto, .arroba__desde { font-size: 13px; }
  .arroba { gap: 0 6px; }
  .listas { padding: 4px 5px; }
  .pill { font-size: 12px; padding: 7px 5px; }
  .pill span, .pill.on span { width: 15px; height: 15px; margin-left: 3px; }
}
/* Celular: cabecera con aire. Foto y nombre arriba; descripción y cifras a todo el ancho debajo, las cifras en una tarjeta */
@media (max-width: 480px) {
  .cab:not(.cab--form) { display: grid; grid-template-columns: 84px minmax(0, 1fr); column-gap: 18px; row-gap: 0; align-items: center; margin-bottom: 6px; }
  .quien { display: contents; }
  .av { grid-row: 1 / 3; width: 84px; height: 84px; margin: 0; }
  .av--letra { font-size: 40px; }
  .cab .quien h1 { grid-column: 2; align-self: end; font-size: 23px; letter-spacing: -.6px; padding-right: 40px; }
  .arroba { grid-column: 2; align-self: start; margin-top: 6px; }
  .bio { grid-column: 1 / -1; margin: 20px 0 0 !important; font-size: 16px; line-height: 1.55; }
  .cifras, .bio + .cifras { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin-top: 20px; padding: 14px 4px; background: #fff; border: 1px solid #efedf3; border-radius: 20px; box-shadow: 0 8px 20px -12px rgba(35, 25, 55, .2); }
  .cifra { min-width: 0; gap: 4px; }
  .cifra + .cifra { border-left: 1px solid #f0eef4; }
  .cifra__v { font-size: 20px; gap: 6px; }
  .cifra small { font-size: 12.5px; }
  .tabs { margin-top: 26px; }
}
.listas .pill { flex: none; }
/* Más aire arriba del perfil, como en la maqueta */
@media (min-width: 481px) { .perfil { padding-top: 48px; } }
/* Cápsula como en la maqueta: casi todo el ancho, categorías repartidas y la elegida solo en negrita (sin fondo) */
.listas { width: calc(100% - 48px); max-width: 1040px; justify-content: space-between; gap: clamp(12px, 2vw, 28px); padding: 8px 30px; margin: 31px auto 39px; }
.listas .pill { padding: 12px 0; }
.listas .pill.on { background: transparent; box-shadow: none; color: #111116; font-weight: 800; }
@media (max-width: 700px) { .listas { width: calc(100% - 24px); gap: clamp(7px, 1.8vw, 14px); padding: 7px 14px; } }
@media (max-width: 600px) { .listas { margin: 22px auto 28px; } .listas .pill { padding: 10px 0; } }
@media (max-width: 420px) { .listas { gap: 12px; padding: 6px 12px; margin: 20px auto 24px; } }
@media (prefers-reduced-motion: reduce) { .tarjeta-enter-active, .tarjeta-appear-active, .vacio-suave { animation: none !important; } .tab, .pill { transition: none !important; } }
</style>
