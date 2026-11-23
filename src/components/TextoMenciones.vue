<script setup>
// Pinta un texto de opinión convirtiendo cada «@Nombre» etiquetado en un enlace a su página
import { computed } from 'vue'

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
      out.push({ t: m.nombre, id: m.id })
      i += m.nombre.length + 1
      desde = i
    } else i++
  }
  if (desde < t.length) out.push({ t: t.slice(desde) })
  return out
})
</script>

<template><template v-for="(p, k) in partes" :key="k"><RouterLink v-if="p.id" :to="`/negocio/${p.id}`" class="mencion" @click.stop>{{ p.t }}</RouterLink><template v-else>{{ p.t }}</template></template></template>

<style scoped>
.mencion { color: var(--primario-700); font-weight: 700; text-decoration: none; }
.mencion:hover { text-decoration: underline; }
</style>
