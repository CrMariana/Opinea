<script setup>
// «Agregar a lista»: mis listas con una casilla cada una, crear una lista nueva con su nombre y «Guardar» para aplicar.
import { ref, nextTick } from 'vue'
import Icono from './Icono.vue'
import { estado, crearLista, alternarEnLista, avisar } from '../store.js'

const props = defineProps({ opinionId: { type: String, required: true } })
const emit = defineEmits(['cerrar'])
const MAX = 30
const creando = ref(!estado.misListas.length)
const nombre = ref('')
const campo = ref(null)
// Selección en borrador: se aplica al tocar «Guardar»
const elegidas = ref(new Set(estado.misListas.filter(l => l.ops.includes(props.opinionId)).map(l => l.id)))
const esta = l => elegidas.value.has(l.id)

function alternar(l) { const s = new Set(elegidas.value); s.has(l.id) ? s.delete(l.id) : s.add(l.id); elegidas.value = s }
function guardar() {
  for (const l of estado.misListas) if (l.ops.includes(props.opinionId) !== elegidas.value.has(l.id)) alternarEnLista(l.id, props.opinionId)
  avisar('Listas guardadas')
  emit('cerrar')
}
function abrirCrear() { creando.value = true; nextTick(() => campo.value?.focus()) }
function crear() {
  const n = nombre.value.trim()
  if (!n) return
  if (estado.misListas.some(l => l.nombre.toLowerCase() === n.toLowerCase())) return avisar('Ya tienes una lista con ese nombre')
  const l = crearLista(n)
  elegidas.value = new Set([...elegidas.value, l.id]) // queda marcada; se guarda con «Guardar»
  nombre.value = ''; creando.value = false
}
nextTick(() => creando.value && campo.value?.focus())
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja al" role="dialog" aria-modal="true" aria-labelledby="alTit">
      <div class="al__cab">
        <h2 id="alTit">Agregar a lista</h2>
        <button type="button" class="al__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="18" /></button>
      </div>

      <div v-if="estado.misListas.length" class="al__listas">
        <label v-for="l in estado.misListas" :key="l.id" class="al__fila" :class="{ on: esta(l) }">
          <input type="checkbox" class="al__sr" :checked="esta(l)" @change="alternar(l)" />
          <span class="al__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span>
          <span class="al__n">{{ l.nombre }}</span>
          <small>{{ l.ops.length + (esta(l) && !l.ops.includes(opinionId) ? 1 : 0) - (!esta(l) && l.ops.includes(opinionId) ? 1 : 0) }}</small>
        </label>
      </div>

      <form v-if="creando" class="al__crear" @submit.prevent="crear">
        <input ref="campo" v-model="nombre" class="input" :maxlength="MAX" placeholder="Nombre de la lista (p. ej. Viaje a Cusco)" aria-label="Nombre de la lista" />
        <button class="btn btn-primario" :disabled="!nombre.trim()">Crear</button>
      </form>
      <button v-else type="button" class="al__nueva" @click="abrirCrear"><Icono nombre="mas" :tam="17" /> Crear lista</button>
      <button v-if="estado.misListas.length" type="button" class="btn btn-primario btn-bloque" @click="guardar">Guardar</button>
    </div>
  </div>
</template>

<style scoped>
.al { width: min(400px, calc(100vw - 32px)); padding: 20px; display: grid; gap: 14px; }
.al__cab { display: flex; align-items: center; justify-content: space-between; }
.al__cab h2 { font-size: 19px; font-weight: 700; }
.al__x { width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.al__listas { display: grid; gap: 2px; max-height: 260px; overflow-y: auto; }
.al__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.al__fila { display: flex; align-items: center; gap: 12px; padding: 10px 8px; border-radius: 10px; cursor: pointer; }
.al__fila:hover { background: #f7f7fa; }
.al__caja { flex: none; width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #c9c3d9; background: #fff; display: grid; place-items: center; color: transparent; }
.al__fila.on .al__caja { background: var(--primario); border-color: var(--primario); color: #fff; }
.al__fila input:focus-visible + .al__caja { box-shadow: 0 0 0 3px var(--primario-100); }
.al__n { flex: 1; min-width: 0; font-size: 15px; font-weight: 500; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.al__fila small { color: var(--suave); font-size: 13px; }
.al__crear { display: flex; gap: 8px; }
.al__crear .input { flex: 1; min-width: 0; }
.al__nueva { display: inline-flex; align-items: center; gap: 8px; justify-self: start; padding: 8px 4px; border: 0; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--primario-700); cursor: pointer; }
</style>
