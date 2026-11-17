<script setup>
import { computed } from 'vue'
const props = defineProps({ valor: { type: Number, default: 0 }, tam: { type: Number, default: 16 } })
// Relleno parcial: 4.6 => 4 llenas + 60 % de la quinta
const partes = computed(() => Array.from({ length: 5 }, (_, i) => Math.max(0, Math.min(1, props.valor - i))))
</script>

<template>
  <span class="estrellas" :aria-label="`${valor.toFixed(1)} de 5 estrellas`" role="img">
    <span v-for="(p, i) in partes" :key="i" class="e" :style="{ width: tam + 'px', height: tam + 'px' }">
      <svg viewBox="0 0 24 24" class="fondo"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
      <span class="lleno" :style="{ width: p * 100 + '%' }">
        <svg viewBox="0 0 24 24" :style="{ width: tam + 'px', height: tam + 'px' }"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
      </span>
    </span>
  </span>
</template>

<style scoped>
.estrellas { display: inline-flex; gap: 2px; vertical-align: middle; }
.e { position: relative; display: inline-block; }
.e svg { display: block; width: 100%; height: 100%; }
.fondo { fill: #e4e4ee; }
.lleno { position: absolute; inset: 0 auto 0 0; overflow: hidden; }
.lleno svg { fill: var(--estrella); }
</style>
