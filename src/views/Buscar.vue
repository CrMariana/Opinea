<script setup>
import { ref, computed, watch, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icono from '../components/Icono.vue'
import TarjetaNegocio from '../components/TarjetaNegocio.vue'
import Paginacion from '../components/Paginacion.vue'
import Buscador from '../components/Buscador.vue'
import { buscar, normalizar } from '../lib/buscar.js'
import { CATEGORIAS, CIUDADES, ATRIBUTOS, categoriaPorId } from '../data/categorias.js'
import { estado, resumen, distanciaKm, ciudadActual } from '../store.js'

const route = useRoute()
const router = useRouter()

const vista = ref('grid') // una sola vista (cuadrícula): menos controles

const f = reactive({ ciudad: '', nota: 0, precio: 0, atributos: [], orden: 'relevancia', sub: '' })
const pagina = ref(1)
const verFiltros = ref(false)

// Solo espacios cuenta como vacío y se corta a 80 caracteres (QA BUG-03 / BUG-07)
const q = computed(() => String(route.query.q || '').trim().slice(0, 80))
const catParam = computed(() => String(route.query.cat || ''))

// Al cambiar la búsqueda, reiniciamos filtros con lo que entendimos de la consulta
watch(() => route.fullPath, () => {
  f.sub = String(route.query.sub || '')
  f.ciudad = String(route.query.ciudad || '')
  f.atributos = []; f.nota = 0; f.precio = 0
  pagina.value = 1
}, { immediate: true })

const base = computed(() => {
  const r = buscar(estado.negocios, q.value, { resumen, distancia: distanciaKm })
  let lista = r.resultados
  if (catParam.value) lista = (q.value ? lista : estado.negocios.map(n => ({ negocio: n, score: resumen(n).promedio * 4, distancia: distanciaKm(n) })))
    .filter(x => x.negocio.categoria === catParam.value)
  else if (!q.value) lista = estado.negocios.map(n => ({ negocio: n, score: resumen(n).promedio * 4 + Math.log10(resumen(n).total + 1) * 3, distancia: distanciaKm(n) }))
  return { ...r, lista }
})

const categoria = computed(() => categoriaPorId[catParam.value] || base.value.analisis.categoria)
const ciudadDetectada = computed(() => base.value.analisis.ciudad)
const subDetectada = computed(() => base.value.analisis.sub?.id || '')

// Subcategoría activa: la elegida en pestañas o la detectada en la consulta
const subActiva = computed(() => f.sub || subDetectada.value)

const filtrados = computed(() => {
  let l = base.value.lista
  const ciudad = f.ciudad || ciudadDetectada.value
  if (ciudad) l = l.filter(x => x.negocio.ciudad === ciudad)
  if (f.nota) l = l.filter(x => resumen(x.negocio).promedio >= f.nota)
  if (f.precio) l = l.filter(x => x.negocio.precio <= f.precio)
  if (f.atributos.length) l = l.filter(x => f.atributos.every(a => x.negocio.atributos.includes(a)))
  return l
})

// Conteo por subcategoría (antes de filtrar por sub) para las pestañas
const conteoSub = computed(() => {
  const c = {}
  filtrados.value.forEach(x => (c[x.negocio.sub] = (c[x.negocio.sub] || 0) + 1))
  return c
})

const ordenados = computed(() => {
  // La pestaña de subcategoría filtra dentro del rubro; lo que coincide por nombre en otros temas se mantiene
  const catId = categoria.value?.id
  let l = subActiva.value ? filtrados.value.filter(x => x.negocio.sub === subActiva.value || x.negocio.categoria !== catId) : [...filtrados.value]
  const R = x => resumen(x.negocio)
  if (f.orden === 'nota') l.sort((a, b) => R(b).promedio - R(a).promedio)
  else if (f.orden === 'opiniones') l.sort((a, b) => R(b).total - R(a).total)
  else if (f.orden === 'cerca') l.sort((a, b) => (a.distancia ?? 1e9) - (b.distancia ?? 1e9))
  else if (f.orden === 'precio') l.sort((a, b) => a.negocio.precio - b.negocio.precio)
  else l.sort((a, b) => b.score - a.score)
  return l
})

const porPagina = computed(() => (vista.value === 'grid' ? 12 : 10))
const totalPaginas = computed(() => Math.max(1, Math.ceil(ordenados.value.length / porPagina.value)))
const visibles = computed(() => ordenados.value.slice((pagina.value - 1) * porPagina.value, pagina.value * porPagina.value))
watch(() => [f.ciudad, f.nota, f.precio, f.atributos.length, f.orden, f.sub], () => (pagina.value = 1))

const resultadosEl = ref(null)
function cambiarPagina(n) {
  pagina.value = n
  resultadosEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function alternarAtributo(a) { const i = f.atributos.indexOf(a); i >= 0 ? f.atributos.splice(i, 1) : f.atributos.push(a) }
function limpiar() { f.ciudad = ''; f.nota = 0; f.precio = 0; f.atributos = []; f.sub = '' }
const deLugares = computed(() => !categoria.value || categoria.value.tipo === 'lugar')
const nFiltros = computed(() => (f.ciudad ? 1 : 0) + (f.nota ? 1 : 0) + (f.precio ? 1 : 0) + f.atributos.length)

// Sin búsqueda ni categoría («Explora todo»): la sección no se muestra (pedido de David, dic. 2026)
const explorando = computed(() => !q.value && !categoria.value)
const titulo = computed(() => {
  if (categoria.value) {
    const sub = categoria.value.subcategorias.find(s => s.id === subActiva.value)
    const ciudad = f.ciudad || ciudadDetectada.value
    return `${sub ? sub.nombre : categoria.value.nombre}${ciudad ? ' en ' + ciudad : ''}`
  }
  return q.value ? `Resultados para “${q.value}”` : 'Explora todo'
})
const atributosVisibles = computed(() => {
  const usados = new Set(base.value.lista.flatMap(x => x.negocio.atributos))
  return Object.keys(ATRIBUTOS).filter(a => usados.has(a))
})
const ciudadesVisibles = computed(() => CIUDADES.filter(c => base.value.lista.some(x => x.negocio.ciudad === c)))
</script>

<template>
  <div class="contenedor bus-pag">
    <div class="solo-movil" style="padding-top:14px"><Buscador :inicial="q" /></div>

    <!-- Ocultos a pedido: tarjeta de la categoría, pastillas de subcategoría, fila de filtros/orden y «Mostrando X–Y de Z» -->
    <!-- Intención detectada -->
    <div v-if="false && categoria" class="intencion aparecer" :style="{ '--c': categoria.color }">
      <span class="intencion__ic"><Icono :nombre="categoria.subcategorias.find(s => s.id === subActiva)?.icono || categoria.icono" :tam="26" /></span>
      <div>
        <h1>{{ titulo }}</h1>
        <p>Mostrando <b>todo sobre {{ categoria.nombre }}</b>: {{ categoria.subcategorias.map(s => s.nombre.toLowerCase()).join(', ') }}.</p>
      </div>
    </div>
    <!-- Sin búsqueda: en vez de la pantalla en blanco, una indicación corta (QA BUG-06) -->
    <div v-if="explorando" class="bus-vacio"><Icono nombre="buscar" :tam="30" /><p><b>¿Qué quieres buscar?</b>Escribe el nombre de un lugar, tema o persona.</p></div>
    <div v-else-if="!categoria && !explorando" class="intencion intencion--simple aparecer"><h1>{{ titulo }}</h1></div>

    <!-- Pestañas de subcategoría -->
    <div v-if="false && categoria" class="chips subs">
      <button class="chip" :class="{ activo: !subActiva }" @click="f.sub = ''; $router.replace({ query: { ...$route.query, sub: undefined } })">
        Todos <span class="cuenta">{{ filtrados.length }}</span>
      </button>
      <button v-for="s in categoria.subcategorias" :key="s.id" class="chip" :class="{ activo: subActiva === s.id }" :disabled="!conteoSub[s.id]" @click="f.sub = s.id">
        {{ s.nombre }} <span class="cuenta">{{ conteoSub[s.id] || 0 }}</span>
      </button>
    </div>

    <div class="layout">
      <!-- Filtros: barra lateral (escritorio) / hoja inferior (celular) -->
      <Transition name="velo">
        <div v-if="verFiltros" class="velo" @click.self="verFiltros = false" />
      </Transition>
      <aside class="filtros" :class="{ abierto: verFiltros }">
        <div class="filtros__cab">
          <h3>Filtros</h3>
          <button v-if="nFiltros" class="enlace" style="border:0;background:none;cursor:pointer" @click="limpiar">Limpiar</button>
          <button class="icono-btn" aria-label="Cerrar filtros" @click="verFiltros = false"><Icono nombre="cerrar" /></button>
        </div>

        <div v-if="!categoria" class="filtro">
          <p class="filtro__t">Tema</p>
          <div class="filtro__chips">
            <RouterLink v-for="c in CATEGORIAS" :key="c.id" class="chip" :to="{ path: '/buscar', query: { cat: c.id } }">{{ c.nombre }}</RouterLink>
          </div>
        </div>

        <div v-if="deLugares" class="filtro">
          <p class="filtro__t">Ciudad <small>(lugares)</small></p>
          <select v-model="f.ciudad" class="input">
            <option value="">{{ ciudadDetectada ? ciudadDetectada + ' (de tu búsqueda)' : 'Todas las ciudades' }}</option>
            <option v-for="c in ciudadesVisibles" :key="c" :value="c">{{ c }}{{ c === ciudadActual ? ' · tu ciudad' : '' }}</option>
          </select>
        </div>

        <div class="filtro">
          <p class="filtro__t">Calificación</p>
          <div class="filtro__chips">
            <button v-for="n in [0, 3, 4, 4.5]" :key="n" class="chip" :class="{ activo: f.nota === n }" @click="f.nota = n">{{ n ? n + '+ ★' : 'Todas' }}</button>
          </div>
        </div>

        <div v-if="deLugares" class="filtro">
          <p class="filtro__t">Precio máximo</p>
          <div class="filtro__chips">
            <button v-for="p in [0, 1, 2, 3, 4]" :key="p" class="chip" :class="{ activo: f.precio === p }" @click="f.precio = p">{{ p ? 'S/'.repeat(p) : 'Cualquiera' }}</button>
          </div>
        </div>

        <div v-if="deLugares && atributosVisibles.length" class="filtro">
          <p class="filtro__t">Características</p>
          <div class="filtro__chips">
            <button v-for="a in atributosVisibles" :key="a" class="chip" :class="{ activo: f.atributos.includes(a) }" @click="alternarAtributo(a)">{{ ATRIBUTOS[a] }}</button>
          </div>
        </div>

        <button class="btn btn-primario btn-bloque filtros__ver" @click="verFiltros = false">Ver {{ ordenados.length }} resultados</button>
      </aside>

      <!-- Resultados -->
      <section v-show="!explorando" ref="resultadosEl" class="res">
        <div v-if="false" class="res__barra">
          <p class="res__n"><b>{{ ordenados.length }}</b> <span class="res__n-txt">{{ ordenados.length === 1 ? 'resultado' : 'resultados' }}</span></p>
          <button class="btn btn-claro btn-sm" @click="verFiltros = true"><Icono nombre="filtro" :tam="16" /> Filtros<span v-if="nFiltros" class="badge">{{ nFiltros }}</span></button>
          <label class="res__orden">
            <Icono nombre="ordenar" :tam="16" />
            <select v-model="f.orden" aria-label="Ordenar">
              <option value="relevancia">Relevancia</option>
              <option value="nota">Mejor calificados</option>
              <option value="opiniones">Más opiniones</option>
              <option value="cerca" :disabled="!estado.ubicacion">Más cerca{{ estado.ubicacion ? '' : ' (activa ubicación)' }}</option>
              <option v-if="deLugares" value="precio">Menor precio</option>
            </select>
            <svg class="res__orden-flecha" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </label>
        </div>

        <TransitionGroup v-if="visibles.length" name="pagina" tag="div" :class="vista === 'grid' ? 'res__grid' : 'res__lista'">
          <TarjetaNegocio v-for="x in visibles" :key="x.negocio.id" :negocio="x.negocio" :modo="vista" />
        </TransitionGroup>

        <div v-else class="vacio tarjeta">
          <Icono nombre="buscar" :tam="40" />
          <h3>No encontramos resultados</h3>
          <p v-if="base.sugerencia">¿Quisiste decir <RouterLink class="enlace" :to="{ path: '/buscar', query: { q: base.sugerencia } }">{{ base.sugerencia }}</RouterLink>?</p>
          <p v-else-if="nFiltros">Prueba quitando algunos filtros.</p>
          <div class="vacio__acc">
            <button v-if="nFiltros" class="btn btn-claro" @click="limpiar">Limpiar filtros</button>
            <RouterLink :to="{ path: '/calificar', query: { nuevo: q } }" class="btn btn-primario"><Icono nombre="mas" :tam="18" /> Opinar de “{{ q || 'algo nuevo' }}”</RouterLink>
          </div>
        </div>

        <Paginacion :pagina="pagina" :total="totalPaginas" @cambiar="cambiarPagina" />
        <p v-if="false" class="res__rango">Mostrando {{ (pagina - 1) * porPagina + 1 }}–{{ Math.min(pagina * porPagina, ordenados.length) }} de {{ ordenados.length }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.bus-pag { padding-top: 22px; padding-bottom: 40px; }
.intencion { display: flex; align-items: center; gap: 16px; padding: 16px 18px; border-radius: 12px; background: linear-gradient(120deg, var(--primario-50), #fff 70%); border: 1px solid var(--primario-100); margin-bottom: 16px; }
.intencion--simple { background: none; border: 0; padding: 4px 0; }
.intencion__ic { width: 50px; height: 50px; flex: none; border-radius: 12px; display: grid; place-items: center; background: var(--degradado); color: #fff; }
.intencion h1 { font-size: clamp(22px, 3vw, 30px); font-weight: 800; }
.intencion p { color: var(--suave); margin-top: 4px; font-size: 14.5px; }
.intencion p b { color: var(--tinta); }
.subs { margin-bottom: 20px; }
.chip[disabled] { opacity: .45; pointer-events: none; }

.layout { display: block; }
.res { min-width: 0; }
/* Filtros: popup centrado en web y celular (sin paneles laterales ni hojas desde abajo) */
.filtros { position: fixed; z-index: 110; top: 50%; left: 50%; width: min(420px, calc(100% - 32px)); max-height: min(86dvh, 680px); background: #fff; padding: 20px; border-radius: 18px; display: grid; align-content: start; gap: 18px; overflow-y: auto; box-shadow: var(--sombra-lg); transform: translate(-50%, -50%) scale(.96); opacity: 0; visibility: hidden; transition: transform .2s ease, opacity .2s ease, visibility 0s .2s; }
.filtros.abierto { transform: translate(-50%, -50%); opacity: 1; visibility: visible; transition: transform .2s ease, opacity .2s ease; }
/* En pantallas de escritorio el cajón cerrado no ocupa lugar (si no, la página se mueve a los lados) */
@media (min-width: 861px) { .filtros:not(.abierto) { display: none; } }
.velo { z-index: 105; }
.filtro__t small { text-transform: none; letter-spacing: 0; font-weight: 500; }
/* «Ver N resultados» siempre a la vista, aunque los filtros se desplacen por dentro */
.filtros__ver { position: sticky; bottom: 0; z-index: 1; box-shadow: 0 0 0 8px #fff, 0 -16px 18px 6px #fff; }
.filtros__cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.filtros__cab h3 { font-size: 18px; }
.filtro__t { font-size: 13px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--suave); margin-bottom: 8px; }
.filtro__chips { display: flex; flex-wrap: wrap; gap: 6px; }
.filtro__chips .chip { height: 34px; font-size: 13px; padding: 0 11px; }

.res__barra { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.res__n { color: var(--suave); margin-right: auto; }
.res__n b { color: var(--tinta); }
.res__orden { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 10px; border-radius: 99px; border: 1px solid var(--linea); background: #fff; color: var(--suave); font-size: 13.5px; }
/* Sin el estilo nativo del navegador (borde y flecha propios), igual que el botón Filtros */
.res__orden { position: relative; cursor: pointer; }
.res__orden:hover { border-color: var(--primario-200); }
.res__orden:focus-within { border-color: var(--primario); box-shadow: none; }
.res__orden select { -webkit-appearance: none; appearance: none; border: 0 !important; box-shadow: none !important; outline: 0 !important; background: transparent !important; height: 100%; padding: 0 18px 0 0; margin: 0; font: inherit; font-weight: 600; color: var(--tinta); cursor: pointer; max-width: 150px; border-radius: 0; }
.res__orden-flecha { position: absolute; right: 10px; pointer-events: none; color: var(--suave); }
@media (max-width: 860px) { .res__barra { flex-wrap: nowrap; gap: 8px; } .res__n { font-size: 13.5px; white-space: nowrap; } .res__orden { min-width: 0; flex: 0 1 auto; } .res__orden select { min-width: 0; width: 100%; } }
@media (max-width: 420px) { .res__n-txt { display: none; } }
.res__vista { display: flex; gap: 6px; }
.badge { min-width: 20px; height: 20px; border-radius: 99px; background: var(--primario); color: #fff; font-size: 12px; display: grid; place-items: center; padding: 0 6px; }
.res__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }
.res__lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 12px; }
@media (max-width: 640px) { .res__lista { grid-template-columns: 1fr; } }
.res__rango { text-align: center; color: var(--suave); font-size: 13.5px; margin-top: 10px; }
.vacio { padding: 40px 24px; text-align: center; display: grid; justify-items: center; gap: 10px; color: var(--suave); }
.vacio h3 { font-size: 20px; }
.vacio__acc { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 8px; }

@media (max-width: 860px) {
  .intencion { padding: 12px 14px; gap: 12px; margin-bottom: 12px; }
  .intencion--simple { padding: 10px 0 4px; }
  .intencion__ic { width: 42px; height: 42px; border-radius: 12px; }
  .intencion p { display: none; }
  .subs { margin-bottom: 12px; }
  .res__barra { margin-bottom: 12px; }

  .res__grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
}
@media (max-width: 360px) { .res__grid { grid-template-columns: 1fr; } }

.bus-vacio { display: grid; justify-items: center; gap: 10px; padding: 48px 20px; text-align: center; color: var(--suave); }
.bus-vacio svg { color: #b7b7c4; }
.bus-vacio p { display: grid; gap: 4px; font-size: 14.5px; }
.bus-vacio b { font-size: 16px; color: var(--tinta); }
.vacio__acc .btn { max-width: 100%; white-space: normal; overflow-wrap: anywhere; height: auto; min-height: 44px; }
</style>
