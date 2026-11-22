<script setup>
// Al terminar de publicar: solo la tarjeta de la opinión sobre el fondo desenfocado y un botón de compartir.
// Sin títulos ni acciones extra (pedido del CEO: la menor carga visual posible).
import { onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { avisar } from '../store.js'
import { categoriaPorId } from '../data/categorias.js'

const props = defineProps({ opinion: { type: Object, required: true }, negocio: { type: Object, required: true } })
const emit = defineEmits(['cerrar'])

const cat = categoriaPorId[props.negocio.categoria] || categoriaPorId.vida
const nota = Number(props.opinion.estrellas).toFixed(1)
const enlace = `${location.origin}/negocio/${props.negocio.id}`

// Celular: menú nativo de compartir. Computadora (sin ese menú): copia el enlace.
async function compartir() {
  if (navigator.share) {
    try { await navigator.share({ title: props.negocio.nombre, text: 'Mira esta opinión en Opinea', url: enlace }) } catch { /* cancelado */ }
    return
  }
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo tpub-velo" @click.self="emit('cerrar')">
    <div class="tpub" role="dialog" aria-modal="true" :aria-label="`Tu opinión sobre ${negocio.nombre}`">
      <div class="tpub__card">
        <button class="tpub__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="14" /></button>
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
        <p class="tpub__dom"><img src="/logo.svg" alt="Opinea" class="tpub__logo" width="78" height="18" /><span>.app</span></p>
      </div>
      <button class="tpub__compartir" @click="compartir"><Icono nombre="compartirRedes" :tam="18" /> Compartir</button>
    </div>
  </div>
</template>

<style scoped>
/* Fondo desenfocado detrás de la tarjeta */
.tpub-velo { background: rgba(20, 12, 40, .28); backdrop-filter: blur(12px) saturate(120%); -webkit-backdrop-filter: blur(12px) saturate(120%); place-items: center; padding: 20px; }
.tpub { width: 100%; max-width: 330px; display: grid; justify-items: center; gap: 16px; }

.tpub__card { position: relative; width: 100%; display: grid; gap: 14px; padding: 20px; border-radius: 22px; background: #fff; box-shadow: 0 24px 50px -24px rgba(40, 10, 100, .5); }
.tpub__x { position: absolute; top: 12px; right: 12px; width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.tpub__cab { display: flex; align-items: center; gap: 12px; padding-right: 30px; }
.tpub__ic { width: 44px; height: 44px; flex: none; border-radius: 14px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.tpub__txt { display: grid; min-width: 0; }
.tpub__txt strong { font-size: 17px; font-weight: 800; color: var(--tinta); overflow-wrap: anywhere; line-height: 1.25; }
.tpub__txt small { color: var(--suave); font-size: 13.5px; }
.tpub__nota { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 0 2px; }
.tpub__nota b { font-size: 46px; font-weight: 800; line-height: 1; color: var(--tinta); letter-spacing: -.02em; }
.tpub__nota > span:not(.tpub__estrella) { font-size: 18px; color: var(--suave); font-weight: 600; align-self: flex-end; padding-bottom: 6px; }
.tpub__estrella { width: 38px; height: 38px; margin-left: 6px; border-radius: 12px; display: grid; place-items: center; background: #fff4dc; color: var(--estrella); }
/* Pie sutil: línea fina y el dominio en gris pequeño */
.tpub__dom { margin: 0; padding-top: 12px; border-top: 1px solid var(--linea-suave); display: flex; align-items: flex-end; justify-content: center; gap: 2px; }
.tpub__logo { height: 17px; width: auto; }
.tpub__dom span { color: var(--suave); font-size: 11.5px; font-weight: 600; line-height: 1; padding-bottom: 1px; }

/* Compartir discreto: botón translúcido con borde fino */
.tpub__compartir { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 18px; border: 1px solid rgba(255, 255, 255, .55); border-radius: 99px; background: rgba(255, 255, 255, .22); color: #fff; font-weight: 600; font-size: 14px; cursor: pointer; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
.tpub__compartir:hover { background: rgba(255, 255, 255, .34); }
</style>
