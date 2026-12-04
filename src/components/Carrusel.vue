<script setup>
// Varias fotos en el mismo espacio: pasan solas con un fundido cada 4 s, en bucle. Todas del mismo tamaño (recorte «cover»).
// Con «navegable»: se pasa de foto deslizando con el dedo, con las flechas de los lados o tocando los puntitos
// (el conteo de 4 s vuelve a empezar).
import { ref, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({
  fotos: { type: Array, required: true },
  intervalo: { type: Number, default: 4000 },
  navegable: { type: Boolean, default: false },
  alt: { type: String, default: '' },
  inicio: { type: Number, default: 0 } // foto con la que abre (p. ej. la miniatura tocada)
})
const i = ref(props.inicio)
let reloj = null
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
function arrancar() {
  clearInterval(reloj)
  if (props.fotos.length > 1) reloj = setInterval(() => (i.value = (i.value + 1) % props.fotos.length), props.intervalo)
}
function ir(k) { const n = props.fotos.length; i.value = (k + n) % n; arrancar() }
// Deslizar: más de 40 px a un lado pasa a la foto siguiente o anterior
let x0 = null
function bajar(e) { if (props.navegable && props.fotos.length > 1) x0 = e.clientX }
function subir(e) {
  if (x0 === null) return
  const dx = e.clientX - x0; x0 = null
  if (Math.abs(dx) > 40) ir(i.value + (dx < 0 ? 1 : -1))
}
onMounted(arrancar)
onUnmounted(() => clearInterval(reloj))
</script>

<template>
  <span class="car" :class="{ quieto: reduce, 'car--nav': navegable }" @pointerdown="bajar" @pointerup="subir" @pointercancel="x0 = null">
    <img v-for="(f, k) in fotos" :key="k" :src="f" :alt="alt ? `${alt} ${k + 1} de ${fotos.length}` : ''" loading="lazy" draggable="false" :class="{ on: k === i }" />
    <template v-if="navegable && fotos.length > 1">
      <button type="button" class="car__flecha car__flecha--izq" aria-label="Foto anterior" @click.stop="ir(i - 1)"><Icono nombre="izq" :tam="20" /></button>
      <button type="button" class="car__flecha car__flecha--der" aria-label="Foto siguiente" @click.stop="ir(i + 1)"><Icono nombre="der" :tam="20" /></button>
    </template>
    <span v-if="fotos.length > 1" class="car__puntos" :aria-hidden="!navegable">
      <template v-if="navegable">
        <button v-for="(f, k) in fotos" :key="k" type="button" :class="{ on: k === i }" :aria-label="`Ver foto ${k + 1}`" @click.stop="ir(k)"><i></i></button>
      </template>
      <template v-else><i v-for="(f, k) in fotos" :key="k" :class="{ on: k === i }"></i></template>
    </span>
  </span>
</template>

<style scoped>
.car { position: relative; display: block; width: 100%; height: 100%; }
.car img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .8s ease; }
.car img.on { opacity: 1; }
.car.quieto img { transition: none; }
.car__puntos { position: absolute; left: 0; right: 0; bottom: 6px; display: flex; justify-content: center; gap: 4px; }
.car__puntos i { display: block; width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, .55); box-shadow: 0 0 2px rgba(0, 0, 0, .4); transition: background .3s, width .3s; }
.car__puntos i.on, .car__puntos button.on i { width: 12px; border-radius: 3px; background: #fff; }
/* Navegable: puntos más grandes y con área de toque cómoda */
.car--nav .car__puntos { bottom: 10px; gap: 2px; }
.car__puntos button { border: 0; background: none; padding: 8px 4px; cursor: pointer; display: grid; place-items: center; }
.car--nav .car__puntos i { width: 8px; height: 8px; }
.car--nav .car__puntos button.on i { width: 18px; border-radius: 4px; }
.car--nav { touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.car--nav img { -webkit-user-drag: none; -webkit-touch-callout: none; }
.car__flecha { position: absolute; top: 50%; transform: translateY(-50%); z-index: 1; width: 36px; height: 36px; border: 0; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .9); box-shadow: var(--sombra-sm); color: var(--tinta); cursor: pointer; }
.car__flecha--izq { left: 10px; }
.car__flecha--der { right: 10px; }
</style>
