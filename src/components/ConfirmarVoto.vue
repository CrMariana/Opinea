<script setup>
// Filtro para votar (que no sea tan sencillo como un toque): primero se marca la casilla
// «No soy un robot» y luego se arrastra con el dedo el círculo hasta el final. Si se suelta antes, vuelve.
import { ref, computed } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({ texto: { type: String, default: 'Desliza para votar' } })
const emit = defineEmits(['listo'])
const marcado = ref(false)
const listo = ref(false)
const pos = ref(0)          // 0 a 1
const arrastrando = ref(false)
const pista = ref(null)
let inicioX = 0, inicioPos = 0, ancho = 1
const BOLA = 48

function bajar(e) {
  if (!marcado.value || listo.value) return
  arrastrando.value = true
  ancho = Math.max(1, pista.value.clientWidth - BOLA - 8)
  inicioX = e.clientX; inicioPos = pos.value
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
function mover(e) {
  if (!arrastrando.value) return
  pos.value = Math.min(1, Math.max(0, inicioPos + (e.clientX - inicioX) / ancho))
}
function soltar() {
  if (!arrastrando.value) return
  arrastrando.value = false
  if (pos.value > 0.92) { pos.value = 1; listo.value = true; emit('listo') }
  else pos.value = 0
}
// Teclado (accesibilidad): flecha derecha avanza; al llegar al final, cuenta
function tecla(e) {
  if (!marcado.value || listo.value) return
  if (e.key === 'ArrowRight') { e.preventDefault(); pos.value = Math.min(1, pos.value + 0.25); if (pos.value >= 1) { listo.value = true; emit('listo') } }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); pos.value = Math.max(0, pos.value - 0.25) }
}
const estilo = computed(() => ({ transform: `translateX(calc(${pos.value} * (100cqw - ${BOLA + 8}px)))`, transition: arrastrando.value ? 'none' : 'transform .25s ease' }))
</script>

<template>
  <div class="cv">
    <label class="cv__check" :class="{ on: marcado }">
      <input v-model="marcado" type="checkbox" class="cv__sr" :disabled="listo" />
      <span class="cv__caja" aria-hidden="true"><Icono nombre="check" :tam="14" :grosor="3" /></span>
      <span>No soy un robot <small>· voto una sola vez</small></span>
    </label>
    <div ref="pista" class="cv__pista" :class="{ off: !marcado, listo }">
      <span class="cv__relleno" :style="{ width: `calc(${pos} * (100% - ${BOLA + 8}px) + ${BOLA + 4}px)`, transition: arrastrando ? 'none' : 'width .25s ease' }"></span>
      <span class="cv__txt">{{ listo ? '¡Listo! Voto confirmado' : marcado ? texto : 'Primero marca la casilla' }}</span>
      <button type="button" class="cv__bola" :style="estilo" :disabled="!marcado || listo" role="slider" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(pos * 100)" :aria-label="texto"
        @pointerdown="bajar" @pointermove="mover" @pointerup="soltar" @pointercancel="soltar" @keydown="tecla">
        <Icono :nombre="listo ? 'check' : 'flecha'" :tam="20" :grosor="2.5" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.cv { display: grid; gap: 10px; }
.cv__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.cv__check { display: inline-flex; align-items: center; gap: 10px; justify-self: start; font-size: 14.5px; font-weight: 600; color: var(--tinta); cursor: pointer; user-select: none; }
.cv__check small { font-weight: 500; color: var(--suave); }
.cv__caja { flex: none; width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; transition: background .15s, border-color .15s; }
.cv__check.on .cv__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.cv__check input:focus-visible + .cv__caja { box-shadow: 0 0 0 3px var(--primario-100); }
.cv__pista { container-type: inline-size; position: relative; height: 56px; border-radius: 99px; background: var(--primario-50); border: 1px solid var(--primario-200); overflow: hidden; touch-action: none; user-select: none; }
.cv__pista.off { background: var(--linea-suave); border-color: var(--linea); }
.cv__relleno { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: var(--primario-100); }
.cv__pista.listo .cv__relleno { background: var(--primario); }
.cv__txt { position: absolute; inset: 0; display: grid; place-items: center; padding-left: 40px; font-size: 14.5px; font-weight: 700; color: var(--primario-700); pointer-events: none; }
.cv__pista.off .cv__txt { color: var(--suave); font-weight: 600; }
.cv__pista.listo .cv__txt { color: #fff; padding-left: 0; padding-right: 40px; }
.cv__bola { position: absolute; top: 3px; left: 3px; width: 48px; height: 48px; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--primario); color: #fff; box-shadow: 0 2px 6px rgba(60, 20, 140, .3); cursor: grab; touch-action: none; }
.cv__bola:active { cursor: grabbing; }
.cv__bola:disabled { background: #c9c3d9; box-shadow: none; cursor: not-allowed; }
.cv__pista.listo .cv__bola { background: #fff; color: var(--primario); cursor: default; }
</style>
