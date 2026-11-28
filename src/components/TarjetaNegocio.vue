<script setup>
// Tarjeta minimalista de un lugar o tema (sin fotos): ícono, nombre, opiniones y nota
import { computed } from 'vue'
import Icono from './Icono.vue'
import Nota from './Nota.vue'
import { resumen, distanciaKm } from '../store.js'
import { categoriaPorId, subcategoria, iconoDe } from '../data/categorias.js'

const props = defineProps({ negocio: { type: Object, required: true }, modo: { type: String, default: 'grid' } })
const r = computed(() => resumen(props.negocio))
const cat = computed(() => categoriaPorId[props.negocio.categoria])
const sub = computed(() => subcategoria(props.negocio.categoria, props.negocio.sub))
const esLugar = computed(() => props.negocio.tipo === 'lugar')
const km = computed(() => { const d = distanciaKm(props.negocio); return d != null && d < 300 ? d : null })
const ultima = computed(() => [...props.negocio.resenas].sort((a, b) => b.fecha.localeCompare(a.fecha))[0])
const distTxt = d => d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`
</script>

<template>
  <RouterLink :to="`/negocio/${negocio.id}`" class="tn" :class="`tn--${modo}`">
    <span class="tn__ic"><Icono :nombre="iconoDe(negocio)" :tam="26" /></span>
    <div class="tn__info">
      <h3>{{ negocio.nombre }}</h3>
      <p class="tn__op">{{ r.vs ? 'Votos' : r.comunidad ? 'Comunidad · Opiniones' : 'Opiniones' }} · <span>{{ r.total.toLocaleString('es-PE') }}</span></p>
      <p class="tn__meta">
        {{ sub?.nombre || cat.nombre }}<template v-if="esLugar"> · {{ negocio.ciudad }}</template><template v-if="km != null"> · {{ distTxt(km) }}</template>
      </p>
      <p v-if="modo === 'lista' && ultima" class="tn__cita">“{{ ultima.texto }}”</p>
    </div>
    <!-- Debate VS: la opción que va ganando y su porcentaje -->
    <div v-if="r.comunidad" class="tn__nota tn__vs"><Icono nombre="comunidad" :tam="22" /></div>
    <div v-else-if="r.vs" class="tn__nota tn__vs"><b>{{ Math.max(...r.vs.pct) }}%</b><small>{{ negocio.opciones[r.vs.pct[0] >= r.vs.pct[1] ? 0 : 1] }}</small></div>
    <div v-else class="tn__nota"><Nota :valor="r.promedio" :decimales="1" tam="md" /></div>
  </RouterLink>
</template>

<style scoped>
.tn { position: relative; display: flex; gap: 14px; align-items: flex-start; background: #fff; border-radius: 16px; padding: 16px; height: 100%; transition: box-shadow .2s ease, transform .2s ease; }
.tn:hover { box-shadow: var(--sombra-md); transform: translateY(-2px); }
.tn__ic { flex: none; width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; color: var(--tinta); background: var(--linea-suave); }
.tn__info { flex: 1; min-width: 0; display: grid; gap: 2px; }
.tn__info h3 { font-size: 16.5px; font-weight: 700; display: flex; align-items: center; gap: 6px; line-height: 1.25; }
.tn__ok { color: var(--exito); flex: none; }
.tn__op { font-size: 14px; font-weight: 600; color: var(--primario-700); }
.tn__op span { font-weight: 400; color: var(--suave); }
.tn__meta { font-size: 13.5px; color: var(--suave); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tn__cita { margin-top: 6px; font-size: 14.5px; color: var(--texto); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tn__vs { display: grid; justify-items: end; line-height: 1.1; max-width: 110px; }
.tn__vs b { font-size: 20px; font-weight: 800; color: var(--tinta); }
.tn__vs small { font-size: 12px; font-weight: 600; color: var(--primario-700); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tn__nota { flex: none; align-self: flex-start; padding: 2px 0 2px 12px; border-left: 1px solid var(--linea); }

/* Cuadrícula: misma información apilada */
.tn--grid { flex-direction: column; gap: 12px; }
.tn--grid .tn__nota { position: absolute; top: 16px; right: 16px; border: 0; padding: 0; }
.tn--grid .tn__info h3 { padding-right: 0; }
@media (max-width: 640px) {
  .tn { padding: 14px; gap: 12px; }
  .tn--grid { padding: 12px; gap: 10px; }
  .tn--grid .tn__ic { width: 40px; height: 40px; }
  .tn--grid .tn__nota { top: 12px; right: 12px; }
  .tn--grid :deep(.nota--md strong) { font-size: 18px; }
  .tn--grid :deep(.nota--md svg) { width: 17px; height: 17px; }
  .tn--grid .tn__info h3 { font-size: 15px; }
}
</style>
