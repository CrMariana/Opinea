<script setup>
// Detalle minimalista de un lugar o tema (referencia: diseño del CEO)
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Icono from '../components/Icono.vue'
import Nota from '../components/Nota.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import Paginacion from '../components/Paginacion.vue'
import ConfirmarVoto from '../components/ConfirmarVoto.vue'
import CompartirQR from '../components/CompartirQR.vue'
const verQR = ref(false)
const origen = location.origin
import { negocioPorId, resumen, avisar, abrirCalificar, sinRepetir, esVS, votosDe, votar, personaDe, ciudadActual } from '../store.js'
import { CIUDAD_TEMA } from '../data/temas.js'
import { notisPaginaActivas, alternarNotisPagina } from '../lib/notificaciones.js'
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

// Debate VS: dos opciones con su porcentaje; tocar una es votar (una persona = un voto, se puede cambiar)
const vs = computed(() => n.value && esVS(n.value) ? votosDe(n.value) : null)
const verInfoVotos = ref(false)
const fmt = x => x.toLocaleString('en-US') // 2,348 (como en el diseño)
// Votar no es un simple toque: se abre un popup con «No soy un robot» y el deslizador
const porVotar = ref(null)
// Debate de un lugar concreto (no online): solo votan personas de esa ciudad
const restringido = computed(() => !!n.value && !n.value.online && !!n.value.ciudad)
const puedeVotar = computed(() => !restringido.value || ciudadActual.value === n.value.ciudad)
// Resultados: se ven después de votar, o de frente si no puedes votar en este debate
const verResultados = computed(() => vs.value?.mio !== null || !puedeVotar.value)
function elegirOpcion(i) {
  // El voto es único: si ya votaste, no se puede cambiar
  if (vs.value.mio !== null) { if (vs.value.mio !== i) avisar('Ya votaste. El voto es único y no se puede cambiar'); return }
  if (!puedeVotar.value) { avisar(`Solo pueden votar personas de ${n.value.ciudad}`); return }
  porVotar.value = i
}
function confirmarVoto() {
  const i = porVotar.value, antes = vs.value.mio
  votar(n.value, i)
  if (antes === null) avisar(`Votaste por ${n.value.opciones[i]}`)
  setTimeout(() => (porVotar.value = null), 500)
}

// Comunidad: los comentarios con más «me gusta» primero
const esComunidad = computed(() => !!n.value?.comunidad)
const lugarComunidad = computed(() => n.value?.online ? 'Online' : n.value?.ciudad ? [n.value.distrito, n.value.ciudad, 'Perú'].filter(Boolean).join(', ') : 'Todo el Perú')

// Orden de opiniones (botón ↑↓)
// Solo dos órdenes: de mayor a menor y de menor a mayor (por estrellas)
const ORDENES = { mejores: 'De mayor a menor', peores: 'De menor a mayor' }
const orden = ref('mejores')
const verOrden = ref(false)
const verMenu = ref(false)
const pagina = ref(1)
const POR = 6
const opiniones = computed(() => {
  // Una sola tarjeta por persona (evita el spam): su opinión más reciente. En las mías, el reloj muestra el historial
  const todas = n.value?.resenas || []
  const ultimas = new Map()
  for (const r of todas) { const p = personaDe(r), u = ultimas.get(p); if (!u || r.fecha > u.fecha) ultimas.set(p, r) }
  const l = [...ultimas.values()]
  if (esComunidad.value) l.sort((a, b) => b.likes - a.likes || b.fecha.localeCompare(a.fecha))
  else if (orden.value === 'mejores') l.sort((a, b) => b.estrellas - a.estrellas || b.fecha.localeCompare(a.fecha))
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
  if (!idOpinion.value) return
  // Si el enlace apunta a una opinión anterior de esa persona, se va a su tarjeta (la más reciente)
  const r0 = (n.value?.resenas || []).find(r => r.id === idOpinion.value)
  const id = r0 ? opiniones.value.find(r => personaDe(r) === personaDe(r0))?.id : idOpinion.value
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
      <button class="det__volver" aria-label="Volver" @click="volver"><Icono nombre="izq" :tam="22" /></button>
      <div class="det__iconos">
        <div class="menu-wrap">
          <button class="det__ic" aria-label="Más opciones" @click="verMenu = !verMenu"><Icono nombre="puntos" :tam="22" /></button>
          <div v-if="verMenu" class="menu" role="menu">
            <button role="menuitem" @click="compartir"><Icono nombre="compartir" :tam="17" /> Compartir</button>
            <button role="menuitem" @click="verMenu = false; verQR = true"><Icono nombre="qr" :tam="17" /> Compartir QR</button>
            <button v-if="esLugar && !n.verificado" role="menuitem" @click="verMenu = false; avisar('Te contactaremos para verificar tu negocio')"><Icono nombre="verificado" :tam="17" /> Es mi negocio</button>
            <button role="menuitem" @click="verMenu = false; alternarNotisPagina(n)"><Icono nombre="campana" :tam="17" /> {{ notisPaginaActivas(n.id) ? 'Desactivar notificaciones' : 'Activar notificaciones' }}</button>
            <button role="menuitem" @click="verMenu = false; avisar('Gracias, revisaremos este contenido')"><Icono nombre="escudo" :tam="17" /> Reportar</button>
          </div>
          <Teleport to="body"><Transition name="velo"><CompartirQR v-if="verQR" :url="`${origen}/negocio/${n.id}`" :nombre="n.nombre" @cerrar="verQR = false" /></Transition></Teleport>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="vs && porVotar !== null" class="velo" @click.self="porVotar = null">
        <div class="hoja conf" role="dialog" aria-modal="true" aria-labelledby="confTit">
          <button class="conf__x" aria-label="Cerrar" @click="porVotar = null"><Icono nombre="cerrar" :tam="18" /></button>
          <h2 id="confTit">Votar por <span>{{ n.opciones[porVotar] }}</span></h2>
          <ConfirmarVoto :opcion="n.opciones[porVotar]" @listo="confirmarVoto" />
        </div>
      </div>
    </Teleport>

    <!-- Comunidad: tarjeta con la pregunta, su descripción y el botón para comentar -->
    <section v-if="esComunidad" class="com-cab">
      <span class="com-cab__pill"><Icono nombre="megafono" :tam="17" /> Consulta pública</span>
      <h1>{{ n.nombre }}</h1>
      <p v-if="n.descripcion" class="com-cab__desc">{{ n.descripcion }}</p>
      <p class="com-cab__meta">
        <span><Icono nombre="chat" :tam="18" /> <b>Respuestas</b> · {{ r.total.toLocaleString('es-PE') }}</span>
        <span class="vs__div" aria-hidden="true"></span>
        <span><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="18" /> {{ lugarComunidad }}</span>
      </p>
      <button class="btn btn-primario btn-lg btn-bloque com-cab__btn" @click="abrirCalificar(n.id)"><Icono nombre="chat" :tam="20" /> Responder la consulta</button>
    </section>

    <!-- Debate VS: cabecera con votos y opiniones, sello de votos verificados y las dos opciones -->
    <template v-if="esComunidad"></template>
    <template v-else-if="vs">
      <header class="det__cab vs__cab">
        <!-- Los debates de dos opciones siempre llevan el ícono de estadística -->
        <span class="det__icono"><Icono nombre="grafico" :tam="30" /></span>
        <div class="det__info">
          <h1>{{ n.nombre }}</h1>
          <p class="vs__linea"><span class="det__cat">{{ sub?.nombre || cat.nombre }}</span><span class="vs__div" aria-hidden="true"></span><span class="vs__lugar"><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="16" /> {{ ciudadTema.replace(/, Perú$/, '') }}</span></p>
          <!-- Al costado de los votos: escudo que explica que los votos son verificados y anónimos -->
          <!-- Antes de votar no se ve cuántos votos hay (ni porcentajes) -->
          <p class="vs__cifras"><template v-if="verResultados">{{ fmt(vs.total) }} {{ vs.total === 1 ? 'voto' : 'votos' }} · </template>{{ fmt(vs.opiniones) }} {{ vs.opiniones === 1 ? 'opinión' : 'opiniones' }}
            <span class="vs__sello-w" @focusout="e => !e.currentTarget.contains(e.relatedTarget) && (verInfoVotos = false)">
              <button class="vs__sello" aria-label="Votos verificados y anónimos" title="Votos verificados y anónimos" :aria-expanded="verInfoVotos" @click="verInfoVotos = !verInfoVotos"><Icono nombre="escudo" :tam="17" /></button>
              <span v-if="verInfoVotos" class="vs__info" role="tooltip"><b>Votos verificados y anónimos.</b> Cada persona vota una sola vez, el voto no se puede cambiar y nadie ve por quién votaste.<template v-if="restringido"><br><br>Solo pueden votar personas de <b>{{ n.ciudad }}</b>. {{ puedeVotar ? 'Como estás ahí, puedes votar.' : 'Tu ubicación actual no es esa, por eso no puedes votar, pero sí ver los resultados.' }}</template></span>
            </span>
          </p>
        </div>
      </header>
      <!-- Antes de votar: opciones lado a lado. Después: una debajo de otra, con la ganadora arriba -->
      <div class="vs__ops" :class="{ votado: verResultados }" role="radiogroup" :aria-label="`Vota: ${n.opciones.join(' o ')}`">
        <button v-for="(op, i) in n.opciones" :key="i" role="radio" :aria-checked="vs.mio === i" class="vs__op" :class="{ on: vs.mio === i, lider: vs.mio === null ? false : vs.mio === i }" :style="verResultados && vs.votos[i] < Math.max(...vs.votos) ? { order: 1 } : null" @click="elegirOpcion(i)">
          <span class="vs__op-cab"><span class="vs__radio" aria-hidden="true"></span><strong>{{ op }}</strong><span v-if="verResultados" class="vs__pct" :title="`${fmt(vs.votos[i])} ${vs.votos[i] === 1 ? 'voto' : 'votos'}`">{{ vs.pct[i] }}%</span></span>
          <!-- Los resultados se ven solo después de votar -->
          <span v-if="verResultados" class="vs__barra" aria-hidden="true"><span :style="{ width: vs.pct[i] + '%' }"></span></span>
        </button>
      </div>
    </template>

    <!-- Cabecera -->
    <header v-else class="det__cab">
      <span class="det__icono"><Icono :nombre="iconoDe(n)" :tam="30" /></span>
      <div class="det__info">
        <h1>{{ n.nombre }}</h1>
        <!-- Categoría y lugar (u «Online») en la misma línea -->
        <p class="det__linea"><span class="det__cat">{{ sub?.nombre || cat.nombre }}</span><span class="det__lugar"><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="15" /> {{ esLugar ? (n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ') || 'Perú') : ciudadTema.replace(/, Perú$/, '') }}</span></p>
        <p class="det__op">Opiniones · <span>{{ r.total.toLocaleString('es-PE') }}</span>
          <!-- Ordenar: solo el ícono, junto al conteo. Cada toque alterna mayor↔menor -->
          <button v-if="opiniones.length > 1" class="det__orden-ic" :aria-label="`Ordenar: ${ORDENES[orden]}. Tocar para cambiar`" :title="ORDENES[orden]" @click="alternarOrden"><Icono nombre="ordenar" :tam="17" /></button>
        </p>

      </div>
      <div class="det__nota"><Nota :valor="r.promedio" tam="lg" :decimales="1" /></div>
    </header>

    <!-- Primera vez: «Opinar ahora» (morado). Si ya opinaste: «Volver a opinar» (gris, con nube) -->
    <template v-if="esComunidad"></template>
    <button v-else-if="!yaOpine" class="btn btn-primario btn-lg btn-bloque det__calificar" @click="abrirCalificar(n.id)">
      <Icono nombre="estrella" :tam="20" /> Opinar ahora
    </button>
    <button v-else class="btn btn-claro btn-lg btn-bloque det__calificar det__volver-opinar" @click="abrirCalificar(n.id)">
      <img src="/logo-icono.svg" alt="" width="20" height="20" class="ic-logo" /> Volver a opinar
    </button>

    <!-- Opiniones -->

    <TransitionGroup name="pagina" tag="div" class="det__ops">
      <TarjetaOpinion v-for="o in visibles" :key="o.id" :opinion="o" />
    </TransitionGroup>
    <p v-if="!opiniones.length" class="det__vacio">{{ esComunidad ? 'Aún no hay respuestas. ¡Sé la primera persona en responder!' : 'Sé la primera persona en opinar.' }}</p>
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
.menu button { display: flex; align-items: center; gap: 10px; justify-content: flex-start; border: 0; background: none; text-align: left; padding: 10px 12px; border-radius: 8px; font-size: 14.5px; cursor: pointer; color: var(--tinta); }
.menu button:hover { background: var(--linea-suave); }
.menu button.on { color: var(--primario); font-weight: 600; }

.det__cab { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
.det__icono { flex: none; color: var(--tinta); align-self: flex-start; margin-top: 6px; }
.det__info { flex: 1; min-width: 0; display: grid; gap: 3px; }
.det__info h1 { font-size: clamp(24px, 4vw, 30px); font-weight: 800; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.det__ok { color: var(--exito); }
.det__cat { font-size: 17px; font-weight: 600; color: var(--primario-700); }
.det__linea { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
.det__lugar { display: inline-flex; align-items: center; gap: 4px; padding-left: 10px; border-left: 1px solid var(--linea); font-size: 15px; color: var(--texto); }
.det__lugar svg { color: var(--suave); }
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
/* Comunidad */
.com-cab { display: grid; gap: 10px; padding: 20px; margin-bottom: 14px; background: #fff; border-radius: 18px; box-shadow: var(--sombra-sm); }
.com-cab__pill { justify-self: start; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border-radius: 99px; background: var(--primario-50); color: var(--primario-700); font-size: 14.5px; font-weight: 700; }
.com-cab h1 { font-size: clamp(23px, 4vw, 30px); font-weight: 800; line-height: 1.2; }
.com-cab__desc { font-size: 16px; line-height: 1.45; color: var(--texto); }
.com-cab__meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; font-size: 15px; color: var(--texto); margin: 2px 0 4px; }
.com-cab__meta > span:not(.vs__div) { display: inline-flex; align-items: center; gap: 7px; }
.com-cab__meta svg { color: var(--texto); }
.com-cab__meta b { font-weight: 700; color: var(--tinta); }
.com-cab__btn { border-radius: 14px; font-size: 16.5px; }
/* Debate VS */
.vs__cab { align-items: flex-start; margin-bottom: 16px; }
.vs__linea { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.vs__div { width: 1px; height: 20px; background: var(--linea); }
.vs__lugar { display: inline-flex; align-items: center; gap: 5px; font-size: 16px; color: var(--texto); }
.vs__lugar svg { color: var(--suave); }
.vs__cifras { font-size: 16px; color: var(--tinta); }
.vs__sello-w { position: relative; display: inline-flex; vertical-align: middle; margin-left: 4px; }
.vs__sello { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: none; color: var(--suave); cursor: pointer; }
.vs__sello:hover, .vs__sello[aria-expanded="true"] { color: var(--primario); }
.vs__info { position: absolute; z-index: 20; top: calc(100% + 6px); right: -8px; width: min(260px, 80vw); padding: 10px 12px; background: var(--tinta); color: #fff; border-radius: 10px; font-size: 13px; font-weight: 400; line-height: 1.45; text-align: left; box-shadow: var(--sombra-md); animation: aparecer .15s ease both; }
.vs__info b { font-weight: 600; }
.vs__ops { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
.vs__ops.votado { grid-template-columns: 1fr; }
.vs__quien { display: flex; align-items: flex-start; gap: 8px; margin: 0 0 18px; font-size: 13.5px; line-height: 1.45; color: var(--suave); }
.vs__quien svg { flex: none; margin-top: 2px; color: var(--primario); }
.vs__quien b { color: var(--tinta); font-weight: 600; }
.conf { position: relative; max-width: 400px; display: grid; gap: 12px; }
.conf h2 { font-size: 20px; font-weight: 800; padding-right: 36px; }
.conf h2 span { color: var(--primario-700); }
.conf__txt { color: var(--suave); font-size: 14.5px; margin-top: -6px; }
.conf__x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
/* Opciones una al costado de la otra, minimalistas: sin borde, fondo suave, porcentaje a la derecha y barra fina */
.vs__op { display: grid; align-content: start; gap: 10px; padding: 16px 14px; border: 0; border-radius: 12px; background: #fff; text-align: left; cursor: pointer; transition: background .15s; }
.vs__op:hover { background: #fbfaff; }
.vs__op.on { background: var(--primario-50); }
.vs__op-cab { display: flex; align-items: center; gap: 10px; min-width: 0; }
.vs__op-cab strong { flex: 1; font-size: 15.5px; font-weight: 600; color: var(--tinta); min-width: 0; overflow-wrap: anywhere; }
.vs__radio { flex: none; width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #cfcadb; background: #fff; }
.vs__op.on .vs__radio { border-color: var(--primario); background: radial-gradient(circle, var(--primario) 0 4px, #fff 4.5px); }
.vs__pct { flex: none; font-size: 14px; font-weight: 600; color: var(--suave); font-variant-numeric: tabular-nums; }
.vs__op.on .vs__pct { color: var(--primario-700); }
.vs__barra { display: block; height: 4px; border-radius: 99px; background: #e8e6ef; overflow: hidden; }
.vs__barra span { display: block; height: 100%; border-radius: 99px; background: #a9a6b8; transition: width .4s ease; }
.vs__op.on .vs__barra span { background: var(--primario); }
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
  .vs__lugar, .vs__cifras { font-size: 15px; }
}
</style>
