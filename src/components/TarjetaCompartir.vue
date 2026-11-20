<script setup>
// Popup "Compartir como tarjeta": vista previa = imagen final. Descargar, compartir o copiar el enlace.
import { ref, onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { avisar } from '../store.js'
import { datosTarjeta, tarjetaComoArchivo, descargar } from '../lib/tarjeta.js'

const props = defineProps({ opinion: { type: Object, required: true }, negocio: { type: Object, required: true } })
const emit = defineEmits(['cerrar'])
const archivo = ref(null)
const enlace = `${location.origin}/negocio/${props.negocio.id}`
const puedeCompartir = ref(false)

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(async () => {
  window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden'
  archivo.value = await tarjetaComoArchivo(datosTarjeta(props.opinion, props.negocio))
  const f = new File([archivo.value.blob], archivo.value.nombre, { type: 'image/png' })
  puedeCompartir.value = !!navigator.canShare?.({ files: [f] })
})
onUnmounted(() => {
  window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = ''
  if (archivo.value) URL.revokeObjectURL(archivo.value.url)
})

async function copiar() {
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}
async function compartir() {
  const f = new File([archivo.value.blob], archivo.value.nombre, { type: 'image/png' })
  try { await navigator.share({ files: [f], title: props.negocio.nombre, text: `Mira esta opinión en Opinea: ${enlace}` }) } catch { /* cancelado */ }
}
</script>

<template>
  <Teleport to="body">
    <div class="velo" @click.self="emit('cerrar')">
      <div class="hoja tc" role="dialog" aria-modal="true" aria-label="Compartir como imagen">
        <button class="tc__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
        <div class="tc__img">
          <img v-if="archivo" :src="archivo.url" :alt="`Tarjeta: ${negocio.nombre}, ${opinion.estrellas} de 5. ${opinion.texto}`" />
          <span v-else class="tc__cargando">Preparando la imagen…</span>
        </div>
        <div class="tc__acc">
          <button v-if="puedeCompartir" class="btn btn-primario btn-lg" :disabled="!archivo" @click="compartir"><Icono nombre="compartir" :tam="18" /> Compartir</button>
          <button class="btn btn-lg" :class="puedeCompartir ? 'btn-claro' : 'btn-primario'" :disabled="!archivo" @click="descargar(archivo)"><Icono nombre="descargar" :tam="18" /> Descargar imagen</button>
          <button class="btn btn-claro btn-lg" @click="copiar"><Icono nombre="enlace" :tam="18" /> Copiar link</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tc { position: relative; max-width: 440px; display: grid; gap: 14px; padding: 16px; }
.tc__x { position: absolute; top: 24px; right: 24px; z-index: 2; width: 32px; height: 32px; border: 0; border-radius: 50%; background: rgba(255,255,255,.9); display: grid; place-items: center; cursor: pointer; box-shadow: var(--sombra-sm); }
.tc__img { min-height: 240px; border-radius: 12px; overflow: hidden; background: var(--primario-50); display: grid; place-items: center; }
.tc__img img { display: block; width: 100%; height: auto; }
.tc__cargando { color: var(--primario-700); font-weight: 600; }
.tc__acc { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.tc__acc .btn:first-child { grid-column: 1 / -1; }
@media (max-width: 640px) { .tc { padding: 14px 16px calc(16px + env(safe-area-inset-bottom)); } .tc__x { top: 34px; right: 26px; } }
</style>
