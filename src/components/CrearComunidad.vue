<script setup>
// Crear consulta: una pregunta para que todos respondan (p. ej. «¿Qué restobares en Lima recomiendan?»).
// Se llega desde «Tu opinión» (invitación) y queda como página propia, con respuestas sin estrellas.
// También se puede convertir en debate: dos opciones para votar.
import { ref, computed, nextTick, onMounted } from 'vue'
import Icono from './Icono.vue'
import { crearComunidad, estado } from '../store.js'
import { CATEGORIAS, CIUDADES } from '../data/categorias.js'
import { DEPARTAMENTOS } from '../data/ubicaciones.js'

const props = defineProps({ pregunta: { type: String, default: '' }, categoria: { type: String, default: '' }, ciudad: { type: String, default: '' }, distrito: { type: String, default: '' } })
const emit = defineEmits(['volver', 'creada'])

const preg = ref(props.pregunta)
const desc = ref('')
const cat = ref(props.categoria && props.categoria !== 'otros' ? props.categoria : '')
// Ubicación: un solo campo. «Sin ubicación» (por defecto), «Online» o una ciudad / distrito
const UBICACIONES = CIUDADES.map(c => {
  // Lima reúne sus distritos y los del Callao
  const distritos = DEPARTAMENTOS.filter(x => x.ciudad === c).flatMap(x => x.principales)
  return { ciudad: c, distritos: [...new Set(distritos)].filter(di => di !== c) }
})
const ciudadIni = props.ciudad || (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.ciudad || '' : '')
const distIni = props.ciudad ? props.distrito : (estado.permisoUbicacion === 'concedido' ? estado.ubicacion?.distrito || '' : '')
const ubic = ref(ciudadIni ? `${ciudadIni}|${distIni && distIni !== ciudadIni ? distIni : ''}` : '')
const MAX_PREG = 50 // cabe en 2 líneas en el celular (Tendencias)
const MAX_DESC = 400
const MAX_OP = 30
// Convertir en debate: máximo dos opciones
const debate = ref(false)
const opA = ref('')
const opB = ref('')
const listo = computed(() => preg.value.trim().length >= 8 && !!cat.value && (!debate.value || (!!opA.value.trim() && !!opB.value.trim())))
function alternarDebate() {
  debate.value = !debate.value
  // «Chejo VS Abraham» en la pregunta: las opciones se llenan solas
  const m = preg.value.split(/\s+vs\.?\s+/i)
  if (debate.value && m.length === 2 && !opA.value && !opB.value) { opA.value = m[0].replace(/^¿/, '').trim().slice(0, MAX_OP); opB.value = m[1].replace(/\?$/, '').trim().slice(0, MAX_OP) }
  if (debate.value) nextTick(() => document.querySelector('.cc__ops input')?.focus())
}

const campo = ref(null)
onMounted(() => nextTick(() => campo.value?.focus()))

function abrir() {
  if (!listo.value) return
  let p = preg.value.trim()
  // Si es una pregunta sin signos, se los ponemos: «que restobares recomiendan» → «¿Que restobares recomiendan?»
  if (!/[?¿]/.test(p) && /^(qu[eé]|c[oó]mo|d[oó]nde|cu[aá]l|cu[aá]nto|por qu[eé]|alguien|recomi)/i.test(p)) p = `¿${p[0].toUpperCase()}${p.slice(1)}?`
  const online = ubic.value === 'online'
  const [ciudad = '', distrito = ''] = online ? [] : (ubic.value || '').split('|')
  const n = crearComunidad({ pregunta: p, descripcion: desc.value, categoria: cat.value, ciudad, distrito, online, opciones: debate.value ? [opA.value, opB.value] : null })
  emit('creada', n)
}
</script>

<template>
  <div class="hoja cc" role="dialog" aria-modal="true" aria-labelledby="ccTit">
    <div class="cc__cab">
      <span class="cc__ic" aria-hidden="true"><Icono nombre="chat" :tam="22" /></span>
      <div>
        <h2 id="ccTit">Crear consulta</h2>
        <p>Haz una pregunta y recibe respuestas de todos.</p>
      </div>
    </div>

    <label class="cc__campo"><span class="cc__fila">Tu pregunta <small class="cc__cont" :class="{ tope: preg.length >= MAX_PREG }">{{ preg.length }}/{{ MAX_PREG }}</small></span>
      <input ref="campo" v-model="preg" class="input" :maxlength="MAX_PREG" placeholder="¿Qué restobares en Lima recomiendan?" />
    </label>
    <label class="cc__campo"><span class="cc__fila"><span>Cuéntanos más <small>(opcional)</small></span><small class="cc__cont" :class="{ tope: desc.length >= MAX_DESC }">{{ desc.length }}/{{ MAX_DESC }}</small></span>
      <textarea v-model="desc" class="input" rows="3" :maxlength="MAX_DESC" placeholder="Quiero salir este fin de semana. ¿Qué lugares tienen buena comida, ambiente y música?"></textarea>
    </label>
    <label class="cc__campo">Categoría
      <select v-model="cat" class="input">
        <option value="" disabled>Elige la categoría</option>
        <option v-for="c in CATEGORIAS" :key="c.id" :value="c.id">{{ c.nombre }}</option>
      </select>
    </label>
    <label class="cc__campo"><span>Ubicación <small>(opcional)</small></span>
      <select v-model="ubic" class="input">
        <option value="">Sin ubicación</option>
        <option value="online">Online</option>
        <optgroup v-for="u in UBICACIONES" :key="u.ciudad" :label="u.ciudad">
          <option :value="u.ciudad + '|'">{{ u.ciudad }} (toda la ciudad)</option>
          <option v-for="di in u.distritos" :key="di" :value="u.ciudad + '|' + di">{{ di }}, {{ u.ciudad }}</option>
        </optgroup>
      </select>
    </label>

    <!-- Convertir en debate: dos opciones para que la gente vote -->
    <button type="button" class="cc__deb" :class="{ on: debate }" :aria-pressed="debate" @click="alternarDebate">
      <Icono nombre="encuesta" :tam="18" />
      <span><b>Convertir en debate</b><small>Agrega dos opciones para votar</small></span>
      <span class="cc__sw" aria-hidden="true"></span>
    </button>
    <div v-if="debate" class="cc__ops">
      <label class="cc__campo"><span class="cc__fila">Opción 1 <small class="cc__cont">{{ opA.length }}/{{ MAX_OP }}</small></span>
        <input v-model="opA" class="input" :maxlength="MAX_OP" placeholder="Ej. Con piña" />
      </label>
      <span class="cc__vs" aria-hidden="true">VS</span>
      <label class="cc__campo"><span class="cc__fila">Opción 2 <small class="cc__cont">{{ opB.length }}/{{ MAX_OP }}</small></span>
        <input v-model="opB" class="input" :maxlength="MAX_OP" placeholder="Ej. Sin piña" />
      </label>
    </div>

    <button class="btn btn-primario btn-lg btn-bloque" :disabled="!listo" @click="abrir"><Icono :nombre="debate ? 'encuesta' : 'chat'" :tam="19" /> {{ debate ? 'Crear debate' : 'Crear consulta' }}</button>
    <button class="cc__volver" @click="emit('volver')">Volver a opinar</button>
  </div>
</template>

<style scoped>
.cc { position: relative; max-width: 460px; max-height: min(90dvh, 700px); overflow-y: auto; padding: 22px; display: grid; gap: 14px; align-content: start; }
.cc__cab { display: flex; align-items: center; gap: 12px; }
.cc__ic { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--primario-50); color: var(--primario); }
.cc__cab h2 { font-size: 21px; font-weight: 800; }
.cc__cab p { font-size: 14px; color: var(--suave); }
.cc__campo { display: grid; gap: 6px; font-size: 14px; font-weight: 700; color: var(--tinta); min-width: 0; }
.cc__campo small { font-weight: 500; color: var(--suave); }
.cc__campo .input { width: 100%; font-weight: 500; }
.cc__campo textarea { resize: vertical; }
.cc__fila { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.cc__cont { font-size: 12px; font-weight: 500; color: var(--suave); font-variant-numeric: tabular-nums; }
.cc__cont.tope { color: #d14343; }
.cc__deb { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border: 1.5px solid var(--linea); border-radius: 14px; background: #fff; font: inherit; text-align: left; cursor: pointer; color: var(--primario); }
.cc__deb > span:nth-child(2) { flex: 1; display: grid; }
.cc__deb b { font-size: 14.5px; color: var(--tinta); }
.cc__deb small { font-size: 12.5px; color: var(--suave); }
.cc__deb.on { border-color: var(--primario); background: var(--primario-50); }
.cc__sw { flex: none; position: relative; width: 40px; height: 24px; border-radius: 99px; background: #d9d4e6; transition: background .2s; }
.cc__sw::after { content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: transform .2s; }
.cc__deb.on .cc__sw { background: var(--primario); }
.cc__deb.on .cc__sw::after { transform: translateX(16px); }
.cc__ops { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: 8px; margin-top: -4px; }
.cc__vs { padding-bottom: 12px; font-size: 13px; font-weight: 800; color: var(--primario); }
.cc__volver { justify-self: center; border: 0; background: none; color: var(--suave); font-weight: 600; cursor: pointer; padding: 6px 10px; margin-top: -6px; }
@media (max-width: 640px) { .cc { width: 100%; max-width: 420px; border-radius: 18px; max-height: min(88dvh, 700px); padding: 18px; gap: 12px; } }
</style>
