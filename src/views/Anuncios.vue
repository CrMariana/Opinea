<script setup>
// Tarjetas para anuncios en carrusel (Meta). Página interna: /anuncios (no está en el menú).
// Cada tarjeta es una imagen 1080×1080 lista para subir; se puede elegir cualquier opinión.
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import Icono from '../components/Icono.vue'
import { estado } from '../store.js'
import { datosTarjeta, tarjetaComoArchivo, descargar } from '../lib/tarjeta.js'

// Mezcla de notas altas y bajas: muestra que en Opinea se opina de verdad
const ELEGIDAS = ['r4-r0', 't7-r0', 't23-r0', 'r1-r1', 't6-r0', 't20-r1']

const todas = computed(() => estado.negocios.flatMap(n => n.resenas.filter(o => o.texto.length <= 140).map(o => ({ o, n }))))
const elegidas = ref([...ELEGIDAS])
const lista = computed(() => elegidas.value.map(id => todas.value.find(x => x.o.id === id)).filter(Boolean))

const imagenes = ref({})
async function generar() {
  for (const { o, n } of lista.value) {
    if (!imagenes.value[o.id]) imagenes.value[o.id] = await tarjetaComoArchivo(datosTarjeta(o, n))
  }
}
onMounted(generar)
watch(elegidas, generar, { deep: true })
onUnmounted(() => Object.values(imagenes.value).forEach(a => URL.revokeObjectURL(a.url)))

async function descargarTodas() {
  for (const { o } of lista.value) { descargar(imagenes.value[o.id]); await new Promise(r => setTimeout(r, 350)) }
}

// Cambiar una tarjeta por otra opinión
const cambiando = ref(-1)
const q = ref('')
const opciones = computed(() => {
  const t = q.value.toLowerCase()
  return todas.value.filter(({ o, n }) => !elegidas.value.includes(o.id) && (!t || `${n.nombre} ${o.texto}`.toLowerCase().includes(t))).slice(0, 30)
})
function reemplazar(id) { elegidas.value[cambiando.value] = id; cambiando.value = -1; q.value = '' }
</script>

<template>
  <div class="contenedor anu">
    <header class="anu__cab">
      <div>
        <h1>Tarjetas para anuncios</h1>
        <p>Imágenes de 1080 × 1080 para el carrusel de Meta (Facebook e Instagram). Cada una muestra una opinión real de la app.</p>
      </div>
      <button class="btn btn-primario" @click="descargarTodas"><Icono nombre="descargar" :tam="17" /> Descargar las {{ lista.length }}</button>
    </header>

    <div class="anu__rej">
      <figure v-for="({ o, n }, k) in lista" :key="o.id" class="anu__item">
        <div class="anu__img">
          <img v-if="imagenes[o.id]" :src="imagenes[o.id].url" :alt="`${n.nombre}: ${o.estrellas} de 5. ${o.texto}`" />
        </div>
        <figcaption>
          <span>{{ k + 1 }} / {{ lista.length }}</span>
          <button class="btn btn-fantasma btn-sm" @click="cambiando = k">Cambiar</button>
          <button class="btn btn-claro btn-sm" :disabled="!imagenes[o.id]" @click="descargar(imagenes[o.id])"><Icono nombre="descargar" :tam="15" /> Descargar</button>
        </figcaption>
      </figure>
    </div>

    <div v-if="cambiando >= 0" class="velo" @click.self="cambiando = -1">
      <div class="hoja elegir" role="dialog" aria-modal="true" aria-label="Elegir otra opinión">
        <h2>Elegir otra opinión</h2>
        <input v-model="q" class="input" placeholder="Buscar por tema o texto…" autofocus />
        <div class="elegir__lista">
          <button v-for="{ o, n } in opciones" :key="o.id" class="elegir__op" @click="reemplazar(o.id)">
            <strong>{{ n.nombre }} · {{ o.estrellas }} ★</strong><span>{{ o.texto }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.anu { padding-top: 28px; padding-bottom: 40px; }
.anu__cab { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
.anu__cab h1 { font-size: 28px; font-weight: 800; }
.anu__cab p { color: var(--suave); margin-top: 6px; max-width: 60ch; }
.anu__rej { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 18px; }
.anu__item { margin: 0; display: grid; gap: 8px; }
.anu__img { aspect-ratio: 1; border-radius: 14px; overflow: hidden; background: var(--primario-50); }
.anu__img img { width: 100%; height: 100%; }
.anu__item figcaption { display: flex; align-items: center; gap: 6px; }
.anu__item figcaption span { flex: 1; color: var(--suave); font-size: 13px; }
.elegir { max-width: 520px; display: grid; gap: 12px; max-height: 80dvh; grid-template-rows: auto auto 1fr; }
.elegir h2 { font-size: 20px; }
.elegir__lista { overflow-y: auto; display: grid; gap: 6px; }
.elegir__op { display: grid; gap: 2px; text-align: left; padding: 10px 12px; border: 1px solid var(--linea); border-radius: 10px; background: #fff; cursor: pointer; }
.elegir__op:hover { border-color: var(--primario-200); }
.elegir__op strong { font-size: 14px; color: var(--tinta); }
.elegir__op span { font-size: 13.5px; color: var(--suave); }
</style>
