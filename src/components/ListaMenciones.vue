<script setup>
// Lista flotante de páginas sugeridas al escribir @ (debajo del campo, o encima si el campo está al fondo)
import Icono from './Icono.vue'
import { resumen } from '../store.js'
import { categoriaPorId } from '../data/categorias.js'

defineProps({ items: { type: Array, default: () => [] }, activo: { type: Number, default: 0 }, arriba: Boolean })
const emit = defineEmits(['elegir', 'activar'])

const tipo = n => { const c = categoriaPorId[n.categoria]; return c?.subcategorias.find(s => s.id === n.sub)?.nombre || c?.nombre || '' }
const opiniones = n => { const t = resumen(n).total; return `${t.toLocaleString('es-PE')} ${t === 1 ? 'opinión' : 'opiniones'}` }
</script>

<template>
  <ul v-if="items.length" class="menc" :class="{ 'menc--arriba': arriba }" aria-label="Etiquetar página">
    <li v-for="(n, i) in items" :key="n.id">
      <button type="button" class="menc__item" :class="{ on: i === activo }" @mousedown.prevent @mouseenter="emit('activar', i)" @click="emit('elegir', n)">
        <span class="menc__ic"><Icono :nombre="categoriaPorId[n.categoria]?.icono || 'cuadricula'" :tam="18" /></span>
        <span class="menc__t"><strong>{{ n.nombre }}</strong><small>{{ tipo(n) }} · {{ opiniones(n) }}</small></span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.menc { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 6px; list-style: none; background: #fff; border: 1px solid var(--linea); border-radius: 14px; box-shadow: var(--sombra-lg); display: grid; gap: 2px; }
.menc--arriba { top: auto; bottom: calc(100% + 10px); }
/* Globo de texto: colita que apunta al campo donde se escribe */
.menc::after { content: ''; position: absolute; left: 24px; top: -7px; width: 12px; height: 12px; background: #fff; border-left: 1px solid var(--linea); border-top: 1px solid var(--linea); transform: rotate(45deg); }
.menc--arriba::after { top: auto; bottom: -7px; border: 0; border-right: 1px solid var(--linea); border-bottom: 1px solid var(--linea); }
.menc__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px; border: 0; border-radius: 10px; background: none; text-align: left; cursor: pointer; font: inherit; }
.menc__item.on { background: var(--primario-50); box-shadow: inset 0 0 0 1.5px var(--primario-200); }
.menc__ic { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.menc__t { min-width: 0; display: grid; }
.menc__t strong { color: var(--tinta); font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.menc__t small { color: var(--suave); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
