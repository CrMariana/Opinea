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
import { negocioPorId, resumen, avisar, abrirCalificar, sinRepetir, tieneEncuesta, votosDe, votar, personaDe, ciudadActual } from '../store.js'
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

// Encuesta de la consulta (opcional): dos opciones con su porcentaje; tocar una es votar (una persona = un voto, no se cambia)
const vs = computed(() => n.value && tieneEncuesta(n.value) ? votosDe(n.value) : null)
const verInfoVotos = ref(false)
const fmt = x => x.toLocaleString('en-US') // 2,348 (como en el diseño)
// Votar no es un simple toque: se abre un popup con «No soy un robot» y el deslizador
const porVotar = ref(null)
// Debate de un lugar concreto (no online): solo votan personas de esa ciudad
const restringido = computed(() => !!n.value && !n.value.online && !!n.value.ciudad)
const puedeVotar = computed(() => !restringido.value || ciudadActual.value === n.value.ciudad)
// Resultados: se ven después de votar, o de frente si no puedes votar en este debate
const verResultados = computed(() => vs.value?.mio !== null || !puedeVotar.value)
// Etiqueta accesible limpia aunque la opción traiga signos de HTML (QA BUG-13)
const textoPlano = t => String(t || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;?/gi, ' ').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim()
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
const participan = computed(() => n.value?.online ? 'Todos participan (online)' : `Solo participan: ${n.value?.ciudad ? [n.value.distrito, n.value.ciudad].filter(Boolean).join(', ') : 'Todo el Perú'}`)
const MESES = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Set.', 'Oct.', 'Nov.', 'Dic.']
const creada = computed(() => { const f = new Date(n.value?.creada || Date.now()); return `${f.getDate()} ${MESES[f.getMonth()]} ${f.getFullYear()}` })
// Puesto de cada opción (0 = la que más votos tiene): después de votar se ordenan así
const puesto = computed(() => vs.value ? vs.value.votos.map((v, i) => vs.value.votos.filter((w, j) => w > v || (w === v && j < i)).length) : [])

// Orden de opiniones (botón ↑↓)
// Solo dos órdenes: de mayor a menor y de menor a mayor (por estrellas)
// Por defecto, orden cronológico (la más reciente arriba); las flechas alternan mayor→menor, menor→mayor y vuelven a recientes
const ORDENES = { recientes: 'Más recientes', mejores: 'De mayor a menor', peores: 'De menor a mayor' }
const orden = ref('recientes')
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
function alternarOrden() { orden.value = { recientes: 'mejores', mejores: 'peores', peores: 'recientes' }[orden.value] || 'recientes'; avisar(ORDENES[orden.value]) }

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

    <!-- Consulta pública (diseño de David): pregunta, contexto, encuesta opcional, datos y «Responder» -->
    <section v-if="esComunidad" class="com-cab">
      <!-- Arriba: pastilla y, a la derecha, la fecha de creación (pedido de David) -->
      <div class="com-cab__top"><span class="com-cab__pill"><Icono nombre="megafono" :tam="18" /> Consulta pública</span><span class="com-cab__fecha"><Icono nombre="calendario" :tam="15" /> Creada el {{ creada }}</span></div>
      <h1>{{ n.nombre }}</h1>
      <p v-if="n.descripcion" class="com-cab__desc">{{ n.descripcion }}</p>
      <!-- Encuesta (opcional, de 2 a 4 opciones). Después de votar: porcentajes y la ganadora primero -->
      <div v-if="vs" class="enc" :class="{ votado: verResultados, dos: n.opciones.length === 2 }" role="radiogroup" :aria-label="`Vota: ${n.opciones.map(textoPlano).join(', ')}`">
        <button v-for="(op, i) in n.opciones" :key="i" role="radio" :aria-checked="vs.mio === i" :disabled="Number.isInteger(vs.mio)" class="enc__op" :class="{ on: vs.mio === i }" :style="verResultados ? { order: puesto[i] } : null" @click="elegirOpcion(i)">
          <span class="enc__cab"><strong>{{ op }}</strong><span v-if="verResultados" class="enc__pct" :title="`${fmt(vs.votos[i])} ${vs.votos[i] === 1 ? 'voto' : 'votos'}`">{{ vs.pct[i] }}%</span></span>
          <span v-if="verResultados" class="enc__barra" aria-hidden="true"><span :style="{ width: vs.pct[i] + '%' }"></span></span>
        </button>
      </div>
      <!-- Datos en gris: respuestas | votos; quiénes participan -->
      <div class="com-cab__meta">
        <p><span><Icono nombre="chat" :tam="19" /> Respuestas · {{ r.total.toLocaleString('en-US') }}</span><i v-if="vs" aria-hidden="true"></i><span v-if="vs"><Icono nombre="grafico" :tam="19" /> Votos: {{ fmt(vs.total) }}</span></p>
        <p><span><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="19" /> {{ participan }}</span></p>
      </div>
      <button class="btn btn-primario btn-lg btn-bloque com-cab__btn" @click="abrirCalificar(n.id)"><Icono nombre="chat" :tam="20" /> Responder la consulta</button>
    </section>

    <!-- Cabecera -->
    <header v-if="!esComunidad" class="det__cab">
      <span class="det__icono"><Icono :nombre="iconoDe(n)" :tam="30" /></span>
      <div class="det__info">
        <h1>{{ n.nombre }}</h1>
        <!-- Categoría y lugar (u «Online») en la misma línea -->
        <p class="det__linea"><span class="det__cat">{{ sub?.nombre || cat.nombre }}</span><span class="det__lugar"><Icono :nombre="n.online ? 'globo' : 'ubicacion'" :tam="15" /> {{ esLugar ? (n.online ? 'Online' : [n.distrito, n.ciudad].filter(Boolean).join(', ') || 'Perú') : ciudadTema.replace(/, Perú$/, '') }}</span></p>

      </div>
      <!-- A la derecha: nota y, debajo, «Opiniones · N» con el botón de ordenar (pedido de David) -->
      <div class="det__nota"><Nota :valor="r.promedio" tam="lg" :decimales="1" />
          <p class="det__op">Opiniones · <span>{{ r.total.toLocaleString('es-PE') }}</span>
            <!-- Ordenar: solo el ícono, junto al conteo. Cada toque alterna mayor↔menor -->
            <button v-if="opiniones.length > 1" class="det__orden-ic" :class="{ on: orden !== 'recientes' }" :aria-label="`Ordenar: ${ORDENES[orden]}. Tocar para cambiar`" :title="ORDENES[orden]" @click="alternarOrden"><Icono nombre="ordenar" :tam="17" /></button>
          </p>
      </div>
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
.det__orden-ic.on { color: var(--primario); } /* ordenado por nota: flechas en morado */
.det__op span { font-weight: 400; color: var(--suave); }
.det__meta { display: flex; align-items: center; gap: 6px; font-size: 16px; color: var(--texto); }
.det__meta svg { color: var(--suave); }
.det__nota { flex: none; display: grid; justify-items: end; gap: 4px; padding-left: 18px; border-left: 1px solid var(--linea); }
.det__nota .det__op { font-size: 14px; white-space: nowrap; }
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
/* Consulta pública (diseño de David) */
.com-cab { display: grid; gap: 0; padding: 22px 20px; margin-bottom: 16px; background: #fff; border-radius: 22px; box-shadow: 0 2px 3px rgba(16, 16, 24, .045); }
.com-cab__pill { justify-self: start; display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 15px; border-radius: 99px; background: #f1ebfb; color: #5516df; font-size: 16px; font-weight: 700; margin-bottom: 14px; }
.com-cab h1 { font-size: clamp(25px, 4.4vw, 32px); font-weight: 800; line-height: 1.22; letter-spacing: -.02em; margin-bottom: 12px; }
.com-cab__desc { font-size: 17px; line-height: 1.5; color: #34343b; margin-bottom: 16px; }
.com-cab__meta { display: grid; gap: 6px; margin: 0 0 18px; color: #85858d; font-size: 15px; }
.com-cab__meta p { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.com-cab__meta p > span { display: inline-flex; align-items: center; gap: 6px; }
.com-cab__meta i { width: 1px; height: 22px; background: #dedee3; }
.com-cab__fecha { font-size: 13px; }
.com-cab__btn { border-radius: 18px; min-height: 60px; font-size: 18px; }
/* Encuesta: opciones en blanco entre dos líneas finas; con dos opciones, una raya al medio */
.enc { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px; padding: 10px 0; margin: 2px 0 18px; border-top: 1px solid #e6e6ea; border-bottom: 1px solid #e6e6ea; }
.enc.dos:not(.votado)::after { content: ''; position: absolute; left: 50%; top: 16%; bottom: 16%; width: 1px; background: #e6e6ea; pointer-events: none; }
.enc.votado { grid-template-columns: 1fr; }
.enc__op:disabled { cursor: default; opacity: 1; color: inherit; }
.enc__op { display: grid; gap: 8px; min-height: 58px; align-content: center; padding: 10px 12px; border: 0; border-radius: 14px; background: #fff; text-align: left; cursor: pointer; transition: background .15s; }
.enc__op:hover { background: #faf9fd; }
.enc__op.on { background: #f5f0fe; }
.enc__cab { display: flex; align-items: center; gap: 10px; min-width: 0; }
.enc__cab strong { flex: 1; min-width: 0; font-size: 17px; font-weight: 700; color: #17171c; overflow-wrap: anywhere; }
.enc__radio { flex: none; width: 24px; height: 24px; border-radius: 50%; border: 2px solid #c9c9ce; background: #fff; }
.enc__op.on .enc__radio { border-color: #5516df; background: radial-gradient(circle, #5516df 0 5px, #fff 5.5px); }
.enc__pct { flex: none; font-size: 15px; font-weight: 600; color: #85858d; font-variant-numeric: tabular-nums; }
.enc__op.on .enc__pct { color: #5516df; }
.enc__barra { display: block; height: 4px; border-radius: 99px; background: #ececf0; overflow: hidden; }
.enc__barra span { display: block; height: 100%; border-radius: 99px; background: #b4b1c2; transition: width .4s ease; }
.enc__op.on .enc__barra span { background: #5516df; }
/* Debate VS */
.vs__cab { align-items: flex-start; margin-bottom: 16px; }
.vs__linea { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.vs__div { width: 1px; height: 20px; background: var(--linea); }
.vs__lugar { display: inline-flex; align-items: center; gap: 5px; font-size: 16px; color: var(--texto); }
.vs__lugar svg { color: var(--suave); }
.vs__cifras { font-size: 15px; color: var(--texto); margin-top: -4px; }
.vs__sello-w { position: relative; display: inline-flex; vertical-align: middle; margin-left: 4px; }
.vs__sello { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: none; color: var(--suave); cursor: pointer; }
.vs__sello:hover, .vs__sello[aria-expanded="true"] { color: var(--primario); }
.vs__info { position: absolute; z-index: 20; top: calc(100% + 6px); right: -8px; width: min(260px, 80vw); padding: 10px 12px; background: var(--tinta); color: #fff; border-radius: 10px; font-size: 13px; font-weight: 400; line-height: 1.45; text-align: left; box-shadow: var(--sombra-md); animation: aparecer .15s ease both; }
.vs__info b { font-weight: 600; }
.vs__ops { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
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
.vs__op { display: grid; align-content: start; gap: 10px; padding: 16px 14px; border: 0; border-radius: 12px; background: #f6f5fa; text-align: left; cursor: pointer; transition: background .15s; }
.vs__op:hover { background: #f0eef7; }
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

/* Ajustes de David (dic. 2026): fecha arriba a la derecha, contexto pegado al título,
   encuesta sin líneas, sin círculos y sin fondo en la opción elegida; porcentajes más marcados */
.com-cab__top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.com-cab__top .com-cab__pill { margin-bottom: 0; }
.com-cab__top .com-cab__fecha { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; color: #85858d; }
.com-cab h1 { margin-bottom: 4px; }
.com-cab__desc { margin-bottom: 14px; }
.enc { border-top: 0; border-bottom: 0; padding: 4px 0; }
.enc__op, .enc__op.on { background: none; padding: 10px 0; }
.enc:not(.votado) .enc__op { padding: 12px 14px; background: #f6f6f9; }
.enc:not(.votado) .enc__op:hover { background: #efeff4; }
.enc.dos:not(.votado)::after { display: none; }
.enc__pct { font-weight: 800; }
</style>
