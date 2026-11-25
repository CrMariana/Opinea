<script setup>
// Varias fotos en el mismo espacio: pasan solas con un fundido cada 4 s, en bucle. Todas del mismo tamaño (recorte «cover»).
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({ fotos: { type: Array, required: true }, intervalo: { type: Number, default: 4000 } })
const i = ref(0)
let reloj = null
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
onMounted(() => { if (props.fotos.length > 1) reloj = setInterval(() => (i.value = (i.value + 1) % props.fotos.length), props.intervalo) })
onUnmounted(() => clearInterval(reloj))
</script>

<template>
  <span class="car" :class="{ quieto: reduce }">
    <img v-for="(f, k) in fotos" :key="k" :src="f" alt="" loading="lazy" :class="{ on: k === i }" />
    <span v-if="fotos.length > 1" class="car__puntos" aria-hidden="true"><i v-for="(f, k) in fotos" :key="k" :class="{ on: k === i }"></i></span>
  </span>
</template>

<style scoped>
.car { position: relative; display: block; width: 100%; height: 100%; }
.car img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .8s ease; }
.car img.on { opacity: 1; }
.car.quieto img { transition: none; }
.car__puntos { position: absolute; left: 0; right: 0; bottom: 6px; display: flex; justify-content: center; gap: 4px; }
.car__puntos i { width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, .55); box-shadow: 0 0 2px rgba(0, 0, 0, .4); transition: background .3s, width .3s; }
.car__puntos i.on { width: 12px; border-radius: 3px; background: #fff; }
</style>
