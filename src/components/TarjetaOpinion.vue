<script setup>
// Opinión en formato minimalista: autor, fecha, nota y acciones (útil, comentarios, historial y compartir).
// Texto largo (pedido del CEO): hasta CORTE_VER_MAS se ve completo; hasta CORTE_POPUP se abre con «Ver más»;
// si es más largo, «Leer opinión completa» abre un popup. Nunca es infinito: el máximo es MAX_OPINION.
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Carrusel from './Carrusel.vue'
import AgregarLista from './AgregarLista.vue'
import Icono from './Icono.vue'
import Nota from './Nota.vue'
import TextoMenciones from './TextoMenciones.vue'
import ListaMenciones from './ListaMenciones.vue'
import { usarMenciones } from '../lib/menciones.js'
import CompartirOpinion from './CompartirOpinion.vue'
import { conPunto, textoReal } from '../lib/texto.js'
import { estado, sinRepetir, usuarioDe, alternarMeGusta, alternarGuardado, comentar, avisar, alternarEnPerfil, alternarComentarios, alternarCompartido, eliminarResena, abrirEditarResena, CORTE_VER_MAS, CORTE_POPUP } from '../store.js'

// compacta: en el carrusel todas las tarjetas miden lo mismo (4 líneas); lo demás se abre con «Ver más»
const props = defineProps({ opinion: { type: Object, required: true }, sobre: { type: Object, default: null }, compacta: Boolean })
const o = computed(() => props.opinion)
const textoFinal = computed(() => conPunto(textoReal(o.value.texto)))
const verComentarios = ref(false)
const nuevo = ref('')
const util = computed(() => estado.meGusta.includes(o.value.id))
const comentarios = computed(() => o.value.comentarios || [])

// Comentarios agrupados por persona: una fila por autor (con su último comentario)
const agrupados = computed(() => {
  const m = new Map()
  comentarios.value.forEach(c => m.set(c.autor, [...(m.get(c.autor) || []), c]))
  return [...m.values()].map(lista => ({ autor: lista[0].autor, n: lista.length, ultimo: lista[lista.length - 1] }))
})
// Todos los comentarios de una persona en toda la app, del más antiguo al más reciente
const verDeAutor = ref('')
const deAutor = computed(() => {
  if (!verDeAutor.value) return []
  const out = []
  estado.negocios.forEach(n => n.resenas.forEach(r => (r.comentarios || []).forEach(c => {
    if (c.autor === verDeAutor.value) out.push({ ...c, sobre: n.nombre })
  })))
  return out.sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''))
})

// Texto largo
const largo = computed(() => o.value.texto.length <= CORTE_VER_MAS ? 'corto' : o.value.texto.length <= CORTE_POPUP ? 'medio' : 'largo')
const expandido = ref(false)
// «Ver más»: se muestra solo si el texto no cabe en 2 líneas (se mide en pantalla, sirve para cualquier ancho)
const txtEl = ref(null)
const desborda = ref(false)
function medir() { const el = txtEl.value; if (el && !expandido.value) desborda.value = el.scrollHeight > el.clientHeight + 1 }
// Textos muy largos se leen en el popup; los demás se despliegan en la misma tarjeta
function verMas() {
  if (!expandido.value && o.value.texto.length > CORTE_POPUP) { verCompleta.value = true; return }
  expandido.value = !expandido.value
  if (!expandido.value) nextTick(medir)
}
onMounted(() => { nextTick(medir); window.addEventListener('resize', medir) })
onUnmounted(() => window.removeEventListener('resize', medir))
watch(() => o.value.texto, () => nextTick(medir))
const verCompleta = ref(false)
const resumido = computed(() => {
  const t = o.value.texto.slice(0, CORTE_VER_MAS - 40)
  const corte = t.lastIndexOf(' ') > 0 ? t.slice(0, t.lastIndexOf(' ')) : t
  return corte.replace(/[.,;:]$/, '') + '…'
})
// Foto: se ve con «Ver foto» en un popup, no ocupa espacio en el feed (pedido del CEO)
const verFoto = ref(false)
// Opinión dentro de un debate (votación): barra de acciones sin «⋯» (enlace y guardar)
const enDebate = computed(() => !negocio.value?.comunidad && Array.isArray(negocio.value?.opciones) && negocio.value.opciones.length === 2) // (ya no hay debates sueltos: son consultas con encuesta)
const fotoInicio = ref(0)
// Fotos de la opinión (las antiguas solo tenían una)
const listaFotos = computed(() => o.value.fotos?.length ? o.value.fotos : (o.value.foto ? [o.value.foto] : []))
const escLarga = e => { if (e.key === 'Escape') { verCompleta.value = false; verFoto.value = false } }
watch([verCompleta, verFoto], ([a, b]) => {
  document.documentElement.style.overflow = a || b ? 'hidden' : ''
  a || b ? window.addEventListener('keydown', escLarga) : window.removeEventListener('keydown', escLarga)
})

// Compartir: popup con redes, copiar enlace y descargar imagen
const negocio = computed(() => props.sobre || estado.negocios.find(n => n.resenas.includes(o.value) || n.resenas.some(r => r.id === o.value.id)))
// Mi historial en este lugar o tema: todas mis opiniones sobre lo mismo, de la más reciente a la más antigua
const misDelLugar = computed(() => (negocio.value?.resenas || []).filter(r => r.propia).sort((a, b) => b.fecha.localeCompare(a.fecha)))
// Mi tarjeta agrupa todas mis opiniones aquí: muestra el promedio de todas (p. ej. 5 y 1 → 3.0)
const misConNota = computed(() => misDelLugar.value.filter(r => typeof r.estrellas === 'number' && r.estrellas > 0))
const miPromedio = computed(() => o.value.propia && misConNota.value.length > 1 ? misConNota.value.reduce((s, r) => s + r.estrellas, 0) / misConNota.value.length : 0)
// Debate VS: en vez de estrellas, la opción que eligió («Por Chejo»)
// Calificación que encabeza la tarjeta: mi promedio (si opiné varias veces) o la nota de esta opinión
const notaOp = computed(() => { if (eleccion(o.value)) return ''; const v = miPromedio.value || (typeof o.value.estrellas === 'number' && o.value.estrellas > 0 ? o.value.estrellas : 0); return v ? (Number.isInteger(v) ? String(v) : v.toFixed(1)) : '' })
const eleccion = r => (r.opcion === 0 || r.opcion === 1) && negocio.value?.opciones ? negocio.value.opciones[r.opcion] : ''
// El voto en un debate es secreto: no se muestra por quién votó cada persona
const notaTxt = r => eleccion(r) ? 'Debate' : typeof r.estrellas === 'number' && r.estrellas > 0 ? `${r.estrellas} ★` : 'Comentario'
// Opiniones y respuestas de consultas se «avalan» (como un like)
const enComunidad = computed(() => !!negocio.value?.comunidad)
// Tocar el nombre lleva al perfil: el mío o el público de esa persona
const router = useRouter()
const irAPerfil = () => router.push(o.value.propia ? '/perfil' : `/@${usuarioDe(o.value)}`)
const verCompartir = ref(false)
const guardada = computed(() => estado.guardados.includes(o.value.id))
function guardar() { avisar(alternarGuardado(o.value) ? 'Guardada en tu perfil › Guardados' : 'Quitada de Guardados') }
// ¿La compartí en mi perfil? (el botón se pinta y muestra cuántas veces se compartió)
const verListas = ref(false)
const compartida = computed(() => estado.compartidos.includes(o.value.id))
const verHistorial = ref(false)

const iniciales = n => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()
const fecha = iso => {
  const d = new Date(iso)
  const dia = d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }).replace('.', '')
  const hora = d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(/\s?a\.\s?m\./i, ' AM').replace(/\s?p\.\s?m\./i, ' PM')
  return `${dia} · ${hora}`
}
// Popup de comentarios: Esc lo cierra y el fondo no se desplaza
const listaEl = ref(null)
const inputEl = ref(null)
// Menciones con @ también en los comentarios
const mencC = usarMenciones(nuevo, inputEl)
const alTeclear = e => { if (e.key === 'Escape') verComentarios.value = false }
watch(verComentarios, async v => {
  document.documentElement.style.overflow = v ? 'hidden' : ''
  v ? window.addEventListener('keydown', alTeclear) : window.removeEventListener('keydown', alTeclear)
  // En celular no enfocamos el campo para que el teclado no tape los comentarios
  if (v && matchMedia('(pointer: fine)').matches) { await nextTick(); inputEl.value?.focus({ preventScroll: true }) }
})
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); window.removeEventListener('keydown', escLarga); document.documentElement.style.overflow = '' })

async function enviar() {
  if (inputEl.value) nuevo.value = inputEl.value.value
  if (!nuevo.value.trim()) return
  comentar(o.value, nuevo.value, mencC.vigentes()); nuevo.value = ''; mencC.limpiar()
  await nextTick(); listaEl.value?.scrollTo({ top: listaEl.value.scrollHeight, behavior: 'smooth' })
}
// Menú de mi opinión (⋯): ocultar de mi perfil, cerrar comentarios y reacciones
const menuAbierto = ref(false)
// Escape cierra el menú «⋯» y los popups de la tarjeta (QA BUG-15)
function cerrarConEsc(e) { if (e.key !== 'Escape') return; menuAbierto.value = false; verListas.value = false; verHistorial.value = false; verFoto.value = false; verCompleta.value = false }
onMounted(() => window.addEventListener('keydown', cerrarConEsc))
onUnmounted(() => window.removeEventListener('keydown', cerrarConEsc))
function borrarPropia() { menuAbierto.value = false; if (!confirm('¿Eliminar esta opinión? No se puede deshacer.')) return; eliminarResena(o.value.id); avisar('Opinión eliminada') }
const reaccionesCerradas = computed(() => !!o.value.reaccionesCerradas)
const comentariosCerrados = computed(() => !!o.value.comentariosCerrados)
function alternarMenuPropio(accion) {
  accion(o.value)
  menuAbierto.value = false
}
// «Compartir en mi perfil» (pestaña Compartidos, pública)
function compartirEnPerfil() { const ok = alternarCompartido(o.value); avisar(ok ? 'Compartida en tu perfil' : 'Quitada de tu perfil') }
function compartirDirecto() { compartirEnPerfil() }
async function copiarEnlace() {
  const url = `${location.origin}/negocio/${negocio.value?.id || ''}#op-${o.value.id}`
  try { await navigator.clipboard.writeText(url); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}
const conContenido = computed(() => !!(textoFinal.value || listaFotos.value.length))
function intentarReaccion() { if (reaccionesCerradas.value) avisar('El autor cerró las reacciones en esta opinión') }
function intentarComentar() { if (comentariosCerrados.value) avisar('El autor cerró los comentarios en esta opinión'); else verComentarios.value = true }
</script>

<template>
  <article class="op" :id="`op-${o.id}`">
    <!-- Diseño de David (dic. 2026): primero la calificación y la opinión; el autor va abajo, en el pie -->
    <div v-if="notaOp" class="op__nota" :title="miPromedio ? `Promedio de tus ${misDelLugar.length} opiniones` : null"><b>{{ notaOp }}</b><Icono nombre="estrella" :tam="20" :relleno="true" :class="{ alta: Number(notaOp) >= 4 }" /></div>
    <RouterLink v-if="sobre" :to="`/negocio/${sobre.id}`" class="op__sobre">sobre <b>{{ sobre.nombre }}</b></RouterLink>
    <!-- Texto: siempre 2 líneas como máximo para que todas las tarjetas midan lo mismo; si no cabe, «Ver más» -->
    <p v-if="textoFinal" ref="txtEl" class="op__txt" :class="{ clamp: !expandido }"><TextoMenciones :texto="textoFinal" :menciones="o.menciones" /></p>
    <div v-if="textoFinal && (desborda || expandido)" class="op__masw">
      <button class="op__mas" :aria-expanded="expandido" @click="verMas">{{ expandido ? 'Ver menos' : 'Ver más' }}</button>
    </div>
    <!-- Fotos: sin miniaturas; solo el enlace «Ver imagen (03)», que abre el visor (pedido de David) -->
    <button v-if="listaFotos.length" type="button" class="op__verimg" @click="fotoInicio = 0; verFoto = true"><Icono nombre="imagen" :tam="16" /> Ver imagen ({{ String(listaFotos.length).padStart(2, '0') }})</button>

    <div class="op__pie">
        <!-- Avatar: en mis opiniones, mi foto de perfil; tocarlo también abre el perfil -->
      <button type="button" class="op__av" :aria-label="`Ver perfil de ${o.autor}`" @click="irAPerfil"><img v-if="o.propia && estado.usuario?.foto" :src="estado.usuario.foto" alt="" /><template v-else>{{ iniciales(o.autor) }}</template></button>
      <div class="op__quien">
        <strong><button class="op__autor" :title="o.autor" :aria-label="`Ver perfil de ${o.autor}`" @click="irAPerfil">{{ o.autor }}</button><span v-if="o.propia" class="op__tu">Tú</span></strong>
        <small>{{ fecha(o.fecha) }}<template v-if="o.editada"> · editada</template></small>
      </div>
      <div class="op__acc">
      <!-- Solo puntuación (sin texto ni fotos): no hay nada que avalar ni comentar; queda solo el «⋯» -->
      <template v-if="conContenido">
      <button :class="{ on: util, apagado: reaccionesCerradas }" :aria-pressed="util" :aria-label="enComunidad ? 'Avalar esta respuesta' : 'Avalar esta opinión'" title="Avalar" @click="reaccionesCerradas ? intentarReaccion() : alternarMeGusta(o)">
        <Icono nombre="verificado" :tam="19" /> {{ o.likes }}
      </button>
      <button :class="{ apagado: comentariosCerrados }" aria-label="Ver comentarios" @click="intentarComentar">
        <Icono nombre="chat" :tam="19" /> {{ comentarios.length }}
      </button>
      </template>
      <div v-if="o.propia || negocio" class="op__menu">
        <button class="op__puntos" aria-label="Opciones de la opinión" :aria-expanded="menuAbierto" @click="menuAbierto = !menuAbierto"><Icono nombre="puntos" :tam="19" /></button>
        <template v-if="menuAbierto">
          <div class="op__fondo" @click="menuAbierto = false"></div>
          <div class="op__menu-lista" role="menu">
            <!-- Opiniones de otras personas: solo copiar el enlace y reportar (para compartir está la flecha; las listas son de mis opiniones) -->
            <!-- Compartir y guardar ahora van aquí (antes eran íconos sueltos en la tarjeta) -->
            <button v-if="negocio && conContenido && !enDebate" role="menuitem" @click="menuAbierto = false; compartirDirecto()"><Icono nombre="reenviar" :tam="16" /> {{ compartida ? 'Quitar de mi perfil' : 'Compartir en mi perfil' }}</button>
            <button v-if="conContenido" role="menuitem" @click="menuAbierto = false; guardar()"><Icono nombre="marcador" :tam="16" :relleno="guardada" /> {{ guardada ? 'Quitar de guardados' : 'Guardar' }}</button>
            <button v-if="negocio" role="menuitem" @click="menuAbierto = false; copiarEnlace()"><Icono nombre="enlace" :tam="16" /> Copiar enlace</button>
            <button v-if="negocio && !enDebate && o.propia" role="menuitem" @click="menuAbierto = false; verListas = true"><Icono nombre="mas" :tam="16" /> Agregar a lista</button>
            <button v-if="!o.propia" role="menuitem" @click="menuAbierto = false; avisar('Gracias, revisaremos este comentario')"><Icono nombre="escudo" :tam="16" /> Reportar comentario</button>
            <button v-if="o.propia && misDelLugar.length > 1" role="menuitem" @click="menuAbierto = false; verHistorial = true"><Icono nombre="reloj" :tam="16" /> Mis opiniones aquí ({{ misDelLugar.length }})</button>
            <button v-if="o.propia" role="menuitem" @click="alternarMenuPropio(alternarEnPerfil)">
              <Icono :nombre="o.enPerfil === false ? 'ojo' : 'ojoOff'" :tam="16" /> {{ o.enPerfil === false ? 'Mostrar en mi perfil' : 'Ocultar de mi perfil' }}
            </button>
            <button v-if="o.propia" role="menuitem" @click="alternarMenuPropio(alternarComentarios)">
              <Icono nombre="chat" :tam="16" /> {{ comentariosCerrados ? 'Abrir comentarios' : 'Cerrar comentarios' }}
            </button>
            <!-- Editar / Eliminar ocultos: David decidió que las opiniones no se editan ni se borran (dic. 2026) -->
            <button v-if="false && o.propia && negocio" role="menuitem" @click="menuAbierto = false; abrirEditarResena(negocio.id, o.id)"><Icono nombre="lapiz" :tam="16" /> Editar {{ enComunidad ? 'respuesta' : 'opinión' }}</button>
            <button v-if="false && o.propia" role="menuitem" class="op__borrar" @click="borrarPropia"><Icono nombre="cerrar" :tam="16" /> Eliminar opinión</button>
          </div>
        </template>
      </div>
      </div>
    </div>

    <Transition name="velo"><AgregarLista v-if="verListas" :opinion-id="o.id" @cerrar="verListas = false" /></Transition>
    <CompartirOpinion v-if="verCompartir && negocio" :opinion="o" :negocio="negocio" @cerrar="verCompartir = false" />

    <!-- Mi historial sobre este lugar o tema, de la más reciente a la más antigua -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verHistorial" class="velo" @click.self="verHistorial = false">
          <div class="hoja com" role="dialog" aria-modal="true" aria-label="Mi historial">
            <div class="com__cab">
              <h2>Mi historial · <span>{{ misDelLugar.length }}</span></h2>
              <button class="com__x" aria-label="Cerrar" @click="verHistorial = false"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <p class="com__sobre">{{ negocio?.nombre }}</p>
            <div class="com__lista">
              <div v-for="r in misDelLugar" :key="r.id" class="com__item">
                <span class="com__av"><Icono nombre="reloj" :tam="16" /></span>
                <div><small class="com__sobre">{{ fecha(r.fecha) }} · {{ notaTxt(r) }}</small><p>{{ r.texto }}</p></div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verFoto" class="velo" @click.self="verFoto = false">
          <div class="hoja foto-hoja" role="dialog" aria-modal="true" aria-label="Foto de la opinión">
            <button class="com__x foto-x" aria-label="Cerrar" @click="verFoto = false"><Icono nombre="cerrar" :tam="18" /></button>
            <!-- Varias fotos: pasan solas cada 4 s, en bucle, todas en el mismo marco -->
            <div class="foto-marco"><Carrusel :fotos="listaFotos" navegable alt="Foto" :inicio="fotoInicio" /></div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Opinión muy larga: se lee completa en un popup -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verCompleta" class="velo" @click.self="verCompleta = false">
          <div class="hoja larga" role="dialog" aria-modal="true" aria-labelledby="largaTit">
            <div class="com__cab">
              <h2 id="largaTit">{{ o.autor }} <Nota v-if="!eleccion(o) && typeof o.estrellas === 'number' && o.estrellas > 0" :valor="o.estrellas" tam="sm" /></h2>
              <button class="com__x" aria-label="Cerrar" @click="verCompleta = false"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <p v-if="negocio" class="op__sobre">sobre <b>{{ negocio.nombre }}</b> · {{ fecha(o.fecha) }}</p>
            <div class="larga__txt"><TextoMenciones :texto="textoFinal" :menciones="o.menciones" /></div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Todos los comentarios de una persona, en orden cronológico; el último lleva su avatar -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verDeAutor" class="velo" @click.self="verDeAutor = ''">
          <div class="hoja com" role="dialog" aria-modal="true" aria-label="Comentarios de la persona">
            <div class="com__cab">
              <h2>Comentarios de {{ verDeAutor }} · <span>{{ deAutor.length }}</span></h2>
              <button class="com__x" aria-label="Cerrar" @click="verDeAutor = ''"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <div class="com__lista">
              <div v-for="(c, k) in deAutor" :key="c.id + k" class="com__item com__item--persona">
                <span v-if="k === deAutor.length - 1" class="com__av">{{ iniciales(c.autor) }}</span>
                <span v-else class="com__av com__av--vacio"></span>
                <div><small class="com__sobre">sobre {{ c.sobre }}</small><p><TextoMenciones :texto="c.texto" :menciones="c.menciones" /></p></div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Comentarios en ventana emergente -->
    <Teleport to="body">
      <Transition name="velo">
        <div v-if="verComentarios" class="velo" @click.self="verComentarios = false">
          <div class="hoja com" role="dialog" aria-modal="true" aria-labelledby="comTitulo">
            <div class="com__cab">
              <h2 id="comTitulo">Comentarios · <span>{{ comentarios.length }}</span></h2>
              <button class="com__x" aria-label="Cerrar" @click="verComentarios = false"><Icono nombre="cerrar" :tam="18" /></button>
            </div>
            <div class="com__op">
              <strong>{{ o.autor }}</strong> <span class="com__nota">{{ notaTxt(o) }}</span>
              <p><TextoMenciones :texto="textoFinal" :menciones="o.menciones" /></p>
            </div>
            <div ref="listaEl" class="com__lista">
              <div v-for="g in agrupados" :key="g.autor" class="com__item">
                <span class="com__av">{{ iniciales(g.autor) }}</span>
                <div class="com__cuerpo">
                  <strong>{{ g.autor }}</strong>
                  <p><TextoMenciones :texto="g.ultimo.texto" :menciones="g.ultimo.menciones" /></p>
                  <button v-if="g.n > 1" class="com__ver" @click="verDeAutor = g.autor">Ver sus {{ g.n }} comentarios</button>
                </div>
              </div>
              <p v-if="!comentarios.length" class="com__vacio">Aún no hay comentarios. ¡Sé el primero!</p>
            </div>
            <form class="com__form" @submit.prevent="enviar">
              <div class="com__campo">
                <input ref="inputEl" :value="nuevo" class="input" maxlength="1000" placeholder="Escribe un comentario… (usa @ para etiquetar)" aria-label="Escribe un comentario"
                  @input="mencC.alEscribir" @click="mencC.detectar" @keydown="mencC.tecla" @blur="mencC.cerrar" />
                <ListaMenciones v-if="mencC.mencion.value" arriba :items="mencC.sugerencias.value" :activo="mencC.idx.value" @activar="i => (mencC.idx.value = i)" @elegir="mencC.mencionar" />
              </div>
              <button class="btn btn-primario" :disabled="!nuevo.trim()">Enviar</button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>

<style scoped>
.op { background: #fff; border-radius: 16px; padding: 16px 18px; display: grid; gap: 8px; align-content: start; }
.op__cab { display: flex; align-items: center; gap: 12px; }
.op__voto { flex: none; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 4px 10px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 13px; font-weight: 700; }
.op__av img { width: 100%; height: 100%; object-fit: cover; }
.op__av { padding: 0; border: 0; cursor: pointer; overflow: hidden; width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--linea-suave); color: var(--suave); font-weight: 600; font-size: 15px; }
.op__quien { flex: 1; display: grid; min-width: 0; }
.op__quien strong { font-size: 16px; font-weight: 500; color: var(--tinta); display: flex; align-items: center; gap: 6px; min-width: 0; }
/* Nombres largos o compuestos: una sola línea con «…» (el nombre completo se ve al pasar el cursor) */
.op__quien small { color: var(--suave); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.op__tu { flex: none; font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 5px; background: var(--primario-50); color: var(--primario); }
.op__sobre { font-size: 13px; color: var(--suave); }
.op__sobre b { color: var(--tinta); font-weight: 700; font-size: 15.5px; }
.op__txt { font-size: 15.5px; color: var(--tinta); line-height: 1.45; overflow-wrap: anywhere; }
/* Carrusel: texto de 4 líneas fijas para que todas las tarjetas midan lo mismo */
.op__txt { min-height: calc(2 * 1.45em); margin: 0; }
.op__txt.clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.op__masw { margin-top: -4px; }
/* Sin vista previa: ni al tocar ni al mantener presionado (iPhone muestra la imagen en grande o el menú «Guardar imagen») */
.op__verfoto { justify-self: start; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--texto); font-weight: 600; font-size: 14px; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
/* Gris neutro (no deshabilitado); al tocarlo se pinta morado */
.op__verfoto svg { color: var(--suave); transition: color .15s; }
.op__verfoto:hover { border-color: #cfcadd; color: var(--tinta); }
.op__verfoto:active, .op__verfoto:focus-visible { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.op__verfoto:active svg, .op__verfoto:focus-visible svg { color: var(--primario); }
.foto-hoja { position: relative; max-width: 460px; padding: 12px; }
.foto-marco { width: 100%; aspect-ratio: 4 / 5; max-height: calc(100dvh - 80px); border-radius: 12px; overflow: hidden; background: var(--linea-suave); }
.foto-x { position: absolute; top: 20px; right: 20px; z-index: 2; box-shadow: var(--sombra-sm); background: rgba(255, 255, 255, .92); }
.op__acc { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
.op__acc button { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; padding: 6px 8px; margin-left: -8px; border-radius: 8px; font-size: 15px; font-weight: 500; color: var(--texto); cursor: pointer; }
.op__acc button:hover { background: var(--linea-suave); }
.op__acc button.on { color: var(--primario); }
.op__sep { width: 1px; height: 20px; background: var(--linea); margin: 0 10px 0 6px; }
.op__acc .apagado { opacity: .45; }
.op__autor { min-width: 0; border: 0; background: none; padding: 0; font: inherit; font-weight: 500; color: var(--tinta); cursor: pointer; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.op__autor:hover { text-decoration: underline; color: var(--primario-700); }
.op__menu { position: relative; margin-left: auto; }
.op__puntos { border: 0; background: none; padding: 6px; border-radius: 8px; color: var(--texto); cursor: pointer; display: grid; place-items: center; }
.op__puntos:hover { color: var(--tinta); }
.op__fondo { position: fixed; inset: 0; z-index: 90; }
.op__menu-lista { position: absolute; right: 0; top: calc(100% + 6px); z-index: 100; min-width: 230px; background: #fff; border-radius: 14px; box-shadow: var(--sombra-lg); padding: 6px; display: grid; }
.op__menu-lista button { display: flex; align-items: center; gap: 10px; border: 0; background: none; padding: 10px 12px; border-radius: 10px; text-align: left; font-size: 14.5px; color: var(--tinta); cursor: pointer; }
.op__menu-lista button:hover { background: var(--primario-50); }
.op__menu-lista svg { color: var(--suave); flex: none; }
/* Compartir siempre en el mismo lugar, junto a las demás acciones */
.op__img { color: var(--texto) !important; margin-left: 0 !important; }
.op__img--on { color: var(--primario) !important; }
/* Sin recuadro morado al tocar los íconos de la opinión (solo cambia el color) */
.op__img:focus, .op__img:focus-visible, .op__guardar:focus, .op__guardar:focus-visible, .op__puntos:focus, .op__puntos:focus-visible { box-shadow: none !important; outline: 0; background: none; }
/* Historial: junto a la nota, en la cabecera */
.op__hist { flex: none; display: inline-flex; align-items: center; gap: 4px; margin-left: auto; padding: 4px 8px; border: 1px solid var(--linea); border-radius: 99px; background: #fff; font: inherit; font-size: 13px; font-weight: 600; color: var(--suave); cursor: pointer; }
.op__hist:hover { color: var(--primario-700); border-color: var(--primario-200); }
.op__hist + .op__voto, .op__hist + * { margin-left: 0; }
.op__guardar { margin-left: 0 !important; color: var(--texto) !important; }
.op__guardar.on { color: var(--primario) !important; }
/* «Ver más / Ver menos»: sutil, en gris y un poco más pequeño, para no cargar la tarjeta */
.op__verimg { justify-self: start; display: inline-flex; align-items: center; gap: 6px; width: fit-content; border: 0; background: none; padding: 2px 0; font: inherit; font-size: 14.5px; font-weight: 600; color: var(--primario-700); cursor: pointer; }
.op__verimg:hover { text-decoration: underline; }
.op__mas { display: inline; border: 0; background: none; padding: 0; font: inherit; font-size: .9em; font-weight: 500; color: var(--suave); cursor: pointer; }
.op__mas:hover { text-decoration: underline; }
.larga { display: grid; gap: 10px; max-width: 560px; max-height: min(82dvh, 680px); grid-template-rows: auto auto 1fr; }
.larga h2 { display: flex; align-items: center; gap: 10px; font-size: 18px; }
.larga__txt { overflow-y: auto; white-space: pre-line; font-size: 16px; line-height: 1.6; color: var(--tinta); padding-right: 4px; }
.com { display: grid; gap: 14px; max-width: 480px; max-height: min(80dvh, 640px); grid-template-rows: auto auto 1fr auto; }
.com__cab { display: flex; align-items: center; justify-content: space-between; }
.com__cab h2 { font-size: 18px; }
.com__cab h2 span { font-weight: 400; color: var(--suave); }
.com__x { width: 34px; height: 34px; border: 0; border-radius: 10px; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.com__op { padding: 12px 14px; border-radius: 12px; background: var(--fondo); font-size: 14.5px; }
.com__op p { color: var(--texto); margin-top: 2px; }
.com__nota { color: var(--suave); font-size: 13px; }
.com__lista { overflow-y: auto; display: grid; align-content: start; gap: 14px; min-height: 80px; }
.com__item { display: flex; gap: 10px; }
.com__item strong { font-size: 14.5px; color: var(--tinta); }
.com__item p { font-size: 14.5px; color: var(--texto); }
.com__av { width: 34px; height: 34px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--linea-suave); color: var(--suave); font-size: 12.5px; font-weight: 600; }
.com__vacio { color: var(--suave); text-align: center; padding: 16px 0; }
.com__form { display: flex; gap: 8px; }
.com__cuerpo { display: grid; gap: 2px; min-width: 0; }
.com__ver { justify-self: start; border: 0; background: none; padding: 2px 0; color: var(--primario); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.com__ver:hover { text-decoration: underline; }
.com__av--vacio { background: transparent; }
.com__sobre { color: var(--suave); font-size: 12.5px; }
/* Palabras muy largas (sin espacios) se parten y no se salen de la tarjeta */
.op p, .larga__txt, .com__op p, .com__item p { overflow-wrap: anywhere; }
.com__campo { position: relative; flex: 1; min-width: 0; }
.com__campo .input { width: 100%; }

/* Tarjeta de opinión v2 (modelo de David): nota grande arriba, opinión, y pie con autor + avales, comentarios y «⋯» */
.op { gap: 10px; padding: 18px 18px 12px; border-radius: 20px; box-shadow: 0 1px 2px rgba(20, 10, 60, .04), 0 8px 22px -16px rgba(20, 10, 60, .2); }
.op__nota { display: inline-flex; align-items: center; gap: 6px; line-height: 1; }
.op__nota b { font-size: 24px; font-weight: 800; color: var(--tinta); }
.op__nota svg { color: #cfcfd8; }
.op__nota svg.alta { color: var(--primario); }
.op__txt { font-size: 16px; line-height: 1.5; min-height: 0; }
.op__pie { display: flex; align-items: center; gap: 12px; margin-top: 4px; padding-top: 12px; border-top: 1px solid var(--linea-suave); }
.op__pie .op__av { width: 40px; height: 40px; font-size: 14px; }
.op__pie .op__quien strong { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 14.5px; }
.op__pie .op__quien small { font-size: 12.5px; }
.op__pie .op__acc { flex: none; margin: 0; gap: 2px; }
.op__pie .op__acc button { margin-left: 0; padding: 6px 7px; gap: 6px; font-weight: 600; }
.op__pie .op__menu { margin-left: 2px; }
.op__menu-lista .op__borrar, .op__menu-lista .op__borrar svg { color: #d14343; }
</style>
