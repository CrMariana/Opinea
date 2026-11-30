<script setup>
// Lista desplegable del buscador (inicio y barra superior): una sola lista sin secciones, con el ícono del tipo
// a la izquierda (categoría, votación, consulta u opiniones) y «Crear» siempre a la vista al final.
// Con «@» muestra solo personas. Quien la usa decide qué hacer al elegir (emits).
import { computed } from 'vue'
import Icono from './Icono.vue'
import { resumen } from '../store.js'
import { sugerenciasDe, personasPorTexto, conArroba, tipoIcono, tipoTitulo, tipoDe, lugarDe, inicialesDe } from '../lib/sugerencias.js'

const props = defineProps({ texto: { type: String, required: true } })
const emit = defineEmits(['persona', 'categoria', 'pagina'])
const arroba = computed(() => conArroba(props.texto))
const gente = computed(() => personasPorTexto(props.texto))
const lista = computed(() => sugerenciasDe(props.texto))
</script>

<template>
  <!-- Sin sugerencias no se muestra la caja (para crear está el botón dentro del buscador) -->
  <div v-if="arroba || lista.length" class="op-res">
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
          <button v-if="s.cat" type="button" class="op-res__item op-res__item--cat" @mousedown.prevent @click="emit('categoria', s.cat)">
            <span class="op-res__tipo op-res__tipo--cat" title="Categoría"><Icono nombre="menu" :tam="20" :grosor="2.2" /></span>
            <span class="op-res__t"><strong>{{ s.cat.nombre }}</strong><small>Categoría · Ver todo</small></span>
          </button>
          <button v-else type="button" class="op-res__item" @mousedown.prevent @click="emit('pagina', s.n)">
            <span class="op-res__tipo" :title="tipoTitulo(s.n)"><Icono :nombre="tipoIcono(s.n)" :tam="17" /></span>
            <span class="op-res__t"><strong>{{ s.n.nombre }}</strong><small>{{ tipoDe(s.n) }}<template v-if="lugarDe(s.n)"> · {{ lugarDe(s.n) }}</template></small></span>
            <!-- Cuántas estrellas tiene (o cuántos votos / respuestas) -->
            <span v-if="!s.n.comunidad && !resumen(s.n).vs && resumen(s.n).promedio > 0" class="op-res__nota">{{ resumen(s.n).promedio.toFixed(1) }}<Icono nombre="estrella" :tam="14" relleno /></span>
            <span v-else-if="s.n.comunidad || resumen(s.n).vs" class="op-res__cuenta">{{ resumen(s.n).total.toLocaleString('en-US') }} {{ s.n.comunidad ? 'resp.' : 'votos' }}</span>
          </button>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.op-res { position: absolute; z-index: 60; left: -2px; right: -2px; top: calc(100% + 8px); max-height: min(420px, 52dvh); padding: 8px; background: #fff; border: 1px solid var(--linea); border-radius: 16px; box-shadow: 0 18px 40px -18px rgba(20, 10, 60, .35); display: flex; flex-direction: column; gap: 6px; text-align: left; }
.op-res__lista { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 2px; align-content: start; }
.op-res__lista:empty { display: none; }
/* Formato según a qué lleva el clic (estilo liviano):
   - Página (debate, consulta u opinión): fila en blanco, ícono gris en un cuadro gris claro.
   - Categoría: fila con un verde muy suave e ícono de lista, siempre el mismo. */
.op-res__tipo { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: #f1f1f4; color: #6b6b7d; }
.op-res__item.op-res__item--cat { background: #f2f7f4; }
.op-res__item.op-res__item--cat:hover { background: #e8f1ec; }
.op-res__tipo--cat { background: #e9f1ec; color: #5b8a72; }
.op-res__item { width: 100%; display: flex; align-items: center; gap: 12px; padding: 8px 10px; border: 0; border-radius: 10px; background: none; font: inherit; text-align: left; cursor: pointer; color: var(--suave); }
.op-res__item:hover { background: #f7f7fa; }
.op-res__av { flex: none; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--degradado); color: #fff; font-size: 12.5px; font-weight: 700; }
.op-res__av img { width: 100%; height: 100%; object-fit: cover; }
.op-res__nada { margin: 4px 10px 6px; font-size: 14px; color: var(--suave); }
.op-res__t { flex: 1; min-width: 0; display: grid; }
.op-res__nota { flex: none; display: inline-flex; align-items: center; gap: 3px; font-size: 14.5px; font-weight: 800; color: var(--tinta); font-variant-numeric: tabular-nums; }
.op-res__nota svg { color: var(--primario); }
.op-res__cuenta { flex: none; font-size: 12.5px; color: var(--suave); font-variant-numeric: tabular-nums; }
.op-res__t strong { font-size: 15.5px; font-weight: 700; color: var(--tinta); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.op-res__t small { color: var(--suave); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
