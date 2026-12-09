<script setup>
// Editar una lista: cambiar su nombre o eliminarla. Eliminar pide confirmar: las opiniones
// no se pierden, siguen en «Todo», pero salen de esta lista.
import { ref, computed, nextTick } from 'vue'
import { onMounted as __om, onUnmounted as __ou } from 'vue'
import Icono from './Icono.vue'
import { estado, renombrarLista, borrarLista, moverLista, avisar } from '../store.js'

const props = defineProps({ listaId: { type: String, required: true } })
const emit = defineEmits(['cerrar', 'eliminada'])
// Escape cierra el popup (QA BUG-15)
const __esc = e => { if (e.key === 'Escape') emit('cerrar') }
__om(() => window.addEventListener('keydown', __esc)); __ou(() => window.removeEventListener('keydown', __esc))
const lista = computed(() => estado.misListas.find(x => x.id === props.listaId))
const nombre = ref(lista.value?.nombre || '')
const confirmando = ref(false)
// Posición de la lista entre las pastillas (se mueve al instante)
const pos = computed(() => estado.misListas.findIndex(x => x.id === props.listaId))
const campo = ref(null)
nextTick(() => campo.value?.focus())

function guardar() {
  const n = nombre.value.trim()
  if (!n) return
  if (estado.misListas.some(l => l.id !== props.listaId && l.nombre.toLowerCase() === n.toLowerCase())) return avisar('Ya tienes una lista con ese nombre')
  renombrarLista(props.listaId, n)
  avisar('Lista actualizada')
  emit('cerrar')
}
function eliminar() {
  borrarLista(props.listaId)
  avisar('Lista eliminada')
  emit('eliminada')
}
</script>

<template>
  <div class="velo" @click.self="emit('cerrar')">
    <div class="hoja el" role="dialog" aria-modal="true" aria-labelledby="elTit">
      <div class="el__cab">
        <h2 id="elTit">Editar lista</h2>
        <button type="button" class="el__x" aria-label="Cerrar" @click="emit('cerrar')"><Icono nombre="cerrar" :tam="18" /></button>
      </div>

      <template v-if="!confirmando">
        <form class="el__form" @submit.prevent="guardar">
          <input ref="campo" v-model="nombre" class="input" :maxlength="30" aria-label="Nombre de la lista" />
          <button class="btn btn-primario" :disabled="!nombre.trim()">Guardar</button>
        </form>
        <!-- Cambiar de lugar la lista entre las pastillas -->
        <div v-if="estado.misListas.length > 1" class="el__mover">
          <span>Posición {{ pos + 1 }} de {{ estado.misListas.length }}</span>
          <div>
            <button type="button" :disabled="pos <= 0" aria-label="Mover antes" title="Mover antes" @click="moverLista(listaId, -1)"><Icono nombre="izq" :tam="16" /> Antes</button>
            <button type="button" :disabled="pos >= estado.misListas.length - 1" aria-label="Mover después" title="Mover después" @click="moverLista(listaId, 1)">Después <Icono nombre="der" :tam="16" /></button>
          </div>
        </div>
        <button type="button" class="el__eliminar" @click="confirmando = true"><Icono nombre="cerrar" :tam="16" /> Eliminar lista</button>
      </template>

      <template v-else>
        <p class="el__aviso">¿Eliminar la lista «<b>{{ lista?.nombre }}</b>»? Sus {{ lista?.ops.length || 0 }} opiniones siguen en Todo, pero salen de esta lista.</p>
        <div class="el__botones">
          <button type="button" class="btn btn-blanco" @click="confirmando = false">Cancelar</button>
          <button type="button" class="el__si" @click="eliminar">Sí, eliminar</button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.el { width: min(380px, calc(100vw - 32px)); padding: 20px; display: grid; gap: 14px; }
.el__cab { display: flex; align-items: center; justify-content: space-between; }
.el__cab h2 { font-size: 19px; font-weight: 700; }
.el__x { width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--linea-suave); color: var(--texto); display: grid; place-items: center; cursor: pointer; }
.el__form { display: flex; gap: 8px; }
.el__form .input { flex: 1; min-width: 0; }
.el__eliminar { justify-self: start; display: inline-flex; align-items: center; gap: 8px; padding: 6px 2px; border: 0; background: none; font: inherit; font-size: 14.5px; font-weight: 600; color: #d14343; cursor: pointer; }
.el__aviso { margin: 0; font-size: 14.5px; line-height: 1.5; color: var(--texto); }
.el__aviso b { color: var(--tinta); }
.el__botones { display: flex; gap: 8px; justify-content: flex-end; }
.el__si { height: 42px; padding: 0 16px; border: 0; border-radius: 12px; background: #d14343; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }

.el__mover { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; background: #f6f6f9; font-size: 13.5px; color: var(--suave); }
.el__mover div { display: flex; gap: 6px; }
.el__mover button { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px; border: 0; border-radius: 99px; background: #fff; font: inherit; font-size: 13.5px; font-weight: 600; color: var(--tinta); cursor: pointer; box-shadow: 0 1px 2px rgba(16, 16, 24, .06); }
.el__mover button:disabled { opacity: .4; cursor: default; }
</style>
