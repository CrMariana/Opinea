<script setup>
// Recortar una foto antes de subirla: marco que se mueve (arrastrando) y se ajusta (esquinas). Funciona con el dedo.
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import Icono from './Icono.vue'

// circular: para la foto de perfil (marco redondo y siempre cuadrado)
const props = defineProps({ src: { type: String, required: true }, paso: { type: String, default: '' }, circular: { type: Boolean, default: false } })
const emit = defineEmits(['listo', 'cancelar'])

const imgEl = ref(null)
const formato = ref(props.circular ? 'cuadrado' : 'libre') // libre | cuadrado
const caja = reactive({ x: 0, y: 0, w: 0, h: 0 }) // en píxeles de la imagen mostrada
const vista = reactive({ w: 0, h: 0 })
const MIN = 48

function alCargar() {
  const el = imgEl.value
  vista.w = el.clientWidth; vista.h = el.clientHeight
  reiniciar()
}
function reiniciar() {
  if (formato.value === 'cuadrado') {
    const l = Math.min(vista.w, vista.h) * 0.9
    Object.assign(caja, { w: l, h: l, x: (vista.w - l) / 2, y: (vista.h - l) / 2 })
  } else {
    Object.assign(caja, { w: vista.w * 0.9, h: vista.h * 0.9, x: vista.w * 0.05, y: vista.h * 0.05 })
  }
}
function cambiarFormato(f) { formato.value = f; reiniciar() }

// Arrastre: «mover» la caja o una esquina (nw, ne, sw, se)
let arr = null
function empezar(e, modo) {
  e.preventDefault(); e.stopPropagation()
  e.currentTarget.setPointerCapture?.(e.pointerId)
  arr = { modo, px: e.clientX, py: e.clientY, ...caja }
}
function mover(e) {
  if (!arr) return
  const dx = e.clientX - arr.px, dy = e.clientY - arr.py
  const lim = (v, a, b) => Math.max(a, Math.min(b, v))
  if (arr.modo === 'mover') {
    caja.x = lim(arr.x + dx, 0, vista.w - arr.w)
    caja.y = lim(arr.y + dy, 0, vista.h - arr.h)
    return
  }
  let { x, y, w, h } = arr
  const izq = arr.modo.includes('w'), arriba = arr.modo.includes('n')
  // Nuevo ancho/alto según la esquina, sin salir de la imagen
  let nw = izq ? lim(w - dx, MIN, x + w) : lim(w + dx, MIN, vista.w - x)
  let nh = arriba ? lim(h - dy, MIN, y + h) : lim(h + dy, MIN, vista.h - y)
  if (formato.value === 'cuadrado') {
    const maxL = Math.min(izq ? x + w : vista.w - x, arriba ? y + h : vista.h - y)
    const l = lim(Math.max(nw, nh), MIN, maxL)
    nw = l; nh = l
  }
  caja.w = nw; caja.h = nh
  caja.x = izq ? x + w - nw : x
  caja.y = arriba ? y + h - nh : y
}
function soltar() { arr = null }

// Recorta en la resolución real de la foto (máx. 900 px de lado) y la devuelve en JPG
function recortar(completa = false) {
  const el = imgEl.value
  const k = el.naturalWidth / vista.w
  const sx = completa ? 0 : caja.x * k, sy = completa ? 0 : caja.y * k
  const sw = completa ? el.naturalWidth : caja.w * k, sh = completa ? el.naturalHeight : caja.h * k
  const r = Math.min(1, 900 / Math.max(sw, sh))
  const c = document.createElement('canvas')
  c.width = Math.round(sw * r); c.height = Math.round(sh * r)
  c.getContext('2d').drawImage(el, sx, sy, sw, sh, 0, 0, c.width, c.height)
  emit('listo', c.toDataURL('image/jpeg', 0.72))
}

const estiloCaja = computed(() => ({ left: caja.x + 'px', top: caja.y + 'px', width: caja.w + 'px', height: caja.h + 'px' }))

const alTeclear = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); emit('cancelar') } }
const alRedimensionar = () => nextTick(() => imgEl.value?.complete && alCargar())
onMounted(() => { window.addEventListener('keydown', alTeclear, true); window.addEventListener('resize', alRedimensionar) })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear, true); window.removeEventListener('resize', alRedimensionar) })
</script>

<template>
  <Teleport to="body">
    <div class="velo rec-velo" @click.self="emit('cancelar')">
      <div class="hoja rec" role="dialog" aria-modal="true" aria-label="Recortar foto">
        <div class="rec__cab">
          <h2>Recortar foto <small v-if="paso">{{ paso }}</small></h2>
          <div v-if="!circular" class="rec__formatos" role="group" aria-label="Formato">
            <button type="button" :class="{ on: formato === 'libre' }" @click="cambiarFormato('libre')">Libre</button>
            <button type="button" :class="{ on: formato === 'cuadrado' }" @click="cambiarFormato('cuadrado')">Cuadrado</button>
          </div>
        </div>

        <div class="rec__lienzo" @pointermove="mover" @pointerup="soltar" @pointercancel="soltar">
          <div class="rec__marco">
            <img ref="imgEl" :src="src" alt="Foto a recortar" draggable="false" @load="alCargar" />
            <div v-if="caja.w" class="rec__caja" :class="{ redonda: circular }" :style="estiloCaja" @pointerdown="empezar($event, 'mover')">
              <span class="rec__guia rec__guia--v"></span><span class="rec__guia rec__guia--h"></span>
              <span v-for="c in ['nw', 'ne', 'sw', 'se']" :key="c" class="rec__esq" :class="'rec__esq--' + c" @pointerdown="empezar($event, c)"></span>
            </div>
          </div>
        </div>

        <div class="rec__pie">
          <button type="button" class="rec__sec" @click="emit('cancelar')">Cancelar</button>
          <button v-if="!circular" type="button" class="rec__sec" @click="recortar(true)">Usar completa</button>
          <button type="button" class="btn btn-primario rec__ok" @click="recortar()"><Icono nombre="check" :tam="17" /> Recortar</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.rec-velo { z-index: 140; }
.rec { max-width: 460px; width: 100%; padding: 18px; display: grid; gap: 14px; }
.rec__cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.rec__cab h2 { font-size: 19px; font-weight: 800; }
.rec__cab h2 small { font-size: 13px; font-weight: 600; color: var(--suave); margin-left: 4px; }
.rec__formatos { display: inline-flex; padding: 3px; border-radius: 99px; background: var(--linea-suave); }
.rec__formatos button { height: 30px; padding: 0 12px; border: 0; border-radius: 99px; background: none; font: inherit; font-size: 13px; font-weight: 600; color: var(--suave); cursor: pointer; }
.rec__formatos button.on { background: #fff; color: var(--primario-700); box-shadow: 0 1px 4px rgba(20, 10, 60, .12); }

.rec__lienzo { display: grid; place-items: center; background: #14121c; border-radius: 14px; padding: 10px; touch-action: none; user-select: none; }
.rec__marco { position: relative; line-height: 0; }
.rec__marco img { display: block; max-width: 100%; max-height: min(56dvh, 460px); width: auto; height: auto; -webkit-user-drag: none; pointer-events: none; }
/* Fuera del recorte se oscurece (sombra enorme alrededor de la caja) */
.rec__caja { position: absolute; border: 2px solid #fff; box-shadow: 0 0 0 9999px rgba(10, 8, 20, .55); cursor: move; touch-action: none; }
.rec__marco { overflow: hidden; border-radius: 6px; }
.rec__caja.redonda { border-radius: 50%; }
.rec__caja.redonda .rec__guia { display: none; }
.rec__guia { position: absolute; background: rgba(255, 255, 255, .35); pointer-events: none; }
.rec__guia--v { top: 0; bottom: 0; left: 33.33%; width: 33.33%; border-left: 1px solid rgba(255,255,255,.35); border-right: 1px solid rgba(255,255,255,.35); background: none; }
.rec__guia--h { left: 0; right: 0; top: 33.33%; height: 33.33%; border-top: 1px solid rgba(255,255,255,.35); border-bottom: 1px solid rgba(255,255,255,.35); background: none; }
/* Esquinas: área táctil grande, marca visible en L */
.rec__esq { position: absolute; width: 30px; height: 30px; touch-action: none; }
.rec__esq::after { content: ''; position: absolute; width: 16px; height: 16px; border: 0 solid #fff; }
.rec__esq--nw { left: -10px; top: -10px; cursor: nwse-resize; }
.rec__esq--nw::after { left: 8px; top: 8px; border-left-width: 4px; border-top-width: 4px; }
.rec__esq--ne { right: -10px; top: -10px; cursor: nesw-resize; }
.rec__esq--ne::after { right: 8px; top: 8px; border-right-width: 4px; border-top-width: 4px; }
.rec__esq--sw { left: -10px; bottom: -10px; cursor: nesw-resize; }
.rec__esq--sw::after { left: 8px; bottom: 8px; border-left-width: 4px; border-bottom-width: 4px; }
.rec__esq--se { right: -10px; bottom: -10px; cursor: nwse-resize; }
.rec__esq--se::after { right: 8px; bottom: 8px; border-right-width: 4px; border-bottom-width: 4px; }

.rec__pie { display: flex; align-items: center; gap: 6px; }
.rec__sec { border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600; color: var(--suave); padding: 10px 8px; cursor: pointer; }
.rec__sec:hover { color: var(--tinta); }
.rec__ok { margin-left: auto; height: 44px; padding: 0 18px; display: inline-flex; align-items: center; gap: 6px; }
</style>
