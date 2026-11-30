<script setup>
// Filtro para votar, en dos fases (QA-05: que solo voten personas realmente interesadas):
// Fase 1: confirmar la elección («No soy un robot» + «Entiendo que mi voto no se puede cambiar»); el botón
//         «Continuar» se habilita tras unos segundos de lectura (evita el voto impulsivo).
// Fase 2: encajar DOS piezas de rompecabezas seguidas, arrastrando con el dedo.
// El hueco cambia de lugar en cada intento y se revisa que el arrastre sea humano (no instantáneo ni a velocidad
// constante). Si falla 3 veces seguidas, espera unos segundos antes de volver a intentar.
import { ref, computed, onUnmounted } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({ texto: { type: String, default: 'Desliza para encajar la pieza' }, opcion: { type: String, default: '' } })
const emit = defineEmits(['listo'])

const uid = 'pz' + Math.random().toString(36).slice(2, 8)
const W = 300, H = 130, S = 42            // escena (unidades del SVG) y tamaño de la pieza
const X0 = 8                              // la pieza empieza a la izquierda
const XMAX = W - S - 14                   // recorrido máximo
const TOLERANCIA = 4
const RONDAS = 2                          // piezas que hay que encajar seguidas

// Fase 1: confirmar la elección
const fase = ref(1)
const entiendo = ref(false)
const leyendo = ref(true)                 // unos segundos antes de poder continuar
const tLectura = setTimeout(() => (leyendo.value = false), 2500)
const ronda = ref(1)

const marcado = ref(false)
const listo = ref(false)
const pos = ref(0)                         // 0 a 1 (deslizador)
const arrastrando = ref(false)
const aviso = ref('')
const fallos = ref(0)
const espera = ref(0)
const sacude = ref(false)
const pista = ref(null)

// Escena al azar: formas de colores para que la pieza se distinga del fondo
const COLORES = ['#6114f0', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#facc15']
const azar = (a, b) => a + Math.random() * (b - a)
const escena = ref([])
const hueco = ref({ x: 0, y: 0 })
function nuevo() {
  escena.value = Array.from({ length: 16 }, () => {
    const t = Math.random()
    return { t: t < 0.5 ? 'c' : t < 0.8 ? 'r' : 'e', x: azar(0, W), y: azar(0, H), r: azar(10, 34), rot: azar(0, 90), c: COLORES[Math.floor(Math.random() * COLORES.length)], o: azar(0.35, 0.9) }
  })
  hueco.value = { x: Math.round(azar(W * 0.42, XMAX)), y: Math.round(azar(14, H - S - 8)) }
  pos.value = 0
}
nuevo()

// Forma de pieza de rompecabezas (cuadrada, con salientes arriba y a la derecha)
const forma = (x, y) => `M${x} ${y} h15 a6 6 0 0 1 12 0 h15 v15 a6 6 0 0 1 0 12 v15 h-42 z`
const estrella = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}` }).join(' ')
const piezaX = computed(() => X0 + pos.value * (XMAX - X0))
const dx = computed(() => piezaX.value - hueco.value.x)

// Registro del arrastre para distinguir personas de scripts
let inicioX = 0, inicioPos = 0, ancho = 1, t0 = 0, muestras = []
function bajar(e) {
  if (!marcado.value || listo.value || espera.value) return
  arrastrando.value = true; aviso.value = ''
  ancho = Math.max(1, pista.value.clientWidth - 52)
  inicioX = e.clientX; inicioPos = pos.value; t0 = performance.now(); muestras = [[t0, e.clientX, e.clientY]]
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
function mover(e) {
  if (!arrastrando.value) return
  muestras.push([performance.now(), e.clientX, e.clientY])
  pos.value = Math.min(1, Math.max(0, inicioPos + (e.clientX - inicioX) / ancho))
}
function pareceHumano() {
  const dur = performance.now() - t0
  if (dur < 350 || muestras.length < 6) return false
  // Velocidad: una persona acelera y frena; un script suele ir parejo
  const v = []
  for (let i = 1; i < muestras.length; i++) { const dt = muestras[i][0] - muestras[i - 1][0]; if (dt > 0) v.push(Math.abs(muestras[i][1] - muestras[i - 1][1]) / dt) }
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
  if (Math.abs(dx.value) <= TOLERANCIA && humano) {
    pos.value = (hueco.value.x - X0) / (XMAX - X0)
    // Aún falta otra pieza: nueva escena y otra vez
    if (ronda.value < RONDAS) { ronda.value++; aviso.value = ''; fallos.value = 0; setTimeout(nuevo, 500); return }
    listo.value = true; aviso.value = ''
    emit('listo')
    return
  }
  if (pos.value < 0.04) return // apenas lo tocó: no cuenta como intento
  fallos.value++
  aviso.value = !humano && Math.abs(dx.value) <= TOLERANCIA ? 'Movimiento no válido. Hazlo con calma.' : 'La pieza no encaja. Inténtalo otra vez.'
  sacude.value = true
  setTimeout(() => { sacude.value = false; nuevo() }, 450)
  if (fallos.value >= 3) {
    espera.value = 10; fallos.value = 0
    reloj = setInterval(() => { if (--espera.value <= 0) { clearInterval(reloj); aviso.value = '' } }, 1000)
    aviso.value = 'Demasiados intentos.'
  }
}
onUnmounted(() => { clearInterval(reloj); clearTimeout(tLectura) })

// Teclado (accesibilidad): flechas mueven la pieza; Enter la suelta. Se exige ir paso a paso
let teclas = 0, tTecla = 0
function tecla(e) {
  if (!marcado.value || listo.value || espera.value) return
  const paso = 1 / 60
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    if (!teclas) tTecla = performance.now()
    teclas++
    pos.value = Math.min(1, Math.max(0, pos.value + (e.key === 'ArrowRight' ? paso : -paso)))
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    revisar(teclas >= 8 && performance.now() - tTecla > 1200)
    teclas = 0
  }
}
const estiloBola = computed(() => ({ transform: `translateX(calc(${pos.value} * (100cqw - 52px)))`, transition: arrastrando.value ? 'none' : 'transform .25s ease' }))
</script>

<template>
  <div class="cv">
    <!-- Fase 1 de 2: confirmar la elección -->
    <template v-if="fase === 1">
      <p class="cv__paso">Paso 1 de 2 · Confirma tu voto</p>
      <p v-if="opcion" class="cv__elige">Vas a votar por <b>{{ opcion }}</b>. El voto es único y secreto: no se puede cambiar.</p>
      <label class="cv__check" :class="{ on: marcado }">
        <input v-model="marcado" type="checkbox" class="cv__sr" />
        <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
        <span>No soy un robot</span>
      </label>
      <label class="cv__check" :class="{ on: entiendo }">
        <input v-model="entiendo" type="checkbox" class="cv__sr" />
        <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
        <span>Entiendo que mi voto no se puede cambiar</span>
      </label>
      <button type="button" class="btn btn-primario btn-bloque cv__seguir" :disabled="!marcado || !entiendo || leyendo" @click="fase = 2">{{ leyendo && marcado && entiendo ? 'Lee con calma…' : 'Continuar' }}</button>
    </template>

    <!-- Fase 2 de 2: encajar dos piezas seguidas -->
    <template v-else>
    <p class="cv__paso">Paso 2 de 2 · Encaja la pieza {{ ronda }} de {{ RONDAS }}</p>

    <!-- Rompecabezas: el hueco cambia en cada intento -->
    <div class="cv__escena" :class="{ off: !marcado, sacude, listo }">
      <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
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
        <!-- Pieza: el mismo pedazo de la escena, movido con el deslizador -->
        <g :transform="`translate(${dx} 0)`" :style="{ transition: arrastrando ? 'none' : 'transform .25s ease', filter: listo ? 'none' : 'drop-shadow(0 2px 4px rgba(20,10,40,.55))' }">
          <g :clip-path="`url(#${uid}c)`"><use :href="`#${uid}f`" /></g>
          <path :d="forma(hueco.x, hueco.y)" fill="none" :stroke="listo ? '#22c55e' : '#fff'" stroke-width="2.5" />
        </g>
      </svg>
      <span v-if="!marcado" class="cv__velo">Primero marca la casilla</span>
      <span v-else-if="espera" class="cv__velo">Espera {{ espera }} s para intentar de nuevo</span>
      <span v-else-if="listo" class="cv__ok"><Icono nombre="check" :tam="16" :grosor="3" /> ¡Listo! Voto confirmado</span>
    </div>

    <div ref="pista" class="cv__pista" :class="{ off: !marcado || espera, listo }">
      <span class="cv__txt" :class="{ oculto: !listo && pos > 0.03 }">{{ listo ? 'Pieza en su lugar' : texto }}</span>
      <button type="button" class="cv__bola" :style="estiloBola" :disabled="!marcado || listo || !!espera" role="slider" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(pos * 100)" :aria-label="texto + '. Flechas para mover, Enter para soltar'"
        @pointerdown="bajar" @pointermove="mover" @pointerup="soltar" @pointercancel="soltar" @keydown="tecla">
        <Icono :nombre="listo ? 'check' : 'flecha'" :tam="20" :grosor="2.5" />
      </button>
    </div>
    <p v-if="aviso" class="cv__aviso" role="alert">{{ aviso }}</p>
    </template>
  </div>
</template>

<style scoped>
.cv { display: grid; gap: 10px; }
.cv__paso { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--primario-700); }
.cv__elige { margin: 0; font-size: 14.5px; color: var(--texto); line-height: 1.45; }
.cv__elige b { color: var(--tinta); }
.cv__seguir { margin-top: 4px; }
.cv__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cv__check { display: inline-flex; align-items: center; gap: 10px; justify-self: start; font-size: 14.5px; font-weight: 600; color: var(--tinta); cursor: pointer; user-select: none; }
.cv__check small { font-weight: 500; color: var(--suave); }
.cv__caja { flex: none; width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.cv__check.on .cv__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.cv__check input:focus-visible + .cv__caja { box-shadow: 0 0 0 3px var(--primario-100); }

.cv__escena { position: relative; border-radius: 14px; overflow: hidden; aspect-ratio: 300 / 130; border: 1px solid var(--linea); user-select: none; }
.cv__escena svg { display: block; width: 100%; height: 100%; }
.cv__escena.off svg { filter: grayscale(1) opacity(.45); }
.cv__escena.sacude { animation: sacude .4s; }
@keyframes sacude { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
.cv__velo { position: absolute; inset: 0; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: var(--suave); background: rgba(255, 255, 255, .55); }
.cv__ok { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 99px; background: #fff; color: #15803d; font-size: 13px; font-weight: 700; box-shadow: 0 2px 8px rgba(0, 0, 0, .12); white-space: nowrap; }

.cv__pista { container-type: inline-size; position: relative; height: 52px; border-radius: 99px; background: var(--primario-50); border: 1px solid var(--primario-200); overflow: hidden; touch-action: none; user-select: none; }
.cv__pista.off { background: var(--linea-suave); border-color: var(--linea); }
.cv__txt { position: absolute; inset: 0; display: grid; place-items: center; padding-left: 44px; font-size: 14px; font-weight: 700; color: var(--primario-700); pointer-events: none; }
.cv__txt { transition: opacity .15s; }
.cv__txt.oculto { opacity: 0; }
.cv__pista.off .cv__txt { color: var(--suave); font-weight: 600; }
.cv__pista.listo { background: var(--primario); border-color: var(--primario); }
.cv__pista.listo .cv__txt { color: #fff; padding-left: 0; padding-right: 44px; }
.cv__bola { position: absolute; top: 3px; left: 3px; width: 44px; height: 44px; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--primario); color: #fff; box-shadow: 0 2px 6px rgba(60, 20, 140, .3); cursor: grab; touch-action: none; }
.cv__bola:active { cursor: grabbing; }
.cv__bola:disabled { background: #c9c3d9; box-shadow: none; cursor: not-allowed; }
.cv__pista.listo .cv__bola { background: #fff; color: var(--primario); cursor: default; }
.cv__aviso { margin: -2px 0 0; font-size: 13px; font-weight: 600; color: #d14343; text-align: center; }
</style>
