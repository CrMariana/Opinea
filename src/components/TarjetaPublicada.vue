<script setup>
// Popup que aparece al terminar de publicar: confirmación, tarjeta con la calificación y acciones para compartir.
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
const puedeCompartir = typeof navigator !== 'undefined' && !!navigator.share

async function compartir() {
  try { await navigator.share({ title: props.negocio.nombre, text: 'Mira esta opinión en Opinea', url: enlace }) } catch { /* cancelado */ }
}
async function bajarImagen() {
  const archivo = await tarjetaComoArchivo(datosTarjeta(props.opinion, props.negocio))
  descargar(archivo)
}
async function copiar() {
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja tpub" role="dialog" aria-modal="true" aria-labelledby="tpubTitulo">
      <button class="tpub__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>

      <div class="tpub__ok">
        <span class="tpub__check"><Icono nombre="check" :tam="18" /></span>
        <h2 id="tpubTitulo">¡Opinión publicada!</h2>
      </div>

      <div class="tpub__card">
        <div class="tpub__cab">
          <span class="tpub__ic"><Icono :nombre="cat.icono" :tam="22" /></span>
          <div class="tpub__txt">
            <strong>{{ negocio.nombre }}</strong>
            <small>{{ cat.nombre }}</small>
          </div>
        </div>
        <div class="tpub__nota">
          <b>{{ nota }}</b><span>/5</span>
          <span class="tpub__estrella"><Icono nombre="estrella" :tam="22" :relleno="true" /></span>
        </div>
        <p class="tpub__marca">Opinea<span>.app</span></p>
      </div>

      <div class="tpub__acc">
        <button v-if="puedeCompartir" class="tpub__op tpub__op--principal" @click="compartir"><Icono nombre="compartirRedes" :tam="18" /><span>Compartir</span></button>
        <button class="tpub__op" @click="bajarImagen"><Icono nombre="descargar" :tam="18" /><span>Imagen</span></button>
        <button class="tpub__op" @click="copiar"><Icono nombre="enlace" :tam="18" /><span>Copiar link</span></button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Fondo lila suave (línea gráfica de Opinea) en vez de un bloque blanco */
.tpub { position: relative; width: 100%; max-width: 360px; display: grid; gap: 16px; padding: 22px 18px 18px; border-radius: 24px; background: linear-gradient(160deg, #f6f1ff 0%, #ece3ff 100%); }
.tpub::before { content: none !important; display: none !important; }
.tpub__x { position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, .8); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.tpub__x:hover { background: #fff; }

.tpub__ok { display: flex; align-items: center; gap: 10px; padding-right: 40px; }
.tpub__check { width: 30px; height: 30px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--primario); color: #fff; }
.tpub__ok h2 { font-size: 18px; font-weight: 800; color: var(--tinta); }

.tpub__card { display: grid; gap: 12px; padding: 18px; border-radius: 20px; background: #fff; box-shadow: 0 14px 30px -18px rgba(97, 20, 240, .45); }
.tpub__cab { display: flex; align-items: center; gap: 12px; }
.tpub__ic { width: 46px; height: 46px; flex: none; border-radius: 14px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.tpub__txt { display: grid; min-width: 0; }
.tpub__txt strong { font-size: 17px; font-weight: 800; color: var(--tinta); overflow-wrap: anywhere; line-height: 1.25; }
.tpub__txt small { color: var(--suave); font-size: 13.5px; }
.tpub__nota { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 0 2px; border-top: 1px solid var(--linea-suave); }
.tpub__nota b { font-size: 46px; font-weight: 800; line-height: 1; color: var(--tinta); letter-spacing: -.02em; }
.tpub__nota > span:not(.tpub__estrella) { font-size: 18px; color: var(--suave); font-weight: 600; align-self: flex-end; padding-bottom: 6px; }
.tpub__estrella { width: 38px; height: 38px; margin-left: 6px; border-radius: 12px; display: grid; place-items: center; background: #fff4dc; color: var(--estrella); }
.tpub__marca { text-align: center; font-size: 14px; font-weight: 800; color: var(--tinta); }
.tpub__marca span { color: var(--primario); }

/* Acciones en una fila: compartir destacado, el resto discretos */
.tpub__acc { display: flex; gap: 8px; }
.tpub__op { flex: 1; min-width: 0; display: grid; justify-items: center; gap: 4px; padding: 10px 6px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, .75); color: var(--primario-700); font-weight: 700; font-size: 12.5px; cursor: pointer; }
.tpub__op:hover { background: #fff; }
.tpub__op span { white-space: nowrap; }
.tpub__op--principal { background: var(--primario); color: #fff; }
.tpub__op--principal:hover { background: var(--primario-700); }

/* Popup centrado también en celular */
@media (max-width: 860px) { .velo { place-items: center; padding: 16px; } }
</style>
