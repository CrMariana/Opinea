<script setup>
// Invitación a instalar la PWA. Android/Chrome/Edge usan el aviso nativo (beforeinstallprompt);
// en iPhone se muestran las instrucciones de "Compartir → Agregar a inicio".
import { ref, onMounted, computed } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({ variante: { type: String, default: 'banner' } }) // banner | tarjeta
const eventoInstalar = ref(null)
const instalada = ref(false)
const cerrado = ref(false)
const verIos = ref(false)
const esIos = /iphone|ipad|ipod/i.test(navigator.userAgent)

onMounted(() => {
  instalada.value = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  try { cerrado.value = props.variante === 'banner' && sessionStorage.getItem('opinea_instalar_cerrado') === '1' } catch {}
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); eventoInstalar.value = e })
  window.addEventListener('appinstalled', () => (instalada.value = true))
})

const visible = computed(() => !instalada.value && !cerrado.value && (eventoInstalar.value || esIos || props.variante === 'tarjeta'))

async function instalar() {
  if (eventoInstalar.value) {
    eventoInstalar.value.prompt()
    const { outcome } = await eventoInstalar.value.userChoice
    if (outcome === 'accepted') instalada.value = true
    eventoInstalar.value = null
  } else verIos.value = true
}
function cerrar() { cerrado.value = true; try { sessionStorage.setItem('opinea_instalar_cerrado', '1') } catch {} }
// Después de cerrar el aviso, un botón pequeño permite volver a verlo
function reabrir() { cerrado.value = false; try { sessionStorage.removeItem('opinea_instalar_cerrado') } catch {} }
</script>

<template>
  <div v-if="visible && variante === 'banner'" class="ins">
    <img src="/icons/icon-192.png" alt="" width="44" height="44" />
    <div class="ins__txt"><strong>Instala Opinea</strong><span>Acceso rápido, a pantalla completa y sin conexión.</span></div>
    <button class="btn btn-blanco btn-sm" @click="instalar">Instalar</button>
    <button class="ins__x" aria-label="Cerrar" @click="cerrar"><Icono nombre="cerrar" :tam="18" /></button>
  </div>

  <button v-else-if="variante === 'banner' && cerrado && !instalada && (eventoInstalar || esIos)" class="ins-reabrir" @click="reabrir">
    <Icono nombre="descargar" :tam="15" /> Instalar la app
  </button>
  <div v-else-if="variante === 'tarjeta' && !instalada" class="ins-t">
    <div>
      <span class="antetitulo" style="color:#d9c8ff">App gratuita</span>
      <h3>Lleva Opinea en tu celular</h3>
      <p>Instálala en segundos desde el navegador: sin tiendas de apps, sin ocupar espacio, con acceso directo en tu pantalla de inicio.</p>
      <button class="btn btn-blanco" @click="instalar"><Icono nombre="descargar" :tam="18" /> Instalar la app</button>
    </div>
    <div class="ins-t__tel" aria-hidden="true">
      <div class="ins-t__pantalla">
        <img src="/icons/icon-192.png" alt="" width="64" height="64" />
        <strong>Opinea</strong>
        <span>Tu opinión es importante</span>
      </div>
    </div>
  </div>

  <Transition name="velo">
    <div v-if="verIos" class="velo" @click.self="verIos = false">
      <div class="hoja" style="text-align:center">
        <h2 style="font-size:21px;margin-bottom:10px">Instalar en {{ esIos ? 'iPhone' : 'tu dispositivo' }}</h2>
        <ol class="ios">
          <li v-if="esIos">Toca <b>Compartir</b> <span class="kbd">⬆︎</span> en la barra de Safari.</li>
          <li v-if="esIos">Elige <b>“Agregar a inicio”</b>.</li>
          <li v-if="!esIos">Abre el menú del navegador <span class="kbd">⋮</span>.</li>
          <li v-if="!esIos">Elige <b>“Instalar aplicación”</b> o <b>“Agregar a pantalla de inicio”</b>.</li>
          <li>¡Listo! Opinea aparecerá junto a tus apps.</li>
        </ol>
        <button class="btn btn-primario btn-bloque" @click="verIos = false">Entendido</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* Botón para volver a ver el aviso de instalar (aparece después de cerrarlo) */
.ins-reabrir { position: fixed; z-index: 60; right: 16px; bottom: 16px; display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border: 1px solid var(--primario-100); border-radius: 99px; background: #fff; color: var(--primario-700); font-weight: 700; font-size: 13.5px; box-shadow: var(--sombra-sm); cursor: pointer; }
.ins-reabrir:hover { background: var(--primario-50); }
@media (max-width: 860px) { .ins-reabrir { right: 14px; bottom: calc(14px + env(safe-area-inset-bottom)); } }
.ins { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); bottom: 24px; width: min(560px, calc(100% - 24px)); display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; border-radius: 12px; background: var(--tinta); color: #fff; box-shadow: var(--sombra-lg); animation: aparecer .5s ease both; }
.ins img { border-radius: 11px; }
.ins__txt { flex: 1; display: grid; font-size: 13.5px; line-height: 1.35; }
.ins__txt span { color: rgba(255,255,255,.72); }
.ins__x { border: 0; background: none; color: rgba(255,255,255,.7); cursor: pointer; padding: 6px; }
/* Celular: pegado al borde inferior, a todo el ancho (ya no hay barra inferior) */
@media (max-width: 860px) { .ins { left: 0; right: 0; bottom: 0; width: 100%; transform: none; border-radius: 16px 16px 0 0; padding-bottom: calc(12px + env(safe-area-inset-bottom)); } }

.ins-t { display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px; align-items: center; padding: 36px; border-radius: 12px; color: #fff; overflow: hidden; background: var(--degradado); }
.ins-t h3 { color: #fff; font-size: clamp(24px, 3vw, 34px); font-weight: 800; margin: 8px 0 10px; }
.ins-t p { color: rgba(255,255,255,.82); margin-bottom: 20px; max-width: 46ch; }
.ins-t__tel { justify-self: center; width: 180px; height: 300px; border-radius: 30px; background: #14063f; border: 6px solid #2a0a7a; padding: 10px; box-shadow: 0 30px 60px -20px rgba(0,0,0,.6); transform: rotate(6deg); }
.ins-t__pantalla { height: 100%; border-radius: 12px; background: linear-gradient(160deg, #ffffff, var(--primario-100)); display: grid; place-content: center; justify-items: center; gap: 6px; color: var(--tinta); }
.ins-t__pantalla img { border-radius: 12px; box-shadow: var(--sombra-sm); }
.ins-t__pantalla span { font-size: 12px; color: var(--suave); }
@media (max-width: 760px) { .ins-t { grid-template-columns: 1fr; padding: 26px; } .ins-t__tel { display: none; } }
.ios { text-align: left; display: grid; gap: 10px; margin: 0 0 20px; padding-left: 20px; color: var(--texto); }
.kbd { display: inline-block; padding: 0 6px; border-radius: 6px; background: var(--fondo); border: 1px solid var(--linea); }
</style>
