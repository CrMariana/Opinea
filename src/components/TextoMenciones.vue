<script setup>
// Pinta un texto de opinión convirtiendo cada «@Nombre» etiquetado en un enlace a su página.
// Junto a la etiqueta se ve la nota actual de esa página (│ ★ 4.5), si tiene estrellas.
import { computed } from 'vue'
import { negocioPorId, resumen } from '../store.js'

const props = defineProps({ texto: { type: String, default: '' }, menciones: { type: Array, default: () => [] } })

const partes = computed(() => {
  const t = props.texto || ''
  const ms = (props.menciones || []).filter(m => m?.nombre).sort((a, b) => b.nombre.length - a.nombre.length)
  if (!ms.length) return [{ t }]
  const out = []
  let i = 0, desde = 0
  while (i < t.length) {
    const m = t[i] === '@' ? ms.find(x => t.startsWith('@' + x.nombre, i)) : null
    if (m) {
      if (i > desde) out.push({ t: t.slice(desde, i) })
      const n = m.id && negocioPorId(m.id)
      const r = n ? resumen(n) : null
      out.push({ t: m.nombre, id: m.id, nota: r && r.promedio > 0 ? r.promedio.toFixed(1) : '' })
      i += m.nombre.length + 1
      desde = i
    } else i++
  }
  if (desde < t.length) out.push({ t: t.slice(desde) })
  return out
})
</script>

<template><template v-for="(p, k) in partes" :key="k"><template v-if="p.id"><RouterLink :to="`/negocio/${p.id}`" class="mencion" @click.stop>@{{ p.t }}</RouterLink><span v-if="p.nota" class="mencion__nota" :aria-label="`${p.nota} de 5 estrellas`"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>{{ p.nota }}</span></template><template v-else>{{ p.t }}</template></template></template>

<style scoped>
.mencion { color: var(--primario-700); font-weight: 700; text-decoration: none; }
.mencion:hover { text-decoration: underline; }
.mencion__nota { display: inline-flex; align-items: center; gap: 3px; margin-left: 6px; padding-left: 7px; border-left: 1px solid var(--linea); font-weight: 700; color: var(--tinta); white-space: nowrap; }
.mencion__nota svg { width: 1em; height: 1em; fill: var(--estrella); transform: translateY(-1px); }
</style>
