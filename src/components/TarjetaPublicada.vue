<script setup>
// Al terminar de publicar: solo la tarjeta de la opinión sobre el fondo desenfocado y un botón de compartir.
// Sin títulos ni acciones extra (pedido del CEO: la menor carga visual posible).
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import Icono from './Icono.vue'
import TextoMenciones from './TextoMenciones.vue'
import { avisar } from '../store.js'
import { categoriaPorId, tipoDe, iconoDe } from '../data/categorias.js'
import { conPunto, textoReal } from '../lib/texto.js'
import { datosTarjeta, tarjetaComoArchivo, descargar } from '../lib/tarjeta.js'

const props = defineProps({ opinion: { type: Object, required: true }, negocio: { type: Object, required: true } })
const emit = defineEmits(['cerrar'])

const cat = categoriaPorId[props.negocio.categoria] || categoriaPorId.vida
// Se muestra la opción concreta (p. ej. «Cevicherías») si la hay
const tipo = cat.subcategorias.find(s => s.id === props.negocio.sub)?.nombre || cat.nombre
const nota = Number(props.opinion.estrellas).toFixed(1)
// Sin estrellas (debates o temas sin nota) no se muestra la puntuación
// Debate VS: «Voté por Chejo» en vez de la nota
const voto = (props.opinion.opcion === 0 || props.opinion.opcion === 1) && props.negocio.opciones ? props.negocio.opciones[props.opinion.opcion] : ''
const comentario = conPunto(textoReal(props.opinion.texto))
// Comentario: 3 líneas; si no cabe, «Ver más» y la tarjeta crece para leerlo completo
const comentEl = ref(null)
const comentLargo = ref(false)
const comentAbierto = ref(false)
// Distrito y ciudad del lugar; si es online (o no tiene ciudad, como los temas), no se muestra nada
const ciudad = !props.negocio.online && !cat.sinUbicacion ? [props.negocio.distrito, props.negocio.ciudad].filter(Boolean).join(', ') : ''

// Compartir: descarga la imagen de la opinión directo, lista para subirla donde quieras
async function compartir() {
  try {
    const archivo = await tarjetaComoArchivo(datosTarjeta(props.opinion, props.negocio))
    descargar(archivo)
    avisar('Imagen descargada')
  } catch { avisar('No se pudo crear la imagen') }
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => {
  window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden'
  nextTick(() => { const el = comentEl.value; if (el) comentLargo.value = el.scrollHeight > el.clientHeight + 1 })
})
onUnmounted(() => { window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = '' })
</script>

<template>
  <div class="velo tpub-velo" @click.self="emit('cerrar')">
    <div class="tpub" role="dialog" aria-modal="true" :aria-label="`Tu opinión sobre ${negocio.nombre}`">
      <div class="tpub__card">
        <div class="tpub__cab">
          <span class="tpub__ic"><Icono :nombre="iconoDe(negocio)" :tam="22" /></span>
          <div class="tpub__txt">
            <strong>{{ negocio.nombre }}</strong>
            <small>{{ tipo }}<template v-if="ciudad"> · {{ ciudad }}</template></small>
          </div>
        </div>
        <p v-if="voto" class="tpub__voto">Voté por <b>{{ voto }}</b></p>
        <div v-else-if="opinion.estrellas > 0" class="tpub__nota">
          <b>{{ nota }}</b><span>/5</span>
          <span class="tpub__estrella"><Icono nombre="estrella" :tam="22" :relleno="true" /></span>
        </div>
        <div v-if="comentario" class="tpub__coment-w">
          <p ref="comentEl" class="tpub__coment" :class="{ abierto: comentAbierto }"><TextoMenciones :texto="comentario" :menciones="opinion.menciones" /></p>
          <button v-if="comentLargo" class="tpub__vermas" @click="comentAbierto = !comentAbierto">{{ comentAbierto ? 'Ver menos' : 'Ver más' }} <Icono :nombre="comentAbierto ? 'arriba' : 'abajo'" :tam="13" /></button>
        </div>
        <p class="tpub__dom"><img src="/logo.svg" alt="Opinea" class="tpub__logo" width="78" height="18" /><span>.app</span></p>
      </div>
      <button class="tpub__compartir" @click="compartir"><Icono nombre="compartirRedes" :tam="15" /> Compartir</button>
    </div>
  </div>
</template>

<style scoped>
/* Fondo desenfocado detrás de la tarjeta */
.tpub-velo { background: radial-gradient(120% 90% at 50% 40%, rgba(150, 110, 255, .22), rgba(20, 12, 45, .42)); backdrop-filter: blur(22px) saturate(140%); -webkit-backdrop-filter: blur(22px) saturate(140%); place-items: center; padding: 20px; }
.tpub { width: 100%; max-width: 330px; display: grid; justify-items: center; gap: 16px; }

.tpub__card { position: relative; width: 100%; display: grid; gap: 14px; padding: 20px; border-radius: 22px; background: #fff; box-shadow: 0 24px 50px -24px rgba(40, 10, 100, .5); }
.tpub__cab { display: flex; align-items: center; gap: 12px; }
.tpub__ic { width: 44px; height: 44px; flex: none; border-radius: 14px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.tpub__txt { display: grid; min-width: 0; }
.tpub__txt strong { font-size: 17px; font-weight: 800; color: var(--tinta); overflow-wrap: anywhere; line-height: 1.25; }
.tpub__txt small { color: var(--suave); font-size: 13.5px; }
.tpub__voto { text-align: center; font-size: 17px; color: var(--suave); padding: 6px 0 2px; }
.tpub__voto b { display: block; font-size: 26px; font-weight: 800; color: var(--primario-700); line-height: 1.2; overflow-wrap: anywhere; }
.tpub__nota { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 0 2px; }
.tpub__nota b { font-size: 46px; font-weight: 800; line-height: 1; color: var(--tinta); letter-spacing: -.02em; }
.tpub__nota > span:not(.tpub__estrella) { font-size: 18px; color: var(--suave); font-weight: 600; align-self: flex-end; padding-bottom: 6px; }
.tpub__estrella { width: 38px; height: 38px; margin-left: 6px; border-radius: 12px; display: grid; place-items: center; background: #fff4dc; color: var(--estrella); }
/* Pie sutil: línea fina y el dominio en gris pequeño */
.tpub__dom { margin: 0; padding-top: 12px; border-top: 1px solid var(--linea-suave); display: flex; align-items: flex-end; justify-content: center; gap: 2px; }
.tpub__logo { height: 17px; width: auto; }
/* Comentario escrito: centrado, máximo 3 líneas */
.tpub__coment-w { display: grid; gap: 4px; justify-items: center; }
/* Texto pequeño y justificado (sin «escalera»), 3 líneas; abierto crece con scroll interno */
.tpub__coment { margin: 0; text-align: center; color: var(--texto); font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.tpub__coment.abierto { display: block; -webkit-line-clamp: unset; max-height: 42dvh; overflow-y: auto; padding-right: 4px; }
.tpub__vermas { justify-self: center; display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--suave); font-weight: 500; font-size: 13px; cursor: pointer; }
.tpub__vermas:focus, .tpub__vermas:focus-visible { box-shadow: none; outline: 0; background: none; }
.tpub__dom span { color: var(--suave); font-size: 11.5px; font-weight: 600; line-height: 1; padding-bottom: 1px; }

/* Compartir discreto: botón translúcido con borde fino */
.tpub__compartir { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 16px; border: 1px solid rgba(255, 255, 255, .7); border-radius: 99px; background: rgba(255, 255, 255, .78); color: var(--primario-700); font-weight: 600; font-size: 13.5px; cursor: pointer; box-shadow: 0 6px 16px -10px rgba(20, 10, 60, .5); }
.tpub__compartir:hover { background: #fff; }
</style>
