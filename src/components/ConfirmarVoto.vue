<script setup>
// Filtro para votar en dos pasos (sin títulos de fase):
// 1) tres casillas: «No soy un robot», «mi voto no se puede cambiar» y «mi voto es anónimo»;
// 2) rompecabezas: arrastrar la pieza con el dedo (arriba, abajo, a los lados) hasta su hueco.
// Abajo del popup: stepper de guiones con flechas y «1/2».
// La pieza y el hueco cambian de lugar en cada intento y se revisa que el arrastre sea humano (no instantáneo
// ni a velocidad constante). Si falla 3 veces seguidas, espera unos segundos antes de volver a intentar.
import { ref, computed, onUnmounted } from 'vue'
import Icono from './Icono.vue'

defineProps({ opcion: { type: String, default: '' } })
const emit = defineEmits(['listo'])

const uid = 'pz' + Math.random().toString(36).slice(2, 8)
const W = 300, H = 180, S = 42   // escena (unidades del SVG) y tamaño de la pieza
const TOLERANCIA = 6             // distancia máxima al hueco para que encaje

// Paso 1: casillas
const robot = ref(false)
const entiendo = ref(false)
const anonimo = ref(false)
const marcado = computed(() => robot.value && entiendo.value && anonimo.value)
const paso = ref(1)

// Paso 2: rompecabezas
const listo = ref(false)
const arrastrando = ref(false)
const aviso = ref('')
const fallos = ref(0)
const espera = ref(0)
const sacude = ref(false)
const escenaEl = ref(null)

// Escena al azar: formas de colores para que la pieza se distinga del fondo
const COLORES = ['#6114f0', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#facc15']
const azar = (a, b) => a + Math.random() * (b - a)
const escena = ref([])
const hueco = ref({ x: 0, y: 0 })
const pieza = ref({ x: 0, y: 0 })
function nuevo() {
  escena.value = Array.from({ length: 18 }, () => {
    const t = Math.random()
    return { t: t < 0.5 ? 'c' : t < 0.8 ? 'r' : 'e', x: azar(0, W), y: azar(0, H), r: azar(10, 34), rot: azar(0, 90), c: COLORES[Math.floor(Math.random() * COLORES.length)], o: azar(0.35, 0.9) }
  })
  // El hueco a la derecha y la pieza a la izquierda, a otra altura: hay que moverla en las dos direcciones
  const arriba = Math.random() < 0.5
  hueco.value = { x: Math.round(azar(W * 0.55, W - S - 12)), y: Math.round(arriba ? azar(12, H * 0.3) : azar(H * 0.55, H - S - 10)) }
  pieza.value = { x: Math.round(azar(10, W * 0.25)), y: Math.round(arriba ? azar(H * 0.55, H - S - 10) : azar(12, H * 0.3)) }
}
nuevo()

// Forma de pieza de rompecabezas (cuadrada, con salientes arriba y a la derecha)
const forma = (x, y) => `M${x} ${y} h15 a6 6 0 0 1 12 0 h15 v15 a6 6 0 0 1 0 12 v15 h-42 z`
const estrella = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}` }).join(' ')
const distancia = () => Math.hypot(pieza.value.x - hueco.value.x, pieza.value.y - hueco.value.y)

// Arrastre con el dedo o el mouse, registrando el recorrido para distinguir personas de scripts
let inicio = null, escala = 1, t0 = 0, muestras = []
function bajar(e) {
  if (listo.value || espera.value) return
  arrastrando.value = true; aviso.value = ''
  escala = W / Math.max(1, escenaEl.value.clientWidth)
  inicio = { cx: e.clientX, cy: e.clientY, x: pieza.value.x, y: pieza.value.y }
  t0 = performance.now(); muestras = [[t0, e.clientX, e.clientY]]
  try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch { /* sin captura */ }
}
function mover(e) {
  if (!arrastrando.value) return
  muestras.push([performance.now(), e.clientX, e.clientY])
  pieza.value = {
    x: Math.min(W - S, Math.max(0, inicio.x + (e.clientX - inicio.cx) * escala)),
    y: Math.min(H - S, Math.max(0, inicio.y + (e.clientY - inicio.cy) * escala))
  }
}
function pareceHumano() {
  const dur = performance.now() - t0
  if (dur < 350 || muestras.length < 6) return false
  // Velocidad: una persona acelera y frena; un script suele ir parejo
  const v = []
  for (let i = 1; i < muestras.length; i++) { const dt = muestras[i][0] - muestras[i - 1][0]; if (dt > 0) v.push(Math.hypot(muestras[i][1] - muestras[i - 1][1], muestras[i][2] - muestras[i - 1][2]) / dt) }
  if (v.length < 4) return false
  const m = v.reduce((a, b) => a + b, 0) / v.length
  const de = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length)
  return m > 0 && de / m > 0.12
}
function soltar() {
  if (!arrastrando.value) return
  arrastrando.value = false
  revisar(pareceHumano())
}
let reloj = null
function revisar(humano) {
  if (distancia() <= TOLERANCIA && humano) {
    pieza.value = { ...hueco.value }
    listo.value = true; aviso.value = ''
    emit('listo')
    return
  }
  // Apenas la movió: no cuenta como intento
  if (inicio && Math.hypot(pieza.value.x - inicio.x, pieza.value.y - inicio.y) < 6) return
  fallos.value++
  aviso.value = !humano && distancia() <= TOLERANCIA ? 'Movimiento no válido. Hazlo con calma.' : 'La pieza no encaja. Inténtalo otra vez.'
  sacude.value = true
  setTimeout(() => { sacude.value = false; nuevo() }, 450)
  if (fallos.value >= 3) {
    espera.value = 10; fallos.value = 0
    reloj = setInterval(() => { if (--espera.value <= 0) { clearInterval(reloj); aviso.value = '' } }, 1000)
    aviso.value = 'Demasiados intentos.'
  }
}
onUnmounted(() => clearInterval(reloj))

// Teclado (accesibilidad): las flechas mueven la pieza en las cuatro direcciones; Enter la suelta
let teclas = 0, tTecla = 0
function tecla(e) {
  if (listo.value || espera.value) return
  const d = { ArrowRight: [4, 0], ArrowLeft: [-4, 0], ArrowDown: [0, 4], ArrowUp: [0, -4] }[e.key]
  if (d) {
    e.preventDefault()
    if (!teclas) { tTecla = performance.now(); inicio = { x: pieza.value.x, y: pieza.value.y } }
    teclas++
    pieza.value = { x: Math.min(W - S, Math.max(0, pieza.value.x + d[0])), y: Math.min(H - S, Math.max(0, pieza.value.y + d[1])) }
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    revisar(teclas >= 8 && performance.now() - tTecla > 1200)
    teclas = 0
  }
}
</script>

<template>
  <div class="cv">
    <template v-if="paso === 1">
      <label class="cv__check" :class="{ on: robot }">
        <input v-model="robot" type="checkbox" class="cv__sr" />
        <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
        <span>No soy un robot</span>
      </label>
      <label class="cv__check" :class="{ on: entiendo }">
        <input v-model="entiendo" type="checkbox" class="cv__sr" />
        <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
        <span>Entiendo que mi voto no se puede cambiar</span>
      </label>
      <label class="cv__check" :class="{ on: anonimo }">
        <input v-model="anonimo" type="checkbox" class="cv__sr" />
        <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
        <span>Entiendo que mi voto es anónimo</span>
      </label>
    </template>

    <template v-else>
      <p class="cv__instr">Arrastra la pieza hasta su lugar</p>
      <!-- Rompecabezas: la pieza se mueve en cualquier dirección; el hueco cambia en cada intento -->
      <div ref="escenaEl" class="cv__escena" :class="{ sacude, listo }">
        <svg :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
          <defs>
            <linearGradient :id="uid + 'g'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efe7ff" /><stop offset="1" stop-color="#d9f7ec" /></linearGradient>
            <clipPath :id="uid + 'c'"><path :d="forma(hueco.x, hueco.y)" /></clipPath>
            <g :id="uid + 'f'">
              <rect :width="W" :height="H" :fill="`url(#${uid}g)`" />
              <template v-for="(f, i) in escena" :key="i">
                <circle v-if="f.t === 'c'" :cx="f.x" :cy="f.y" :r="f.r" :fill="f.c" :opacity="f.o" />
                <rect v-else-if="f.t === 'r'" :x="f.x - f.r" :y="f.y - f.r / 2" :width="f.r * 2" :height="f.r" rx="6" :fill="f.c" :opacity="f.o" :transform="`rotate(${f.rot} ${f.x} ${f.y})`" />
                <polygon v-else :points="estrella(f.x, f.y, f.r)" :fill="f.c" :opacity="f.o" />
              </template>
            </g>
          </defs>
          <use :href="`#${uid}f`" />
          <!-- Hueco -->
          <path v-if="!listo" :d="forma(hueco.x, hueco.y)" fill="rgba(20,10,40,.55)" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" />
        </svg>
        <!-- Pieza: el mismo pedazo de la escena; se arrastra con el dedo -->
        <button type="button" class="cv__pieza" :disabled="listo || !!espera"
          :style="{ left: (pieza.x / W * 100) + '%', top: (pieza.y / H * 100) + '%', transition: arrastrando ? 'none' : 'left .25s ease, top .25s ease' }"
          aria-label="Pieza del rompecabezas. Flechas para mover, Enter para soltar"
          @pointerdown="bajar" @pointermove="mover" @pointerup="soltar" @pointercancel="soltar" @keydown="tecla">
          <svg :viewBox="`${hueco.x - 2} ${hueco.y - 8} ${S + 10} ${S + 10}`" aria-hidden="true">
            <g :clip-path="`url(#${uid}c)`"><use :href="`#${uid}f`" /></g>
            <path :d="forma(hueco.x, hueco.y)" fill="none" :stroke="listo ? '#22c55e' : '#fff'" stroke-width="2.5" />
          </svg>
        </button>
        <span v-if="espera" class="cv__velo">Espera {{ espera }} s para intentar de nuevo</span>
        <span v-else-if="listo" class="cv__ok"><Icono nombre="check" :tam="16" :grosor="3" /> ¡Listo! Voto confirmado</span>
      </div>
      <p v-if="aviso" class="cv__aviso" role="alert">{{ aviso }}</p>
    </template>

    <!-- Stepper: flechas, guiones y 1/2 -->
    <div class="cv__pasos">
      <button type="button" class="cv__flecha" aria-label="Paso anterior" :disabled="paso === 1 || listo" @click="paso = 1"><Icono nombre="izq" :tam="18" /></button>
      <span class="cv__guiones" aria-hidden="true"><i :class="{ on: paso === 1 }"></i><i :class="{ on: paso === 2 }"></i></span>
      <span class="cv__num">{{ paso }}/2</span>
      <button type="button" class="cv__flecha" aria-label="Siguiente paso" :disabled="paso === 2 || !marcado" @click="paso = 2"><Icono nombre="der" :tam="18" /></button>
    </div>
  </div>
</template>

<style scoped>
.cv { display: grid; gap: 10px; }
.cv__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cv__check { display: inline-flex; align-items: center; gap: 10px; justify-self: start; font-size: 14.5px; font-weight: 600; color: var(--tinta); cursor: pointer; user-select: none; }
.cv__caja { flex: none; width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.cv__check.on .cv__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.cv__check input:focus-visible + .cv__caja { box-shadow: 0 0 0 3px var(--primario-100); }

.cv__instr { margin: 0; font-size: 14px; color: var(--suave); }
.cv__escena { position: relative; border-radius: 14px; overflow: hidden; aspect-ratio: 300 / 180; border: 1px solid var(--linea); user-select: none; touch-action: none; }
.cv__escena > svg { display: block; width: 100%; height: 100%; }
.cv__escena.sacude { animation: sacude .4s; }
@keyframes sacude { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
/* La pieza mide lo mismo que el hueco (42 de 300 de ancho), con margen para sus salientes */
.cv__pieza { position: absolute; width: calc(52 / 300 * 100%); aspect-ratio: 1; margin: calc(-8 / 300 * 100%) 0 0 calc(-2 / 300 * 100%); padding: 0; border: 0; background: none; cursor: grab; touch-action: none; filter: drop-shadow(0 3px 5px rgba(20, 10, 40, .5)); }
.cv__pieza:active { cursor: grabbing; }
.cv__pieza:disabled { cursor: default; }
.cv__escena.listo .cv__pieza { filter: none; }
.cv__pieza svg { display: block; width: 100%; height: 100%; overflow: visible; }
.cv__pieza:focus-visible { outline: 2px solid var(--primario); outline-offset: 2px; border-radius: 6px; }
.cv__velo { position: absolute; inset: 0; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: var(--suave); background: rgba(255, 255, 255, .6); }
.cv__ok { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 99px; background: #fff; color: #15803d; font-size: 13px; font-weight: 700; box-shadow: 0 2px 8px rgba(0, 0, 0, .12); white-space: nowrap; }

.cv__pasos { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 6px; }
.cv__flecha { width: 34px; height: 34px; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); cursor: pointer; }
.cv__flecha:disabled { background: none; color: #c9c3d9; cursor: default; }
.cv__guiones { display: flex; gap: 6px; }
.cv__guiones i { width: 22px; height: 4px; border-radius: 99px; background: #e2ddee; }
.cv__guiones i.on { background: var(--primario); }
.cv__num { font-size: 13px; font-weight: 600; color: var(--suave); font-variant-numeric: tabular-nums; }
.cv__aviso { margin: -2px 0 0; font-size: 13px; font-weight: 600; color: #d14343; text-align: center; }
</style>
