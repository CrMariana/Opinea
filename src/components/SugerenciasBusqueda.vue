<script setup>
// Lista desplegable del buscador (inicio y barra superior): una sola lista sin secciones, con el ícono del tipo
// a la izquierda (categoría, votación, consulta u opiniones) y «Crear» siempre a la vista al final.
// Con «@» muestra solo personas. Quien la usa decide qué hacer al elegir (emits).
import { computed } from 'vue'
import Icono from './Icono.vue'
import { resumen } from '../store.js'
import { normalizar } from '../lib/buscar.js'
import { sugerenciasDe, personasPorTexto, conArroba, paginasPorNombre, tipoIcono, tipoTitulo, tipoDe, lugarDe, inicialesDe } from '../lib/sugerencias.js'

const props = defineProps({ texto: { type: String, required: true } })
const emit = defineEmits(['persona', 'categoria', 'pagina', 'crear'])
const arroba = computed(() => conArroba(props.texto))
const gente = computed(() => personasPorTexto(props.texto))
const lista = computed(() => sugerenciasDe(props.texto))
const existeIgual = computed(() => paginasPorNombre(props.texto).some(n => normalizar(n.nombre) === normalizar(props.texto.trim())))
</script>

<template>
  <div class="op-res">
    <div class="op-res__lista">
      <!-- Con «@»: personas -->
      <template v-if="arroba">
        <button v-for="p in gente" :key="p.usuario" type="button" class="op-res__item" @mousedown.prevent @click="emit('persona', p)">
          <span class="op-res__av"><img v-if="p.foto" :src="p.foto" alt="" /><template v-else>{{ inicialesDe(p.nombre) }}</template></span>
          <span class="op-res__t"><strong>{{ p.nombre }}</strong><small>@{{ p.usuario }} · {{ p.opiniones }} {{ p.opiniones === 1 ? 'opinión' : 'opiniones' }}</small></span>
        </button>
        <p v-if="!gente.length" class="op-res__nada">No encontramos a {{ texto.trim() }}</p>
      </template>
      <!-- Categorías y páginas juntas, por relevancia -->
      <template v-else>
        <template v-for="s in lista" :key="s.key">
          <button v-if="s.cat" type="button" class="op-res__item" @mousedown.prevent @click="emit('categoria', s.cat)">
            <span class="op-res__tipo" title="Categoría"><Icono nombre="cuadricula" :tam="17" /></span>
            <span class="op-res__t"><strong>{{ s.cat.nombre }}</strong><small>Categoría · Ver todo</small></span>
            <Icono nombre="der" :tam="15" />
          </button>
          <button v-else type="button" class="op-res__item" @mousedown.prevent @click="emit('pagina', s.n)">
            <span class="op-res__tipo" :title="tipoTitulo(s.n)"><Icono :nombre="tipoIcono(s.n)" :tam="17" /></span>
            <span class="op-res__t"><strong>{{ s.n.nombre }}</strong><small>{{ tipoDe(s.n) }}<template v-if="lugarDe(s.n)"> · {{ lugarDe(s.n) }}</template></small></span>
            <!-- Qué tan relevante es: votos, respuestas o nota -->
            <span v-if="s.n.comunidad || resumen(s.n).vs" class="op-res__dato">{{ resumen(s.n).total.toLocaleString('en-US') }}</span>
            <span v-else-if="resumen(s.n).promedio > 0" class="op-res__dato">{{ resumen(s.n).promedio.toFixed(1) }}</span>
            <Icono nombre="der" :tam="15" />
          </button>
        </template>
      </template>
    </div>
    <!-- Crear: siempre a la vista, fijo al final de la lista -->
    <button v-if="!arroba && !existeIgual" type="button" class="op-res__item op-res__crear" @mousedown.prevent @click="emit('crear')">
      <Icono nombre="mas" :tam="18" /> <span>Crear “{{ texto.trim() }}”</span> <Icono nombre="flecha" :tam="18" class="op-res__flecha" />
    </button>
  </div>
</template>

<style scoped>
.op-res { position: absolute; z-index: 60; left: -2px; right: -2px; top: calc(100% + 8px); max-height: min(420px, 52dvh); padding: 8px; background: #fff; border: 1px solid var(--linea); border-radius: 16px; box-shadow: 0 18px 40px -18px rgba(20, 10, 60, .35); display: flex; flex-direction: column; gap: 6px; text-align: left; }
.op-res__lista { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 2px; align-content: start; }
.op-res__lista:empty { display: none; }
.op-res__tipo { flex: none; width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.op-res__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 10px; background: none; font: inherit; text-align: left; cursor: pointer; color: var(--suave); }
.op-res__item:hover { background: var(--primario-50); }
.op-res__av { flex: none; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-size: 12.5px; font-weight: 700; }
.op-res__av img { width: 100%; height: 100%; object-fit: cover; }
.op-res__nada { margin: 4px 10px 6px; font-size: 14px; color: var(--suave); }
.op-res__dato { flex: none; font-size: 15px; font-weight: 800; color: var(--tinta); font-variant-numeric: tabular-nums; }
.op-res__t { flex: 1; min-width: 0; display: grid; }
.op-res__t strong { font-size: 15px; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__t small { color: var(--suave); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__crear { flex: none; min-height: 50px; padding: 0 16px !important; gap: 12px !important; border-radius: 12px !important; background: var(--primario-50) !important; color: var(--primario-700) !important; font-weight: 700; font-size: 15px; }
.op-res__crear:hover { background: var(--primario-100) !important; }
.op-res__crear span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__flecha { flex: none; }
</style>
