<script setup>
// Detalle minimalista de un lugar o tema (referencia: diseño del CEO)
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import Paginacion from '../components/Paginacion.vue'
import { negocioPorId, resumen, avisar, abrirCalificar, sinRepetir } from '../store.js'
import { CIUDAD_TEMA } from '../data/temas.js'
import { categoriaPorId, subcategoria, iconoDe } from '../data/categorias.js'

const props = defineProps({ id: String })
const router = useRouter()
const route = useRoute()
// Desde el perfil se llega a una opinión concreta: #op-ID
const idOpinion = computed(() => route.hash.startsWith("#op-") ? route.hash.slice(4) : "")
const n = computed(() => negocioPorId(props.id))
const cat = computed(() => n.value && categoriaPorId[n.value.categoria])
const sub = computed(() => n.value && subcategoria(n.value.categoria, n.value.sub))
const r = computed(() => n.value ? resumen(n.value) : null)
// ¿Ya opiné en este lugar o tema? Cambia el texto del botón Calificar
const yaOpine = computed(() => !!n.value?.resenas.some(x => x.propia))
const esLugar = computed(() => n.value?.tipo === 'lugar')
// Temas: su ciudad (si es de un lugar concreto) o desde dónde se publicó; si no, todo el Perú
const ciudadTema = computed(() => {
  if (n.value?.online) return 'Online'
  const c = [n.value?.distrito, n.value?.ciudad].filter(Boolean).join(', ') || CIUDAD_TEMA[n.value?.id] || n.value?.resenas.map(r => r.ubicacion).find(Boolean) || ''
  return c ? sinRepetir(`${c}, Perú`) : 'Perú'
})

// Orden de opiniones (botón ↑↓)
// Solo dos órdenes: de mayor a menor y de menor a mayor (por estrellas)
const ORDENES = { mejores: 'De mayor a menor', peores: 'De menor a mayor' }
const orden = ref('mejores')
const verOrden = ref(false)
const verMenu = ref(false)
const pagina = ref(1)
const POR = 6
const opiniones = computed(() => {
  // Mis opiniones sobre este lugar se agrupan en una sola tarjeta: la más reciente (su botón de historial muestra todas)
  const todas = n.value?.resenas || []
  const ultima = todas.filter(r => r.propia).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]
  const l = todas.filter(r => !r.propia || r === ultima || r.id === idOpinion.value)
  if (orden.value === 'mejores') l.sort((a, b) => b.estrellas - a.estrellas || b.fecha.localeCompare(a.fecha))
  else if (orden.value === 'peores') l.sort((a, b) => a.estrellas - b.estrellas || b.fecha.localeCompare(a.fecha))
  else if (orden.value === 'utiles') l.sort((a, b) => b.likes - a.likes)
  else l.sort((a, b) => b.fecha.localeCompare(a.fecha))
  return l
})
const totalPag = computed(() => Math.max(1, Math.ceil(opiniones.value.length / POR)))
const visibles = computed(() => opiniones.value.slice((pagina.value - 1) * POR, pagina.value * POR))
watch([orden, () => props.id], () => (pagina.value = 1))
// Llegada desde el perfil: ir a la página de esa opinión y desplazarse a ella
watch([idOpinion, () => opiniones.value.length], async () => {
  const id = idOpinion.value
  if (!id) return
  const i = opiniones.value.findIndex(r => r.id === id)
  if (i < 0) return
  pagina.value = Math.floor(i / POR) + 1
  await nextTick()
  document.getElementById(`op-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}, { immediate: true })
function elegirOrden(k) { orden.value = k; verOrden.value = false }
function alternarOrden() { orden.value = orden.value === 'mejores' ? 'peores' : 'mejores'; avisar(ORDENES[orden.value]) }

// Cerrar menús al tocar fuera
const cerrarMenus = e => { if (!e.target.closest('.menu-wrap')) { verOrden.value = false; verMenu.value = false } }
onMounted(() => document.addEventListener('click', cerrarMenus))
onUnmounted(() => document.removeEventListener('click', cerrarMenus))

function volver() { window.history.length > 1 ? router.back() : router.push('/') }
async function compartir() {
  verMenu.value = false
  const datos = { title: n.value.nombre, text: `${n.value.nombre} en Opinea`, url: location.href }
  try {
    if (navigator.share) await navigator.share(datos)
    else { await navigator.clipboard.writeText(location.href); avisar('Enlace copiado') }
  } catch { /* cancelado */ }
}
</script>

<template>
  <div v-if="n" class="det contenedor">
    <!-- Barra superior -->
    <div class="det__barra">
      <button class="det__volver" @click="volver"><Icono nombre="izq" :tam="22" /> Volver</button>
      <div class="det__iconos">
        <div class="menu-wrap">
          <button class="det__ic" aria-label="Más opciones" @click="verMenu = !verMenu"><Icono nombre="puntos" :tam="22" /></button>
          <div v-if="verMenu" class="menu" role="menu">
            <button role="menuitem" @click="compartir"><Icono nombre="compartir" :tam="17" /> Compartir</button>
            <button v-if="esLugar && !n.verificado" role="menuitem" @click="verMenu = false; avisar('Te contactaremos para verificar tu negocio')"><Icono nombre="verificado" :tam="17" /> Es mi negocio</button>
            <button role="menuitem" @click="verMenu = false; avisar('Gracias, revisaremos este contenido')"><Icono nombre="escudo" :tam="17" /> Reportar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Cabecera -->
    <header class="det__cab">
      <span class="det__icono"><Icono :nombre="iconoDe(n)" :tam="30" /></span>
      <div class="det__info">
        <h1>{{ n.nombre }}</h1>
        <p class="det__cat">{{ sub?.nombre || cat.nombre }}</p>
        <p class="det__op">Opiniones · <span>{{ r.total.toLocaleString('es-PE') }}</span>
          <!-- Ordenar: solo el ícono, junto al conteo. Cada toque alterna mayor↔menor -->
          <button v-if="opiniones.length > 1" class="det__orden-ic" :aria-label="`Ordenar: ${ORDENES[orden]}. Tocar para cambiar`" :title="ORDENES[orden]" @click="alternarOrden"><Icono nombre="ordenar" :tam="17" /></button>
        </p>
        <p v-if="esLugar && n.online" class="det__meta"><Icono nombre="globo" :tam="16" /> Online</p>
        <p v-else-if="esLugar" class="det__meta"><Icono nombre="ubicacion" :tam="16" /> {{ [n.distrito, n.ciudad, 'Perú'].filter(Boolean).join(', ') }}</p>
        <p v-else class="det__meta"><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="16" /> {{ ciudadTema }}</p>
      </div>
      <div class="det__nota"><Nota :valor="r.promedio" tam="lg" :decimales="1" /></div>
    </header>

    <!-- Primera vez: «Opinar ahora» (morado). Si ya opinaste: «Volver a opinar» (gris, con nube) -->
    <button v-if="!yaOpine" class="btn btn-primario btn-lg btn-bloque det__calificar" @click="abrirCalificar(n.id)">
      <Icono nombre="estrella" :tam="20" /> Opinar ahora
    </button>
    <button v-else class="btn btn-claro btn-lg btn-bloque det__calificar det__volver-opinar" @click="abrirCalificar(n.id)">
      <img src="/logo-icono.svg" alt="" width="20" height="20" class="ic-logo" /> Volver a opinar
    </button>

    <!-- Opiniones -->

    <TransitionGroup name="pagina" tag="div" class="det__ops">
      <TarjetaOpinion v-for="o in visibles" :key="o.id" :opinion="o" />
    </TransitionGroup>
    <p v-if="!opiniones.length" class="det__vacio">Sé la primera persona en opinar.</p>
    <Paginacion :pagina="pagina" :total="totalPag" @cambiar="p => (pagina = p)" />
  </div>

  <div v-else class="contenedor" style="padding:60px 20px;text-align:center">
    <h2>No encontramos esto</h2>
    <RouterLink to="/buscar" class="btn btn-primario" style="margin-top:16px">Explorar</RouterLink>
  </div>
</template>

<style scoped>
.det { max-width: 720px; padding-top: 12px; padding-bottom: 40px; }
.det__barra { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.det__volver { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; font-size: 17px; font-weight: 600; color: var(--tinta); cursor: pointer; padding: 6px 4px 6px 0; }
.det__iconos { display: flex; gap: 6px; }
.det__ic { width: 40px; height: 40px; display: grid; place-items: center; border: 0; border-radius: 10px; background: none; color: var(--tinta); cursor: pointer; }
.det__ic:hover { background: var(--linea-suave); }
.det__ic.on { color: var(--primario); }
.menu-wrap { position: relative; }
.menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 30; min-width: 200px; background: #fff; border-radius: 12px; box-shadow: var(--sombra-md); border: 1px solid var(--linea); padding: 4px; display: grid; animation: aparecer .15s ease both; }
.menu button { display: flex; align-items: center; gap: 10px; justify-content: space-between; border: 0; background: none; text-align: left; padding: 10px 12px; border-radius: 8px; font-size: 14.5px; cursor: pointer; color: var(--tinta); }
.menu button:hover { background: var(--linea-suave); }
.menu button.on { color: var(--primario); font-weight: 600; }

.det__cab { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
.det__icono { flex: none; color: var(--tinta); align-self: flex-start; margin-top: 6px; }
.det__info { flex: 1; min-width: 0; display: grid; gap: 3px; }
.det__info h1 { font-size: clamp(24px, 4vw, 30px); font-weight: 800; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.det__ok { color: var(--exito); }
.det__cat { font-size: 17px; font-weight: 600; color: var(--primario-700); }
.det__op { display: flex; align-items: center; gap: 4px; font-size: 16px; font-weight: 500; color: var(--texto); }
.det__orden-ic { display: grid; place-items: center; width: 30px; height: 30px; margin-left: 2px; border: 0; border-radius: 8px; background: none; color: var(--suave); cursor: pointer; }
.det__orden-ic:hover { background: var(--linea-suave); color: var(--primario-700); }
.det__op span { font-weight: 400; color: var(--suave); }
.det__meta { display: flex; align-items: center; gap: 6px; font-size: 16px; color: var(--texto); }
.det__meta svg { color: var(--suave); }
.det__nota { flex: none; padding-left: 18px; border-left: 1px solid var(--linea); }
.det__calificar { border-radius: 16px; font-size: 17px; margin-bottom: 22px; }
.det__volver-opinar .ic-logo { display: inline-block; vertical-align: middle; margin-right: 6px; }

.det__lista-cab { display: flex; align-items: center; justify-content: flex-start; margin-bottom: 10px; }
.det__orden { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 99px; background: #fff; color: var(--texto); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.det__orden:hover { border-color: var(--primario-200); color: var(--primario-700); }
.det__lista-cab .menu { left: 0; right: auto; }
.det__lista-cab h2 { font-size: 18px; font-weight: 700; }
.det__espacio { flex: 1; }
.det__lista-cab .det__ic { color: var(--suave); }
.det__ops { display: grid; gap: 12px; }
.det__vacio { color: var(--suave); text-align: center; padding: 30px 0; }
@media (max-width: 480px) {
  .det__cab { gap: 12px; }
  .det__nota { padding-left: 12px; }
  /* Celular: la nota grande ocupa menos para que el nombre no se apriete en una columna angosta */
  .det__nota :deep(.nota--lg strong) { font-size: 32px; }
  .det__nota :deep(.nota--lg svg) { width: 25px; height: 25px; }
  .det__info h1 { font-size: 23px; line-height: 1.2; }
  .det__cat { font-size: 16px; }
  .det__op, .det__meta { font-size: 15px; }
}
</style>
