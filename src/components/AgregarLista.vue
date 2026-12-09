<script setup>
// «Agregar a lista»: mis listas con una casilla cada una, crear una lista nueva con su nombre y «Guardar» para aplicar.
// Cada lista tiene su menú «⋮» para cambiarle el nombre o eliminarla (con confirmación).
import { ref, nextTick } from 'vue'
import { onMounted as __om, onUnmounted as __ou } from 'vue'
import Icono from './Icono.vue'
import { estado, crearLista, alternarEnLista, renombrarLista, borrarLista, avisar } from '../store.js'

const props = defineProps({ opinionId: { type: String, required: true } })
const emit = defineEmits(['cerrar'])
// Escape cierra el popup (QA BUG-15)
const __esc = e => { if (e.key === 'Escape') emit('cerrar') }
__om(() => window.addEventListener('keydown', __esc)); __ou(() => window.removeEventListener('keydown', __esc))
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

// Menú «⋮» de cada lista: editar el nombre o eliminarla
const menuDe = ref(null)
const editandoId = ref(null)
const nombreEdit = ref('')
const borrandoId = ref(null)
function editar(l) { menuDe.value = null; borrandoId.value = null; editandoId.value = l.id; nombreEdit.value = l.nombre; nextTick(() => document.querySelector('.al__edit input')?.focus()) }
function guardarNombre(l) {
  const n = nombreEdit.value.trim()
  if (!n) return
  if (estado.misListas.some(x => x.id !== l.id && x.nombre.toLowerCase() === n.toLowerCase())) return avisar('Ya tienes una lista con ese nombre')
  renombrarLista(l.id, n); editandoId.value = null; avisar('Nombre actualizado')
}
function pedirBorrar(l) { menuDe.value = null; editandoId.value = null; borrandoId.value = l.id }
function borrar(l) {
  borrarLista(l.id)
  const s = new Set(elegidas.value); s.delete(l.id); elegidas.value = s
  borrandoId.value = null; avisar('Lista eliminada')
}
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja al" role="dialog" aria-modal="true" aria-labelledby="alTit">
      <div class="al__cab">
        <h2 id="alTit">Agregar a lista</h2>
        <button type="button" class="al__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="18" /></button>
      </div>

      <div v-if="estado.misListas.length" class="al__listas">
        <div v-for="l in estado.misListas" :key="l.id" class="al__item">
          <!-- Editar el nombre -->
          <form v-if="editandoId === l.id" class="al__edit" @submit.prevent="guardarNombre(l)">
            <input v-model="nombreEdit" class="input" :maxlength="MAX" aria-label="Nuevo nombre de la lista" @keydown.esc.stop="editandoId = null" />
            <button class="btn btn-primario" :disabled="!nombreEdit.trim()">Listo</button>
          </form>
          <!-- Confirmar antes de eliminar: las opiniones siguen en «Todo» -->
          <div v-else-if="borrandoId === l.id" class="al__borrar">
            <p>¿Eliminar «<b>{{ l.nombre }}</b>»? Sus opiniones siguen en Todo.</p>
            <div><button type="button" class="al__no" @click="borrandoId = null">Cancelar</button><button type="button" class="al__si" @click="borrar(l)">Eliminar</button></div>
          </div>
          <template v-else>
            <label class="al__fila" :class="{ on: esta(l) }">
              <input type="checkbox" class="al__sr" :checked="esta(l)" @change="alternar(l)" />
              <span class="al__caja" aria-hidden="true"><Icono nombre="check" :tam="13" :grosor="3" /></span>
              <span class="al__n">{{ l.nombre }}</span>
              <small>{{ l.ops.length + (esta(l) && !l.ops.includes(opinionId) ? 1 : 0) - (!esta(l) && l.ops.includes(opinionId) ? 1 : 0) }}</small>
            </label>
            <div class="al__mas" @focusout="e => !e.currentTarget.contains(e.relatedTarget) && (menuDe = null)">
              <button type="button" class="al__puntos" :aria-label="`Opciones de ${l.nombre}`" :aria-expanded="menuDe === l.id" @click="menuDe = menuDe === l.id ? null : l.id"><Icono nombre="puntosV" :tam="17" :grosor="3" /></button>
              <div v-if="menuDe === l.id" class="al__menu" role="menu">
                <button type="button" role="menuitem" @click="editar(l)"><Icono nombre="lapiz" :tam="15" /> Editar nombre</button>
                <button type="button" role="menuitem" class="peligro" @click="pedirBorrar(l)"><Icono nombre="cerrar" :tam="15" /> Eliminar lista</button>
              </div>
            </div>
          </template>
        </div>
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
.al { width: min(400px, calc(100vw - 32px)); max-height: 86dvh; overflow-y: auto; padding: 20px; display: grid; gap: 14px; }
.al__cab { display: flex; align-items: center; justify-content: space-between; }
.al__cab h2 { font-size: 19px; font-weight: 700; }
.al__x { width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.al__listas { display: grid; gap: 2px; }
.al__sr { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.al__item { display: flex; align-items: center; gap: 2px; }
.al__fila { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; padding: 10px 8px; border-radius: 10px; cursor: pointer; }
.al__mas { position: relative; flex: none; }
.al__puntos { width: 32px; height: 32px; border: 0; border-radius: 50%; background: none; color: var(--suave); display: grid; place-items: center; cursor: pointer; }
.al__puntos:hover, .al__puntos[aria-expanded="true"] { color: var(--tinta); }
.al__menu { position: absolute; right: 0; top: calc(100% + 2px); z-index: 10; min-width: 170px; display: grid; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: var(--sombra-md); }
.al__menu button { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14px; color: var(--tinta); text-align: left; cursor: pointer; }
.al__menu button:hover { background: #f6f6f9; }
.al__menu svg { color: var(--suave); }
.al__menu .peligro { color: #d14343; }
.al__menu .peligro svg { color: #d14343; }
.al__edit { flex: 1; display: flex; gap: 8px; padding: 4px 0; }
.al__edit .input { flex: 1; min-width: 0; }
.al__borrar { flex: 1; display: grid; gap: 8px; padding: 10px; border-radius: 10px; background: #fdf1f1; }
.al__borrar p { margin: 0; font-size: 14px; line-height: 1.4; color: var(--texto); }
.al__borrar b { color: var(--tinta); }
.al__borrar div { display: flex; justify-content: flex-end; gap: 8px; }
.al__no { height: 34px; padding: 0 12px; border: 1px solid var(--linea); border-radius: 10px; background: #fff; font: inherit; font-size: 14px; font-weight: 600; color: var(--texto); cursor: pointer; }
.al__si { height: 34px; padding: 0 12px; border: 0; border-radius: 10px; background: #d14343; font: inherit; font-size: 14px; font-weight: 700; color: #fff; cursor: pointer; }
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
