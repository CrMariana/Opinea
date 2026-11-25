<script setup>
// Popup «Compartir»: redes sociales como sugerencia, copiar enlace y descargar la opinión como imagen (directo, sin pasos extra).
import { onMounted, onUnmounted } from 'vue'
import Icono from './Icono.vue'
import { avisar, estado, alternarCompartido } from '../store.js'
import { datosTarjeta, tarjetaComoArchivo, descargar } from '../lib/tarjeta.js'

const props = defineProps({ opinion: { type: Object, required: true }, negocio: { type: Object, required: true } })
const emit = defineEmits(['cerrar'])

const enlace = `${location.origin}/negocio/${props.negocio.id}`
const texto = `Mira esta opinión sobre ${props.negocio.nombre} en Opinea`
const u = encodeURIComponent(enlace), t = encodeURIComponent(texto)
const redes = [
  { id: 'wa', nombre: 'WhatsApp', sigla: 'WA', color: '#25D366', url: `https://wa.me/?text=${encodeURIComponent(texto + ' ' + enlace)}` },
  { id: 'fb', nombre: 'Facebook', sigla: 'f', color: '#1877F2', url: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { id: 'x', nombre: 'X', sigla: 'X', color: '#111111', url: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
  { id: 'tg', nombre: 'Telegram', sigla: 'TG', color: '#2AABEE', url: `https://t.me/share/url?url=${u}&text=${t}` }
]

function abrirRed(r) { window.open(r.url, '_blank', 'noopener'); emit('cerrar') }
async function copiar() {
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado') } catch { avisar('No se pudo copiar el enlace') }
  emit('cerrar')
}
// Compartir en mi perfil (pestaña «Compartidos», pública). Mis propias opiniones ya están en mi perfil
const enMiPerfil = () => estado.compartidos.includes(props.opinion.id)
function compartirEnPerfil() {
  if (!estado.usuario) { avisar('Crea tu perfil para compartir en él'); return }
  const agregada = alternarCompartido(props.opinion)
  avisar(agregada ? 'Compartida en tu perfil' : 'Quitada de tu perfil')
  emit('cerrar')
}
// La imagen se prepara al abrir el popup, así el toque en «Descargar imagen» la baja al instante
let archivo = null
const preparando = tarjetaComoArchivo(datosTarjeta(props.opinion, props.negocio)).then(a => (archivo = a))
async function descargarImagen() {
  if (!archivo) await preparando
  descargar(archivo)
  avisar('Imagen descargada')
  emit('cerrar')
}

const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }
onMounted(() => { window.addEventListener('keydown', alTeclear); document.documentElement.style.overflow = 'hidden' })
onUnmounted(() => {
  window.removeEventListener('keydown', alTeclear); document.documentElement.style.overflow = ''
  // Se libera después, para no cortar una descarga en curso
  preparando.then(a => setTimeout(() => URL.revokeObjectURL(a.url), 60000))
})
</script>

<template>
  <Teleport to="body">
    <div class="velo" @click.self="emit('cerrar')">
      <div class="hoja comp" role="dialog" aria-modal="true" aria-labelledby="compTitulo">
        <div class="comp__cab">
          <h2 id="compTitulo">Compartir</h2>
          <button class="comp__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
        </div>

        <p class="comp__sub">Sugerencias</p>
        <div class="comp__redes">
          <button v-for="r in redes" :key="r.id" class="comp__red" @click="abrirRed(r)">
            <span class="comp__ic" :style="{ background: r.color }">{{ r.sigla }}</span>
            <small>{{ r.nombre }}</small>
          </button>
        </div>

        <div class="comp__acc">
          <button v-if="!opinion.propia" class="comp__op comp__op--perfil" :class="{ on: enMiPerfil() }" @click="compartirEnPerfil"><Icono nombre="usuario" :tam="18" /> {{ enMiPerfil() ? 'Quitar de mi perfil' : 'Compartir en mi perfil' }}</button>
          <button class="comp__op" @click="copiar"><Icono nombre="enlace" :tam="18" /> Copiar enlace</button>
          <button class="comp__op" @click="descargarImagen"><Icono nombre="descargar" :tam="18" /> Descargar imagen</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.comp { max-width: 420px; display: grid; gap: 14px; }
.comp__cab { display: flex; align-items: center; justify-content: space-between; }
.comp__cab h2 { font-size: 20px; font-weight: 800; }
.comp__x { width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); display: grid; place-items: center; cursor: pointer; }
.comp__sub { color: var(--suave); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; }
.comp__redes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.comp__red { display: grid; justify-items: center; gap: 6px; border: 0; background: none; cursor: pointer; padding: 6px 0; }
.comp__red small { color: var(--texto); font-size: 12.5px; font-weight: 600; }
.comp__ic { width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 800; font-size: 17px; box-shadow: var(--sombra-sm); }
.comp__acc { display: grid; gap: 8px; }
.comp__op { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; color: var(--tinta); font-weight: 600; font-size: 15px; cursor: pointer; }
.comp__op:hover { border-color: var(--primario-200); background: var(--primario-50); }
.comp__op svg { color: var(--primario); }
.comp__op--perfil { background: var(--primario-50); border-color: var(--primario-200); color: var(--primario-700); }
.comp__op--perfil.on { background: #fff; color: var(--texto); }
</style>
