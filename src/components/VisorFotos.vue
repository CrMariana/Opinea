<script setup>
// Popup para ver las fotos de una opinión en grande: pasan solas cada 4 s y los puntitos se pueden tocar
import { onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import Carrusel from './Carrusel.vue'

defineProps({ fotos: { type: Array, required: true } })
const emit = defineEmits(['cerrar'])
const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <div class="velo" @click.self="emit('cerrar')">
      <div class="hoja vf" role="dialog" aria-modal="true" aria-label="Fotos de la opinión">
        <button class="vf__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="18" /></button>
        <div class="vf__marco"><Carrusel :fotos="fotos" navegable alt="Foto" /></div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.vf { position: relative; max-width: 460px; padding: 12px; }
.vf__marco { width: 100%; aspect-ratio: 4 / 5; max-height: calc(100dvh - 80px); border-radius: 12px; overflow: hidden; background: var(--linea-suave); }
.vf__x { position: absolute; top: 20px; right: 20px; z-index: 2; width: 36px; height: 36px; border: 0; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .92); box-shadow: var(--sombra-sm); color: var(--tinta); cursor: pointer; }
</style>
