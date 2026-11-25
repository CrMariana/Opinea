<script setup>
// Íconos de trazo (estilo lineal). `nombre` es un ícono de iconos.js o un trazo SVG elegido de Lucide (lleva números; los nombres no)
defineProps({ nombre: { type: String, required: true }, tam: { type: [Number, String], default: 20 }, relleno: Boolean, grosor: { type: [Number, String], default: 1.9 } })
import { ICONOS as P } from '../lib/iconos.js'
</script>

<template>
  <svg :width="tam" :height="tam" viewBox="0 0 24 24" :fill="relleno ? 'currentColor' : 'none'" stroke="currentColor"
    :stroke-width="nombre === 'puntos' ? 3.2 : grosor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path :d="P[nombre] || (/[0-9]/.test(nombre || '') ? nombre : P.estrella)" />
  </svg>
</template>
