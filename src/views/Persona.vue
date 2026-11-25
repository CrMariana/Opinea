<script setup>
// Perfil público de otra persona: nombre, cifras y sus opiniones visibles (las que no ocultó de su perfil)
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Icono from '../components/Icono.vue'
import TarjetaOpinion from '../components/TarjetaOpinion.vue'
import { estado } from '../store.js'

const props = defineProps({ nombre: String })
const router = useRouter()
const opiniones = computed(() => estado.negocios
  .flatMap(n => n.resenas.filter(r => r.autor === props.nombre && !r.propia && r.enPerfil !== false).map(r => ({ r, n })))
  .sort((a, b) => b.r.fecha.localeCompare(a.r.fecha)))
const promedio = computed(() => opiniones.value.length ? (opiniones.value.reduce((s, x) => s + x.r.estrellas, 0) / opiniones.value.length).toFixed(1) : '0.0')
const iniciales = computed(() => (props.nombre || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase())
function volver() { window.history.length > 1 ? router.back() : router.push('/') }
</script>

<template>
  <div class="persona contenedor">
    <button class="volver" @click="volver"><Icono nombre="izq" :tam="22" /> Volver</button>
    <section class="cab">
      <span class="av">{{ iniciales }}</span>
      <div class="quien">
        <h1>{{ nombre }}</h1>
        <div class="cifras">
          <div class="cifra"><span class="cifra__v"><Icono nombre="chat" :tam="22" /> {{ opiniones.length }}</span><small>Opiniones</small></div>
          <span class="cifra__sep"></span>
          <div class="cifra"><span class="cifra__v"><Icono nombre="estrella" :tam="22" :relleno="true" /> {{ promedio }}</span><small>Promedio</small></div>
        </div>
      </div>
    </section>

    <h2 class="titulo">Opiniones</h2>
    <div v-if="opiniones.length" class="ops">
      <TarjetaOpinion v-for="x in opiniones" :key="x.r.id" :opinion="x.r" :sobre="x.n" />
    </div>
    <p v-else class="vacio">Esta persona aún no tiene opiniones públicas.</p>
  </div>
</template>

<style scoped>
.persona { max-width: 720px; padding-top: 12px; padding-bottom: 40px; }
.volver { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; font-size: 17px; font-weight: 600; color: var(--tinta); cursor: pointer; padding: 6px 4px 6px 0; margin-bottom: 14px; }
.cab { display: flex; align-items: center; gap: 20px; margin-bottom: 22px; }
.av { width: 96px; height: 96px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 30px; font-weight: 800; color: #fff; background: var(--degradado); box-shadow: 0 0 0 5px var(--primario-50), 0 10px 24px -10px rgba(97, 20, 240, .6); }
.quien { flex: 1; min-width: 0; }
.quien h1 { font-size: 22px; font-weight: 800; line-height: 1.2; overflow-wrap: break-word; }
.cifras { display: flex; align-items: center; gap: 22px; margin-top: 12px; }
.cifra { display: grid; justify-items: center; gap: 2px; }
.cifra__v { display: inline-flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 800; color: var(--tinta); line-height: 1; }
.cifra__v svg { color: var(--primario); }
.cifra small { font-size: 13.5px; color: var(--suave); }
.cifra__sep { width: 1px; align-self: stretch; background: var(--linea); }
.titulo { font-size: 18px; font-weight: 700; margin-bottom: 10px; }
.ops { display: grid; gap: 12px; }
.vacio { color: var(--suave); text-align: center; padding: 30px 0; }
@media (max-width: 420px) { .cab { gap: 16px; } .av { width: 84px; height: 84px; } }
</style>
