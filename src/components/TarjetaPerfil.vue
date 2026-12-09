<script setup>
// Tarjeta de opinión del perfil (diseño de David, dic. 2026): portada pastel al costado, nombre + nota grande,
// categoría · fecha y ubicación debajo, texto en 3 líneas con «Ver más» y, abajo, una flecha que despliega las acciones.
// La usan «Mi perfil» y el perfil de otras personas, así las dos se ven igual.
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import Carrusel from './Carrusel.vue'
import TextoMenciones from './TextoMenciones.vue'
import { tipoDe, iconoDe } from '../data/categorias.js'
import { conPunto, textoReal } from '../lib/texto.js'
import { sinRepetir } from '../store.js'

const props = defineProps({
  o: { type: Object, required: true },
  n: { type: Object, required: true },
  i: { type: Number, default: 0 }, // posición: define el color pastel de la portada
  oculta: Boolean, // muestra la etiqueta «Oculta» y la tarjeta atenuada
  compartida: Boolean, // el botón de compartir se ve activo
  tituloCompartir: { type: String, default: 'Compartir' }
})
const emit = defineEmits(['compartir', 'fotos'])
const router = useRouter()

// Nueve tonos pastel que se repiten: fondo de la portada y color de la categoría
const TONOS = [
  ['#f8fcf8', '#eff8f0', '#e4f2e7', '#55a878'], ['#fffdf6', '#fff9e9', '#f8efd4', '#d5ad45'], ['#f8fbff', '#f0f6ff', '#e4effc', '#78a9df'],
  ['#fdfbff', '#f7f2ff', '#eee6fb', '#a88be9'], ['#f8fcfb', '#eef8f5', '#e2f2ed', '#65aa9b'], ['#fafcff', '#f1f6ff', '#e5effb', '#79a6d8'],
  ['#fffdf8', '#fff8eb', '#f7eedb', '#d6b05b'], ['#fdfbff', '#f7f3ff', '#eee8fa', '#a187df'], ['#f9fcf9', '#f0f8f1', '#e5f2e7', '#6eaf7d']
]
const tono = computed(() => TONOS[props.i % TONOS.length])
const estiloTono = computed(() => ({ '--t1': tono.value[0], '--t2': tono.value[1], '--t3': tono.value[2], '--tc': tono.value[3] }))

const foto = computed(() => props.o.fotos?.[0] || props.o.foto || '')
const fotos = computed(() => props.o.fotos?.length ? props.o.fotos : [foto.value])
const donde = computed(() => (props.n.online ? 'Online' : [props.n.distrito, props.n.ciudad].filter(Boolean).join(', ')) || sinRepetir(props.o.ubicacion))
const fecha = computed(() => new Date(props.o.fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }))
const nota = computed(() => typeof props.o.estrellas === 'number' && props.o.estrellas > 0 ? Math.round(props.o.estrellas) : 0)
const texto = computed(() => textoReal(props.o.texto) ? conPunto(textoReal(props.o.texto)) : '')

// «Ver más» al final de la tercera línea: se busca el trozo más largo que entra en 3 líneas
const elTexto = ref(null)
const corte = ref(null) // null: el texto entra completo
const abierto = ref(false)
function medir() {
  const el = elTexto.value
  if (!el || !texto.value) { corte.value = null; return }
  const c = el.cloneNode(false)
  c.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;max-height:none;width:${el.clientWidth}px;left:-9999px;top:0`
  el.parentNode.appendChild(c)
  const lh = parseFloat(getComputedStyle(c).lineHeight) || 26
  const max = lh * 3 + 2
  c.textContent = texto.value
  if (c.scrollHeight <= max) { c.remove(); corte.value = null; return }
  let lo = 0, hi = texto.value.length, mejor = 0
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    c.textContent = texto.value.slice(0, mid).trimEnd() + '… Ver más'
    if (c.scrollHeight <= max) { mejor = mid; lo = mid + 1 } else hi = mid - 1
  }
  c.remove()
  corte.value = texto.value.slice(0, mejor).trimEnd().replace(/\s+\S*$/, '') || texto.value.slice(0, mejor)
}
let tMedir = null
const alRedimensionar = () => { clearTimeout(tMedir); tMedir = setTimeout(medir, 120) }
onMounted(() => { nextTick(medir); document.fonts?.ready.then(medir); window.addEventListener('resize', alRedimensionar) })
watch(texto, () => nextTick(medir))

// La portada conserva su alto inicial al abrir el texto o las acciones (no se estira)
const elPortada = ref(null)
const altoPortada = ref(0)
function fijarPortada() { if (!altoPortada.value && elPortada.value) altoPortada.value = elPortada.value.getBoundingClientRect().height }
function alternarTexto() { fijarPortada(); abierto.value = !abierto.value }

// La flecha despliega la fila de acciones; los tres puntos abren el menú
const acciones = ref(false)
function mostrarAcciones() { fijarPortada(); acciones.value = true }
const menu = ref(false)
const elPie = ref(null)
const fueraDelPie = e => { if (menu.value && elPie.value && !elPie.value.contains(e.target)) menu.value = false }
const conEsc = e => { if (e.key === 'Escape') menu.value = false }
onMounted(() => { document.addEventListener('click', fueraDelPie); window.addEventListener('keydown', conEsc) })
onUnmounted(() => { document.removeEventListener('click', fueraDelPie); window.removeEventListener('keydown', conEsc); window.removeEventListener('resize', alRedimensionar) })

// Tocar la tarjeta lleva a esa opinión en su página (los botones y enlaces no navegan)
function irA(e) { if (e.target.closest('a, button, .tp__pie')) return; router.push(`/negocio/${props.n.id}#op-${props.o.id}`) }
function verFotos(e) { if (!foto.value) return; e.stopPropagation(); emit('fotos', fotos.value) }
</script>

<template>
  <article class="tp" :class="{ 'tp--oculta': oculta, 'tp--alta': nota === 5 }" :style="estiloTono" @click="irA">
    <span ref="elPortada" class="tp__portada" :class="{ 'tp__portada--foto': foto }" :style="altoPortada ? { height: altoPortada + 'px', alignSelf: 'start' } : null"
      :role="foto ? 'button' : null" :tabindex="foto ? 0 : null" :aria-label="foto ? 'Ver fotos' : null" @click="verFotos" @keydown.enter="verFotos">
      <Carrusel v-if="foto" :fotos="fotos" :intervalo="15000" />
      <Icono v-else :nombre="iconoDe(n)" :tam="22" :grosor="1.8" />
    </span>
    <div class="tp__cuerpo">
      <div class="tp__cab">
        <RouterLink :to="`/negocio/${n.id}`" class="tp__nombre">{{ n.nombre }}</RouterLink>
        <span v-if="nota" class="tp__nota" :aria-label="`${nota} de 5 estrellas`">{{ nota }} <Icono nombre="estrella" :tam="26" :relleno="true" /></span>
      </div>
      <div class="tp__meta">
        <div class="tp__meta-top">
          <span class="tp__cat"><Icono :nombre="iconoDe(n)" :tam="14" :grosor="1.8" /><span class="tp__cat-txt">{{ tipoDe(n) }}</span></span>
          <span class="tp__sep">·</span>
          <span class="tp__fecha">{{ fecha }}</span>
          <template v-if="oculta"><span class="tp__sep">·</span><span class="tp__oculta">Oculta</span></template>
        </div>
        <span v-if="donde" class="tp__lugar">{{ donde }}</span>
      </div>
      <p v-if="texto" ref="elTexto" class="tp__texto" :class="{ abierto }">
        <template v-if="corte === null || abierto"><TextoMenciones :texto="texto" :menciones="o.menciones" /><button v-if="corte !== null" type="button" class="tp__mas" :aria-expanded="true" @click="alternarTexto">Ver menos</button></template>
        <template v-else>{{ corte }}… <button type="button" class="tp__mas" :aria-expanded="false" @click="alternarTexto">Ver más</button></template>
      </p>
      <div ref="elPie" class="tp__pie" :class="{ abierto: acciones }">
        <button type="button" class="tp__flecha" aria-label="Mostrar acciones" :aria-expanded="acciones" :tabindex="acciones ? -1 : 0" @click="mostrarAcciones"><Icono nombre="abajo" :tam="14" :grosor="1.9" /></button>
        <div class="tp__acciones" :inert="!acciones || null">
          <span class="tp__dato" title="Avales"><Icono nombre="verificado" :tam="19" :grosor="1.8" /><span>{{ o.likes || 0 }}</span></span>
          <span class="tp__dato" title="Comentarios"><Icono nombre="chat" :tam="19" :grosor="1.8" /><span>{{ (o.comentarios || []).length }}</span></span>
          <button type="button" class="tp__btn" :class="{ on: compartida }" :aria-label="tituloCompartir" :title="tituloCompartir" @click="emit('compartir')"><Icono nombre="reenviar" :tam="19" :grosor="1.8" /></button>
          <div v-if="$slots.menu" class="tp__menu-wrap">
            <button type="button" class="tp__btn" aria-label="Más opciones" :aria-expanded="menu" @click="menu = !menu"><Icono nombre="puntosV" :tam="18" :grosor="3" /></button>
            <Transition name="tp-menu">
              <div v-if="menu" class="tp__menu" role="menu" @click="menu = false"><slot name="menu" /></div>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.tp { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 19px; padding: 16px 18px 16px 16px; background: #fff; border: 1px solid rgba(120, 110, 145, .045); border-radius: 25px; box-shadow: 0 10px 22px -8px rgba(35, 25, 55, .16); cursor: pointer; font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; transition: box-shadow .3s ease, opacity .3s ease; }
@media (hover: hover) { .tp:hover { box-shadow: 0 14px 28px -10px rgba(35, 25, 55, .22); } }
.tp--oculta { opacity: .65; }
.tp__portada { min-height: 0; border-radius: 19px; overflow: hidden; display: grid; place-items: center; background: linear-gradient(145deg, var(--t1) 0%, var(--t2) 55%, var(--t3) 100%); color: var(--tc); }
.tp__portada > :not(svg) { width: 100%; height: 100%; }
.tp__portada--foto { cursor: zoom-in; }
.tp__cuerpo { min-width: 0; padding-top: 25px; display: flex; flex-direction: column; }
.tp__cab { display: flex; align-items: flex-start; gap: 24px; }
.tp__nombre { flex: 1; min-width: 0; font-size: 21px; line-height: 1.35; font-weight: 800; letter-spacing: -.45px; color: #111116; overflow-wrap: anywhere; }
.tp__nota { flex: none; display: inline-flex; align-items: center; gap: 6px; margin: 3px 19px 0 8px; font-size: 30px; font-weight: 800; line-height: 1; color: #111116; white-space: nowrap; }
/* Estrella: 1–4 gris, 5 morado */
.tp__nota svg { color: #b5b5bd; }
.tp--alta .tp__nota svg { color: var(--primario, #6510e8); }
.tp__meta { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; margin: 9px 0 20px; font-size: 14px; line-height: 18px; color: #85858e; }
.tp__meta-top { display: flex; align-items: center; gap: 7px; min-height: 18px; max-width: 100%; white-space: nowrap; }
.tp__meta-top > * { flex: none; }
/* Categoría larga: se corta con «…» para que la fecha quede en la misma línea */
.tp__meta-top > .tp__cat { flex: 0 1 auto; min-width: 0; overflow: hidden; }
.tp__cat svg { flex: none; }
.tp__cat-txt { overflow: hidden; text-overflow: ellipsis; }
.tp__cat { display: inline-flex; align-items: center; gap: 5px; color: var(--tc); font-weight: 800; letter-spacing: .2px; }
.tp__sep { color: #c5c5cb; }
.tp__fecha { color: #9999a1; }
.tp__oculta { color: #85858e; font-weight: 600; }
.tp__lugar { color: #66666f; font-size: 14px; }
.tp__texto { margin: 0; max-height: calc(3 * 1.62em); overflow: hidden; color: #41414a; font-size: 18px; line-height: 1.62; overflow-wrap: anywhere; transition: max-height .72s cubic-bezier(.22, .75, .25, 1); }
.tp__texto.abierto { max-height: 1200px; }
.tp__mas { display: inline-block; margin: 0 0 0 4px; padding: 0; border: 0; background: none; color: #777780; font: inherit; font-size: 13px; font-weight: 600; line-height: 1.25; cursor: pointer; white-space: nowrap; transition: color .2s ease; }
.tp__mas:hover { color: var(--primario, #6510e8); }
/* Pie: una flecha discreta que, al tocarla, despliega avales, comentarios, compartir y «⋯» */
.tp__pie { position: relative; display: flex; justify-content: flex-end; align-items: flex-start; min-height: 27px; max-height: 27px; margin-top: 10px; overflow: hidden; transition: max-height .42s cubic-bezier(.2, .75, .25, 1), padding-bottom .42s ease, margin-top .3s ease; }
.tp__pie.abierto { max-height: 88px; padding-bottom: 24px; margin-top: 14px; overflow: visible; }
.tp__flecha { width: 22px; height: 22px; padding: 3px; border: 0; border-radius: 50%; background: transparent; color: #85858e; display: grid; place-items: center; cursor: pointer; transition: opacity .22s ease, transform .35s cubic-bezier(.2, .75, .25, 1), background .2s ease; }
.tp__flecha:hover { background: #f2edff; color: var(--primario, #6510e8); }
.tp__pie.abierto > .tp__flecha { opacity: 0; transform: translateY(-7px); pointer-events: none; }
.tp__acciones { position: absolute; left: 0; top: 4px; width: 100%; display: flex; align-items: center; justify-content: flex-end; gap: 30px; color: #777780; opacity: 0; transform: translateY(-10px); pointer-events: none; transition: opacity .28s ease .06s, transform .38s cubic-bezier(.2, .75, .25, 1); }
.tp__pie.abierto .tp__acciones { opacity: 1; transform: translateY(0); pointer-events: auto; }
.tp__dato { display: inline-flex; align-items: center; gap: 8px; color: #777780; }
.tp__dato span { font-size: 14px; }
.tp__btn { display: grid; place-items: center; padding: 0; border: 0; background: none; color: #777780; cursor: pointer; transition: color .2s ease; }
.tp__btn:hover, .tp__btn.on { color: var(--primario, #6510e8); }
.tp__menu-wrap { position: relative; display: grid; }
.tp__menu { position: absolute; right: 0; bottom: calc(100% + 10px); z-index: 20; min-width: 220px; display: grid; padding: 7px; background: #fff; border: 1px solid #eeeef1; border-radius: 12px; box-shadow: 0 12px 30px -12px rgba(35, 25, 55, .25); transform-origin: bottom right; }
.tp__menu :slotted(button) { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 11px; border: 0; border-radius: 7px; background: transparent; text-align: left; font: inherit; font-size: 14px; color: #45454e; cursor: pointer; }
.tp__menu :slotted(button:hover) { background: #f5f1ff; }
.tp__menu :slotted(svg) { color: #85858e; flex: none; }
.tp-menu-enter-active, .tp-menu-leave-active { transition: opacity .18s ease, transform .22s cubic-bezier(.2, .8, .2, 1); }
.tp-menu-enter-from, .tp-menu-leave-to { opacity: 0; transform: translateY(6px) scale(.97); }
/* Pantallas más angostas: misma estructura, proporciones menores */
@media (max-width: 600px) {
  .tp { grid-template-columns: 112px minmax(0, 1fr); gap: 16px; padding: 14px 14px 14px 14px; border-radius: 22px; }
  .tp__cuerpo { padding-top: 18px; }
  .tp__cab { gap: 12px; }
  .tp__nombre { font-size: 19px; }
  .tp__nota { font-size: 26px; margin-right: 6px; }
  .tp__nota svg { width: 23px; height: 23px; }
  .tp__texto { font-size: 16.5px; }
  .tp__acciones { gap: 24px; }
}
@media (max-width: 420px) {
  .tp { grid-template-columns: 92px minmax(0, 1fr); gap: 13px; padding: 12px; border-radius: 20px; }
  .tp__portada { border-radius: 16px; }
  .tp__cuerpo { padding-top: 12px; }
  .tp__nombre { font-size: 17px; letter-spacing: -.3px; }
  .tp__nota { font-size: 23px; margin: 1px 2px 0 4px; gap: 4px; }
  .tp__nota svg { width: 20px; height: 20px; }
  .tp__meta { margin: 7px 0 14px; font-size: 13px; }
  .tp__lugar { font-size: 13px; }
  .tp__texto { font-size: 15.5px; }
  .tp__acciones { gap: 20px; }
}
@media (max-width: 380px) { .tp__meta { font-size: 12.5px; } .tp__meta-top { gap: 5px; } }
@media (prefers-reduced-motion: reduce) { .tp, .tp__texto, .tp__pie, .tp__flecha, .tp__acciones { transition: none !important; } }
</style>
