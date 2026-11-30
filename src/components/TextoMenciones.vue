<script setup>
// Pinta un texto de opinión convirtiendo cada «@Nombre» etiquetado en un enlace a su página.
// La etiqueta va en un recuadro con el nombre (sin «@») y, si tiene estrellas, su nota: así se ve que
// la puso la app y no que el usuario escribió un emoji.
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

<template><template v-for="(p, k) in partes" :key="k"><template v-if="p.id"><RouterLink :to="`/negocio/${p.id}`" class="mencion" @click.stop>{{ p.t }}<span v-if="p.nota" class="mencion__nota" :aria-label="`, ${p.nota} de 5 estrellas`"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>{{ p.nota }}</span></RouterLink></template><template v-else>{{ p.t }}</template></template></template>

<style scoped>
.mencion { white-space: nowrap; color: var(--primario-700); font-weight: 600; text-decoration: none; background: var(--primario-50); border: 1px solid var(--primario-100); border-radius: 6px; padding: 0 5px; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.mencion:hover { background: var(--primario-100); }
.mencion__nota { display: inline-flex; align-items: center; gap: 2px; margin-left: 5px; font-weight: 700; color: var(--tinta); white-space: nowrap; font-size: .92em; }
.mencion__nota svg { width: .95em; height: .95em; fill: var(--primario); transform: translateY(-1px); }
</style>
