<script setup>
import { computed, ref } from 'vue'
import Icono from './Icono.vue'
import Estrellas from './Estrellas.vue'
import { resumen, distanciaKm, estado, alternarSeguir, avisar } from '../store.js'
import { categoriaPorId, subcategoria, foto, ATRIBUTOS } from '../data/categorias.js'

const props = defineProps({ negocio: { type: Object, required: true }, modo: { type: String, default: 'grid' } })
const r = computed(() => resumen(props.negocio))
const cat = computed(() => categoriaPorId[props.negocio.categoria])
const sub = computed(() => subcategoria(props.negocio.categoria, props.negocio.sub))
// Solo mostramos la distancia si es razonable (misma zona)
const km = computed(() => { const d = distanciaKm(props.negocio); return d != null && d < 300 ? d : null })
const sigo = computed(() => estado.siguiendo.includes(props.negocio.id))
const fallo = ref(false)

function seguir(e) {
  e.preventDefault()
  alternarSeguir(props.negocio.id)
  avisar(sigo.value ? `Ahora sigues a ${props.negocio.nombre}` : 'Dejaste de seguir')
}
const distTxt = d => d == null ? '' : d < 1 ? `${Math.round(d * 1000)} m` : d < 100 ? `${d.toFixed(1)} km` : `${Math.round(d)} km`
</script>

<template>
  <RouterLink :to="`/negocio/${negocio.id}`" class="tn tarjeta" :class="`tn--${modo}`">
    <div class="tn__media" :style="{ '--c': cat.color }">
      <img v-if="!fallo" :src="foto(negocio.foto, modo === 'lista' ? 360 : 640)" :alt="negocio.nombre" loading="lazy" @error="fallo = true" />
      <div v-else class="tn__respaldo"><Icono :nombre="cat.icono" :tam="42" /></div>
      <span class="tn__cat"><Icono :nombre="cat.icono" :tam="14" />{{ sub?.nombre || cat.nombre }}</span>
      <button class="tn__seguir" :class="{ activo: sigo }" :aria-label="sigo ? 'Dejar de seguir' : 'Seguir'" @click="seguir">
        <Icono nombre="corazon" :tam="18" :relleno="sigo" />
      </button>
    </div>
    <div class="tn__cuerpo">
      <h3 class="tn__nombre">
        {{ negocio.nombre }}
        <Icono v-if="negocio.verificado" nombre="verificado" :tam="17" class="tn__ok" />
      </h3>
      <div class="tn__nota">
        <strong>{{ r.promedio.toFixed(1) }}</strong>
        <Estrellas :valor="r.promedio" :tam="15" />
        <span>({{ r.total }})</span>
      </div>
      <p class="tn__meta">
        <Icono nombre="ubicacion" :tam="14" /> {{ negocio.distrito }}, {{ negocio.ciudad }}
        <template v-if="km != null"> · {{ distTxt(km) }}</template>
        · <b>{{ 'S/'.repeat(negocio.precio) }}</b><span class="tn__tenue">{{ 'S/'.repeat(4 - negocio.precio) }}</span>
      </p>
      <p v-if="modo === 'lista'" class="tn__desc">{{ negocio.descripcion }}</p>
      <div v-if="modo === 'lista' && negocio.atributos.length" class="tn__attrs">
        <span v-for="a in negocio.atributos.slice(0, modo === 'lista' ? 5 : 3)" :key="a" class="etiqueta">{{ ATRIBUTOS[a] }}</span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.tn { display: flex; flex-direction: column; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; height: 100%; }
.tn:hover { transform: translateY(-4px); box-shadow: var(--sombra-lg); }
.tn__media { position: relative; aspect-ratio: 4 / 3; background: color-mix(in srgb, var(--c) 14%, white); overflow: hidden; }
.tn__media img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
.tn:hover .tn__media img { transform: scale(1.05); }
.tn__respaldo { width: 100%; height: 100%; display: grid; place-items: center; color: var(--c); }
.tn__cat { position: absolute; left: 12px; bottom: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 99px; background: rgba(255,255,255,.94); font-size: 12px; font-weight: 700; color: var(--tinta); }
.tn__seguir { position: absolute; top: 10px; right: 10px; width: 38px; height: 38px; border-radius: 50%; border: 0; display: grid; place-items: center; background: rgba(255,255,255,.94); color: var(--tinta); cursor: pointer; transition: transform .2s ease; }
.tn__seguir:hover { transform: scale(1.08); }
.tn__seguir.activo { color: #e11d48; }
.tn__cuerpo { padding: 14px 16px 16px; display: grid; gap: 7px; align-content: start; }
.tn__nombre { font-size: 16.5px; font-weight: 800; display: flex; align-items: center; gap: 6px; line-height: 1.25; }
.tn__ok { color: var(--primario); flex: none; }
.tn__nota { display: flex; align-items: center; gap: 7px; font-size: 14px; color: var(--suave); }
.tn__nota strong { color: var(--tinta); font-size: 15px; }
.tn__meta { font-size: 13.5px; color: var(--suave); display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.tn__meta b { color: var(--primario-700); font-weight: 700; }
.tn__tenue { color: #cfcfdb; }
.tn__desc { font-size: 14px; color: var(--texto); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tn__attrs { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 2px; }

/* Modo lista: foto a la izquierda, ocupa menos alto */
.tn--lista { flex-direction: row; }
.tn--lista .tn__media { width: 260px; flex: none; aspect-ratio: auto; min-height: 170px; }
.tn--lista .tn__cuerpo { flex: 1; padding: 16px 18px; }
@media (max-width: 640px) {
  .tn--grid .tn__cuerpo { padding: 10px 11px 12px; gap: 5px; }
  .tn--grid .tn__nombre { font-size: 14.5px; }
  .tn--grid .tn__nota { font-size: 12.5px; gap: 4px; }
  .tn--grid .tn__nota strong { font-size: 13.5px; }
  .tn--grid .tn__meta { font-size: 12px; }
  .tn--grid .tn__cat { left: 8px; bottom: 8px; padding: 4px 8px; font-size: 11px; }
  .tn--grid .tn__seguir { width: 32px; height: 32px; top: 6px; right: 6px; }
  .tn--lista .tn__media { width: 118px; min-height: 0; }
  .tn--lista .tn__cuerpo { padding: 12px; gap: 5px; }
  .tn--lista .tn__cat, .tn--lista .tn__desc { display: none; }
  .tn--lista .tn__seguir { width: 32px; height: 32px; top: 6px; right: 6px; }
  .tn--lista .tn__nombre { font-size: 15px; }
  .tn--lista .tn__attrs .etiqueta:nth-child(n+3) { display: none; }
}
</style>
