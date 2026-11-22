<script setup>
// Popup que aparece al terminar de publicar: tarjeta compacta con la calificación y el botón para copiar el enlace.
import { onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { avisar } from '../store.js'
import { categoriaPorId } from '../data/categorias.js'
import { datosTarjeta, tarjetaComoArchivo, descargar } from '../lib/tarjeta.js'

const props = defineProps({ opinion: { type: Object, required: true }, negocio: { type: Object, required: true } })
const emit = defineEmits(['cerrar'])

const cat = categoriaPorId[props.negocio.categoria] || categoriaPorId.vida
const nota = Number(props.opinion.estrellas).toFixed(1)
const enlace = `${location.origin}/negocio/${props.negocio.id}`
const dominio = location.host

async function compartir() {
  try { await navigator.share({ title: props.negocio.nombre, text: `Mira esta opinión en Opinea`, url: enlace }); } catch { /* cancelado */ }
}
async function bajarImagen() {
  const archivo = await tarjetaComoArchivo(datosTarjeta(props.opinion, props.negocio))
  descargar(archivo)
}
const puedeCompartir = typeof navigator !== 'undefined' && !!navigator.share
async function copiar() {
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja tpub" role="dialog" aria-modal="true" aria-label="Opinión publicada">
      <button class="pub__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>

      <div class="pub__card">
        <div class="pub__cab">
          <span class="pub__ic" :style="{ background: cat.color + '18', color: cat.color }"><Icono :nombre="cat.icono" :tam="22" /></span>
          <div class="pub__txt">
            <strong>{{ negocio.nombre }}</strong>
            <small>{{ cat.nombre }}</small>
          </div>
        </div>
        <div class="pub__nota"><b>{{ nota }}</b><span>/5</span><Icono nombre="estrella" :tam="30" :relleno="true" class="pub__estrella" /></div>
        <hr class="pub__linea" />
        <p class="pub__dom">{{ dominio }}</p>
      </div>

      <div class="pub__acc">
        <button v-if="puedeCompartir" class="pub__op" @click="compartir"><Icono nombre="compartirRedes" :tam="16" /> Compartir</button>
        <button class="pub__op" @click="bajarImagen"><Icono nombre="descargar" :tam="16" /> Descargar imagen</button>
        <button class="pub__op" @click="copiar"><Icono nombre="enlace" :tam="16" /> Copiar link</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tpub { position: relative; max-width: 380px; display: grid; justify-items: center; gap: 18px; padding: 28px 22px 22px; }
.tpub__x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.tpub__card { width: 100%; padding: 22px 22px 18px; border: 1px solid var(--linea); border-radius: 20px; background: #fff; box-shadow: var(--sombra-sm); display: grid; gap: 14px; }
.tpub__cab { display: flex; align-items: center; gap: 14px; }
.tpub__ic { width: 52px; height: 52px; flex: none; border-radius: 14px; display: grid; place-items: center; }
.tpub__txt { display: grid; min-width: 0; }
.tpub__txt strong { font-size: 18px; font-weight: 800; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tpub__txt small { color: var(--suave); font-size: 14px; }
.tpub__nota { display: flex; align-items: center; justify-content: center; gap: 6px; }
.tpub__nota b { font-size: 56px; font-weight: 800; line-height: 1; color: var(--tinta); }
.tpub__nota span { font-size: 22px; color: var(--suave); font-weight: 500; }
.tpub__estrella { color: var(--estrella); margin-left: 4px; }
.tpub__linea { border: 0; border-top: 1px solid var(--linea); margin: 0; }
.tpub__dom { text-align: center; color: var(--suave); font-size: 13.5px; }
.tpub__acc { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.tpub__op { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 16px; border: 1px solid var(--linea); border-radius: 99px; background: #fff; color: var(--suave); font-weight: 600; font-size: 13.5px; cursor: pointer; }
.tpub__op:hover { background: var(--primario-50); color: var(--primario-700); border-color: var(--primario-200); }
</style>
