<script setup>
// Desplegable con el diseño de la app (en vez de la lista nativa del sistema):
// botón con el valor elegido y, al abrirlo, una tarjeta blanca con las opciones (con grupos opcionales).
// grupos: [{ titulo?: string, opciones: [{ valor, texto }] }]
// Con más de 5 opciones tiene un buscador interno. «deshabilitado» lo bloquea (p. ej. con «Sin ubicación»).
import { ref, computed, nextTick } from 'vue'
import Icono from './Icono.vue'
import { normalizar } from '../lib/buscar.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  grupos: { type: Array, required: true },
  placeholder: { type: String, default: 'Elige' },
  etiqueta: { type: String, default: '' },
  deshabilitado: Boolean
})
const emit = defineEmits(['update:modelValue'])
const abierto = ref(false)
const lista = ref(null)
const filtro = ref('')
const buscador = ref(null)
const conBuscador = computed(() => props.grupos.reduce((n, g) => n + g.opciones.length, 0) > 5)
const visibles = computed(() => {
  const t = normalizar(filtro.value.trim())
  if (!t) return props.grupos
  return props.grupos.map(g => ({ ...g, opciones: g.opciones.filter(o => normalizar(o.texto).includes(t) || normalizar(g.titulo || '').includes(t)) })).filter(g => g.opciones.length)
})
const elegido = computed(() => props.grupos.flatMap(g => g.opciones).find(o => o.valor === props.modelValue))

function abrir() {
  if (props.deshabilitado) return
  abierto.value = !abierto.value
  filtro.value = ''
  if (abierto.value) nextTick(() => { if (conBuscador.value) buscador.value?.focus(); lista.value?.querySelector('.dsp__op.on')?.scrollIntoView({ block: 'nearest' }) })
}
function elegir(o) { emit('update:modelValue', o.valor); abierto.value = false }
</script>

<template>
  <div class="dsp" @focusout="e => !e.currentTarget.contains(e.relatedTarget) && (abierto = false)" @keydown.esc.stop="abierto = false">
    <button type="button" class="dsp__btn" :class="{ abierto, vacio: !elegido }" :disabled="deshabilitado" :aria-label="etiqueta" aria-haspopup="listbox" :aria-expanded="abierto" @click="abrir">
      <span>{{ elegido ? elegido.texto : placeholder }}</span>
      <Icono :nombre="abierto ? 'arriba' : 'abajo'" :tam="16" />
    </button>
    <Transition name="dsp">
      <div v-if="abierto" ref="lista" class="dsp__lista" role="listbox" :aria-label="etiqueta">
        <!-- Buscador interno (más de 5 opciones) -->
        <label v-if="conBuscador" class="dsp__buscar"><Icono nombre="buscar" :tam="15" /><input ref="buscador" v-model="filtro" type="text" placeholder="Buscar" :aria-label="`Buscar ${etiqueta.toLowerCase()}`" /></label>
        <p v-if="!visibles.length" class="dsp__nada">Sin resultados</p>
        <template v-for="(g, i) in visibles" :key="i">
          <p v-if="g.titulo" class="dsp__grupo">{{ g.titulo }}</p>
          <button v-for="o in g.opciones" :key="o.valor" type="button" role="option" :aria-selected="o.valor === modelValue" class="dsp__op" :class="{ on: o.valor === modelValue }" @click="elegir(o)">
            <span>{{ o.texto }}</span>
            <Icono v-if="o.valor === modelValue" nombre="check" :tam="16" :grosor="2.5" />
          </button>
        </template>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.dsp { position: relative; min-width: 0; }
.dsp__btn { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 46px; padding: 0 12px 0 14px; border: 1px solid var(--linea); border-radius: 12px; background: #fff; font: inherit; font-size: 15px; font-weight: 500; color: var(--tinta); text-align: left; cursor: pointer; }
.dsp__btn span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsp__btn svg { flex: none; color: var(--suave); }
.dsp__btn.vacio { color: var(--suave); }
.dsp__btn.abierto, .dsp__btn:focus-visible { border-color: var(--primario); outline: 0; }
.dsp__lista { position: absolute; z-index: 40; top: calc(100% + 6px); left: 0; min-width: 100%; width: max-content; max-width: min(300px, 80vw); max-height: 260px; overflow-y: auto; overscroll-behavior: contain; padding: 6px; background: #fff; border: 1px solid var(--linea); border-radius: 12px; box-shadow: 0 16px 36px -14px rgba(20, 10, 60, .3); display: grid; gap: 2px; }
.dsp:last-child .dsp__lista { left: auto; right: 0; }
.dsp__btn:disabled { background: #f6f6f9; color: #b3b0c2; cursor: not-allowed; }
.dsp__btn:disabled svg { color: #c9c6d6; }
.dsp__buscar { position: sticky; top: -6px; z-index: 1; display: flex; align-items: center; gap: 8px; margin: -6px -6px 4px; padding: 10px 12px; background: #fff; border-bottom: 1px solid var(--linea-suave); color: var(--suave); }
.dsp__buscar input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font: inherit; font-size: 14.5px; color: var(--tinta); }
.dsp__nada { margin: 8px 10px; font-size: 14px; color: var(--suave); }
.dsp__grupo { margin: 6px 10px 2px; font-size: 12px; font-weight: 700; color: var(--suave); }
.dsp__op { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 10px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14.5px; color: var(--tinta); text-align: left; cursor: pointer; }
.dsp__op:hover { background: #f6f6f9; }
.dsp__op.on { background: var(--primario-50); color: var(--primario-700); font-weight: 600; }
.dsp__op svg { flex: none; color: var(--primario); }
.dsp-enter-active, .dsp-leave-active { transition: opacity .12s ease, transform .12s ease; }
.dsp-enter-from, .dsp-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
