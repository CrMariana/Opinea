<script setup>
// Elegir el ícono de una página entre los de Lucide. Se busca en español o inglés («libro», «book»).
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import Icono from './Icono.vue'
import { cargarLucide, trazoLucide, ES_EN, aGuiones } from '../lib/lucide.js'
import { normalizar } from '../lib/buscar.js'

const props = defineProps({ actual: { type: String, default: '' }, sugerencia: { type: String, default: '' } })
const emit = defineEmits(['elegir', 'cerrar'])

const iconos = ref(null) // { 'book-open': nodo, ... }
const q = ref(props.sugerencia)
const campo = ref(null)
const MAX = 96

onMounted(async () => {
  window.addEventListener('keydown', alTeclear)
  const m = await cargarLucide()
  iconos.value = Object.fromEntries(Object.entries(m).map(([k, v]) => [aGuiones(k), v]))
  await nextTick(); campo.value?.focus()
})
onUnmounted(() => window.removeEventListener('keydown', alTeclear))
const alTeclear = e => { if (e.key === 'Escape') emit('cerrar') }

// Palabras buscadas → términos en inglés (el español se traduce con ES_EN; lo demás se busca tal cual)
const terminos = computed(() => normalizar(q.value.trim()).split(/\s+/).filter(Boolean).flatMap(p => {
  const t = [p]
  // Coincide si una empieza con la otra o comparten las primeras 4 letras (pizzería ↔ pizza, pollería ↔ pollo)
  for (const [es, en] of Object.entries(ES_EN)) if (es.startsWith(p) || p.startsWith(es) || (p.length >= 4 && es.length >= 4 && es.slice(0, 4) === p.slice(0, 4))) t.push(en)
  return t
}))
const resultados = computed(() => {
  if (!iconos.value) return []
  const nombres = Object.keys(iconos.value)
  const lista = terminos.value.length ? nombres.filter(k => terminos.value.some(t => k.includes(t))) : nombres
  return lista.slice(0, MAX).map(k => ({ k, d: trazoLucide(iconos.value[k]) }))
})
</script>

<template>
  <Teleport to="body">
    <div class="velo" @click.self="emit('cerrar')">
      <div class="hoja si" role="dialog" aria-modal="true" aria-label="Elegir ícono">
        <div class="si__cab">
          <h2>Elegir ícono</h2>
          <button class="si__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="16" /></button>
        </div>
        <div class="si__buscar">
          <Icono nombre="buscar" :tam="16" />
          <input ref="campo" v-model="q" placeholder="Buscar: libro, café, auto…" aria-label="Buscar ícono" />
        </div>
        <p v-if="!iconos" class="si__msg">Cargando íconos…</p>
        <p v-else-if="!resultados.length" class="si__msg">Sin resultados. Prueba con otra palabra (también en inglés).</p>
        <div v-else class="si__grid">
          <button v-for="r in resultados" :key="r.k" type="button" class="si__op" :class="{ on: r.d === actual }" :title="r.k" :aria-label="r.k" @click="emit('elegir', r.d)">
            <Icono :nombre="r.d" :tam="24" :grosor="2" />
          </button>
        </div>
        <button v-if="actual" type="button" class="si__auto" @click="emit('elegir', '')">Usar el ícono automático de la categoría</button>
        <p class="si__cred">Íconos de Lucide</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.si { max-width: 460px; display: grid; gap: 12px; }
.si__cab { display: flex; align-items: center; justify-content: space-between; }
.si__cab h2 { font-size: 20px; font-weight: 800; }
.si__x { width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--linea-suave); cursor: pointer; color: var(--tinta); }
.si__buscar { display: flex; align-items: center; gap: 8px; height: 46px; padding: 0 14px; border: 1.5px solid var(--linea); border-radius: 12px; color: var(--suave); }
.si__buscar:focus-within { border-color: var(--primario); }
.si__buscar input { flex: 1; min-width: 0; border: 0; outline: 0; box-shadow: none; padding: 0; font-size: 15px; background: none; color: var(--tinta); }
.si__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap: 6px; max-height: 300px; overflow-y: auto; }
.si__op { aspect-ratio: 1; display: grid; place-items: center; border: 1px solid transparent; border-radius: 12px; background: var(--fondo); color: var(--tinta); cursor: pointer; }
.si__op:hover { border-color: var(--primario-200); color: var(--primario-700); }
.si__op.on { background: var(--primario-50); border-color: var(--primario); color: var(--primario-700); }
.si__msg { color: var(--suave); text-align: center; padding: 24px 0; }
.si__auto { border: 0; background: none; color: var(--primario-700); font-weight: 600; cursor: pointer; padding: 6px; }
.si__cred { font-size: 11.5px; color: var(--suave); text-align: center; }
</style>
