<script setup>
// Inicio: logo de Opinea y un campo para opinar directo: se escribe, se elige (o se crea) y se abre el popup ya con el lugar.
// La ubicación va junto a TENDENCIAS.
import { ref, computed, watch, onUnmounted } from 'vue'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import { TENDENCIAS } from '../data/tendencias.js'
import { useRouter } from 'vue-router'
import { estado, resumen, abrirCalificar, negocioPorId, ciudadActual, distritoActual, provinciaActual, zonaActual, aUsuario, esVS, actividadDe, haceCuanto } from '../store.js'
import { normalizar } from '../lib/buscar.js'
import SugerenciasBusqueda from '../components/SugerenciasBusqueda.vue'
import { historial, recordarBusqueda, olvidarBusqueda, borrarHistorial } from '../lib/historial.js'
import { sugerenciasDe, porOpiniones, paginasPorNombre, categoriasPorTexto, conArroba, personasPorTexto, segunUbicacion, deCategoria, tipoDe, OPCIONES_CAT } from '../lib/sugerencias.js'

// Campo «Opina ahora»: desde 2 letras sugiere lugares, temas y categorías.
// Los resultados se pintan en lugar de Tendencias (con pestañas por categoría) y se puede crear lo que no existe.
const q = ref('')
const enfocado = ref(false)
const consulta = computed(() => q.value.trim())
const buscando = computed(() => normalizar(consulta.value).length >= 2)
// Personas solo con «@»; categorías y páginas según la ubicación elegida (ver lib/sugerencias.js)
const porNombre = computed(() => paginasPorNombre(consulta.value))
const categoriasSug = computed(() => categoriasPorTexto(consulta.value))
const buscaArroba = computed(() => conArroba(consulta.value))
const personasSug = computed(() => personasPorTexto(consulta.value))
function irAPersona(p) {
  recordarBusqueda({ tipo: 'persona', id: p.yo ? '' : p.usuario, texto: p.nombre, sub: p.yo ? 'Tu perfil' : '@' + p.usuario })
  q.value = ''
  document.activeElement?.blur?.()
  router.push(p.yo ? '/perfil' : `/@${p.usuario}`)
}
// Lo que coincide por nombre, pero solo de la ubicación elegida (en Moquegua no salen lugares de Chorrillos)
const porNombreAqui = computed(() => segunUbicacion(porNombre.value, true))
const lugarTxt = computed(() => distritoActual.value || provinciaActual.value || ciudadActual.value)

// Categoría elegida en las sugerencias: Tendencias lista todo lo de esa categoría
const catFiltro = ref(null)
watch(q, v => { if (catFiltro.value && v !== catFiltro.value.nombre) catFiltro.value = null })
function verCategoria(o) {
  recordarBusqueda({ tipo: 'categoria', id: o.key, texto: o.nombre, sub: 'Categoría' })
  catFiltro.value = o
  q.value = o.nombre
  document.activeElement?.blur?.()
}
// Lo que muestra Tendencias: lo de siempre; al buscar, lo que coincide; con categoría, todo lo de esa categoría
const listaCompleta = computed(() => {
  // Con categoría o búsqueda también hay pestañas: opiniones y consultas no se mezclan
  const separar = l => l.filter(n => pestana.value === 'consulta' ? n.comunidad : !n.comunidad).map(n => ({ id: n.id, n }))
  if (catFiltro.value) return separar(deCategoria(catFiltro.value).sort(porOpiniones))
  if (buscando.value) return separar(resultados.value)
  return pestana.value === 'consulta' ? comunidades.value : mostrar.value
})
// Pocos elementos para que la portada no tenga mucho scroll; al buscar, se cargan más al bajar (sin cambiar de página)
const POR_TANDA = 5
const cuantos = ref(POR_TANDA)
watch([consulta, catFiltro], () => (cuantos.value = POR_TANDA))
const lista = computed(() => listaCompleta.value.slice(0, Math.min(cuantos.value, 10)))
// Como máximo 10 entradas al buscar (5 al inicio y 5 más al bajar)
const MAX_ENTRADAS = 10
const hayMas = computed(() => (catFiltro.value || buscando.value) && cuantos.value < MAX_ENTRADAS && listaCompleta.value.length > cuantos.value)
// Al bajar: cuando el final de la lista se acerca, carga la siguiente tanda
const finEl = ref(null)
function alBajar() {
  if (!hayMas.value || !finEl.value) return
  if (finEl.value.getBoundingClientRect().top < window.innerHeight + 150) cuantos.value += POR_TANDA
}
window.addEventListener('scroll', alBajar, { passive: true })
onUnmounted(() => window.removeEventListener('scroll', alBajar))
const articulo = nombre => /a$|ía$|ión$|dad$/.test(normalizar(nombre).split(' ')[0]) && !/^dia/.test(normalizar(nombre)) ? 'una' : 'un'
const resultados = computed(() => {
  if (!buscando.value) return []
  const vistos = new Set(), out = []
  for (const n of [...porNombreAqui.value,...categoriasSug.value.flatMap(o => deCategoria(o).sort(porOpiniones))]) {
    if (!vistos.has(n.id)) { vistos.add(n.id); out.push(n) }
  }
  return out.slice(0, 50)
})
// Mientras se ven las sugerencias, Tendencias se oculta para no competir con la lista
const desplegado = computed(() => enfocado.value && buscando.value && !catFiltro.value && (buscaArroba.value || sugerenciasDe(consulta.value).length > 0))
const existeIgual = computed(() => porNombre.value.some(n => normalizar(n.nombre) === normalizar(consulta.value)))
// Se puede crear: hay texto, no es una persona («@») y no existe una página con ese nombre
// (aunque ya exista ese nombre: se puede crear en otra categoría)
const puedeCrear = computed(() => buscando.value && !buscaArroba.value && !catFiltro.value)
// Conteo con dos cifras (03 opiniones) para que no se lea pegado a la categoría
const dosCifras = n => n < 10 ? '0' + n : n.toLocaleString('es-PE')

// Una página que ya existe: se entra a ella (ahí se puede leer y opinar)
const router = useRouter()
function irAPagina(n) { recordarBusqueda({ tipo: 'pagina', id: n.id, texto: n.nombre, sub: tipoDe(n) }); q.value = ''; router.push(`/negocio/${n.id}`) }
// Historial de búsqueda: arriba de Tendencias (solo lo que todavía existe)
const recientes = computed(() => historial.value.filter(h => h.tipo !== 'pagina' || negocioPorId(h.id)).slice(0, 5))
function abrirReciente(h) {
  if (h.tipo === 'pagina') return irAPagina(negocioPorId(h.id))
  if (h.tipo === 'persona') return irAPersona(h.id ? { usuario: h.id, nombre: h.texto } : { yo: true, nombre: h.texto })
  const o = OPCIONES_CAT.find(x => x.key === h.id); if (o) verCategoria(o)
}
function opinarNuevo() { if (!buscando.value) return; abrirCalificar('', consulta.value, true); q.value = '' }
// Categoría elegida: el popup abre de una con la categoría puesta; solo falta el nombre
function opinarEnCategoria(o) { abrirCalificar('', '', false, o.cat.id, o.sub.id); q.value = '' }
function limpiar() { q.value = '' }
function enfocarBuscador() { document.querySelector('.op-campo__in')?.focus() }
window.addEventListener('abrir-buscador', enfocarBuscador)
onUnmounted(() => window.removeEventListener('abrir-buscador', enfocarBuscador))
// Tendencias para el buscador vacío (celular): lo más opinado de la ubicación elegida
const tendVacio = computed(() => (pestana.value === 'consulta' ? comunidades.value : mostrar.value).slice(0, 8))
// Con el buscador a pantalla completa (celular) la página de fondo no se desplaza
const esMovil = () => window.matchMedia('(max-width: 767px)').matches
watch(enfocado, v => { document.documentElement.style.overflow = v && esMovil() ? 'hidden' : '' })
onUnmounted(() => { document.documentElement.style.overflow = '' })
function cerrarBuscador() { q.value = ''; document.activeElement?.blur?.() }
// Enter (la flecha del teclado): entra a la página si el nombre coincide exacto; si no, abre «Crear».
function alEnter() {
  const t = normalizar(consulta.value)
  const p = porNombre.value.find(n => normalizar(n.nombre) === t)
  const per = personasSug.value.find(x => x.usuario === aUsuario(consulta.value)) || personasSug.value[0]
  if (buscaArroba.value) { if (per) irAPersona(per); else document.activeElement?.blur?.() }
  else if (p) irAPagina(p)
  // Un solo paso para crear (acordado con QA): si no existe una página con ese nombre, Enter abre «Crear»
  else if (buscando.value) { document.activeElement?.blur?.(); opinarNuevo() }
  else document.activeElement?.blur?.()
}

const tendencias = computed(() => TENDENCIAS.map(t => ({ ...t, n: negocioPorId(t.id) })).filter(t => t.n))

// Con una ubicación elegida, la sección muestra lo más opinado en ese lugar.
// Pestaña «Opina»: lo que se califica con estrellas (los debates VS y las comunidades no van aquí)
const mostrar = computed(() => (ciudadActual.value
  ? segunUbicacion(estado.negocios.filter(n => n.tipo === 'lugar'))
    .sort((a, b) => resumen(b).total - resumen(a).total).slice(0, 6).map(n => ({ id: n.id, n }))
  : tendencias.value).filter(t => !esVS(t.n) && !t.n.comunidad))
// Pestaña «Consulta»: las comunidades más conversadas (de la ciudad elegida o de todo el Perú)
const pestana = ref('opina')
const comunidades = computed(() => {
  const todas = estado.negocios.filter(n => n.comunidad)
  const aqui = ciudadActual.value ? todas.filter(n => !n.ciudad || n.online || n.ciudad === ciudadActual.value) : todas
  return aqui.sort((a, b) => resumen(b).total - resumen(a).total).map(n => ({ id: n.id, n }))
})
const conPestanas = computed(() => true)
// Con categoría o búsqueda: si esta pestaña está vacía pero la otra tiene algo, la sección (y sus pestañas) se queda
const hayEnOtraPestana = computed(() => (catFiltro.value || buscando.value) && (catFiltro.value ? deCategoria(catFiltro.value) : resultados.value).length > 0)

</script>

<template>
  <div>
    <section class="hero">
      <div class="contenedor hero__in">
        <div class="hero__marca"><img src="/logo.svg" alt="Opinea" class="hero__logo" width="260" height="58" /><span v-if="zonaActual" class="hero__zona">{{ zonaActual }}</span></div>
        <!-- Opinar directo: se escribe aquí mismo, sin abrir antes otro buscador -->
        <div class="hero__cta op-campo" :class="{ activo: enfocado, creando: puedeCrear }">
          <!-- En celular, con el buscador abierto: flecha para volver -->
          <button v-if="enfocado" type="button" class="op-campo__volver" aria-label="Volver" @mousedown.prevent @click="cerrarBuscador"><Icono nombre="izq" :tam="20" /></button>
          <span class="op-campo__ic"><Icono nombre="buscar" :tam="20" /></span>
          <input v-model="q" class="op-campo__in" placeholder="Buscar" aria-label="¿Sobre qué quieres opinar?" enterkeyhint="go"
            @focus="enfocado = true" @blur="enfocado = false" @keydown.enter="alEnter" />
          <!-- Si lo escrito no existe, «Crear» aparece dentro del mismo buscador (un solo paso; Enter también crea) -->
          <button v-if="puedeCrear" type="button" class="op-campo__crear" @mousedown.prevent @click="opinarNuevo"><Icono nombre="mas" :tam="16" :grosor="2.4" /> Crear</button>
          <button v-if="q" type="button" class="op-campo__x" aria-label="Borrar" @mousedown.prevent @click="limpiar"><Icono nombre="cerrar" :tam="16" /></button>
          <!-- Sugerencias: lista compacta con su propio scroll, para que se siga viendo lo de abajo -->
          <Transition name="desp">
          <SugerenciasBusqueda v-if="desplegado" :texto="consulta" @persona="irAPersona" @categoria="verCategoria" @pagina="irAPagina" />
          </Transition>
          <!-- Celular, buscador abierto y sin escribir: Tendencias de la ubicación elegida -->
          <div v-if="enfocado && !buscando" class="op-vacio" @mousedown.prevent>
            <template v-if="recientes.length">
              <p class="op-vacio__tit"><Icono nombre="reloj" :tam="16" /> Recientes <button type="button" class="op-vacio__borrar" @click="borrarHistorial">Borrar</button></p>
              <div v-for="h in recientes" :key="h.tipo + h.id" class="op-vacio__item op-vacio__item--rec" role="button" tabindex="0" @click="abrirReciente(h)" @keydown.enter="abrirReciente(h)">
                <span class="op-vacio__n"><Icono nombre="reloj" :tam="16" /></span>
                <span class="op-vacio__t"><strong>{{ h.texto }}</strong><small>{{ h.sub }}</small></span>
                <button type="button" class="op-vacio__quitar" aria-label="Quitar del historial" @click.stop="olvidarBusqueda(h)"><Icono nombre="cerrar" :tam="15" /></button>
              </div>
              <span class="op-vacio__sep"></span>
            </template>
            <p class="op-vacio__tit"><Icono nombre="tendencia" :tam="16" /> Tendencias en {{ lugarTxt || 'Perú' }}</p>
            <button v-for="(t, k) in tendVacio" :key="t.id" type="button" class="op-vacio__item" @click="irAPagina(t.n)">
              <span class="op-vacio__n">{{ k + 1 }}</span>
              <span class="op-vacio__t"><strong>{{ t.n.nombre }}</strong><small>{{ tipoDe(t.n) }}</small></span>
            </button>
          </div>
        </div>
        <p class="hero__frase">Tu opinión <b>ayuda</b> a otros a decidir mejor.</p>
      </div>
    </section>

    <!-- Tendencias: al buscar, muestra lo que coincide; si no hay nada, la sección no aparece -->
    <section v-if="(lista.length || hayEnOtraPestana) && !desplegado" class="seccion tend-sec">
      <div class="contenedor">
        <div class="titulo-fila">
          <h2 class="titulo"><Icono nombre="tendencia" :tam="17" /> Tendencias<template v-if="catFiltro || buscando"><span class="titulo__q"> · {{ catFiltro ? catFiltro.nombre : consulta }}</span></template><span v-if="lugarTxt" class="titulo__q"> · {{ lugarTxt }}</span></h2>
        </div>
        <Transition name="cambio" mode="out-in">
        <div class="tend-card">
        <div v-if="conPestanas" class="tend-tabs" role="tablist" aria-label="Tendencias">
          <button role="tab" :aria-selected="pestana === 'opina'" :class="{ on: pestana === 'opina' }" @click="pestana = 'opina'"><Icono nombre="estrella" :tam="17" /> Opina</button>
          <button role="tab" :aria-selected="pestana === 'consulta'" :class="{ on: pestana === 'consulta' }" @click="pestana = 'consulta'"><Icono nombre="chat" :tam="17" /> Consulta</button>
        </div>
        <p v-if="!lista.length" class="tend-vacio tend-vacio--tab">Aún no hay {{ pestana === 'consulta' ? 'consultas' : 'opiniones' }}<template v-if="catFiltro || buscando"> de «{{ catFiltro ? catFiltro.nombre : consulta }}»</template>.</p>
        <ol :key="(catFiltro ? 'cat' + catFiltro.key : buscando ? 'res' : 'tend') + pestana" class="tend">
          <li v-for="(t, k) in lista" :key="t.id" class="tend__item">
            <RouterLink :to="`/negocio/${t.id}`" class="tend__link">
              <span class="tend__n">{{ k + 1 }}</span>
              <span class="tend__t">
                <strong>{{ t.n.nombre }}</strong>
                <span v-if="t.n.comunidad" class="tend__cat">{{ tipoDe(t.n) }} <span class="tend__hace">· {{ haceCuanto(actividadDe(t.n)) }}</span></span>
                <!-- Categoría y cantidad en la misma línea, bien separadas: «Vida digital · 03 opiniones» -->
                <span v-else class="tend__cat">{{ tipoDe(t.n) }} <span class="tend__hace">· {{ dosCifras(resumen(t.n).total) }} {{ resumen(t.n).vs ? (resumen(t.n).total === 1 ? 'voto' : 'votos') : (resumen(t.n).total === 1 ? 'opinión' : 'opiniones') }}</span></span>
              </span>
              <!-- Comunidad: cuántos comentarios tiene -->
              <span v-if="t.n.comunidad" class="tend__com"><b>{{ resumen(t.n).total.toLocaleString('es-PE') }}</b><Icono nombre="chat" :tam="16" /></span>
              <!-- Debate VS: porcentaje de la opción que va ganando -->
              <span v-else-if="resumen(t.n).vs" class="tend__vs"><b>{{ Math.max(...resumen(t.n).vs.pct) }}%</b><small>{{ t.n.opciones[resumen(t.n).vs.pct[0] >= resumen(t.n).vs.pct[1] ? 0 : 1] }}</small></span>
              <Nota v-else :valor="resumen(t.n).promedio" :decimales="1" tam="sm" />
            </RouterLink>
          </li>
        </ol>
        </div>
        </Transition>
        <div v-if="hayMas" ref="finEl" class="cargando" aria-hidden="true"><span></span><span></span><span></span></div>
      </div>
    </section>
    <!-- Ubicación sin nada todavía (p. ej. Moquegua): se avisa en vez de mostrar lugares de otra ciudad -->
    <section v-else-if="lugarTxt && !desplegado" class="seccion tend-sec">
      <div class="contenedor">
        <h2 class="titulo"><Icono nombre="tendencia" :tam="17" /> Tendencias<span class="titulo__q"> · {{ lugarTxt }}</span></h2>
        <p class="tend-vacio">Aún no hay opiniones<template v-if="catFiltro || buscando"> de «{{ catFiltro ? catFiltro.nombre : consulta }}»</template> en {{ lugarTxt }}. ¡Sé la primera persona en opinar!</p>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* Logo + campo al centro de la pantalla; Tendencias queda más abajo */
.hero { min-height: calc(44dvh - 68px); display: grid; align-content: center; padding: 40px 0 8px; text-align: center; }
/* Tendencias más abajo, con aire respecto al botón */
.tend-sec { padding-top: 28px; }
.tend-vacio--tab { margin: 0; border: 0; border-radius: 0; }
.tend-vacio { margin-top: 12px; padding: 22px 18px; border: 1px dashed var(--linea); border-radius: 14px; color: var(--suave); text-align: center; font-size: 15px; }
@media (max-width: 640px) { .tend-sec { padding-top: 24px; } }
.hero__in { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; }
.hero__logo { height: clamp(44px, 6vw, 60px); width: auto; }
.hero__marca { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 26px; max-width: 100%; }
.hero__zona { font-size: clamp(26px, 4.4vw, 40px); font-weight: 800; color: var(--primario); letter-spacing: -.02em; line-height: 1; transform: translateY(3px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.hero__icono { filter: brightness(0) invert(1); }

/* Entrada animada: cada bloque sube y aparece en secuencia */
@keyframes subir { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.hero__in > * { animation: subir .7s cubic-bezier(.2, .8, .2, 1) both; }
.hero__logo { animation-delay: .05s; }
.hero__cta { animation-delay: .2s; }
@media (prefers-reduced-motion: reduce) { .hero__in > * { animation: none; } }
.hero__cta { height: 56px; padding: 0 40px; border-radius: 16px; font-size: 18px; box-shadow: 0 10px 24px -14px rgba(97, 20, 240, .6); }
.hero__buscar { width: 100%; max-width: 520px; margin-top: 18px; text-align: left; }
/* Campo «Opina ahora»: se escribe directo; mismo tamaño que el botón morado */
.op-campo { position: relative; width: 100%; max-width: 520px; padding: 0 18px !important; display: flex; align-items: center; gap: 10px; background: #fff; border: 1.5px solid var(--linea); box-shadow: 0 8px 22px -16px rgba(20, 10, 60, .35) !important; text-align: left; cursor: text; transition: border-color .15s, box-shadow .15s; }
/* Solo al tocarlo para escribir se pone morado */
/* Frase debajo del buscador */
/* Como la línea de Google bajo su buscador: texto pequeño, gris y una palabra en color */
/* El buscador (y su lista de sugerencias) siempre por encima de la frase */
.hero__cta.op-campo { z-index: 30; }
.hero__frase { position: relative; z-index: 0; margin-top: 18px; font-size: 12.5px; line-height: 1.4; font-weight: 400; color: #70757A; text-align: center; letter-spacing: .01em; }
.hero__frase b { color: var(--primario); font-weight: 400; }
/* Borde morado bien visible: al pasar el mouse (suave) y al escribir (fuerte), sin sombra */
@media (hover: hover) { .op-campo:hover { border-color: #b9a5ff; } }
.op-campo.activo { border: 2px solid var(--primario); box-shadow: none !important; }
.op-campo__ic { flex: none; display: grid; color: var(--suave); transition: color .15s; }
.op-campo.activo .op-campo__ic { color: var(--primario); }
.op-campo__in { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font: inherit; font-size: 17px; font-weight: 600; color: var(--tinta); }
.op-campo__in:focus, .op-campo__in:focus-visible { outline: 0 !important; box-shadow: none !important; border: 0 !important; }
.op-campo__in::placeholder { color: var(--suave); font-weight: 500; opacity: 1; }
.op-campo__x { flex: none; width: 30px; height: 30px; margin-right: -6px; border: 0; border-radius: 50%; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.op-campo__x:hover { background: var(--linea-suave); color: var(--tinta); }
/* «Crear» dentro del buscador y el texto en morado: se nota que es una acción distinta */
.op-campo__crear { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 34px; margin-right: -8px; padding: 0 12px; border: 0; border-radius: 10px; background: var(--primario-50); color: var(--primario-700); font: inherit; font-size: 14.5px; font-weight: 700; cursor: pointer; }
.op-campo__crear:hover { background: var(--primario-100); }
.op-campo.creando .op-campo__in { color: var(--primario); }
/* Sugerencias: tarjeta compacta con scroll propio (no tapa toda la pantalla) */
.desp-enter-active, .desp-leave-active { transition: opacity .15s ease, transform .15s ease; }
.desp-enter-from, .desp-leave-to { opacity: 0; transform: translateY(-4px); }
/* Cargando más al bajar: tres puntitos discretos */
.cargando { display: flex; justify-content: center; gap: 6px; padding: 18px 0 6px; }
.cargando span { width: 6px; height: 6px; border-radius: 50%; background: var(--primario-200); animation: punto 1s infinite ease-in-out; }
.cargando span:nth-child(2) { animation-delay: .15s; }
.cargando span:nth-child(3) { animation-delay: .3s; }
@keyframes punto { 0%, 80%, 100% { opacity: .3; } 40% { opacity: 1; } }
.ver-todos { display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: 12px; padding: 10px; color: var(--primario-700); font-weight: 700; font-size: 14.5px; }
.titulo__q { color: var(--primario-700); font-weight: 700; }
/* Resultados: categorías como chips (abren el popup con la categoría puesta) y lista con el diseño de Tendencias */
.cats { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.cats__chip { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 14px; border: 1px solid var(--primario-200); border-radius: 99px; background: #fff; color: var(--primario-700); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; transition: background .15s; }
.cats__chip:hover { background: var(--primario-50); }
/* Cambio suave entre Tendencias y resultados */
.cambio-enter-active, .cambio-leave-active { transition: opacity .18s ease, transform .18s ease; }
.cambio-enter-from { opacity: 0; transform: translateY(6px); }
.cambio-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .cambio-enter-active, .cambio-leave-active { transition: none; } }
button.tend__link { width: 100%; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; color: inherit; }
.tend__ic { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.res-accion { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; height: 48px; margin: 14px 0 0; border: 1.5px dashed var(--primario-200); border-radius: 14px; background: #fff; color: var(--primario-700); font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
.res-accion:hover { background: var(--primario-50); }
.res-vacio { color: var(--suave); text-align: center; padding: 22px 16px; list-style: none; }

.titulo { display: flex; align-items: center; gap: 7px; font-size: 16px; font-weight: 600; color: var(--suave); margin-bottom: 12px; }
/* Título tenue: gris y sin tanto peso, para que el protagonista sea el buscador */
.titulo svg { color: var(--suave); }
.titulo-fila { display: flex; align-items: baseline; justify-content: flex-start; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.coma { margin-left: -4px; color: var(--suave); font-weight: 800; }
.titulo-fila .titulo { margin-bottom: 0; }
.ubi { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--tinta); font-weight: 700; font-size: 13.5px; cursor: pointer; max-width: 200px; }
.ubi svg { flex: none; color: var(--primario); }
/* Ubicación como texto subrayado: se ve que se puede tocar para cambiarla */
.ubi-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--primario-700); font-weight: 600; font-size: 15px; cursor: pointer; }
.ubi.on { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.sub-tend { color: var(--suave); font-size: 13.5px; margin: -4px 0 10px; }

/* Tendencias: una sola lista blanca, con separadores finos */
.tend { list-style: none; margin: 0; padding: 4px 0; background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); }
.tend__item { display: flex; align-items: center; }
.tend__item + .tend__item { border-top: 1px solid var(--linea-suave); }
.tend__link { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; padding: 14px 18px; }
.tend__link:hover strong { color: var(--primario-700); }
.tend__n { flex: none; width: 22px; font-size: 15px; font-weight: 700; color: var(--tenue); text-align: center; }
.tend__t { flex: 1; min-width: 0; display: grid; gap: 2px; }
/* Columna fija para la nota o el número: el título no pasa de ese límite; si es más largo, baja a una 2.ª línea */
.tend__t + * { flex: none; min-width: 68px; justify-content: flex-end; text-align: right; }
.tend__t strong { font-size: 15.5px; line-height: 1.3; color: var(--tinta); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.tend__t small { font-size: 13px; color: var(--suave); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* Debajo del título: la categoría en morado y, debajo, las opiniones */
.tend__cat { font-size: 13.5px; font-weight: 600; color: var(--primario-700); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend__t b { font-weight: 600; color: var(--texto); }

.carrusel { grid-auto-columns: minmax(290px, 1fr); }

/* Celular (< 768 px): buscador a pantalla completa (como una página de búsqueda) */
.op-campo__volver { display: none; }
.op-vacio { display: none; }
@media (max-width: 767px) {
  .op-campo.activo .op-vacio { display: grid; align-content: start; gap: 2px; position: fixed; top: calc(60px + env(safe-area-inset-top)); left: 0; right: 0; bottom: 0; overflow-y: auto; overscroll-behavior: contain; padding: 14px 12px calc(16px + env(safe-area-inset-bottom)); background: #fff; text-align: left; }
  .op-vacio__tit { display: flex; align-items: center; gap: 6px; margin: 0 6px 8px; font-size: 13px; font-weight: 700; color: var(--suave); }
  .op-vacio__item { display: flex; align-items: center; gap: 12px; padding: 10px 8px; border: 0; border-radius: 10px; background: none; font: inherit; text-align: left; cursor: pointer; }
  .op-vacio__item:hover { background: var(--fondo); }
  .op-vacio__n { flex: none; width: 18px; font-weight: 700; color: var(--tenue); text-align: center; }
  .op-vacio__t { flex: 1; min-width: 0; display: grid; }
  .op-vacio__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .op-vacio__t small { font-size: 12.5px; color: var(--primario-700); }
  .op-vacio__item--rec .op-vacio__t small { color: var(--suave); }
  .op-vacio__borrar { margin-left: auto; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 600; color: var(--primario); cursor: pointer; padding: 2px 4px; }
  .op-vacio__quitar { flex: none; border: 0; background: none; color: var(--tenue); padding: 6px; display: grid; cursor: pointer; }
  .op-vacio__sep { height: 1px; background: var(--linea-suave); margin: 8px 6px 12px; }
  .op-campo.activo { position: fixed !important; z-index: 150; inset: 0 0 auto 0; width: auto; max-width: none; height: calc(60px + env(safe-area-inset-top)); padding: env(safe-area-inset-top) 12px 0 6px !important; border: 0; border-bottom: 1px solid var(--linea); border-radius: 0; box-shadow: none !important; animation: none; }
  .op-campo.activo::before { content: ''; position: fixed; inset: 0; z-index: -1; background: #fff; }
  .op-campo.activo .op-campo__volver { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border: 0; border-radius: 50%; background: none; color: var(--tinta); cursor: pointer; }
  .op-campo.activo .op-campo__ic { display: none; }
  .op-campo.activo :deep(.op-res) { position: fixed; top: calc(60px + env(safe-area-inset-top)); left: 0; right: 0; bottom: 0; max-height: none; border: 0; border-radius: 0; box-shadow: none; padding: 8px 10px calc(16px + env(safe-area-inset-bottom)); }
}
@media (max-width: 640px) {
  .hero { min-height: calc(40dvh - 60px); padding: 28px 0 4px; }
  .hero__cta { width: 100%; }
  /* Más espacio para el título: una consulta de hasta 50 caracteres entra en 2 líneas */
  .tend__link { gap: 10px; padding: 13px 14px 13px 10px; }
  .tend__n { width: 18px; }
  .tend__t strong { font-size: 15px; }
}
.tend__vs { flex: none; display: grid; justify-items: end; line-height: 1.15; max-width: 96px; }
.tend__vs b { font-size: 15px; font-weight: 700; color: var(--tinta); }
.tend__vs small { font-size: 11.5px; font-weight: 600; color: var(--primario-700); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tend-card { background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); overflow: hidden; }
.tend-card .tend { box-shadow: none; background: none; border-radius: 0; }
.tend-tabs { display: flex; justify-content: center; gap: 4px; padding: 8px 10px 0; border-bottom: 1px solid var(--linea-suave); }
.tend-tabs button { display: inline-flex; align-items: center; gap: 7px; padding: 12px 18px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--suave); font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; margin-bottom: -1px; }
.tend-tabs button.on { color: var(--tinta); font-weight: 700; border-bottom-color: var(--tinta); }
.tend__hace { color: var(--suave); font-weight: 400; }
.tend__com { flex: none; display: inline-flex; align-items: center; gap: 5px; font-size: 15px; color: var(--tinta); }
.tend__com b { font-weight: 700; }
.tend__com svg { color: var(--tinta); }
</style>
