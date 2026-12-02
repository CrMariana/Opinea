<script setup>
// «Compartir QR»: código QR con el enlace de la página, para mostrarlo o descargarlo como imagen
import { ref, onMounted } from 'vue'
import QRCode from 'qrcode'
import Icono from './Icono.vue'
import { avisar } from '../store.js'

const props = defineProps({ url: { type: String, required: true }, nombre: { type: String, default: '' } })
const emit = defineEmits(['cerrar'])
const img = ref('')
onMounted(async () => {
  try { img.value = await QRCode.toDataURL(props.url, { width: 640, margin: 2, color: { dark: '#14121f', light: '#ffffff' } }) }
  catch { avisar('No se pudo generar el QR'); emit('cerrar') }
})
function descargar() {
  const a = document.createElement('a')
  a.href = img.value
  a.download = `opinea-qr-${(props.nombre || 'pagina').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`
  a.click()
  avisar('QR descargado')
}
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja qr" role="dialog" aria-modal="true" aria-labelledby="qrTit">
      <div class="qr__cab">
        <h2 id="qrTit">Compartir QR</h2>
        <button type="button" class="qr__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="18" /></button>
      </div>
      <p class="qr__n">{{ nombre }}</p>
      <div class="qr__img"><img v-if="img" :src="img" :alt="`Código QR de ${nombre}`" /></div>
      <p class="qr__ayuda">Escanéalo con la cámara para abrir esta página en Opinea.</p>
      <button type="button" class="btn btn-primario btn-bloque" :disabled="!img" @click="descargar"><Icono nombre="abajo" :tam="17" /> Descargar QR</button>
    </div>
  </div>
</template>

<style scoped>
.qr { width: min(360px, calc(100vw - 32px)); padding: 20px; display: grid; gap: 12px; }
.qr__cab { display: flex; align-items: center; justify-content: space-between; }
.qr__cab h2 { font-size: 19px; font-weight: 700; }
.qr__x { width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.qr__n { margin: 0; font-weight: 600; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qr__img { aspect-ratio: 1; border: 1px solid var(--linea); border-radius: 14px; background: #fff; display: grid; place-items: center; overflow: hidden; }
.qr__img img { width: 100%; height: 100%; display: block; }
.qr__ayuda { margin: 0; font-size: 13.5px; color: var(--suave); text-align: center; }
</style>
