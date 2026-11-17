<script setup>
// Nota con una sola estrella: violeta si es 4 o más, gris oscuro si es menor
import { computed } from 'vue'
const props = defineProps({ valor: { type: Number, default: 0 }, tam: { type: String, default: 'md' }, decimales: { type: Number, default: 0 } })
const alta = computed(() => props.valor >= 4)
const texto = computed(() => props.decimales ? props.valor.toFixed(props.decimales) : Math.round(props.valor))
</script>

<template>
  <span class="nota" :class="[`nota--${tam}`, { alta }]" :aria-label="`${texto} de 5 estrellas`">
    <strong>{{ texto }}</strong>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
  </span>
</template>

<style scoped>
.nota { display: inline-flex; align-items: center; gap: 6px; color: var(--tinta); white-space: nowrap; }
.nota strong { font-weight: 700; line-height: 1; }
.nota svg { fill: #3b3b48; }
.nota.alta svg { fill: var(--primario); }
.nota--sm strong { font-size: 15px; } .nota--sm svg { width: 15px; height: 15px; }
.nota--md strong { font-size: 22px; } .nota--md svg { width: 20px; height: 20px; }
.nota--lg strong { font-size: 40px; } .nota--lg svg { width: 32px; height: 32px; }
</style>
